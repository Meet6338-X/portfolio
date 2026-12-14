import type { Metadata } from "next";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { portfolio } from "@/data/portfolio";
import { getAllBlogPosts } from "@/lib/blog";
import { getAbsoluteUrl, getSiteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "System Design Blog & Build Logs",
  description:
    "System design deep dives with Mermaid diagrams and engineering build logs on distributed search, e-commerce, feeds, Temporal, geo, and AI verification.",
  alternates: {
    canonical: getAbsoluteUrl("/blog"),
    types: {
      "application/rss+xml": getAbsoluteUrl("/rss.xml"),
    },
  },
  openGraph: {
    type: "website",
    title: `System Design Blog & Build Logs · ${portfolio.name}`,
    description:
      "System design deep dives with Mermaid diagrams and engineering build logs by Meet Shah.",
    url: getAbsoluteUrl("/blog"),
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `Blog · ${portfolio.name}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `System Design Blog & Build Logs · ${portfolio.name}`,
    description:
      "System design deep dives with Mermaid diagrams and engineering build logs by Meet Shah.",
    creator: portfolio.seo.twitterHandle,
    images: ["/twitter-image"],
  },
};

export default function BlogIndexPage() {
  const posts = getAllBlogPosts();
  const siteUrl = getSiteUrl();

  const blogJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${siteUrl}/blog#blog`,
        url: getAbsoluteUrl("/blog"),
        name: `${portfolio.name} — System Design Blog & Build Logs`,
        description:
          "System design deep dives, engineering essays, and build logs by Meet Shah.",
        author: { "@id": `${siteUrl}/#person` },
        blogPost: posts.map((post) => ({
          "@type": "BlogPosting",
          headline: post.title,
          description: post.abstract,
          datePublished: post.publishedIso,
          url: getAbsoluteUrl(`/blog/${post.slug}`),
          keywords: post.tags.join(", "),
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blog",
            item: getAbsoluteUrl("/blog"),
          },
        ],
      },
    ],
  };

  return (
    <>
      <TopBar />
      <main className="container-ledger pt-10 pb-16 sm:pt-16 sm:pb-24">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }}
        />

        <div className="mb-10">
          <nav
            aria-label="Breadcrumb"
            className="font-mono-meta mb-3 flex items-center justify-between gap-2 text-[12px]"
            style={{ color: "var(--text-muted)" }}
          >
            <div className="flex items-center gap-2">
              <Link href="/" className="muted-link">
                Home
              </Link>
              <span aria-hidden="true">›</span>
              <span style={{ color: "var(--text-primary)" }}>Blog</span>
            </div>
            <a href="/rss.xml" className="muted-link">
              RSS ↗
            </a>
          </nav>

          <h1
            className="font-serif-display m-0 text-[32px] leading-[1.15]"
            style={{ color: "var(--text-primary)" }}
          >
            System Design Blog &amp; Build Logs
          </h1>
          <p
            className="mt-3 max-w-[60ch] text-[15px]"
            style={{ color: "var(--text-secondary)" }}
          >
            Distributed systems architecture essays with Mermaid diagrams and
            engineering post-mortems by{" "}
            <Link href="/authors/meet-shah" className="editorial-link">
              {portfolio.name}
            </Link>
            . Each entry is served raw via{" "}
            <span className="font-mono-meta text-[12.5px]">.md</span>. Sizing a
            design yourself? Try the{" "}
            <Link href="/tools/capacity-calculator" className="editorial-link">
              System Design Capacity Calculator
            </Link>
            .
          </p>
        </div>

        <div className="hairline-t space-y-8 pt-8">
          {posts.map((post) => (
            <article key={post.slug} className="ledger-row">
              <div
                className="font-mono-meta text-[12.5px] sm:whitespace-nowrap"
                style={{ color: "var(--text-muted)" }}
              >
                {post.date} · {post.readingTime}
              </div>

              <div>
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <h2 className="m-0 text-[16px] font-medium">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="editorial-link"
                    >
                      {post.title}
                    </Link>
                  </h2>
                  <a
                    href={`/blog/${post.slug}.md`}
                    className="font-mono-meta hairline-box px-1.5 py-[1px] text-[11px] no-underline"
                    style={{ color: "var(--text-muted)" }}
                  >
                    .md ↗
                  </a>
                </div>
                <p
                  className="mt-1.5 mb-2 text-[14.5px] leading-[1.6]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {post.abstract}
                </p>
                <div
                  className="font-mono-meta text-[11.5px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  {post.tags.join(" · ")}
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>
    </>
  );
}
