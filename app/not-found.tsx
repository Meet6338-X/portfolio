import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { portfolio } from "@/data/portfolio";

export default function NotFound() {
  return (
    <>
      <TopBar />
      <main className="container-ledger pt-14 pb-20 sm:pt-20 sm:pb-24">
        <div
          className="font-mono-meta mb-3 text-[12px]"
          style={{ color: "var(--text-muted)" }}
        >
          404 · Not Found
        </div>
        <h1
          className="font-serif-display m-0 text-[32px] leading-[1.15]"
          style={{ color: "var(--text-primary)" }}
        >
          Page not found
        </h1>
        <p
          className="mt-3 max-w-[54ch] text-[15px] leading-[1.65]"
          style={{ color: "var(--text-secondary)" }}
        >
          The requested route does not exist on {portfolio.links.website.label}.
          Use the index below to navigate to the main portfolio, system design
          blog, or architectural graph.
        </p>

        <nav
          aria-label="Recovery links"
          className="font-mono-meta mt-7 flex flex-wrap items-center gap-4 text-[12.5px]"
        >
          <Link href="/" className="editorial-link">
            Index
          </Link>
          <Link href="/blog" className="editorial-link">
            Blog
          </Link>
          <Link href="/graph" className="editorial-link">
            Knowledge graph
          </Link>
          <Link href="/about" className="editorial-link">
            About
          </Link>
          <Link href="/contact" className="editorial-link">
            Contact
          </Link>
        </nav>
      </main>
    </>
  );
}
