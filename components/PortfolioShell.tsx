"use client";

import { useEffect, useState } from "react";
import { TopBar, type ViewMode } from "@/components/TopBar";
import { AgentMarkdownView } from "@/components/AgentMarkdownView";

interface PortfolioShellProps {
  markdown: string;
  children: React.ReactNode;
}

export function PortfolioShell({ markdown, children }: PortfolioShellProps) {
  const [view, setView] = useState<ViewMode>("human");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("view") === "agent") {
      setView("agent");
    }
  }, []);

  const handleViewChange = (next: ViewMode) => {
    setView(next);
    const url = new URL(window.location.href);
    if (next === "agent") {
      url.searchParams.set("view", "agent");
    } else {
      url.searchParams.delete("view");
    }
    window.history.replaceState({}, "", url.toString());
  };

  return (
    <>
      <TopBar view={view} onViewChange={handleViewChange} />
      {view === "agent" ? <AgentMarkdownView markdown={markdown} /> : children}
    </>
  );
}
