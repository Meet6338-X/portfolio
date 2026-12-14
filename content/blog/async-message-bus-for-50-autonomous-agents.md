---
title: "Designing an async message bus for 50+ autonomous agents"
date: "2026-03"
publishedIso: "2026-03-14"
readingTime: "4 min"
abstract: "Why synchronous agent chains stall under partial tool failures, and how MeetKit AI enforces bounded handoffs and explicit contracts."
tags: ["MeetKitAI", "TypeScript", "Agents", "Architecture"]
---

Chaining five agents sequentially works in a notebook demo. Scaling to 50+ concurrent agent workers in MeetKit AI and VendOps exposes every hidden coupling: one slow external API blocks unrelated branches, and untyped JSON payloads silently drift across turns.

```mermaid
flowchart LR
  Orch["Orchestrator"] --> Bus["Async REST / Event Bus"]
  Bus --> W1["Worker A (Timeout + Idempotency Key)"]
  Bus --> W2["Worker B (Timeout + Idempotency Key)"]
  W1 --> Receipt["Structured Completion Receipt"]
  W2 --> Receipt
  Receipt -->|"Bounded Backoff on Failure"| Orch
```

We moved to an asynchronous REST and event-bus topology where each worker declares an explicit skill schema, timeout budget, and idempotency key.

Instead of sharing mutable global memory, agents pass immutable context slices and emit structured completion receipts. Failed steps retry with bounded backoff or escalate cleanly rather than corrupting sibling runs.
