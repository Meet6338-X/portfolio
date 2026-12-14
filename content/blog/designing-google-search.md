---
title: "System Design: Google Search at Web Scale"
date: "2026-12"
publishedIso: "2026-12-14"
readingTime: "12 min"
abstract: "Designing a sub-200ms distributed web search engine handling 100B+ documents and 100K+ QPS: Mercator crawl frontiers, SimHash deduplication, document-partitioned inverted indexes, Block-Max WAND, and two-stage neural ranking."
tags: ["System Design", "Google Search", "Distributed Systems", "Information Retrieval"]
---

Designing Google Search is really designing **two decoupled distributed systems** connected by a continuous indexing pipeline: an **offline/near-line ingestion engine** (crawling, deduplicating, parsing, and building petabyte-scale inverted indexes) and an **ultra-low-latency online serving engine** (rewriting queries, scattering across thousands of shards, scoring billions of posting lists with early termination, and blending ranked snippets in under 200ms).

## 1. Requirements & Scale Envelope

### Functional Requirements
- **Web Crawling & Freshness:** Discover new pages, respect `robots.txt` and per-host politeness, and re-crawl high-velocity news/docs faster than static archives.
- **Deduplication & Canonicalization:** Collapse mirror URLs, tracking parameters, and near-duplicate boilerplate across billions of pages.
- **Full-Text + Semantic Retrieval:** Answer multi-term keyword, phrase, and natural-language queries ranked by lexical relevance, authority, freshness, and user intent.
- **Snippets & Spell Correction:** Generate query-focused dynamic snippets and "Did you mean" corrections at query time.

### Non-Functional Requirements & Back-of-the-Envelope Math

| Dimension | Target / Estimate | Engineering Implication |
| :--- | :--- | :--- |
| **Indexed Corpus** | `100B` pages (`~100 KB` raw HTML avg) | `~10 PB` raw HTML; `~1–2 PB` compressed inverted index + doc store |
| **Search QPS** | `~100,000 QPS` avg (`~250K` peak) | Aggressive L1/L2 query caching (`30–40%` hit rate) + stateless mixers |
| **Crawl Throughput** | `100B` pages / `30 days` ≈ `38,500 pages/sec` | Distributed fetcher pool (`~4 GB/s` sustained network ingress) |
| **Serving Latency** | `p99 < 200 ms` end-to-end | Scatter-gather budget: `< 40 ms` leaf shard, `< 60 ms` L2 reranker, hedged requests |
| **Availability** | `99.99%` (`< 53 min/year` downtime) | Multi-replica shard groups; graceful degradation (drop L2 reranker before failing) |

---

## 2. End-to-End Architecture

The system splits cleanly into **Write Path (Ingestion & Indexing)** and **Read Path (Query Serving)** so massive batch/streaming index builds never contend with `p99 < 200ms` search traffic.

```mermaid
flowchart TB
  subgraph WritePath["Offline & Near-Line Ingestion"]
    Seed["Seed URLs & Sitemaps"] --> Frontier["URL Frontier (Mercator Priority + Politeness)"]
    Frontier --> Fetcher["Distributed Fetchers (DNS + robots.txt Cache)"]
    Fetcher --> Dedup["Content Dedup (Bloom + 64-bit SimHash)"]
    Dedup --> Parser["DOM Parser + Link Extractor"]
    Parser -->|"Discovered Links"| Frontier
    Parser --> LinkGraph["Web Graph Storage (PageRank / Authority)"]
    Parser --> Indexer["Distributed Index Builder (LSM Segments)"]
  end

  subgraph IndexTier["Sharded Index & Storage"]
    Indexer --> Shards["Document-Partitioned Index Shards (1..N)"]
    LinkGraph --> Shards
    Parser --> DocStore["Compressed Document Store (Snippets)"]
  end

  subgraph ReadPath["Online Query Serving (< 200ms p99)"]
    User["Client Query"] --> Edge["Edge / Query Rewriter + Spell Check"]
    Edge --> QCache["Query Result Cache (Hot / Trending)"]
    QCache -->|"Cache Hit"| User
    QCache -->|"Cache Miss"| Mixer["Root Mixer (Scatter-Gather)"]
    Mixer -->|"Parallel RPC + Hedged Reads"| Shards
    Shards -->|"Top-K per Shard (BM25 + PageRank)"| Mixer
    Mixer --> Rerank["L2 Neural / LTR Reranker"]
    Rerank --> Snippet["Snippet Generator (DocStore Batch Fetch)"]
    Snippet --> User
  end
```

---

## 3. Crawling, Politeness & Deduplication

A naive BFS queue melts target web servers and gets trapped in infinite calendar/pagination loops. Production crawlers use a **Mercator-style split frontier**.

```mermaid
flowchart LR
  URL["Extracted URL"] --> Filter["URL Filter + Bloom Seen-Set"]
  Filter -->|"New URL"| FrontQ["Front Queues (Priority 1..P by PageRank / Freshness)"]
  FrontQ -->|"Weighted Pop"| Router["Host-Hash Router"]
  Router --> BackQ["Back Queues (1 Queue per Host)"]
  BackQ --> Heap["Min-Heap by Next-Allowed-Crawl-Timestamp"]
  Heap -->|"Respects Crawl-Delay"| Worker["Fetcher Worker"]
  Worker -->|"Read robots.txt + DNS Cache"| Web["Target Origin"]
```

### Why This Design Holds Under Load
1. **Strict Politeness Guarantee:** Every domain maps deterministically to one back queue; a worker cannot pop a URL for `example.com` until `now >= last_fetch[example.com] + crawl_delay`. Even with 10,000 crawler threads, an origin never gets hammered concurrently.
2. **Freshness via Front Queues:** Breaking news and frequently mutated pages enter high-priority front queues (`re-crawl interval: minutes`), while static academic PDFs sit in lower tiers (`interval: weeks`).
3. **Crawler Trap Defense:** Enforce max URL path depth, query-parameter cardinality caps, and per-domain page budgets so infinite `?calendar=2099-01-01` loops terminate early.
4. **Two-Tier Deduplication:**
   - **URL Dedup:** Distributed sharded Bloom filter / RocksDB set on canonicalized URLs (`100B` URLs at 1% FP takes `~120 GB` RAM across the cluster).
   - **Content Dedup (SimHash):** Compute a `64-bit` SimHash fingerprint over shingled page tokens. Partition the `64-bit` hash into four `16-bit` bands; two pages with Hamming distance `<= 3` must match exactly in at least one `16-bit` band (`O(1)` lookup without scanning 100B hashes!).

---

## 4. Storage Engine & Index Sharding Strategy

Every engineering interview hinges on one critical decision: **Term-Partitioned** vs. **Document-Partitioned** inverted indexes.

| Strategy | How It Splits | Pros | Fatal Flaw at Google Scale |
| :--- | :--- | :--- | :--- |
| **Term-Partitioned** | Shard A holds `apple..banana`, Shard B holds `cat..dog` | Only hits shards owning query terms | Multi-term `AND` queries require shipping multi-GB posting lists across the network to intersect; single hot term melts one shard |
| **Document-Partitioned (Chosen)** | Each shard owns `1/N` of all documents (e.g., `doc_id % N`) and builds a complete local inverted index | Intersections happen **100% locally in RAM/NVMe**; losing 1 shard degrades recall by `1/N` instead of `100%` | Every query fans out to all `N` shards (mitigated by tiered indexes + hedged reads) |

### Posting List Compression & Intersection
- Posting lists store sorted `doc_id`s as **delta-encoded gaps** (`doc_id[i] - doc_id[i-1]`) compressed via **SIMD-BP128** or **Elias-Fano** (giving ~3–5 bits per doc ID plus `O(1)` skip pointers).
- Intersections (`"distributed" AND "consensus"`) gallop via skip tables instead of linear scans—skipping 99% of irrelevant blocks when one term is rare.
- **LSM-Style Index Segments:** Live updates (fresh news, deleted URLs) append to an in-memory mutable segment, flush to immutable NVMe segments, and compact asynchronously in the background with tombstone bitsets.

---

## 5. Query Serving, Early Termination & Two-Stage Ranking

Scanning every matching document for `"best coffee"` (`500M+` matches) would blow our `40 ms` leaf-shard budget. Instead, each shard runs **Block-Max WAND** inside a **multi-stage ranking funnel**.

```mermaid
sequenceDiagram
  participant C as Client
  participant M as Root Mixer
  participant S as Leaf Shards (x1000)
  participant L2 as Neural / LTR Reranker
  participant D as DocStore

  C->>M: GET /search?q=distributed+cache
  M->>M: Spell Check + Synonym / Intent Rewrite
  M->>S: Scatter RPC (25ms soft deadline)
  Note over S: Block-Max WAND skips low-upper-bound blocks<br/>Scores L1: BM25 + PageRank + Freshness
  S-->>M: Top-100 Candidates per Shard (Hedged at p95)
  M->>M: Merge -> Global Top-500 Candidates
  M->>L2: Batch Feature + Cross-Encoder Rerank (35ms budget)
  L2-->>M: Final Top-10 Doc IDs
  M->>D: MGET Title + Dynamic Snippets
  D-->>M: Highlighted Snippets
  M-->>C: Ranked SERP (< 150ms p99)
```

### Key Serving Optimizations
- **Tiered Index Partitioning:** Split shards into **Tier 0 (Top 10% highest-PageRank / freshest docs, 100% RAM-resident)** and **Tier 1 (long-tail SSD corpus)**. Most queries resolve completely from Tier 0; Tier 1 only runs on rare/long-tail misses.
- **Block-Max WAND (BMW):** Each 128-doc block stores its maximum possible partial score (`max_score`). If the sum of `max_score` across query terms cannot beat the `k`-th best score already in the min-heap, the engine jumps straight past the entire block without decompressing it.
- **Tail-Latency Hedged Reads:** Across 1,000 leaf shards, a `1%` slow node guarantees every request hits the `p99` tail (`P(all fast) = 0.99^1000 = 0.00004`). Root Mixers send a hedged retry to a replica shard if the primary hasn't responded within `p95` (`~15 ms`), taking whichever returns first.
- **Offline Authority + Online Relevance:** PageRank (`PR(u) = (1-d)/N + d * sum(PR(v)/L(v))`) runs offline over the web graph in Pregel/MapReduce and bakes into each document's static prior score inside the shard, so query-time scoring adds zero graph traversal cost.

---

## 6. Failure Modes & Production Safeguards

1. **Hot Query Thundering Herd (Breaking News / World Cup):**
   - *Failure:* Millions of users query the exact same string simultaneously, bypassing cold cache shards.
   - *Mitigation:* **Request coalescing (singleflight)** at edge mixers + **stale-while-revalidate** in the query cache so one background refresh serves 100K concurrent callers.
2. **Shard Unavailability During Compaction or Outage:**
   - *Failure:* One shard group goes dark or exceeds the `35 ms` leaf timeout.
   - *Mitigation:* Mixer returns **partial results** from the `999/1000` healthy shards rather than failing the SERP—sacrificing `0.1%` recall to preserve `99.99%` availability.
3. **L2 Neural Reranker Overload:**
   - *Failure:* GPU/CPU reranker queue backs up during traffic spikes.
   - *Mitigation:* **Graceful degradation**—trip the circuit breaker after `35 ms` and serve the deterministic L1 (`BM25 + PageRank`) ranking directly. Users still get fast, accurate links.
4. **Index Poisoning / Spam Farms:**
   - *Failure:* SEO link farms inject keyword-stuffed pages to game BM25.
   - *Mitigation:* TrustRank / spam-classifier priors run during the offline graph pass, zeroing static authority before documents ever enter Tier 0.
