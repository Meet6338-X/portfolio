"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ContributionDay } from "@/data/portfolio";

interface ActivityHeatmapProps {
  days: ContributionDay[];
}

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatDateReadable(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const month = MONTH_NAMES[(m ?? 1) - 1] ?? "";
  return `${month} ${d}, ${y}`;
}

export function ActivityHeatmap({ days }: ActivityHeatmapProps) {
  const [activeDay, setActiveDay] = useState<ContributionDay | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el && el.scrollWidth > el.clientWidth) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [days.length]);

  const { weeks, monthLabels } = useMemo(() => {
    if (days.length === 0) {
      return {
        weeks: [] as (ContributionDay | null)[][],
        monthLabels: [] as { col: number; label: string }[],
      };
    }

    const firstDate = new Date(`${days[0].date}T00:00:00Z`);
    const leadingBlanks = firstDate.getUTCDay(); // 0 = Sun
    const padded: (ContributionDay | null)[] = [
      ...Array.from({ length: leadingBlanks }, () => null),
      ...days,
    ];

    const cols: (ContributionDay | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      const slice = padded.slice(i, i + 7);
      while (slice.length < 7) slice.push(null);
      cols.push(slice);
    }

    const labels: { col: number; label: string }[] = [];
    let lastMonth = -1;
    cols.forEach((week, colIdx) => {
      const firstReal = week.find((d): d is ContributionDay => d !== null);
      if (!firstReal) return;
      const monthIdx = Number(firstReal.date.slice(5, 7)) - 1;
      if (monthIdx !== lastMonth) {
        if (labels.length === 0 || colIdx - labels[labels.length - 1].col >= 3) {
          labels.push({ col: colIdx, label: MONTH_NAMES[monthIdx] });
        }
        lastMonth = monthIdx;
      }
    });

    return { weeks: cols, monthLabels: labels };
  }, [days]);

  const cellColors = [
    "var(--heat-0)",
    "var(--heat-1)",
    "var(--heat-2)",
    "var(--heat-3)",
    "var(--heat-4)",
  ];

  return (
    <div className="mt-4">
      <div
        ref={scrollRef}
        className="overflow-x-auto pb-1"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        <div className="flex gap-2" style={{ minWidth: "620px" }}>
          {/* Left weekday labels matching GitHub's Mon/Wed/Fri rows */}
          <div
            className="font-mono-meta flex shrink-0 flex-col justify-between pt-[22px] pb-[1px] text-[10px] leading-none"
            style={{ color: "var(--text-muted)", width: "24px" }}
            aria-hidden="true"
          >
            <span className="opacity-0">Sun</span>
            <span>Mon</span>
            <span className="opacity-0">Tue</span>
            <span>Wed</span>
            <span className="opacity-0">Thu</span>
            <span>Fri</span>
            <span className="opacity-0">Sat</span>
          </div>

          <div className="min-w-0 flex-1">
            {/* Month labels row */}
            <div
              className="font-mono-meta relative mb-1.5 h-4 text-[11px]"
              style={{ color: "var(--text-muted)" }}
              aria-hidden="true"
            >
              {monthLabels.map((m) => (
                <span
                  key={`${m.col}-${m.label}`}
                  style={{
                    position: "absolute",
                    left: `${(m.col / weeks.length) * 100}%`,
                  }}
                >
                  {m.label}
                </span>
              ))}
            </div>

            {/* 7-day x 53-week GitHub-matching grid with strict ARIA row/gridcell hierarchy */}
            <div
              className="flex flex-col gap-[3px]"
              role="grid"
              aria-label="52-week GitHub contribution heatmap for Meet6338-X"
              onMouseLeave={() => setActiveDay(null)}
            >
              {Array.from({ length: 7 }, (_, rowIdx) => (
                <div
                  key={rowIdx}
                  role="row"
                  className="grid gap-[3px]"
                  style={{
                    gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
                  }}
                >
                  {weeks.map((week, colIdx) => {
                    const day = week[rowIdx];
                    if (!day) {
                      return (
                        <div
                          key={`empty-${colIdx}-${rowIdx}`}
                          role="gridcell"
                          aria-disabled="true"
                          className="aspect-square"
                        />
                      );
                    }
                    const level = Math.min(4, Math.max(0, day.level));
                    const label = `${day.count} ${day.count === 1 ? "contribution" : "contributions"} on ${formatDateReadable(day.date)}`;
                    const isSelected = activeDay?.date === day.date;
                    return (
                      <div key={day.date} role="gridcell" className="aspect-square">
                        <button
                          type="button"
                          aria-label={label}
                          title={label}
                          onMouseEnter={() => setActiveDay(day)}
                          onFocus={() => setActiveDay(day)}
                          onClick={() => setActiveDay(day)}
                          className="block h-full w-full cursor-pointer rounded-[2px] border-0 p-0 transition-opacity duration-150 sm:cursor-default"
                          style={{
                            backgroundColor: cellColors[level],
                            outline: isSelected
                              ? "1px solid var(--text-primary)"
                              : "none",
                            outlineOffset: "1px",
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom readout & legend */}
      <div
        className="font-mono-meta mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]"
        style={{ color: "var(--text-muted)" }}
      >
        <span aria-live="polite">
          {activeDay
            ? `${activeDay.count} ${activeDay.count === 1 ? "contribution" : "contributions"} · ${formatDateReadable(activeDay.date)}`
            : "Hover or tap a square to inspect daily activity"}
        </span>

        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span>Less</span>
          {cellColors.map((bg, idx) => (
            <span
              key={idx}
              className="inline-block h-[10px] w-[10px] rounded-[2px]"
              style={{ backgroundColor: bg }}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
