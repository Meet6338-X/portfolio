import { NextResponse } from "next/server";
import { portfolio } from "@/data/portfolio";
import { getAllBlogPosts } from "@/lib/blog";
import { getAbsoluteUrl, getSiteUrl } from "@/lib/site";

export const dynamic = "force-static";

function esc(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function GET() {
  const posts = getAllBlogPosts();

  const homeUrl = getSiteUrl();
  const ogImg = getAbsoluteUrl("/opengraph-image");
  const portraitImg = getAbsoluteUrl(portfolio.avatarPath);
  const legacyPortraitImg = getAbsoluteUrl("/meet-shah-profile.png");

  const postEntries = posts
    .map(
      (post) => `  <url>
    <loc>${esc(getAbsoluteUrl(`/blog/${post.slug}`))}</loc>
    <image:image>
      <image:loc>${esc(ogImg)}</image:loc>
    </image:image>
  </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${esc(homeUrl)}</loc>
    <image:image>
      <image:loc>${esc(portraitImg)}</image:loc>
    </image:image>
    <image:image>
      <image:loc>${esc(ogImg)}</image:loc>
    </image:image>
    <image:image>
      <image:loc>${esc(legacyPortraitImg)}</image:loc>
    </image:image>
  </url>
  <url>
    <loc>${esc(getAbsoluteUrl("/authors/meet-shah"))}</loc>
    <image:image>
      <image:loc>${esc(portraitImg)}</image:loc>
    </image:image>
  </url>
${postEntries}
</urlset>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
