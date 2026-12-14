import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MarkdownArticle } from "@/components/MarkdownArticle";
import { TopBar } from "@/components/TopBar";
import { portfolio } from "@/data/portfolio";
import {
  getAllBlogPosts,
  getBlogPostBySlug,
  parseMarkdownBlocks,
} from "@/lib/blog";
import { getAbsoluteUrl, getSiteUrl } from "@/lib/site";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

function clampMetaDescription(text: string): string {
  const clean = text.trim();
  if (clean.length <= 160) return clean;
  const cut = clean.slice(0, 157);
  const lastSpace = cut.lastIndexOf(" ");
  return `${lastSpace > 110 ? cut.slice(0, lastSpace) : cut}...`;
}

function clampTitle(title: string): string {
  if (title.length <= 48) return title;
  return `${title.slice(0, 45).trimEnd()}…`;
}

export function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return {};

  const canonical = getAbsoluteUrl(`/blog/${post.slug}`);
  const metaDesc = clampMetaDescription(post.abstract);
  const shortTitle = clampTitle(post.title);

  return {
    title: shortTitle,
    description: metaDesc,
    keywords: [...post.tags, portfolio.name],
    alternates: {
      canonical,
      types: {
        "text/markdown": getAbsoluteUrl(`/blog/${post.slug}.md`),
      },
    },
    openGraph: {
      type: "article",
      title: post.title,
      description: metaDesc,
      url: canonical,
      publishedTime: post.publishedIso,
      modifiedTime: post.publishedIso,
      authors: [portfolio.fullName],
      tags: post.tags,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: metaDesc,
      creator: portfolio.seo.twitterHandle,
      images: ["/twitter-image"],
    },
  };
}

export default async function BlogPostDetailPage({
  params,
}: BlogPostPageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const allPosts = getAllBlogPosts();
  const relatedPosts = allPosts
    .filter((p) => p.slug !== post.slug)
    .slice(0, 4);

  const blocks = parseMarkdownBlocks(post.body);
  const headings = blocks.filter(
    (b): b is Extract<typeof b, { type: "heading" }> =>
      b.type === "heading" && b.level === 2
  );

  const siteUrl = getSiteUrl();
  const postUrl = getAbsoluteUrl(`/blog/${post.slug}`);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: clampMetaDescription(post.abstract),
        datePublished: post.publishedIso,
        dateModified: post.publishedIso,
        url: postUrl,
        image: getAbsoluteUrl("/opengraph-image"),
        keywords: post.tags.join(", "),
        author: {
          "@type": "Person",
          "@id": `${siteUrl}/#person`,
          name: portfolio.name,
          url: getAbsoluteUrl("/authors/meet-shah"),
        },
        publisher: {
          "@type": "Person",
          "@id": `${siteUrl}/#person`,
          name: portfolio.name,
        },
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
          { "@type": "ListItem", position: 3, name: post.title, item: postUrl },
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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
        />

        <nav
          aria-label="Breadcrumb"
          className="font-mono-meta mb-6 flex flex-wrap items-center justify-between gap-2 text-[12px]"
          style={{ color: "var(--text-muted)" }}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <Link href="/" className="muted-link">
              Home
            </Link>
            <span aria-hidden="true">›</span>
            <Link href="/blog" className="muted-link">
              Blog
            </Link>
            <span aria-hidden="true">›</span>
            <span style={{ color: "var(--text-primary)" }}>{post.title}</span>
          </div>

          <a
            href={`/blog/${post.slug}.md`}
            className="hairline-box px-2 py-0.5 text-[11.5px] no-underline"
            style={{ color: "var(--text-primary)" }}
          >
            raw .md ↗
          </a>
        </nav>

        <article>
          <header className="hairline-b pb-6">
            <div
              className="font-mono-meta mb-3 text-[12px]"
              style={{ color: "var(--text-muted)" }}
            >
              Published <time dateTime={post.publishedIso}>{post.publishedIso}</time> ·{" "}
              {post.readingTime} · {post.tags.join(" · ")}
            </div>
            <h1
              className="font-serif-display m-0 text-[28px] leading-[1.18] sm:text-[36px]"
              style={{ color: "var(--text-primary)" }}
            >
              {post.title}
            </h1>
            <p
              className="mt-3 mb-0 text-[15.5px] leading-[1.6]"
              style={{ color: "var(--text-secondary)" }}
            >
              {post.abstract}
            </p>
          </header>

          {headings.length > 1 && (
            <nav
              aria-label="Table of contents"
              className="hairline-box mt-6 p-3.5 sm:p-4"
            >
              <div
                className="font-mono-meta mb-2 text-[11px] uppercase tracking-[0.06em]"
                style={{ color: "var(--text-muted)" }}
              >
                Contents
              </div>
              <ol className="font-mono-meta m-0 list-none space-y-1 p-0 text-[12px]">
                {headings.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`} className="muted-link">
                      {h.text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <div className="mt-8">
            <MarkdownArticle blocks={blocks} />
          </div>

          {/* Author E-E-A-T & Supporting Project Link */}
          <aside
            aria-label="Author and related work"
            className="hairline-box mt-12 p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="text-[14.5px]">
                Written by{" "}
                <Link href="/authors/meet-shah" className="editorial-link font-medium">
                  {portfolio.name}
                </Link>{" "}
                <span className="font-mono-meta text-[12px]" style={{ color: "var(--text-muted)" }}>
                  — {portfolio.roleLine}
                </span>
              </div>
              <Link href="/#projects" className="font-mono-meta muted-link text-[12px]">
                View shipped systems ↗
              </Link>
            </div>
            <p className="mt-2 mb-0 text-[13.5px] leading-[1.6]" style={{ color: "var(--text-secondary)" }}>
              B.Tech IT at VIT Pune (9.29 CGPA). Explore{" "}
              <Link href="/about" className="editorial-link">
                about
              </Link>
              ,{" "}
              <Link href="/graph" className="editorial-link">
                knowledge graph
              </Link>
              ,{" "}
              <Link href="/tools/capacity-calculator" className="editorial-link">
                capacity calculator
              </Link>
              , or{" "}
              <Link href="/contact" className="editorial-link">
                get in touch
              </Link>
              .
            </p>
          </aside>

          {/* Related Posts (Anti-Orphan Mesh) */}
          {relatedPosts.length > 0 && (
            <section aria-label="Related articles" className="mt-12">
              <h2
                className="font-mono-meta hairline-b mb-4 pb-2 text-[12px] font-medium uppercase tracking-[0.08em]"
                style={{ color: "var(--text-muted)" }}
              >
                Related Notes
              </h2>
              <ul className="m-0 list-none space-y-2.5 p-0">
                {relatedPosts.map((rel) => (
                  <li key={rel.slug} className="ledger-row">
                    <span
                      className="font-mono-meta text-[12px]"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {rel.date} · {rel.readingTime}
                    </span>
                    <Link href={`/blog/${rel.slug}`} className="editorial-link text-[14.5px]">
                      {rel.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        <footer
          className="hairline-t font-mono-meta mt-14 flex items-center justify-between pt-6 text-[12px]"
          style={{ color: "var(--text-muted)" }}
        >
          <Link href="/blog" className="muted-link">
            ← All posts
          </Link>
          <Link href="/" className="muted-link">
            {portfolio.name}
          </Link>
        </footer>
      </main>
    </>
  );
}
