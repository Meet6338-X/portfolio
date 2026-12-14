---
title: "System Design: Proximity Search & Geospatial Indexing"
date: "2026-12"
publishedIso: "2026-12-10"
readingTime: "12 min"
abstract: "Architecting sub-100ms radius and k-NN geospatial search for 200M+ POIs and moving entities: Geohash 8-neighbor queries, QuadTrees, Google S2 Hilbert curves, write-buffered driver telemetry, and adaptive radius expansion."
tags: ["System Design", "Geospatial", "Proximity Search", "Distributed Systems"]
---

Proximity search powers Yelp ("coffee within 2km"), Uber ("nearest 10 drivers right now"), and DoorDash ("open kitchens delivering under 25 minutes"). Plain SQL bounding boxes (`WHERE lat BETWEEN ... AND lng BETWEEN ...`) force two independent B-tree range scans and merge millions of candidate rows under heavy load.

To hit `p99 < 100 ms` across `200M+` places or `10M+` moving vehicles, you must linearize 2D coordinates `(lat, lng)` into **1D spatial keys** or **hierarchical space-partitioning trees**—while separating **mostly-static business search** from **high-churn live location telemetry**.

## 1. Requirements & Scale Envelope

### Functional Requirements
- **Radius & K-NN Search:** Return businesses/drivers within `R` km (`0.5 km` to `50 km`) sorted by exact Haversine/great-circle distance and business filters (`open_now`, `rating >= 4.0`).
- **Dynamic Density Handling:** Return results in `< 50 ms` in dense Manhattan (`10,000 POIs/km²`) *and* sparse rural highways without returning empty screens or scanning the whole country.
- **Live Entity Updates (Uber / Delivery Mode):** Ingest GPS pings every `3–5s` for millions of active couriers/drivers without thrashing read indexes.

### Back-of-the-Envelope Scale Math

| Dimension | Static POIs (Yelp / Maps) | Moving Entities (Uber / Fleet) | Architectural Impact |
| :--- | :--- | :--- | :--- |
| **Entity Count** | `200M` businesses | `5M` active drivers (`20M` total) | Entire index fits comfortably in RAM across a small cluster |
| **Search QPS** | `~50K` QPS (`~125K` peak) | `~100K` dispatch/ETA QPS | Read-replicated in-memory spatial grid (`Redis GEO` / `QuadTree`) |
| **Write / Update QPS** | `~100` edits/sec | `5M / 4s` = **`1.25M` GPS pings/sec** | Static index: rebuild asynchronously. Live: in-memory cell updates + batch DB flush |
| **Index RAM Footprint** | `200M × (8B id + 16B coords)` ≈ `4.8 GB` (+ tree overhead `~12 GB`) | `5M × 32B` ≈ `160 MB` | Single-machine RAM or 4-shard QuadTree holds the entire global spatial index! |

---

## 2. End-to-End Architecture

```mermaid
flowchart TB
  Client["Mobile / Web Client"] --> APIGW["API Gateway"]

  subgraph SearchPath["Read Path: Proximity Query (< 80ms p99)"]
    APIGW --> GeoSvc["Spatial Search Service"]
    GeoSvc -->|"1. Expand Center + 8 Neighbor Cells"| SpatialIdx["In-Memory Spatial Index (QuadTree / S2 / Redis GEO)"]
    SpatialIdx -->|"2. Candidate IDs (Over-fetched)"| GeoSvc
    GeoSvc -->|"3. Exact Haversine Filter + Rank"| GeoSvc
    GeoSvc -->|"4. MGET Hydrate Metadata"| MetaCache["Redis POI Cache (Name, Rating, Hours)"]
    MetaCache --> POI_DB[("Sharded POI DB (PostGIS / DynamoDB)")]
  end

  subgraph IngestionPath["Dual Write Path"]
    Admin["Merchant Edits (Low QPS)"] --> POI_DB
    POI_DB -->|"CDC / Kafka"| IndexBuilder["Spatial Index Sync"]
    Driver["Active Drivers (1.25M pings/sec)"] --> LocIngest["Location Ingest Service"]
    LocIngest -->|"Update Hot Cell in RAM"| SpatialIdx
    LocIngest -->|"Sampled Batch Every 30s"| TripLog[("Time-Series / Object Store")]
  end
```

---

## 3. Spatial Indexing Tradeoffs: Geohash vs. QuadTree vs. S2

Choosing the right spatial index depends on whether your workload is **uniformly keyed in Redis**, **skewed by urban density**, or **requiring exact polygon containment**.

```mermaid
flowchart LR
  Query["(lat, lng, radius = 2km)"] --> Choice{"Index Choice"}
  Choice -->|"Simple KV / Redis GEO"| GH["Geohash Prefix (Precision 6 ≈ 1.2km x 0.6km)"]
  GH --> GHQuery["Query Center + 8 Adjacent Cells (Fixes Boundary Edge Case)"]
  Choice -->|"Skewed Urban Density"| QT["Adaptive QuadTree (Max 100 POIs / Leaf)"]
  QT --> QTQuery["Walk Leaf + Sibling Quadrants (Manhattan Splits Deep, Desert Stays Shallow)"]
  Choice -->|"Google S2 / Uber H3"| S2["Hilbert Curve Cell IDs (64-bit uint64)"]
  S2 --> S2Query["Contiguous Cell Ranges via B-Tree / RocksDB"]
```

| Index | How It Partitions | Handling Skew (Manhattan vs. Desert) | Boundary Edge Case | Best For |
| :--- | :--- | :--- | :--- | :--- |
| **Geohash** | Z-order curve interleaving lat/lng bits into Base32 strings | Fixed grid size; Manhattan cells hold `10,000+` POIs | Two points `10m` apart across a meridian have **completely different prefixes**—must query `9` cells (`center + 8 neighbors`) | Simple Redis `GEO` / KV prefix lookups |
| **QuadTree** | Recursively splits 2D space into 4 quadrants when leaf count `> 100` | **Naturally adaptive**: dense cities split 12+ levels deep; oceans stay 1 node | Must traverse neighbor pointers or parent nodes near cell borders | Read-heavy static POIs (`~12 GB` RAM total!) |
| **Google S2 / H3** | Projects sphere onto cube (S2) or hexagons (H3) along a Hilbert curve | Multi-resolution cell hierarchy (`uint64` range scans) | Hexagons (H3) have **uniform distance** to all 6 neighbors (no diagonal corner distortion!) | Ride-sharing surge pricing & global maps |

### Why Geohash Needs the 8-Neighbor Rule
Because a Z-order curve has sudden spatial jumps, a user standing `5 meters` inside cell `9q8yyk` looking `500 meters` east might cross into `9q8yym` whose common prefix collapses. Always compute the **center cell plus all 8 surrounding neighbor cells** at the precision matching `radius`, union the candidate IDs, and run exact **Haversine distance filtering** in memory.

---

## 4. Handling Moving Drivers at 1.25M Pings/Sec

Updating a persistent QuadTree on disk `1.25M` times per second causes constant lock contention and node rebalancing storms. Instead:

```mermaid
sequenceDiagram
  participant D as Driver App
  participant L as Location Ingest
  participant R as Sharded Spatial Grid (RAM)
  participant T as Cold Trip Store

  D->>L: Heartbeat (driver_id, lat, lng, ts)
  L->>L: Check Cell Change (prev_s2_cell == curr_s2_cell?)
  alt Same Cell (< 100m moved)
    L->>R: Lightweight Coordinate Update + Refresh TTL (15s)
  else Crossed Cell Boundary
    L->>R: Atomic SREM(old_cell, driver_id) + SADD(new_cell, driver_id)
  end
  L-->>T: Async Sampled Append (every 30s for trip audit/ETA)
```

1. **Cell-Change Suppression:** If a driver moving at city speed stays inside the same `~300m` S2 cell across consecutive 4-second pings, only update their `(lat, lng)` tuple and `TTL` in place—avoiding expensive index structural moves.
2. **TTL-Based Ghost Driver Eviction:** Store active drivers with a `15s` Redis/in-memory TTL. If a driver loses cell signal or force-quits the app without logging off, they automatically disappear from dispatch search within `15s`—zero stale-driver phantom dispatches.
3. **Regional Sharding:** Shard spatial indexes by **metropolitan region / top-level S2 cell** (`San Francisco`, `Pune`, `London`). Every proximity query hits **1 regional shard** instead of fanning out globally.

---

## 5. Sparse Regions, Density Skew & Failure Modes

- **Adaptive Radius Expansion:** If a user searches `"EV charger within 2 km"` on a rural highway and gets `< 5` hits, don't force another round-trip. In a QuadTree, simply step up one parent quadrant (`2 km -> 8 km -> 25 km`) in memory in `< 2 ms` until `K` results are gathered.
- **Static QuadTree Rebuilding (`Zero-Downtime Swap`):** Static business POIs rarely move (`~100` edits/sec). Keep an active read-only QuadTree in RAM serving `50K` QPS lock-free; stream merchant updates into a **shadow copy** (or small delta overlay) and atomically swap pointers every `5 minutes` (or serialize snapshots to S3 so new replicas boot in `< 10 seconds`).
- **Two-Stage Filtering (`Geo First vs. Attribute First`):**
  - *Narrow radius (`500m`, 40 candidates):* Filter spatially first, then check `is_open` and `category` in memory.
  - *Wide radius (`50km` in Tokyo, 200K candidates):* Never pull 200K IDs into memory—use a composite index (e.g., Elasticsearch `geo_point` + inverted term filter on `category:vegan`) so rare attribute filters prune the search space first.
