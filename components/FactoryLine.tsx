const stations = [
  { n: "01", name: "Spec", text: "Goal and constraints from first principles, then an inversion pass: how will this fail?" },
  { n: "02", name: "Plan", text: "Lotus Blossom: one problem, eight angles. Pick one, slice it into checkable steps." },
  { n: "03", name: "Build", text: "Parallel Claude Code subagents in isolated worktrees. The build floor never idles." },
  { n: "04", name: "Review", text: "An independent, read-only reviewer attacks every diff before I do." },
  { n: "05", name: "Gate", text: "Typecheck, lint, build, tests. Nothing ships on a claim, only on printed output." },
];

const controlPlane = [
  { name: "Herdr", text: "Herdr and swarm orchestration run the whole agent fleet at once." },
  { name: "Swarm orchestration", text: "Every problem is routed to the right agent, and none is left unowned." },
  { name: "Executor MCP", text: "Executor MCP is the single gateway to every tool and app the swarm touches." },
];

/** Software-factory mashup: a parcel rides a conveyor through five stations. */
export function FactoryLine() {
  return (
    <section aria-label="Software factory" className="pb-16 sm:pb-20">
      <div className="hairline-b mb-7 flex items-baseline justify-between gap-4 pb-2.5">
        <h2
          className="font-mono-meta m-0 text-[12px] font-medium uppercase tracking-[0.08em]"
          style={{ color: "var(--text-muted)" }}
        >
          Software Factory
        </h2>
        <span className="font-mono-meta text-[12px]" style={{ color: "var(--text-muted)" }}>
          the line every project ships through
        </span>
      </div>

      <div className="relative">
        {/* conveyor belt + moving parcel (desktop) */}
        <div className="pointer-events-none absolute left-0 right-0 top-[7px] z-0 hidden sm:block" aria-hidden="true">
          <div className="h-px w-full" style={{ background: "var(--border-strong)" }} />
          <div
            className="factory-parcel absolute -top-[5px] h-[11px] w-[11px]"
            style={{ background: "var(--accent)" }}
          />
        </div>

        <ol className="relative z-10 m-0 grid list-none grid-cols-1 gap-x-4 gap-y-5 p-0 sm:grid-cols-5">
          {stations.map((s, i) => (
            <li key={s.n} className="min-w-0">
              <div className="flex items-center gap-2 sm:block">
                <span
                  className="factory-station block h-[15px] w-[15px] shrink-0"
                  style={{ ["--i" as string]: i, border: "1px solid var(--accent)", background: "var(--bg)" }}
                  aria-hidden="true"
                />
                <span className="font-mono-meta block text-[11px] uppercase tracking-[0.08em] sm:mt-2" style={{ color: "var(--accent)" }}>
                  {s.n} · {s.name}
                </span>
              </div>
              <p className="mb-0 mt-2 text-[13px] leading-[1.55]" style={{ color: "var(--text-secondary)" }}>
                {s.text}
              </p>
            </li>
          ))}
        </ol>
      </div>

      <div className="hairline-box mt-7 p-3.5 sm:p-4">
        <div className="font-mono-meta mb-2 text-[11px] uppercase tracking-[0.08em]" style={{ color: "var(--text-muted)" }}>
          Control plane · nothing falls through
        </div>
        <div className="flex flex-wrap gap-2">
          {controlPlane.map((c) => (
            <span key={c.name} className="ledger-pill font-mono-meta px-2 py-[2px] text-[11.5px]">
              {c.name}
            </span>
          ))}
        </div>
        <p className="mb-0 mt-2.5 text-[13px] leading-[1.55]" style={{ color: "var(--text-secondary)" }}>
          {controlPlane.map((c) => c.text).join(" ")}
        </p>
      </div>
    </section>
  );
}
