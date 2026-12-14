---
title: "System Design: Instagram Photo Feed & Media Pipeline"
date: "2026-12"
publishedIso: "2026-12-12"
readingTime: "11 min"
abstract: "Designing a global photo feed for 500M+ DAU: Snowflake time-ordered IDs, pre-signed S3 + multi-resolution CDN pipelines, hybrid push/pull fan-out for celebrities, and Redis sorted-set cursor pagination."
tags: ["System Design", "Instagram", "Feeds", "Distributed Systems"]
---

Instagram's photo feed looks simple on the surface—upload a photo, follow people, scroll a reverse-chronological/ranked stream—but hides two classic distributed-systems bottlenecks: **asymmetric read/write ratios (`~100:1`)** and the **celebrity fan-out problem** where a single post from an account with `100M+` followers would trigger `100M` cache writes if pushed blindly.

## 1. Requirements & Scale Envelope

### Functional Requirements
- **Media Upload:** Upload photos/carousels reliably over flaky mobile networks, strip EXIF PII, transcode into multiple resolutions (`WebP` / `AVIF` / `JPEG`), and serve globally via CDN.
- **Follow Graph:** Unidirectional follow/unfollow relationships (`User A -> follows -> User B`).
- **Home Feed:** Render recent posts from followed accounts with fast cursor-based infinite scroll (no duplicate or skipped items when new posts arrive).

### Back-of-the-Envelope Scale Math

| Dimension | Estimate | Architectural Implication |
| :--- | :--- | :--- |
| **Users** | `2B` MAU, `500M` DAU | Multi-region edge POPs; aggressive feed caching |
| **Uploads (Writes)** | `~100M` photos/day ≈ `~1,150 writes/sec` (`~3.5K` peak) | Async media pipeline; pre-signed direct-to-object-storage uploads |
| **Feed Reads** | `500M` DAU × `20` loads/day = `10B reads/day` (`~115K` QPS avg, `~350K` peak) | Feed generation must be `O(1)` at read time via precomputed Redis timelines |
| **Media Storage** | `100M/day` × `2 MB` (all variants) = `200 TB/day` (`~73 PB/yr`) | Cold/hot S3 tiers + Edge CDN (`95%+` cache hit ratio) |
| **Feed Cache RAM** | `500M` active users × `800` IDs × `8 bytes` = `~3.2 TB` | Sharded Redis Cluster holding only `64-bit` post IDs (not full post blobs) |

---

## 2. End-to-End Architecture

```mermaid
flowchart TB
  Client["iOS / Android / Web Client"] --> CDN["Multi-CDN Edge (Media Delivery)"]
  Client --> APIGW["API Gateway"]

  subgraph WritePath["Upload & Hybrid Fan-Out"]
    APIGW -->|"1. Request Pre-Signed URL"| UploadSvc["Upload Service"]
    Client -->|"2. Direct Multipart PUT"| S3["Object Storage (Raw Origin)"]
    S3 -->|"3. ObjectCreated Event"| MediaQ["Kafka: media.uploaded"]
    MediaQ --> Transcoder["Image Workers (EXIF Strip + 320/640/1080p)"]
    Transcoder --> CDNOrigin["Processed S3 Bucket -> CDN"]
    UploadSvc --> PostDB["Sharded Post DB (Snowflake IDs)"]
    PostDB -->|"Outbox"| FanoutQ["Kafka: post.created"]
    FanoutQ --> FanoutSvc["Hybrid Fan-Out Workers"]
  end

  subgraph FeedState["Social Graph & Timeline Caches"]
    FanoutSvc -->|"Check Follower Count"| GraphDB["Social Graph Store (Adjacency Lists)"]
    FanoutSvc -->|"Push if < 100K Followers"| FeedCache["Redis Sorted Sets (user_id -> ZSET of post_ids)"]
    PostDB -->|"Celebrity Posts Cache"| CelebCache["Redis Celebrity Buffer"]
  end

  subgraph ReadPath["Feed Read Path (< 100ms)"]
    APIGW --> FeedSvc["Feed Service"]
    FeedSvc -->|"ZREVRANGEBYSCORE (Cursor)"| FeedCache
    FeedSvc -->|"Pull Followed Celebrities"| CelebCache
    FeedSvc -->|"Merge + Rank Top-20"| Hydrate["Hydration Service (MGET Posts + Users + Like Counts)"]
    Hydrate --> PostCache["Redis Post Metadata Cache"]
    Hydrate --> Client
  end
```

---

## 3. Media Upload Pipeline & Time-Ordered IDs

Routing `10 MB` raw camera photos through API application servers wastes precious worker threads and bandwidth. Instead:

1. **Direct-to-Storage Pre-Signed Upload:** Client requests an upload lease -> Upload Service returns a `60s` S3 pre-signed URL + `64-bit` **Snowflake ID** (`41 bits` timestamp + `13 bits` shard ID + `10 bits` sequence).
2. **Why Time-Sortable Snowflake IDs Matter:** Packing the creation timestamp into the top 41 bits means `post_id` orders chronologically across shards without a single auto-increment bottleneck—and allows **keyset cursor pagination** (`WHERE post_id < :last_seen_id LIMIT 20`) instead of broken `OFFSET` pagination.
3. **Async Transcoding DAG:** S3 triggers a Kafka event; workers strip GPS/camera EXIF metadata for privacy, generate `150px` thumb, `640px` feed, and `1080px` detail variants in WebP/AVIF, and mark the post `READY` before triggering fan-out.

```mermaid
sequenceDiagram
  participant C as Mobile Client
  participant U as Upload Service
  participant S3 as Raw Object Storage
  participant T as Transcoder Workers
  participant F as Fan-Out Service

  C->>U: POST /upload-intent (checksum, mime)
  U-->>C: Snowflake post_id + 60s Pre-Signed S3 URL
  C->>S3: Direct Multipart PUT (10 MB Photo)
  S3->>T: ObjectCreated Event (Kafka)
  T->>T: Strip EXIF + Render 150px / 640px / 1080px WebP
  T->>F: Mark Post READY -> Trigger Hybrid Fan-Out
```

---

## 4. Hybrid Fan-Out: Solving the Celebrity Bottleneck

Neither pure Push nor pure Pull works across the power-law distribution of social graphs.

```mermaid
flowchart LR
  Post["New Post Created by Author A"] --> Check{"Follower Count(A)?"}
  Check -->|"< 100K (99.9% of Users)"| Push["Fan-Out-on-Write (Push)"]
  Push -->|"Async Batched ZADD"| Followers["Pre-Materialized Follower Redis ZSETs"]
  Check -->|">= 100K (Celebrities)"| Skip["Skip Follower Push!"]
  Skip --> AuthorZSET["Write Only to Author A's Outbox ZSET"]

  Reader["User B Opens Feed"] --> ReadSelf["1. Read B's Pre-Materialized Redis ZSET"]
  Reader --> ReadCelebs["2. Pull Followed Celebrities' Outbox ZSETs"]
  ReadSelf --> KWay["K-Way Merge + ML Ranker"]
  ReadCelebs --> KWay
  KWay --> Output["Top-20 Hydrated Feed Items"]
```

| Strategy | Write Complexity | Read Complexity | Verdict |
| :--- | :--- | :--- | :--- |
| **Fan-Out-on-Write (Pure Push)** | `O(followers)` — catastrophic for `100M`-follower accounts (minutes of lag!) | `O(1)` — single Redis `ZREVRANGE` | Great for regular users; breaks on celebrities |
| **Fan-Out-on-Read (Pure Pull)** | `O(1)` — single insert | `O(following)` — joining `1,000+` user tables at read time | Too slow at `350K` read QPS |
| **Hybrid Fan-Out (Chosen)** | Bounded: capped at `100K` async pushes; `O(1)` for celebrities | `1` ZSET read + `~3–10` followed celebrity ZSET reads merged in memory | Sub-80ms feeds with zero fan-out storms |

### Feed Cache Sizing & Eviction Rules
- Store **only `8-byte` `post_id`s** (scored by timestamp) in Redis `ZSET`s, capped via `ZREMRANGEBYRANK` to the **latest 800 items** per active user (`~6.4 KB/user`).
- **Dormant User Optimization:** Skip pushing to followers who haven't opened the app in `> 30 days`. If a dormant user returns, reconstruct their feed once via a pull query from their followees and warm their Redis `ZSET`.

---

## 5. Hydration, Counters & Pagination

- **Two-Step Hydration:** The Feed Service resolves the top `20` `post_id`s first, then issues parallel `MGET` calls to a sharded Post Cache, User Profile Cache, and Engagement Counter Cache (likes/comments), assembling the final JSON payload while media bytes load directly from the nearest CDN edge.
- **Hot Like Counters (`Celebrity Posts`):** A viral photo receiving `50K likes/sec` will lock a single SQL row. Buffer likes in Redis `HINCRBY` shards (`likes:post_123#0..15`) and flush deltas asynchronously to the database every few seconds.
- **Cursor Pagination:** Pass `next_cursor = base64(last_post_id)`. Even if `50` new posts arrive while the user reads page 1, page 2 queries `< last_post_id` cleanly with zero duplicates.

---

## 6. Failure Modes & Tradeoffs

1. **Celebrity Unfollow / Mute:** Because celebrity posts are pulled at read time, unfollowing a celebrity removes their posts from the feed **immediately** without scanning millions of caches. For pushed normal-user posts, filter stale/blocked authors during the hydration/visibility pass rather than scrubbing every Redis list synchronously.
2. **Redis Shard Loss (Cold Feed Cache):** If a Redis feed shard crashes, fall back to a bounded **pull-from-DB** query over the user's `following` list (limited to the last 48 hours) and repopulate the ZSET asynchronously.
3. **Upload-to-Publish Race:** Never emit the `post.created` fan-out event until the transcoder confirms at least the primary feed resolution exists in origin storage; otherwise followers open blank grey placeholders.
