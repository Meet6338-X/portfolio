---
title: "System Design: Temporal & Durable Execution Engines"
date: "2026-12"
publishedIso: "2026-12-11"
readingTime: "14 min"
abstract: "Deep dive into durable execution engines like Temporal (inspired by HelloInterview): History Service shards, Transfer & Timer queues, Matching Service task queues, Sticky Worker caches, deterministic replay, and Visibility indexing."
tags: ["System Design", "Temporal", "Durable Execution", "Distributed Systems"]
---

Traditional microservices glue multi-step business flows together with cron jobs, dead-letter queues, retry wrappers, and custom status tables (`PENDING`, `STEP_2_FAILED`, `RETRYING`). When a process crashes halfway through a 30-day subscription renewal or a multi-step booking Saga, state reconstruction becomes fragile boilerplate.

**Durable Execution (Temporal)** turns long-running, failure-prone workflows into ordinary code that **appears to run forever in memory—even across worker crashes, network partitions, and multi-week `sleep()` calls**. Under the hood, Temporal achieves this by separating **state durability** (History Service), **task dispatch** (Matching Service), and **user code execution** (external Workers).

## 1. Core Guarantees & Requirements

### Functional Requirements
- **Durable State & Deterministic Replay:** Every local variable, loop counter, and branch survives worker restarts without manual state-machine serialization.
- **Activities with Automatic Retries:** Non-deterministic side effects (HTTP calls, payments, emails) run inside Activities with exponential backoff, heartbeats, and schedule-to-close timeouts.
- **Durable Timers & Signals:** Support `workflow.sleep("30 days")` and external webhooks (`Signals`) arriving weeks later.
- **Searchable Visibility:** Query running, failed, or timed-out workflows by custom attributes (`customer_id`, `order_status`).

### Scale & Latency Targets

| Metric | Target | Design Driver |
| :--- | :--- | :--- |
| **Concurrent Open Workflows** | `100M+` active workflows | History DB sharded into `4,096–16,384` virtual shards |
| **State Transitions / sec** | `100K+` events/sec | Append-only event history + single-writer shard ownership |
| **Task Dispatch Latency** | `< 50 ms` p99 | In-memory Matching Service partitions + long-poll gRPC workers |
| **Timer Precision** | Sub-second at millions of timers | Time-bucketed Timer Queue + persistent lookahead window |

---

## 2. Cluster Architecture (HelloInterview / Temporal Core)

A Temporal cluster does **not** execute your application code. Instead, four decoupled internal services coordinate state and dispatch tasks to **your external application Workers** via long-polling gRPC.

```mermaid
flowchart TB
  Client["Client SDK / API Caller"] --> FE["Frontend Service (Stateless Auth, Rate Limit, Router)"]
  Workers["External Application Workers (Your Code)"] <-->|"Long-Poll gRPC"| FE

  subgraph TemporalCluster["Temporal Server Cluster"]
    FE --> History["History Service (Sharded Single-Writer State)"]
    FE --> Matching["Matching Service (Task Queue Broker)"]
    FE --> Vis["Visibility Query API"]

    History -->|"Transactional Append"| HistDB[("History & Mutable State DB")]
    History -->|"Transfer Queue"| Matching
    History -->|"Timer Queue"| History
    History -->|"Async Visibility Queue"| Kafka["Visibility Pipeline"]
    Kafka --> ES[("Elasticsearch / OpenSearch")]
    Vis --> ES
  end
```

### The Four Pillars Explained
1. **Frontend Service:** Stateless gateway handling mTLS/auth, schema validation, rate limiting, and routing calls by `hash(namespace, workflow_id)` to the owning History shard.
2. **History Service (The Brain):** Owns the **Event History** (append-only log) and **Mutable State** (current snapshot) for every workflow execution. Sharded via consistent hashing (`Ringpop`) so **one shard owns a given `workflow_id` at a time**—guaranteeing linearizable state transitions with optimistic concurrency (`CAS` on `next_event_id`).
3. **Matching Service (The Broker):** Manages **Task Queues** (partitioned FIFO queues holding `Workflow Tasks` and `Activity Tasks`). Workers long-poll Matching via Frontend; Matching pairs waiting tasks with idle workers without touching workflow state.
4. **External Workers:** Your actual microservices running the SDK. Workers execute deterministic **Workflow code** (replaying decisions) and non-deterministic **Activity code** (calling Stripe, sending emails), then report completions back to History.

---

## 3. Lifecycle of a Workflow Step: Transfer & Timer Queues

How does Temporal ensure a task is *never lost* between writing `WorkflowExecutionStarted` to the database and pushing a task onto Matching?

It uses **transactional internal queues inside the History Service**—specifically the **Transfer Queue** and the **Timer Queue**—written in the **exact same ACID database transaction** as the history event.

```mermaid
sequenceDiagram
  participant C as Client
  participant H as History Shard (DB + Queues)
  participant M as Matching Service
  participant W as External Worker

  C->>H: StartWorkflow(order-42)
  Note over H: Single ACID Tx:<br/>1. Append WorkflowExecutionStarted<br/>2. Write TransferTask (Schedule WorkflowTask)<br/>3. Write TimerTask (WorkflowTimeout)
  H-->>C: Accepted (run_id)

  H->>M: Transfer Queue Processor dispatches WorkflowTask
  W->>M: Long-Poll TaskQueue ("orders")
  M-->>W: Deliver WorkflowTask + Event History
  W->>W: Run Workflow Code -> Requests Activity(ChargeCard)
  W-->>H: RespondWorkflowTaskCompleted(ScheduleActivity)

  Note over H: ACID Tx:<br/>Append ActivityTaskScheduled<br/>+ TransferTask(ChargeCard)<br/>+ TimerTask(ActivityTimeout)
  H->>M: Transfer Queue pushes ActivityTask
  M-->>W: Worker executes ChargeCard()
  W-->>H: RespondActivityTaskCompleted(receipt_99)
  Note over H: Append ActivityTaskCompleted<br/>+ Enqueue next WorkflowTask
```

### Why Internal Transfer & Timer Queues Are Non-Negotiable
- **No Dual-Write Bugs:** If History wrote to SQL and then tried to call Matching over RPC, a crash between those two lines would leave the workflow permanently stuck. Writing the `TransferTask` inside the **same DB transaction** guarantees the background Transfer Processor will reliably push the task to Matching—even if the History node crashes 1ms later.
- **Durable `sleep(30 days)` (`Timer Queue`):** A workflow calling `sleep("30 days")` holds **zero threads and zero RAM** on your workers. History writes a `TimerTask` indexed by `visibility_timestamp = now + 30 days` and drops the workflow from memory. When the Timer Queue cursor reaches that timestamp 30 days later, it fires `TimerFired` and wakes the workflow up on any healthy worker.

---

## 4. Deterministic Replay & Sticky Execution Cache

When a worker crashes mid-workflow and a new worker picks up the next `WorkflowTask`, how does it restore local variables?

```mermaid
flowchart LR
  EventLog["Event History: [Started, Activity1Done(res=A), TimerFired]"] --> Replay["SDK Replay Engine"]
  Code["Workflow Code"] -->|"Runs from line 1"| Replay
  Replay -->|"Sees Activity1 already in log -> Injects res=A immediately"| NextStep["Executes Next Unrecorded Line!"]
```

- **Deterministic Replay Rule:** Workflow code must be deterministic (never call `Math.random()`, `Date.now()`, or raw `fetch()` directly inside workflow logic—always wrap side effects in **Activities** or Temporal's deterministic SDK helpers). During replay, when workflow code hits `await chargeCard()`, the SDK sees `ActivityTaskCompleted(receipt_99)` at that position in the Event History and **returns `receipt_99` instantly without re-charging the card**.
- **Sticky Task Queues (Avoiding Full Replay on Every Step):** Replaying 5,000 events over the network on every single step would burn CPU and bandwidth. Temporal solves this with **Sticky Execution**: after Worker W1 processes a `WorkflowTask`, it caches the workflow's coroutine/state in RAM and tells History *"send future tasks for `order-42` to my private Sticky Queue `worker-W1-sticky` first."*
  - If W1 is alive, History only sends the **latest 1–2 delta events** (`O(1)` latency!).
  - If W1 dies or misses a short `sticky_schedule_to_start_timeout` (`~5s`), History automatically falls back to the **normal shared Task Queue**, and another worker replays the full Event History from scratch seamlessly.

---

## 5. Orchestration Tradeoffs: Queues vs. Step Functions vs. Temporal

| Approach | State Durability | Long Timers (`30d+`) | Business Logic Authoring | Best For |
| :--- | :--- | :--- | :--- | :--- |
| **Raw Queues (SQS/Kafka + DB)** | Manual state columns + outbox tables | Cron polling sweeps | Scattered across consumers | Simple 1–2 hop async pipelines |
| **JSON State Machines (Step Functions)** | Managed service state | Built-in wait states | Verbose YAML/JSON DSL | Glueing serverless AWS lambdas |
| **Durable Execution (Temporal)** | Append-only Event History + CAS | Timer Queue (`0` worker RAM) | Standard TypeScript/Go/Python code | Complex Sagas, AI agent runs, billing |

---

## 6. Failure Modes, Guardrails & Production Tradeoffs

1. **History Event Bloat (`Infinite Loops`):**
   - *Failure:* A polling workflow loops forever, growing its Event History past `50,000` events (`50+ MB`), making replay slow and bloating the History DB.
   - *Mitigation:* Use **`Continue-As-New`**—atomically close the current `run_id` and spawn a fresh `run_id` carrying only the minimal seed state.
2. **Non-Deterministic Code Deployments:**
   - *Failure:* Deploying a code change that adds a new Activity *before* an existing Activity breaks in-flight workflows during replay (`NonDeterminismError`).
   - *Mitigation:* Gate workflow changes with Temporal's **`patched()` / Worker Versioning** APIs so old Event Histories follow the legacy branch while new workflows execute the new path.
3. **Noisy-Neighbor Task Queue Saturation:**
   - *Failure:* One tenant floods the shared `default` Task Queue with 100K slow Activities, starving critical checkout workflows.
   - *Mitigation:* Partition Task Queues in Matching (`Matching` splits hot queues into `N` sub-partitions) and isolate critical workloads onto dedicated Task Queues with per-namespace rate limits.
4. **Visibility Store Lag:**
   - *Tradeoff:* Updating Elasticsearch/OpenSearch asynchronously keeps History writes ultra-fast, at the cost of `~1–2s` eventual consistency in the Temporal UI search view. Always use direct `DescribeWorkflowExecution` (which reads History Mutable State) when strict real-time status is needed.
