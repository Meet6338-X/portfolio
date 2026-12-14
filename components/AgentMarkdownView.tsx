"use client";

import { useState } from "react";

interface AgentMarkdownViewProps {
  markdown: string;
}

export function AgentMarkdownView({ markdown }: AgentMarkdownViewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="container-ledger py-8 sm:py-14">
      <div className="hairline-b mb-6 flex flex-wrap items-center justify-between gap-3 pb-3">
        <div className="font-mono-meta text-[12px]" style={{ color: "var(--text-muted)" }}>
          view: raw-markdown · schema: portfolio-v2 · source:{" "}
          <a href="/index.md" className="editorial-link" style={{ color: "var(--text-primary)" }}>
            /index.md ↗
          </a>{" "}
          ·{" "}
          <a href="/llms.txt" className="editorial-link" style={{ color: "var(--text-primary)" }}>
            /llms.txt ↗
          </a>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="hairline-box font-mono-meta cursor-pointer bg-transparent px-2.5 py-1.5 text-[12px] transition-colors duration-200"
          style={{
            color: "var(--text-primary)",
            backgroundColor: copied ? "var(--hover)" : "transparent",
          }}
        >
          {copied ? "Copied Markdown ✓" : "Copy Markdown"}
        </button>
      </div>

      <article aria-label="Agent Markdown Document">
        <pre
          className="font-mono-meta m-0 overflow-x-auto whitespace-pre-wrap break-words text-[12.5px] leading-[1.7] sm:text-[13px]"
          style={{ color: "var(--text-secondary)", overflowWrap: "anywhere" }}
        >
          {markdown}
        </pre>
      </article>
    </main>
  );
}
