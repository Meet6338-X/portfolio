import { portfolio } from "@/data/portfolio";

/** "Shinde Roadlines" from "SHINDE ROADLINES PRIVATE LIMITED". */
function tidy(company: string): string {
  return company
    .replace(/ PRIVATE LIMITED$/i, "")
    .split(" ")
    .map((w) =>
      w === w.toUpperCase() && w.length > 3 ? w[0] + w.slice(1).toLowerCase() : w,
    )
    .join(" ");
}

const events: { when: string; text: string; outcome?: string; live?: boolean }[] = [
  { when: "Now", text: `Out for delivery · ${portfolio.locations}`, outcome: portfolio.availability, live: true },
  { when: "Aug 2026", text: "Cleared at OmniRoute hub · open-source AI gateway", outcome: "2 PRs merged (+295/−23) · 2 root-cause diagnoses" },
  { when: "2025", text: `Arrived at VIT Pune · B.Tech IT`, outcome: `${portfolio.education[0].score} · lateral entry from a 94.12% Diploma` },
  { when: portfolio.work[0].period, text: `Scanned at ${tidy(portfolio.work[0].company)} · ${portfolio.work[0].role}`, outcome: "1st prize of 450+ · −40% simulated transit delays" },
  { when: portfolio.work[1].period, text: `Scanned at ${tidy(portfolio.work[1].company)} · ${portfolio.work[1].role}`, outcome: "−35% REST latency · −22% DB overhead" },
  { when: portfolio.work[2].period, text: `Scanned at ${tidy(portfolio.work[2].company)} · ${portfolio.work[2].role}`, outcome: "SOP automation across invoicing, sales and risk" },
];

const fields: [string, string][] = [
  ["From", "Pune, IN"],
  ["To", "Your team"],
  ["Service", "AI engineering · express"],
  ["Contents", "Agents, verifiers, full-stack systems"],
  ["Handling", "Fails loudly, never silently"],
];

export function TrackingCard() {
  return (
    <section aria-label="Shipment tracking" className="pb-14 sm:pb-20">
      <div className="hairline-box p-4 sm:p-5">
        <div className="hairline-b mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pb-3">
          <span
            className="font-mono-meta text-[11px] uppercase tracking-[0.08em]"
            style={{ color: "var(--text-muted)" }}
          >
            Shipment · MS-6338-X-PUNE
          </span>
          <span className="barcode hidden sm:inline-block" aria-hidden="true" />
          <span
            className="font-mono-meta ledger-pill inline-flex items-center gap-2 px-2 py-[2px] text-[11px] uppercase tracking-[0.06em]"
          >
            <span className="live-dot" aria-hidden="true" />
            Out for delivery
          </span>
        </div>

        <dl className="m-0 mb-5 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
          {fields.map(([k, v]) => (
            <div key={k}>
              <dt
                className="font-mono-meta text-[10.5px] uppercase tracking-[0.08em]"
                style={{ color: "var(--text-muted)" }}
              >
                {k}
              </dt>
              <dd className="m-0 text-[13.5px]" style={{ color: "var(--text-primary)" }}>
                {v}
              </dd>
            </div>
          ))}
        </dl>

        <ol className="m-0 list-none p-0">
          {events.map((e, i) => (
            <li
              key={`${e.when}-${i}`}
              className="scan-event relative grid grid-cols-[88px_1fr] gap-x-4 pb-3 last:pb-0 sm:grid-cols-[148px_1fr]"
              style={{ ["--i" as string]: i }}
            >
              <span
                className="font-mono-meta text-[11.5px] leading-[1.6]"
                style={{ color: e.live ? "var(--accent)" : "var(--text-muted)" }}
              >
                {e.when}
              </span>
              <span
                className="text-[13.5px] leading-[1.55]"
                style={{ color: e.live ? "var(--text-primary)" : "var(--text-secondary)" }}
              >
                {e.text}
                {e.outcome && (
                  <span className="block font-mono-meta text-[12px]" style={{ color: "var(--accent)" }}>
                    ↳ {e.outcome}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ol>

        <div className="hairline-t font-mono-meta mt-4 flex flex-wrap gap-x-5 gap-y-1 pt-3 text-[12px]">
          <a href={portfolio.calendlyUrl} target="_blank" rel="noopener noreferrer" className="editorial-link">
            Schedule pickup ↗
          </a>
          <a href={`mailto:${portfolio.email}`} className="muted-link">
            Send a message
          </a>
        </div>
      </div>
    </section>
  );
}
