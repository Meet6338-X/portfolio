import type { Metadata } from "next";
import Link from "next/link";
import { CapacityCalculator } from "@/components/CapacityCalculator";
import { TopBar } from "@/components/TopBar";
import { portfolio } from "@/data/portfolio";
import { getAllBlogPosts } from "@/lib/blog";
import { getAbsoluteUrl, getSiteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "System Design Capacity Calculator",
  description:
    "Free back-of-the-envelope QPS, storage, bandwidth, and Redis cache sizing calculator for system design interviews and distributed architectures.",
  alternates: {
    canonical: getAbsoluteUrl("/tools/capacity-calculator"),
  },
  openGraph: {
    type: "website",
    title: `System Design Capacity Calculator · ${portfolio.name}`,
    description:
      "Instant QPS, peak burst, replicated storage, and cache RAM sizing calculator for system design.",
    url: getAbsoluteUrl("/tools/capacity-calculator"),
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "System Design Capacity Calculator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `System Design Capacity Calculator · ${portfolio.name}`,
    description:
      "Instant QPS, peak burst, replicated storage, and cache RAM sizing calculator for system design.",
    images: ["/twitter-image"],
  },
};

export default function CapacityCalculatorPage() {
  const siteUrl = getSiteUrl();
  const designPosts = getAllBlogPosts().filter((p) =>
    p.slug.startsWith("designing-")
  );

  const toolJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "System Design Capacity & Latency Calculator",
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Any",
        url: getAbsoluteUrl("/tools/capacity-calculator"),
        description:
          "Interactive back-of-the-envelope estimator for QPS, peak burst traffic, replicated storage, egress bandwidth, and 80/20 hot cache RAM.",
        author: { "@id": `${siteUrl}/#person` },
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Capacity Calculator",
            item: getAbsoluteUrl("/tools/capacity-calculator"),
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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(toolJsonLd) }}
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
          <span style={{ color: "var(--text-primary)" }}>
            Capacity Calculator
          </span>
        </nav>

        <h1
          className="font-serif-display m-0 text-[30px] leading-[1.15] sm:text-[38px]"
          style={{ color: "var(--text-primary)" }}
        >
          System Design Capacity Calculator
        </h1>
        <p
          className="mt-3 mb-7 max-w-[62ch] text-[15px] leading-[1.65]"
          style={{ color: "var(--text-secondary)" }}
        >
          Estimate average and peak Read/Write QPS, replicated multi-year storage,
          egress bandwidth, and 20% hot-set Redis RAM from DAU and payload
          assumptions.
        </p>

        <CapacityCalculator />

        <section aria-label="How back-of-the-envelope math works" className="mt-12 space-y-6">
          <div>
            <h2
              className="font-serif-display m-0 text-[21px]"
              style={{ color: "var(--text-primary)" }}
            >
              How do you convert DAU into QPS and storage during system design?
            </h2>
            <p className="mt-2 mb-0 text-[14.5px] leading-[1.65]" style={{ color: "var(--text-secondary)" }}>
              Multiply daily active users by events per user and divide by 86,400 seconds in a day to find average throughput, then multiply by a 2x–10x burst factor for peak QPS. Split traffic by your read-to-write ratio so only writes grow persistent storage across retention years and replication factor.
            </p>
          </div>

          <div>
            <h2
              className="font-mono-meta hairline-b mb-3 pb-2 text-[12px] font-medium uppercase tracking-[0.08em]"
              style={{ color: "var(--text-muted)" }}
            >
              Applied System Design Deep Dives
            </h2>
            <ul className="m-0 list-none space-y-2 p-0 text-[14.5px]">
              {designPosts.map((post) => (
                <li key={post.slug}>
                  <Link href={`/blog/${post.slug}`} className="editorial-link">
                    {post.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </>
  );
}
