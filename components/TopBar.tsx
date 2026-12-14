"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { portfolio } from "@/data/portfolio";

export type ThemeMode = "light" | "cyanotype";
export type ViewMode = "human" | "agent";

interface TopBarProps {
  view?: ViewMode;
  onViewChange?: (next: ViewMode) => void;
  agentHref?: string;
}

export function TopBar({
  view = "human",
  onViewChange,
  agentHref = "/?view=agent",
}: TopBarProps) {
  const pathname = usePathname();
  const [theme, setTheme] = useState<ThemeMode>("light");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "cyanotype" || current === "light") {
      setTheme(current);
    }
  }, []);

  const selectTheme = (next: ThemeMode) => {
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("portfolio-theme", next);
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  };

  const navItems = [
    { label: "index", href: "/", active: pathname === "/" },
    { label: "blog", href: "/blog", active: pathname.startsWith("/blog") },
    { label: "graph", href: "/graph", active: pathname.startsWith("/graph") },
  ];

  return (
    <header
      className="hairline-b sticky top-0 z-30"
      style={{
        backgroundColor: "var(--bg-sticky)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        transition: "background-color 200ms ease, border-color 200ms ease",
      }}
    >
      <div className="container-ledger flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-2.5 sm:py-2">
        <div className="font-mono-meta flex items-center gap-3 text-[12px] sm:gap-4 sm:text-[12.5px]">
          <Link
            href="/"
            className="whitespace-nowrap py-0.5 text-[13px] tracking-[-0.01em] no-underline transition-colors duration-200"
            style={{ color: "var(--text-primary)" }}
          >
            {portfolio.name}
          </Link>

          <nav aria-label="Primary sections" className="flex items-center gap-2.5 sm:gap-3">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="py-0.5 transition-colors duration-200"
                style={{
                  color: item.active ? "var(--accent)" : "var(--text-muted)",
                  textDecoration: item.active ? "underline" : "none",
                  textDecorationColor: item.active ? "var(--accent)" : "transparent",
                  textDecorationThickness: "1.5px",
                  textUnderlineOffset: "3px",
                }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <nav
          aria-label="Display controls"
          className="font-mono-meta flex w-full items-center justify-between gap-4 text-[11.5px] sm:w-auto sm:justify-end sm:gap-5 sm:text-[12px]"
        >
          <div role="group" aria-label="Theme mode" className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => selectTheme("light")}
              aria-pressed={theme === "light"}
              className="cursor-pointer border-0 bg-transparent p-0 transition-colors duration-200"
              style={{
                color: theme === "light" ? "var(--accent)" : "var(--text-muted)",
                textDecoration: theme === "light" ? "underline" : "none",
                textDecorationColor: theme === "light" ? "var(--accent)" : "transparent",
                textDecorationThickness: "1.5px",
                textUnderlineOffset: "3px",
              }}
            >
              light
            </button>
            <span style={{ color: "var(--text-muted)" }} aria-hidden="true">
              /
            </span>
            <button
              type="button"
              onClick={() => selectTheme("cyanotype")}
              aria-pressed={theme === "cyanotype"}
              className="cursor-pointer border-0 bg-transparent p-0 transition-colors duration-200"
              style={{
                color: theme === "cyanotype" ? "var(--accent)" : "var(--text-muted)",
                textDecoration: theme === "cyanotype" ? "underline" : "none",
                textDecorationColor: theme === "cyanotype" ? "var(--accent)" : "transparent",
                textDecorationThickness: "1.5px",
                textUnderlineOffset: "3px",
              }}
            >
              cyanotype
            </button>
          </div>

          <div role="group" aria-label="View mode" className="flex items-center gap-1.5">
            {onViewChange ? (
              <>
                <button
                  type="button"
                  onClick={() => onViewChange("human")}
                  aria-pressed={view === "human"}
                  className="cursor-pointer border-0 bg-transparent p-0 transition-colors duration-200"
                  style={{
                    color: view === "human" ? "var(--accent)" : "var(--text-muted)",
                    textDecoration: view === "human" ? "underline" : "none",
                    textDecorationColor: view === "human" ? "var(--accent)" : "transparent",
                    textDecorationThickness: "1.5px",
                    textUnderlineOffset: "3px",
                  }}
                >
                  human
                </button>
                <span style={{ color: "var(--text-muted)" }} aria-hidden="true">
                  /
                </span>
                <button
                  type="button"
                  onClick={() => onViewChange("agent")}
                  aria-pressed={view === "agent"}
                  className="cursor-pointer border-0 bg-transparent p-0 transition-colors duration-200"
                  style={{
                    color: view === "agent" ? "var(--accent)" : "var(--text-muted)",
                    textDecoration: view === "agent" ? "underline" : "none",
                    textDecorationColor: view === "agent" ? "var(--accent)" : "transparent",
                    textDecorationThickness: "1.5px",
                    textUnderlineOffset: "3px",
                  }}
                >
                  agent
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/"
                  className="transition-colors duration-200"
                  style={{
                    color: "var(--text-primary)",
                    textDecoration: "underline",
                    textUnderlineOffset: "3px",
                  }}
                >
                  human
                </Link>
                <span style={{ color: "var(--text-muted)" }} aria-hidden="true">
                  /
                </span>
                <Link
                  href={agentHref}
                  className="no-underline transition-colors duration-200"
                  style={{ color: "var(--text-muted)" }}
                >
                  agent
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
