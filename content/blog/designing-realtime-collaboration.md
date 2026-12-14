---
title: "System Design: Real-Time Collaborative Editing (Docs & Figma)"
date: "2026-12"
publishedIso: "2026-12-09"
readingTime: "13 min"
abstract: "Architecting multiplayer real-time collaboration for 100M+ documents: sticky document-sharded WebSockets, Operational Transformation vs. CRDTs (RGA/Yjs), ephemeral cursor channels, tombstone GC, and offline delta reconciliation."
tags: ["System Design", "Real-Time Collaboration", "CRDT", "Operational Transformation"]
---

Building Google Docs or Figma is fundamentally harder than building a chat app. In chat, messages only append to the end; in collaborative editing, two offline users can simultaneously insert characters, delete overlapping ranges, and toggle bold formatting at the **exact same offset**—and when they reconnect, every replica must converge to the **exact same document state** without losing keystrokes or freezing the UI.

## 1. Requirements & Scale Envelope

### Functional Requirements
- **Sub-50ms Live Editing:** Keystrokes, selections, and canvas object moves broadcast immediately to all active collaborators on a document.
- **Conflict-Free Convergence:** Concurrent edits (including offline edits replaying minutes later) must converge deterministically across all clients (**Strong Eventual Consistency**).
- **Live Presence & Cursors:** Show colored collaborator cursors, selections, and active-user lists without polluting permanent undo/version history.
- **Version History & Snapshots:** Instant load on open plus time-travel revision snapshots.

### Back-of-the-Envelope Scale Math

| Dimension | Estimate | Architectural Impact |
| :--- | :--- | :--- |
| **Users & Docs** | `50M` DAU, `100M+` active docs | Object storage snapshots + hot partitioned op-logs |
| **Concurrent Editors** | Up to `1,000` editors on 1 viral doc (`~10–50` ops/sec/doc) | Sticky document-pinned WebSocket servers (`1 doc -> 1 owning coordinator`) |
| **Global WebSockets** | `~20M` concurrent WebSocket connections | Stateful WS gateway fleet (`~200K` conns/node × `100` nodes) |
| **Op-Log Growth** | `50M` DAU × `2,000` ops/day × `50B` = `~5 TB/day` | Periodic **snapshot compaction** (every `500` ops) + truncate old raw deltas |
| **Presence Traffic** | Cursor moves at `20 Hz` × `50` editors | **Ephemeral pub/sub only**—never write cursor coordinates to disk! |

---

## 2. End-to-End Architecture (Document-Pinned Routing)

Unlike stateless REST APIs, collaborative editing thrives on **session affinity**: routing every editor of `doc_99` to the **same Document Coordinator** keeps conflict ordering in RAM and eliminates distributed lock round-trips per keystroke.

```mermaid
flowchart TB
  C1["Editor A (WebSocket)"] --> Edge["L4 Load Balancer / Consistent Hash Router"]
  C2["Editor B (WebSocket)"] --> Edge
  Edge -->|"Sticky by doc_id"| GW["WebSocket Gateway Fleet"]

  subgraph DocSession["Owning Document Coordinator (doc_99)"]
    GW <-->|"Ops Stream"| Coord["Document Session Actor (In-Memory State + Sequence)"]
    GW <-->|"Cursor / Selection (Ephemeral)"| Presence["Presence Broadcaster (No Persistence)"]
    Coord -->|"Flush Batch / WAL"| OpLog[("Append-Only Op-Log (Redis Stream / Kafka)")]
  end

  OpLog --> Compactor["Snapshot Compactor (Every 500 Ops)"]
  Compactor --> SnapDB[("Snapshot Blob Store (S3) + Metadata SQL")]
  Coord -->|"On Cold Open: Load Latest Snapshot + Tail Ops"| SnapDB
```

---

## 3. Concurrency Control: OT vs. CRDTs

Every multiplayer system design hinges on choosing between **Operational Transformation (OT)** (used by Google Docs) and **Conflict-Free Replicated Data Types (CRDTs)** (used by Figma, Linear, and Yjs/Automerge).

```mermaid
sequenceDiagram
  participant A as Client A (State: "ac")
  participant S as Central Server (OT Coordinator)
  participant B as Client B (State: "ac")

  Note over A,B: Concurrent edits at revision r=1
  A->>S: Insert('b', pos=1, base_rev=1)
  B->>S: Delete(pos=1, base_rev=1) ['c']
  Note over S: Server orders A first -> rev=2 ("abc")
  S-->>A: ACK rev=2
  S-->>B: Broadcast Op(A): Insert('b', pos=1)
  Note over S: Transforms B's Delete(pos=1) against A's Insert(pos=1)<br/>Shifted pos = 1 + 1 = 2!
  S-->>A: Transformed Op(B'): Delete(pos=2) -> "ab"
  S-->>B: ACK rev=3 -> "ab" (Converged!)
```

| Dimension | Operational Transformation (OT) | CRDTs (RGA / Yjs / Fractional Index) |
| :--- | :--- | :--- |
| **Ordering Authority** | Requires a **central server** to assign global canonical revision numbers (`rev = 1, 2, 3...`) | **Decentralized / Peer-to-Peer capable**—each character has a globally unique causal ID `(client_id, Lamport_clock)` |
| **Correctness Complexity** | Notoriously hard to prove without a central server (`TP2` puzzle); clean when central server orders ops | Mathematically guaranteed convergence regardless of op arrival order |
| **Metadata / RAM Overhead** | Tiny (`1 byte/char` in document + compact op offsets) | Higher (`~16–32 bytes/char` for causal IDs + **tombstones** for deleted chars) |
| **Offline & Local-First** | Struggles if offline edits diverge for hours across deep branches | **Excels offline**—merge local vector clocks seamlessly on reconnect |
| **Real-World Choice** | **Google Docs** (centralized cloud doc server, ultra-long prose docs) | **Figma** (object-property LWW + fractional indexing) & **Yjs / Notion** (rich offline sync) |

### How Rich-Text CRDTs Avoid Character Interleaving
In a simple CRDT, if Alice types `"cat"` and Bob concurrently types `"dog"` at position 0, naive timestamp ordering interleaves them into `"cdaotg"`. Production text CRDTs (**RGA / YATA / Yjs**) store `(origin_left_id, origin_right_id)` and tie-break by `client_id` so contiguous runs from one author stay grouped cleanly as `"catdog"` or `"dogcat"`.

For **Figma-style 2D canvases**, you don't even need a sequence CRDT—each shape property (`x`, `y`, `fill`, `width`) is a **Last-Write-Wins (LWW) Register** tagged with `(Lamport_ts, client_id)`, while layer z-ordering uses **Fractional Indexing** (`"a0"`, `"a1"`, midpoint `"a0V"`)!

---

## 4. Offline Sync, Snapshotting & Tombstone Garbage Collection

```mermaid
flowchart LR
  Offline["Client Offline (Edits Queued in IndexedDB)"] -->|"Reconnects with last_rev / StateVector"| Coord["Document Coordinator"]
  Coord -->|"Computes Missing Delta Ops"| Offline
  Offline -->|"Pushes Local Unacked Ops"| Coord
  Coord -->|"OT Transform or CRDT Merge"| Converged["Converged State Broadcast to Room"]
```

### Critical Storage & Memory Optimizations
1. **Snapshot + Tail Op-Log Compaction:** Never replay `500,000` character operations from day one when someone opens a 20-page document. Every `500` ops (or `60s` idle), a background Compactor folds the tail ops into an immutable binary snapshot in S3 (`doc_99/v4200.snap`). Cold opens fetch **1 snapshot + at most ~500 tail ops** in `< 40 ms`.
2. **Tombstone Garbage Collection (CRDTs):** Deleted characters in a CRDT cannot simply be removed from memory while offline clients might still reference their IDs as `origin_left`. Use an **epoch-barrier GC**: only physically prune tombstones older than revision `R` once all known active/offline replicas have synced past `R` (or flatten tombstones into a new base snapshot when forcing a major sync).
3. **Client-Side Local-Echo + Single-Flight Buffer:** Apply the user's own keystroke **optimistically in `0 ms`** locally while keeping **at most 1 in-flight unacknowledged op batch** on the wire (`inflight` + `pending_buffer`), coalescing rapid typing into compact bursts instead of spamming `100` tiny WebSocket frames per second.

---

## 5. Failure Modes & Production Safeguards

1. **Document Coordinator Node Crash (`Split-Brain`):**
   - *Failure:* The gateway/actor holding `doc_99` crashes mid-session, leaving half the clients connected elsewhere.
   - *Mitigation:* Use a **lease-based shard coordinator** (etcd / Redis lease with `10s` TTL). The new owning actor hydrates strictly from the latest S3 snapshot + durable Kafka/Redis op-log offset (`monotonic seq_id`) before accepting new WebSocket upgrades, rejecting stale-lease writes via fencing tokens.
2. **Presence Storm on 1,000-Viewer Docs:**
   - *Failure:* `1,000` users moving their mice at `30 Hz` triggers `1,000 × 1,000 × 30 = 30M` WebSocket messages/sec (`O(N^2)` broadcast fan-out!).
   - *Mitigation:* Throttle cursor broadcasts per sender to `10 Hz`, cap active visible cursors on-screen to the top `20` recently active editors, and coalesce all presence frames into a single `100ms` tick per room.
3. **Malicious / Corrupted Op Payloads:**
   - *Failure:* A buggy client sends an out-of-bounds delete (`pos: 999999`) crashing sibling clients.
   - *Mitigation:* Validate every op's bounds, permissions (`READ` vs `EDIT`), and schema at the Document Coordinator **before** appending to the op-log or broadcasting to peers.
