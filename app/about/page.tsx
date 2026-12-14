import type { Metadata } from "next";
import Link from "next/link";
import { HighlightText } from "@/components/HighlightText";
import { TopBar } from "@/components/TopBar";
import { portfolio } from "@/data/portfolio";
import { getAbsoluteUrl, getSiteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "About & Credentials",
  description:
    "Background, engineering philosophy, VIT Pune B.Tech IT (9.29 CGPA), work history, and 9 industry certifications of AI & full-stack engineer Meet Shah.",
  alternates: {
    canonical: getAbsoluteUrl("/about"),
  },
  openGraph: {
    type: "profile",
    title: `About · ${portfolio.name}`,
    description:
      "Engineering background, education (VIT Pune 9.29 CGPA), and certifications of Meet Shah.",
    url: getAbsoluteUrl("/about"),
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `About ${portfolio.name}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `About · ${portfolio.name}`,
    description:
      "Engineering background, education (VIT Pune 9.29 CGPA), and certifications of Meet Shah.",
    images: ["/twitter-image"],
  },
};

const faqs = [
  {
    q: "Who is Meet Shah as an AI Engineer?",
    a: "Meet Shah is an AI Engineer and Full-Stack Software Engineer at VIT Pune (B.Tech IT, 9.29 CGPA) focused on deterministic LLM verification (FinVerify), multi-agent orchestration (MeetKit AI, VendOps), MCP AI workflows (Zoolibots), and open-source AI gateway routing (OmniRoute).",
  },
  {
    q: "What roles is Meet Shah currently looking for?",
    a: "Meet is open to summer internships and early-career engineering roles in AI/LLM systems, backend and full-stack software engineering, data intelligence, and technical operations—on-site or hybrid in Pune, or remote.",
  },
  {
    q: "What has Meet shipped in production or open source?",
    a: "He shipped Flutter and Firebase systems at TechGigs LLP (-35% REST latency, -22% DB overhead), ML logistics optimization at Shinde Roadlines (-40% simulated transit delay), business-operations AI tooling at Vijayratna Enterprises and Zoolibots, and 2 merged PRs (#11598, #11609) in OmniRoute.",
  },
  {
    q: "How can recruiters or teams schedule an intro call?",
    a: "You can book a 15-minute intro call directly via his Calendly link, download his resume from Google Drive, or email shahmeet644@gmail.com.",
  },
];

export default function AboutPage() {
  const siteUrl = getSiteUrl();
  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        url: getAbsoluteUrl("/about"),
        name: `About ${portfolio.name}`,
        mainEntity: { "@id": `${siteUrl}/#person` },
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "About", item: getAbsoluteUrl("/about") },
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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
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
          <span style={{ color: "var(--text-primary)" }}>About</span>
        </nav>

        <h1
          className="font-serif-display m-0 text-[32px] leading-[1.15] sm:text-[38px]"
          style={{ color: "var(--text-primary)" }}
        >
          About {portfolio.name}
        </h1>

        <div className="mt-6 space-y-4 text-[15.5px] leading-[1.7]" style={{ color: "var(--text-secondary)" }}>
          {portfolio.about.map((p, i) => (
            <p key={i} className="m-0">
              <HighlightText text={p} />
            </p>
          ))}
        </div>

        <section aria-label="Certifications" className="mt-14">
          <h2
            className="font-mono-meta hairline-b mb-6 pb-2 text-[12px] font-medium uppercase tracking-[0.08em]"
            style={{ color: "var(--text-muted)" }}
          >
            Certifications &amp; Simulations
          </h2>
          <div className="space-y-3">
            {portfolio.certifications.map((cert) => (
              <div key={cert.name} className="ledger-row">
                <span className="font-mono-meta text-[12px]" style={{ color: "var(--text-muted)" }}>
                  {cert.year}
                </span>
                <div className="text-[14.5px]">
                  <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>
                    {cert.name}
                  </span>{" "}
                  <span className="font-mono-meta text-[12px]" style={{ color: "var(--text-muted)" }}>
                    — {cert.issuer}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section aria-label="Frequently Asked Questions" className="mt-14">
          <h2
            className="font-mono-meta hairline-b mb-6 pb-2 text-[12px] font-medium uppercase tracking-[0.08em]"
            style={{ color: "var(--text-muted)" }}
          >
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            {faqs.map((item) => (
              <div key={item.q}>
                <h3 className="m-0 text-[16px] font-medium" style={{ color: "var(--text-primary)" }}>
                  {item.q}
                </h3>
                <p className="mt-1.5 mb-0 text-[14.5px] leading-[1.65]" style={{ color: "var(--text-secondary)" }}>
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        <footer className="hairline-t font-mono-meta mt-14 flex flex-wrap items-center gap-4 pt-6 text-[12px]">
          <Link href="/" className="editorial-link">
            Portfolio Index
          </Link>
          <Link href="/authors/meet-shah" className="editorial-link">
            Author Profile
          </Link>
          <Link href="/blog" className="editorial-link">
            System Design Blog
          </Link>
          <Link href="/contact" className="editorial-link">
            Contact
          </Link>
        </footer>
      </main>
    </>
  );
}
