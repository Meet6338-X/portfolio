---
title: "Why financial LLMs need deterministic symbolic re-execution"
date: "2026-10"
publishedIso: "2026-10-20"
readingTime: "4 min"
abstract: "Autoregressive models sound fluent while silently miscomputing margins; FinVerify re-runs formulas against SEC EDGAR facts and signs proofs with Ed25519."
tags: ["FinVerify", "Python", "Ed25519", "LLM Verification"]
---

Asking an LLM to calculate debt-to-equity or operating margin from a 10-K filing mixes two very different jobs: locating the raw line items in messy tables and executing exact arithmetic.

When both happen inside next-token prediction, a plausible-looking number can pass casual review even when a decimal shifted or a denominator came from the wrong fiscal quarter.

```mermaid
flowchart LR
  A["SEC EDGAR 10-K"] --> B["Fact Extraction (LLM)"]
  B --> C["Typed AST Expression"]
  A --> D["XBRL Ground Truth"]
  C --> E["Deterministic Python Evaluator"]
  D --> E
  E -->|"Zero Arithmetic Drift"| F["Ed25519 Signed Certificate"]
```

In FinVerify, the model never owns the final arithmetic. Instead, extraction emits typed AST expressions bound to specific SEC EDGAR XBRL facts, and a deterministic Python evaluator re-executes every ratio from source.

Once symbolic verification passes within zero tolerance for arithmetic drift, the evaluator hashes the input slice, formula tree, and output scalar, then signs a compact Ed25519 certificate. Downstream callers verify the signature without trusting the generator.

The tradeoff is strictness: ambiguous filings fail loudly with an unverifiable trace rather than guessing. For financial workflows, failing loudly is the entire point.
