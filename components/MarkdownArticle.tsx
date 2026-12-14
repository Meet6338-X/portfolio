import type { MarkdownBlock } from "@/lib/blog";
import { MermaidDiagram } from "@/components/MermaidDiagram";

function renderInline(text: string) {
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|\*[^*]+\*)/g;
  const parts = text.split(pattern);

  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="ledger-highlight">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="font-mono-meta hairline-box px-1 py-[1px] text-[12.5px]"
          style={{
            color: "var(--text-primary)",
            backgroundColor: "var(--hover)",
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="editorial-link"
        >
          {linkMatch[1]} ↗
        </a>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }
    return <span key={idx}>{part}</span>;
  });
}

export function MarkdownArticle({ blocks }: { blocks: MarkdownBlock[] }) {
  return (
    <div
      className="space-y-5 text-[15px] leading-[1.72] sm:text-[15.5px]"
      style={{ color: "var(--text-secondary)" }}
    >
      {blocks.map((block, idx) => {
        if (block.type === "heading") {
          if (block.level === 2) {
            return (
              <h2
                key={idx}
                id={block.id}
                className="font-serif-display hairline-b mt-10 mb-3 pb-2 text-[22px] leading-[1.25] sm:text-[25px]"
                style={{ color: "var(--text-primary)" }}
              >
                {block.text}
              </h2>
            );
          }
          return (
            <h3
              key={idx}
              id={block.id}
              className="mt-7 mb-2 text-[16.5px] font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              {block.text}
            </h3>
          );
        }

        if (block.type === "mermaid") {
          return <MermaidDiagram key={idx} chart={block.chart} />;
        }

        if (block.type === "code") {
          return (
            <pre
              key={idx}
              className="hairline-box font-mono-meta my-5 overflow-x-auto p-3.5 text-[12.5px] leading-[1.6]"
              style={{ color: "var(--text-secondary)" }}
            >
              <code>{block.code}</code>
            </pre>
          );
        }

        if (block.type === "table") {
          return (
            <div
              key={idx}
              className="hairline-box my-6 overflow-x-auto"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              <table className="w-full min-w-[460px] border-collapse text-left text-[13.5px]">
                <thead>
                  <tr className="hairline-b" style={{ backgroundColor: "var(--hover)" }}>
                    {block.headers.map((h, hi) => (
                      <th
                        key={hi}
                        className="font-mono-meta px-3 py-2 text-[11.5px] font-medium"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {renderInline(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, ri) => (
                    <tr
                      key={ri}
                      className={ri < block.rows.length - 1 ? "hairline-b" : ""}
                    >
                      {row.map((cell, ci) => (
                        <td
                          key={ci}
                          className="px-3 py-2 align-top leading-[1.55]"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {renderInline(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (block.type === "list") {
          return (
            <ul key={idx} className="m-0 list-none space-y-2 p-0">
              {block.items.map((item, ii) => (
                <li key={ii} className="flex gap-2.5">
                  <span
                    className="font-mono-meta shrink-0 select-none text-[12.5px]"
                    style={{ color: "var(--text-muted)" }}
                    aria-hidden="true"
                  >
                    {block.ordered ? `${ii + 1}.` : "—"}
                  </span>
                  <span>{renderInline(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "quote") {
          return (
            <blockquote
              key={idx}
              className="my-5 border-l-2 pl-4 italic"
              style={{
                borderColor: "var(--border-strong)",
                color: "var(--text-secondary)",
              }}
            >
              {renderInline(block.text)}
            </blockquote>
          );
        }

        if (block.type === "hr") {
          return <hr key={idx} className="hairline-t my-8 border-0" />;
        }

        return (
          <p key={idx} className="m-0">
            {renderInline(block.text)}
          </p>
        );
      })}
    </div>
  );
}
