---
title: "System Design: Amazon E-Commerce at Flash-Sale Scale"
date: "2026-12"
publishedIso: "2026-12-13"
readingTime: "13 min"
abstract: "Architecting an e-commerce platform for 300M+ users and 500M+ SKUs: polyglot catalog/cart storage, zero-oversell inventory reservations, Saga checkout orchestration, and Prime Day hot-SKU mitigation."
tags: ["System Design", "Amazon", "E-Commerce", "Distributed Transactions"]
---

An e-commerce marketplace like Amazon has two diametrically opposed workloads sharing one user journey: **massive read-heavy browsing** (`500M+` SKUs, relaxed eventual consistency, sub-100ms search and product pages) and **ultra-strict transactional checkout** (zero double-charges, zero overselling, idempotent payment capture, and multi-warehouse fulfillment).

Designing both with one monolithic SQL database fails immediately on Prime Day. Designing them with clean domain boundaries—**CQRS + polyglot storage + Saga-coordinated checkout**—keeps browsing blazingly fast while guaranteeing financial and inventory invariants.

## 1. Requirements & Scale Envelope

### Functional Requirements
- **Catalog & Faceted Search:** Filter `500M+` products by brand, price, Prime eligibility, rating, and warehouse availability.
- **Persistent Cart:** Survive browser reloads, cross-device logins, and guest-to-authenticated cart merges.
- **Checkout & Zero-Oversell Inventory:** Atomically reserve stock across multi-item carts, capture payment once, and trigger warehouse fulfillment.
- **Order Tracking & Fulfillment:** Support split shipments when items ship from different regional fulfillment centers.

### Back-of-the-Envelope Scale Math

| Dimension | Estimate | Architectural Impact |
| :--- | :--- | :--- |
| **Users & Catalog** | `300M` active users (`100M` DAU), `500M` SKUs | Multi-region CDN + OpenSearch/Elasticsearch index shards |
| **Browse Read QPS** | `~10M` page/API reads/min avg (`~500K+` peak QPS) | Edge caching + read-only catalog replicas + precomputed price/stock flags |
| **Checkout TPS** | `~10K` TPS avg (`~100K+` TPS Prime Day burst) | Sharded inventory partitions + async Saga queue + virtual waiting room |
| **Catalog Storage** | `500M` SKUs × `10 KB` metadata = `~5 TB` (+ PB media) | Document store / S3 + CDN for images; inverted index for search |
| **Order Growth** | `50M` orders/day × `2 KB` = `~100 GB/day` (`~36 TB/yr`) | Partitioned order ledger (`user_id` + `created_at` range) |

---

## 2. End-to-End Architecture

```mermaid
flowchart TB
  Client["Web / Mobile Clients"] --> CDN["CDN + Edge WAF (Static PDP + Media)"]
  CDN --> APIGW["API Gateway (Auth, Rate Limit, Idempotency)"]

  subgraph BrowsePath["High-Throughput Read Path"]
    APIGW --> SearchSvc["Search Service (OpenSearch / Elasticsearch)"]
    APIGW --> CatalogSvc["Catalog Service + Redis Cache"]
    CatalogSvc --> CatalogDB["Document Store (Product Specs, Sellers)"]
    APIGW --> CartSvc["Cart Service"]
    CartSvc --> CartDB["DynamoDB / Cassandra (user_id partition)"]
  end

  subgraph CheckoutPath["Strongly Consistent Transactional Path"]
    APIGW --> OrderSvc["Order Orchestrator (Saga)"]
    OrderSvc --> InvSvc["Inventory Service (Soft Reserve TTL)"]
    InvSvc --> InvDB["Sharded SQL / Spanner (available, reserved)"]
    OrderSvc --> PaySvc["Payment Service (PSP + Idempotency Key)"]
    PaySvc --> PayLedger["Double-Entry Payment Ledger"]
    OrderSvc --> Outbox["Transactional Outbox -> Kafka"]
  end

  Outbox --> Fulfillment["Warehouse Routing & Shipment"]
  Outbox --> SearchIndexer["Async Stock / Price Index Updater"]
  SearchIndexer --> SearchSvc
```

---

## 3. Polyglot Storage & Data Model

Using one database engine for every service forces painful compromises. Instead, match storage semantics to access patterns:

| Domain | Storage Engine | Consistency | Primary Key / Sharding |
| :--- | :--- | :--- | :--- |
| **Product Catalog** | Document DB + OpenSearch | Eventual (`< 5s` lag) | `sku_id` (plus inverted index on attributes) |
| **Shopping Cart** | DynamoDB / Cassandra | Tunable / Last-write-wins per item | `PK = user_id` (or `anon_session_id`), `SK = sku_id` |
| **Inventory** | Sharded Postgres / Spanner | **Strict ACID** | `PK = (warehouse_id, sku_id)` |
| **Orders & Ledger** | Partitioned RDBMS | **Strict ACID** | `PK = order_id`, indexed by `(user_id, created_at)` |

### Why Cart Uses NoSQL (DynamoDB) While Inventory Uses ACID SQL
- Carts tolerate eventual consistency and prioritize **99.999% write availability**—an "Add to Cart" failure kills conversion immediately.
- Inventory cannot tolerate lost updates (`available = available - 1`). Even if a user adds a scarce GPU to their cart, inventory is **not** decremented until checkout starts, preventing cart-hoarding bots from locking stock for free.

---

## 4. Checkout Saga & Zero-Oversell Reservations

Distributed two-phase commit (`2PC`) across Inventory, Payment, and Fulfillment locks rows across network hops and stalls if an external PSP (Stripe/Razorpay) takes 2 seconds. Instead, use an **Orchestrated Saga with TTL Soft Reservations + Idempotency Keys**.

```mermaid
sequenceDiagram
  participant U as User
  participant O as Order Orchestrator
  participant I as Inventory DB
  participant P as Payment Service (PSP)
  participant K as Kafka (Outbox)

  U->>O: POST /checkout (idempotency_key = K1)
  O->>O: Insert Order (PENDING) + Check K1
  O->>I: Reserve Stock (TTL = 10 min)
  alt Insufficient Stock
    I-->>O: 409 OUT_OF_STOCK
    O-->>U: Fail Fast (No Charge)
  else Reserved
    I-->>O: Reservation ID (R1)
    O->>P: Authorize & Capture (key = K1)
    alt Payment Declined / Timeout
      P-->>O: FAILED
      O->>I: Compensate: Release R1
      O->>O: Mark Order FAILED
      O-->>U: Payment Failed (Stock Restored)
    else Payment Captured
      P-->>O: CAPTURED
      O->>I: Commit R1 (Decrement On-Hand)
      O->>K: Outbox Publish ORDER_CONFIRMED
      O-->>U: 201 Order Confirmed
    end
  end
```

### Critical Correctness Invariants
1. **Atomic Conditional Update (`No Oversell`):**
   Inventory reserves stock with a single atomic statement:
   `UPDATE inventory SET available = available - :qty, reserved = reserved + :qty WHERE sku_id = :id AND warehouse_id = :wh AND available >= :qty;`
   If `rows_affected == 0`, stock is exhausted—zero read-then-write race conditions.
2. **Zombie Reservation Reaper:**
   Every soft reservation writes an `expires_at = now() + 10m` record to a delayed timer queue. If the user abandons the payment screen or the orchestrator crashes mid-Saga, the sweeper atomically moves `reserved` back to `available`.
3. **End-to-End Idempotency + Transactional Outbox:**
   Every checkout generates a client-side UUID `idempotency_key`. The Order Service records it inside the same ACID transaction as the `ORDER_CONFIRMED` row and writes the Kafka event into an `outbox` table—eliminating dual-write split-brain between DB commits and event publishing.

---

## 5. Flash-Sale & Hot-SKU Thundering Herd

During a 10,000-unit sneaker or GPU drop, `500K` concurrent requests hit **one single `(warehouse_id, sku_id)` row**, turning row-level locking into a deadlock pileup.

```mermaid
flowchart LR
  Drop["500K Flash-Sale Requests"] --> Gate["Virtual Waiting Room / Token Bucket"]
  Gate -->|"Admitted Batches"| Router["Sharded Inventory Router"]
  Router --> S1["SKU Shard 1 (1,000 units)"]
  Router --> S2["SKU Shard 2 (1,000 units)"]
  Router --> S10["SKU Shard 10 (1,000 units)"]
  S1 -->|"Atomic Decrement"| Ledger["Order & Fulfillment"]
```

### How to Survive a Hot SKU
- **Split-Counter Inventory Sharding:** Pre-partition hot-drop SKUs across `K` sub-buckets (`sku_123#0` .. `sku_123#9`, each holding `total / 10` units). Checkout routes to `hash(user_id) % K`, cutting row lock contention by **10x** (with fallback spillover to sibling buckets when one bucket empties).
- **Edge Stock Gate:** Keep an approximate Redis counter in front of the checkout orchestrator. Once `approx_stock <= 0`, reject surplus traffic at the edge in `< 2 ms` instead of hammering the ACID inventory database.
- **Multi-Warehouse Fulfillment Optimizer:** After payment capture, an async solver selects the warehouse(s) minimizing `(shipping_cost + SLA_delay + split_shipment_penalty)` rather than locking all warehouses at checkout time.

---

## 6. Failure Modes & Tradeoffs

- **Stale Search Availability:** Because OpenSearch updates asynchronously from Kafka (`1–5s` lag), a product page may show `"In Stock"` for an item that just sold out. Checkout's ACID reservation is the authoritative source of truth and fails cleanly with `"Item no longer available"` before touching the card.
- **PSP Timeout Ambiguity:** If a payment gateway times out after `5s`, never immediately release inventory and tell the user to retry with a new key—the charge might have succeeded upstream. Mark the order `PAYMENT_PENDING`, trigger an async reconciliation poller with the exact same `idempotency_key`, and resolve deterministically.
- **Database Hot Partitioning:** Partitioning `orders` solely by `created_at` creates a write hotspot on today's partition. Use a composite shard key (`hash(user_id) % 64` + monthly sub-partitions) to keep writes uniform across nodes.
