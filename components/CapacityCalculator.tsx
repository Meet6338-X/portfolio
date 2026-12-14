"use client";

import { useMemo, useState } from "react";

interface Preset {
  name: string;
  dauMillions: number;
  actionsPerDay: number;
  readWriteRatio: number;
  payloadKb: number;
  peakMultiplier: number;
  retentionYears: number;
  replication: number;
}

const PRESETS: Preset[] = [
  {
    name: "Google Search",
    dauMillions: 1000,
    actionsPerDay: 8,
    readWriteRatio: 100,
    payloadKb: 50,
    peakMultiplier: 2.5,
    retentionYears: 5,
    replication: 3,
  },
  {
    name: "Instagram Feed",
    dauMillions: 500,
    actionsPerDay: 20,
    readWriteRatio: 100,
    payloadKb: 2048,
    peakMultiplier: 3,
    retentionYears: 5,
    replication: 3,
  },
  {
    name: "Amazon Checkout",
    dauMillions: 100,
    actionsPerDay: 2,
    readWriteRatio: 50,
    payloadKb: 4,
    peakMultiplier: 10,
    retentionYears: 7,
    replication: 3,
  },
  {
    name: "Uber Telemetry",
    dauMillions: 5,
    actionsPerDay: 1800,
    readWriteRatio: 1,
    payloadKb: 0.25,
    peakMultiplier: 2,
    retentionYears: 1,
    replication: 3,
  },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(2)} MB`;
  if (bytes < 1024 ** 4) return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
  if (bytes < 1024 ** 5) return `${(bytes / 1024 ** 4).toFixed(2)} TB`;
  return `${(bytes / 1024 ** 5).toFixed(2)} PB`;
}

function formatNum(n: number): string {
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return n.toFixed(0);
}

export function CapacityCalculator() {
  const [dauMillions, setDauMillions] = useState(100);
  const [actionsPerDay, setActionsPerDay] = useState(10);
  const [readWriteRatio, setReadWriteRatio] = useState(50);
  const [payloadKb, setPayloadKb] = useState(10);
  const [peakMultiplier, setPeakMultiplier] = useState(3);
  const [retentionYears, setRetentionYears] = useState(5);
  const [replication, setReplication] = useState(3);

  const metrics = useMemo(() => {
    const dau = Math.max(0.01, dauMillions) * 1e6;
    const totalEventsDay = dau * Math.max(1, actionsPerDay);
    const totalQpsAvg = totalEventsDay / 86400;
    const writeQpsAvg = totalQpsAvg / (1 + Math.max(0, readWriteRatio));
    const readQpsAvg = totalQpsAvg - writeQpsAvg;

    const peakReadQps = readQpsAvg * Math.max(1, peakMultiplier);
    const peakWriteQps = writeQpsAvg * Math.max(1, peakMultiplier);

    const dailyWriteBytes = writeQpsAvg * 86400 * Math.max(0.05, payloadKb) * 1024;
    const totalStorageBytes = dailyWriteBytes * 365 * Math.max(1, retentionYears) * Math.max(1, replication);

    const egressBytesSec = peakReadQps * Math.max(0.05, payloadKb) * 1024;
    const egressGbps = (egressBytesSec * 8) / 1e9;
    const hotCacheBytes = dailyWriteBytes * 0.2;

    return {
      readQpsAvg,
      writeQpsAvg,
      peakReadQps,
      peakWriteQps,
      dailyWriteBytes,
      totalStorageBytes,
      egressBytesSec,
      egressGbps,
      hotCacheBytes,
    };
  }, [
    dauMillions,
    actionsPerDay,
    readWriteRatio,
    payloadKb,
    peakMultiplier,
    retentionYears,
    replication,
  ]);

  const applyPreset = (p: Preset) => {
    setDauMillions(p.dauMillions);
    setActionsPerDay(p.actionsPerDay);
    setReadWriteRatio(p.readWriteRatio);
    setPayloadKb(p.payloadKb);
    setPeakMultiplier(p.peakMultiplier);
    setRetentionYears(p.retentionYears);
    setReplication(p.replication);
  };

  return (
    <div className="space-y-6">
      {/* Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono-meta text-[11.5px]" style={{ color: "var(--text-muted)" }}>
          Presets:
        </span>
        {PRESETS.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => applyPreset(p)}
            className="hairline-box font-mono-meta cursor-pointer bg-transparent px-2.5 py-1 text-[11.5px] transition-colors duration-150"
            style={{ color: "var(--text-primary)" }}
          >
            {p.name}
          </button>
        ))}
      </div>

      {/* Inputs */}
      <div className="hairline-box grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5">
        <label className="block">
          <span className="font-mono-meta block text-[11.5px]" style={{ color: "var(--text-muted)" }}>
            DAU (Millions)
          </span>
          <input
            type="number"
            min={0.01}
            step={1}
            value={dauMillions}
            onChange={(e) => setDauMillions(Number(e.target.value) || 0.01)}
            className="hairline-box font-mono-meta mt-1 w-full bg-transparent px-2.5 py-1.5 text-[13.5px]"
            style={{ color: "var(--text-primary)" }}
          />
        </label>

        <label className="block">
          <span className="font-mono-meta block text-[11.5px]" style={{ color: "var(--text-muted)" }}>
            Events / User / Day
          </span>
          <input
            type="number"
            min={1}
            step={1}
            value={actionsPerDay}
            onChange={(e) => setActionsPerDay(Number(e.target.value) || 1)}
            className="hairline-box font-mono-meta mt-1 w-full bg-transparent px-2.5 py-1.5 text-[13.5px]"
            style={{ color: "var(--text-primary)" }}
          />
        </label>

        <label className="block">
          <span className="font-mono-meta block text-[11.5px]" style={{ color: "var(--text-muted)" }}>
            Read : Write Ratio (Reads per 1 Write)
          </span>
          <input
            type="number"
            min={0}
            step={1}
            value={readWriteRatio}
            onChange={(e) => setReadWriteRatio(Number(e.target.value) || 0)}
            className="hairline-box font-mono-meta mt-1 w-full bg-transparent px-2.5 py-1.5 text-[13.5px]"
            style={{ color: "var(--text-primary)" }}
          />
        </label>

        <label className="block">
          <span className="font-mono-meta block text-[11.5px]" style={{ color: "var(--text-muted)" }}>
            Avg Payload Size (KB)
          </span>
          <input
            type="number"
            min={0.1}
            step={0.5}
            value={payloadKb}
            onChange={(e) => setPayloadKb(Number(e.target.value) || 0.1)}
            className="hairline-box font-mono-meta mt-1 w-full bg-transparent px-2.5 py-1.5 text-[13.5px]"
            style={{ color: "var(--text-primary)" }}
          />
        </label>

        <label className="block">
          <span className="font-mono-meta block text-[11.5px]" style={{ color: "var(--text-muted)" }}>
            Peak Burst Multiplier (x)
          </span>
          <input
            type="number"
            min={1}
            step={0.5}
            value={peakMultiplier}
            onChange={(e) => setPeakMultiplier(Number(e.target.value) || 1)}
            className="hairline-box font-mono-meta mt-1 w-full bg-transparent px-2.5 py-1.5 text-[13.5px]"
            style={{ color: "var(--text-primary)" }}
          />
        </label>

        <label className="block">
          <span className="font-mono-meta block text-[11.5px]" style={{ color: "var(--text-muted)" }}>
            Retention (Years) · Replication ({replication}x)
          </span>
          <div className="mt-1 flex gap-2">
            <input
              type="number"
              min={1}
              max={20}
              aria-label="Retention in years"
              value={retentionYears}
              onChange={(e) => setRetentionYears(Number(e.target.value) || 1)}
              className="hairline-box font-mono-meta w-1/2 bg-transparent px-2.5 py-1.5 text-[13.5px]"
              style={{ color: "var(--text-primary)" }}
            />
            <input
              type="number"
              min={1}
              max={5}
              aria-label="Replication factor"
              value={replication}
              onChange={(e) => setReplication(Number(e.target.value) || 1)}
              className="hairline-box font-mono-meta w-1/2 bg-transparent px-2.5 py-1.5 text-[13.5px]"
              style={{ color: "var(--text-primary)" }}
            />
          </div>
        </label>
      </div>

      {/* Live Outputs */}
      <div className="hairline-box p-4 sm:p-5" aria-live="polite">
        <div
          className="font-mono-meta mb-3 text-[11.5px] uppercase tracking-[0.06em]"
          style={{ color: "var(--text-muted)" }}
        >
          Back-of-the-Envelope Estimates
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <div className="font-mono-meta text-[11.5px]" style={{ color: "var(--text-muted)" }}>
              Read QPS (Avg / Peak)
            </div>
            <div className="font-mono-meta ledger-highlight text-[18px]">
              {formatNum(metrics.readQpsAvg)} / {formatNum(metrics.peakReadQps)} QPS
            </div>
          </div>

          <div>
            <div className="font-mono-meta text-[11.5px]" style={{ color: "var(--text-muted)" }}>
              Write QPS (Avg / Peak)
            </div>
            <div className="font-mono-meta ledger-highlight text-[18px]">
              {formatNum(metrics.writeQpsAvg)} / {formatNum(metrics.peakWriteQps)} QPS
            </div>
          </div>

          <div>
            <div className="font-mono-meta text-[11.5px]" style={{ color: "var(--text-muted)" }}>
              Daily Write Ingestion / {retentionYears}y Replicated ({replication}x)
            </div>
            <div className="font-mono-meta text-[16px]" style={{ color: "var(--text-primary)" }}>
              {formatBytes(metrics.dailyWriteBytes)}/day · {formatBytes(metrics.totalStorageBytes)}
            </div>
          </div>

          <div>
            <div className="font-mono-meta text-[11.5px]" style={{ color: "var(--text-muted)" }}>
              Peak Egress Bandwidth · 20% Hot Cache RAM
            </div>
            <div className="font-mono-meta text-[16px]" style={{ color: "var(--text-primary)" }}>
              {metrics.egressGbps.toFixed(2)} Gbps · {formatBytes(metrics.hotCacheBytes)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
