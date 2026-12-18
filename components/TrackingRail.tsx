"use client";

import { useEffect, useState } from "react";

interface Stop {
  label: string;
  at: number; // real scroll fraction
  pos: number; // evenly spaced rail position
}

const SHORT: Record<string, string> = {
  "Shipment tracking": "Shipment",
  About: "About",
  "Software factory": "Factory",
  "GitHub Activity": "Activity",
  "Work Experience": "Work",
  "Selected Projects": "Projects",
  "Education and Self-Learning": "Education",
  Blog: "Writing",
  "Open Source Contributions": "Open source",
};

function statusFor(p: number): string {
  if (p < 0.04) return "Label created";
  if (p < 0.35) return "Picked up";
  if (p < 0.75) return "In transit";
  if (p < 0.97) return "Out for delivery";
  return "Delivered ✓";
}

/** Decorative courier-route rail: a dot travels the page and "scans" at each section. */
export function TrackingRail() {
  const [progress, setProgress] = useState(0);
  const [stops, setStops] = useState<Stop[]>([]);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const secs = Array.from(document.querySelectorAll<HTMLElement>("main section[aria-label]"));
      const raw = secs.map((s) => ({
        label: SHORT[s.getAttribute("aria-label") ?? ""] ?? (s.getAttribute("aria-label") ?? ""),
        at: Math.min(1, Math.max(0, (s.getBoundingClientRect().top + window.scrollY - 80) / max)),
      }));
      setStops(raw.map((r, i) => ({ ...r, pos: raw.length > 1 ? i / (raw.length - 1) : 0 })));
      setProgress(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        setProgress(Math.min(1, Math.max(0, window.scrollY / max)));
      });
    };
    measure();
    const t = window.setTimeout(measure, 800); // re-measure after images/fonts settle
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, []);

  // Map real scroll progress onto the evenly spaced rail so labels never collide.
  let railPos = progress;
  if (stops.length > 1) {
    railPos = 1;
    for (let i = 0; i < stops.length - 1; i++) {
      const a = stops[i];
      const b = stops[i + 1];
      if (progress < b.at || i === stops.length - 2) {
        const span = Math.max(1e-6, b.at - a.at);
        const t = Math.min(1, Math.max(0, (progress - a.at) / span));
        railPos = progress < a.at ? a.pos * (progress / Math.max(a.at, 1e-6)) : a.pos + t * (b.pos - a.pos);
        break;
      }
    }
  }
  const pct = `${(railPos * 100).toFixed(2)}%`;
  const barPct = `${(progress * 100).toFixed(2)}%`;

  return (
    <div aria-hidden="true">
      {/* small screens: thin progress bar */}
      <div className="fixed left-0 top-0 z-[60] h-[2px] xl:hidden" style={{ width: barPct, background: "var(--accent)" }} />

      {/* wide screens: vertical route rail */}
      <div className="pointer-events-none fixed right-6 top-1/2 z-10 hidden h-[56vh] w-px -translate-y-1/2 xl:block" style={{ background: "var(--border-strong)" }}>
        <div className="absolute left-0 top-0 w-px" style={{ height: pct, background: "var(--accent)" }} />
        {stops.map((s) => {
          const passed = progress + 0.001 >= s.at;
          return (
            <div key={s.label} className="absolute right-0 flex items-center gap-2" style={{ top: `${s.pos * 100}%`, transform: "translateY(-50%)" }}>
              <span className="font-mono-meta text-[10px] uppercase tracking-[0.06em]" style={{ color: passed ? "var(--text-secondary)" : "var(--text-muted)", opacity: passed ? 1 : 0.55 }}>
                {s.label}
              </span>
              <span className="block h-[7px] w-[7px] translate-x-[3px]" style={{ background: passed ? "var(--accent)" : "var(--bg)", border: "1px solid var(--accent)" }} />
            </div>
          );
        })}
        <div className="absolute right-0 flex items-center gap-2" style={{ top: pct, transform: "translateY(-50%)" }}>
          <span className="font-mono-meta whitespace-nowrap px-1.5 py-[1px] text-[10px] uppercase tracking-[0.06em]" style={{ background: "var(--accent)", color: "var(--bg)" }}>
            {statusFor(progress)}
          </span>
          <span className="live-dot translate-x-[4px]" />
        </div>
      </div>
    </div>
  );
}
