"use client";

import { useEffect, useRef } from "react";

/** CAD-style crosshair with live coordinates. Desktop pointers only. */
export function CursorCrosshair() {
  const h = useRef<HTMLDivElement>(null);
  const v = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine) and (min-width: 1024px)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || calm) return;
    const els = [h.current, v.current, label.current];
    const onMove = (e: PointerEvent) => {
      if (!h.current || !v.current || !label.current) return;
      h.current.style.transform = `translateY(${e.clientY}px)`;
      v.current.style.transform = `translateX(${e.clientX}px)`;
      label.current.style.transform = `translate(${e.clientX + 12}px, ${e.clientY + 12}px)`;
      label.current.textContent = `x ${Math.round(e.clientX)} · y ${Math.round(e.clientY + window.scrollY)}`;
      for (const el of els) if (el) el.style.opacity = "1";
    };
    const onLeave = () => {
      for (const el of els) if (el) el.style.opacity = "0";
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const line = { position: "fixed", left: 0, top: 0, opacity: 0, pointerEvents: "none", zIndex: 5, background: "var(--accent)" } as const;
  return (
    <div aria-hidden="true" className="hidden lg:block">
      <div ref={h} style={{ ...line, width: "100vw", height: 1, opacity: 0, filter: "opacity(0.18)" }} />
      <div ref={v} style={{ ...line, height: "100vh", width: 1, opacity: 0, filter: "opacity(0.18)" }} />
      <div
        ref={label}
        className="font-mono-meta"
        style={{ position: "fixed", left: 0, top: 0, opacity: 0, pointerEvents: "none", zIndex: 5, fontSize: 10, letterSpacing: "0.06em", color: "var(--text-muted)", whiteSpace: "nowrap" }}
      />
    </div>
  );
}
