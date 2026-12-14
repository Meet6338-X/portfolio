---
title: "Vectorizing Aadhaar-scale data tables without melting Streamlit"
date: "2026-08"
publishedIso: "2026-08-18"
readingTime: "6 min"
abstract: "Moving DRISHYA from row-wise Python transforms to pre-aggregated Pandas frames cut rendering latency by 25% across eight dashboard modules."
tags: ["DRISHYA", "Pandas", "Scikit-Learn", "Performance"]
---

Early prototypes of DRISHYA ran filtering, district rollups, and anomaly scoring inline on every widget interaction. On small CSV fixtures it felt instant; on dense Aadhaar-scale transaction batches, Streamlit reruns stalled noticeably and repeatedly re-allocated memory on trivial dropdown switches.

Profiling showed two bottlenecks: repeated `.apply()` calls over object-typed string columns and shipping unaggregated multi-million-row frames into charting layers that only plotted summary buckets.

## Why does Streamlit slow down on large row-wise Pandas transforms?

Streamlit executes the page script from top to bottom whenever any input widget changes, unless expensive state transformations sit behind explicit cache boundaries. When row-wise Python loops or `.apply()` callbacks run on string columns during every rerun, CPU time scales linearly with raw row count rather than chart cardinality.

Moving aggregation ahead of the interactive loop keeps widget interactions proportional to district and month buckets instead of individual transaction records. That structural split turns UI reruns into cheap array slices.

```mermaid
flowchart TD
  Raw["Raw Transaction Batch"] --> Cast["Categorical Dtypes + Vectorized Cleaning"]
  Cast --> Rollup["Pre-Computed District Rollup Tables"]
  Rollup --> Cache["In-Memory Slice Cache"]
  Cache --> UI["8 Streamlit Analyst Modules (-25% Render Latency)"]
```

## How did vectorization and pre-aggregation cut latency by 25%?

We converted high-cardinality string columns (`state`, `district`, `pincode` buckets) into compact categorical dtypes at ingest and replaced `.apply()` transforms with vectorized NumPy and Pandas `groupby` operations. Pre-computed rollup tables then fed all eight analyst modules through an in-memory slice cache, cutting end-to-end render latency by 25%.

Instead of repeating anomaly preprocessing per tab, Scikit-Learn feature normalization runs once on the aggregated district-time matrix, allowing analysts to switch tabs without re-scoring raw rows.

### Three changes that gave the biggest speedup

- **Categorical compression:** Encoding repeated administrative regions as integer-backed `category` columns reduced RAM footprint and accelerated equality filters.
- **Pre-computed grain separation:** Summary views query rolled-up district tables, while drill-down inspection lazily reads detailed slices only for selected filters.
- **Immutable ingest transforms:** Cleaning and schema validation happen once during batch load rather than inside UI render callbacks.

## When should logic leave Streamlit for a dedicated query engine?

Staying inside Pandas and Streamlit works cleanly while working sets fit in single-node memory and concurrency remains internal to an analyst team. Once multi-user query concurrency grows or datasets exceed single-machine RAM, pushing rollups into DuckDB or a columnar store keeps the same pre-aggregated data contract intact.

The honest lesson from shipping DRISHYA is straightforward: dashboard responsiveness is almost never a frontend charting problem—it is a data-shape contract problem. Check related work on the [portfolio index](/) or size memory and QPS envelopes with the [System Design Capacity Calculator](/tools/capacity-calculator).
