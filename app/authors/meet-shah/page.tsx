import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HighlightText } from "@/components/HighlightText";
import { TopBar } from "@/components/TopBar";
import { portfolio } from "@/data/portfolio";
import { getAllBlogPosts } from "@/lib/blog";
import { getAbsoluteUrl, getSiteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Meet Shah — Author & Engineer",
  description:
    "Author profile, technical credentials, and system design publications by Meet Shah (AI Engineer & Full-Stack Software Engineer, VIT Pune).",
  alternates: {
    canonical: getAbsoluteUrl("/authors/meet-shah"),
  },
  openGraph: {
    type: "profile",
    title: `${portfolio.name} — Author & Engineer`,
    description:
      "System design essays, open-source work, and engineering publications by Meet Shah.",
    url: getAbsoluteUrl("/authors/meet-shah"),
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: portfolio.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${portfolio.name} — Author & Engineer`,
    description:
      "System design essays, open-source work, and engineering publications by Meet Shah.",
    images: ["/twitter-image"],
  },
};

export default function AuthorPage() {
  const posts = getAllBlogPosts();
  const siteUrl = getSiteUrl();

  const authorJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        url: getAbsoluteUrl("/authors/meet-shah"),
        mainEntity: { "@id": `${siteUrl}/#person` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: portfolio.name,
            item: getAbsoluteUrl("/authors/meet-shah"),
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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(authorJsonLd) }}
        />

        <nav
          aria-label="Breadcrumb"
          className="font-mono-meta mb-6 flex items-center gap-1.5 text-[12px]"
          style={{ color: "var(--text-muted)" }}
        >
          <Link href="/" className="muted-link">
            Home
          </Link>
          <span aria-hidden="true">›</span>
          <span style={{ color: "var(--text-primary)" }}>Author: {portfolio.name}</span>
        </nav>

        <header className="flex items-start justify-between gap-4">
          <div>
            <h1
              className="font-serif-display m-0 text-[32px] leading-[1.15]"
              style={{ color: "var(--text-primary)" }}
            >
              {portfolio.fullName}
            </h1>
            <p className="font-mono-meta mt-2 mb-0 text-[12.5px]" style={{ color: "var(--text-muted)" }}>
              {portfolio.roleLine} · {portfolio.locationFull}
            </p>
          </div>

          <Image
            src={portfolio.avatarPath}
            alt={portfolio.name}
            width={68}
            height={68}
            className="h-14 w-14 shrink-0 rounded-full object-cover sm:h-[68px] sm:w-[68px]"
            style={{ border: "1px solid var(--border-strong)" }}
          />
        </header>

        <p className="mt-5 text-[15.5px] leading-[1.68]" style={{ color: "var(--text-secondary)" }}>
          <HighlightText text={portfolio.bio} />
        </p>

        <div className="font-mono-meta mt-4 flex flex-wrap items-center gap-3 text-[12.5px]">
          <a href={portfolio.links.github.href} target="_blank" rel="noopener noreferrer" className="editorial-link">
            GitHub ↗
          </a>
          <a href={portfolio.links.linkedin.href} target="_blank" rel="noopener noreferrer" className="editorial-link">
            LinkedIn ↗
          </a>
          <a href={portfolio.links.x.href} target="_blank" rel="noopener noreferrer" className="editorial-link">
            X ↗
          </a>
          <Link href="/contact" className="editorial-link">
            Contact
          </Link>
        </div>

        <section aria-label="Published Articles" className="mt-12">
          <h2
            className="font-mono-meta hairline-b mb-6 pb-2 text-[12px] font-medium uppercase tracking-[0.08em]"
            style={{ color: "var(--text-muted)" }}
          >
            Published Writing ({posts.length})
          </h2>
          <div className="space-y-6">
            {posts.map((post) => (
              <article key={post.slug} className="ledger-row">
                <div className="font-mono-meta text-[12px]" style={{ color: "var(--text-muted)" }}>
                  {post.publishedIso} · {post.readingTime}
                </div>
                <div>
                  <h3 className="m-0 text-[15.5px] font-medium">
                    <Link href={`/blog/${post.slug}`} className="editorial-link">
                      {post.title}
                    </Link>
                  </h3>
                  <p className="mt-1 mb-0 text-[14px] leading-[1.6]" style={{ color: "var(--text-secondary)" }}>
                    {post.abstract}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
