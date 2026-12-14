"use client";

import { useEffect, useId, useState } from "react";

interface MermaidDiagramProps {
  chart: string;
}

export function MermaidDiagram({ chart }: MermaidDiagramProps) {
  const rawId = useId();
  const safeId = `mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [svg, setSvg] = useState<string>("");
  const [showSource, setShowSource] = useState(false);
  const [theme, setTheme] = useState<"light" | "cyanotype">("light");

  useEffect(() => {
    const syncTheme = () => {
      const attr = document.documentElement.getAttribute("data-theme");
      setTheme(attr === "cyanotype" ? "cyanotype" : "light");
    };
    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      try {
        const mermaid = (await import("mermaid")).default;
        const isCyan = theme === "cyanotype";

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "base",
          fontFamily: "var(--font-mono), ui-monospace, monospace",
          themeVariables: isCyan
            ? {
                background: "#0B2A4A",
                primaryColor: "#12385E",
                primaryTextColor: "#F2F7FC",
                primaryBorderColor: "rgba(242, 247, 252, 0.42)",
                lineColor: "#7FA7CC",
                secondaryColor: "#0F3154",
                tertiaryColor: "#0B2A4A",
                clusterBkg: "rgba(242, 247, 252, 0.04)",
                clusterBorder: "rgba(242, 247, 252, 0.25)",
                edgeLabelBackground: "#0B2A4A",
                actorBkg: "#12385E",
                actorBorder: "rgba(242, 247, 252, 0.42)",
                actorTextColor: "#F2F7FC",
                signalColor: "#C6DCF0",
                signalTextColor: "#F2F7FC",
                noteBkgColor: "#0F3154",
                noteBorderColor: "rgba(242, 247, 252, 0.28)",
                noteTextColor: "#C6DCF0",
                fontSize: "12px",
              }
            : {
                background: "#FAF9F6",
                primaryColor: "#F2F1EC",
                primaryTextColor: "#161615",
                primaryBorderColor: "rgba(22, 22, 21, 0.3)",
                lineColor: "#3F3F3C",
                secondaryColor: "#ECEBE6",
                tertiaryColor: "#FAF9F6",
                clusterBkg: "rgba(22, 22, 21, 0.025)",
                clusterBorder: "rgba(22, 22, 21, 0.18)",
                edgeLabelBackground: "#FAF9F6",
                actorBkg: "#F2F1EC",
                actorBorder: "rgba(22, 22, 21, 0.3)",
                actorTextColor: "#161615",
                signalColor: "#3F3F3C",
                signalTextColor: "#161615",
                noteBkgColor: "#ECEBE6",
                noteBorderColor: "rgba(22, 22, 21, 0.2)",
                noteTextColor: "#3F3F3C",
                fontSize: "12px",
              },
        });

        const { svg: rendered } = await mermaid.render(
          `${safeId}-${theme}`,
          chart
        );
        if (!cancelled) setSvg(rendered);
      } catch {
        if (!cancelled) setSvg("");
      }
    }

    void renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [chart, safeId, theme]);

  return (
    <figure className="hairline-box my-6 overflow-hidden">
      <div className="hairline-b font-mono-meta flex items-center justify-between px-3 py-1.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
        <span>diagram · mermaid</span>
        <button
          type="button"
          onClick={() => setShowSource((prev) => !prev)}
          className="cursor-pointer border-0 bg-transparent p-0"
          style={{ color: "var(--text-muted)" }}
        >
          {showSource ? "view diagram" : "view source"}
        </button>
      </div>

      {showSource || !svg ? (
        <pre
          className="font-mono-meta m-0 overflow-x-auto p-3.5 text-[12px] leading-[1.6]"
          style={{ color: "var(--text-secondary)" }}
        >
          {chart}
        </pre>
      ) : (
        <div
          className="overflow-x-auto p-3 sm:p-4 [&_svg]:mx-auto [&_svg]:h-auto [&_svg]:max-w-full"
          style={{ WebkitOverflowScrolling: "touch" }}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      )}
    </figure>
  );
}
