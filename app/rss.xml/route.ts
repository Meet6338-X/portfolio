import { NextResponse } from "next/server";
import { portfolio } from "@/data/portfolio";
import { getAllBlogPosts } from "@/lib/blog";
import { getAbsoluteUrl, getSiteUrl } from "@/lib/site";

export const dynamic = "force-static";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function GET() {
  const siteUrl = getSiteUrl();
  const blogUrl = getAbsoluteUrl("/blog");
  const posts = getAllBlogPosts();

  const itemsXml = posts
    .map((post) => {
      const link = getAbsoluteUrl(`/blog/${post.slug}`);
      const pubDate = new Date(`${post.publishedIso}T00:00:00Z`).toUTCString();
      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${pubDate}</pubDate>`,
        `      <description>${escapeXml(post.abstract)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(`${portfolio.name} — Blog & System Design`)}</title>`,
    `    <link>${escapeXml(blogUrl)}</link>`,
    `    <atom:link href="${escapeXml(getAbsoluteUrl("/rss.xml"))}" rel="self" type="application/rss+xml" />`,
    `    <description>${escapeXml(portfolio.seo.description)}</description>`,
    "    <language>en-us</language>",
    `    <managingEditor>${escapeXml(`${portfolio.email} (${portfolio.name})`)}</managingEditor>`,
    `    <webMaster>${escapeXml(siteUrl)}</webMaster>`,
    itemsXml,
    "  </channel>",
    "</rss>",
  ].join("\n");

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
