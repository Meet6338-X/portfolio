---
title: "Vectorizing Aadhaar-scale data tables without melting Streamlit"
date: "2026-08"
publishedIso: "2026-08-18"
readingTime: "5 min"
abstract: "Moving DRISHYA from row-wise Python transforms to pre-aggregated Pandas frames cut rendering latency by 25% across eight dashboard modules."
tags: ["DRISHYA", "Pandas", "Scikit-Learn", "Performance"]
---

Early prototypes of DRISHYA ran filtering, district rollups, and anomaly scoring inline on every widget interaction. On small CSV fixtures it felt instant; on dense Aadhaar-scale transaction batches, Streamlit reruns stalled noticeably.

Profiling showed two bottlenecks: repeated `.apply()` calls over string-typed columns and sending unaggregated frames into charting layers that only plotted summary buckets.

```mermaid
flowchart TD
  Raw["Raw Transaction Batch"] --> Cast["Categorical Dtypes + Vectorized Cleaning"]
  Cast --> Rollup["Pre-Computed District Rollup Tables"]
  Rollup --> Cache["In-Memory Slice Cache"]
  Cache --> UI["8 Streamlit Analyst Modules (-25% Render Latency)"]
```

Switching to categorical dtypes, vectorized NumPy/Pandas group-bys, and separating pre-computed rollup tables from interactive filter slices cut end-to-end render latency by 25% across all eight tracking modules.

The honest lesson: dashboard responsiveness is almost never a frontend charting problem—it is a data-shape contract problem.
