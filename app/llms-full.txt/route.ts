import { NextResponse } from "next/server";
import { getAllBlogPosts } from "@/lib/blog";
import { renderPortfolioMarkdown } from "@/lib/markdown";

export const dynamic = "force-static";

export function GET() {
  const base = renderPortfolioMarkdown();
  const posts = getAllBlogPosts();

  const fullArticles = posts.map((p) => p.rawMarkdown).join("\n\n---\n\n");
  const combined = `${base}\n\n# Full System Design & Build Log Articles\n\n${fullArticles}\n`;

  return new NextResponse(combined, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
