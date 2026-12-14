# Meet Shah — Editorial Technical Portfolio

Minimalist architectural-ledger portfolio for **Meet Shah** (`https://meet.is-a.dev`), compiled with **Bun** for **Next.js 15 App Router** and **Vercel**.

## Features
- **Dual Theme (`light / cyanotype`):** Warm archival paper (`#FAF9F6`) with 5×5 engineering graph gridlines, or Prussian cyanotype blueprint (`#0B2A4A`), persisted in `localStorage` without flash.
- **Dual View (`human / agent`):** Visual editorial ledger synced 1:1 with raw YAML-frontmattered Markdown (`/index.md`, `/llms.txt`, `/llms-full.txt`).
- **Live GitHub Activity:** 52-week contribution heatmap synced from `Meet6338-X` via 1h ISR with static fallback (`data/contributions.json`).
- **System Design Blog + Mermaid (`content/blog/*.md`):** Standalone Markdown essays with lazy-loaded, theme-aware Mermaid diagrams and raw `.md` endpoints (`/blog/<slug>.md`, `/rss.xml`).
- **Recruiter AI Brief (`/api/chat`):** Grounded OpenRouter assistant with deterministic fallback when `OPENROUTER_API_KEY` is unset.
- **SEO & Discovery:** Dynamic `sitemap.xml`, `robots.txt` (with explicit AI crawler allow rules), `opengraph-image`, JSON-LD `@graph`, `BreadcrumbList`, `FAQPage`, custom `404`, and `IndexNow` submission.

## Local Development

```bash
bun install
bun run dev
```

Or double-click `start.bat` on Windows.

### Environment Variables (`.env.local`)

```env
NEXT_PUBLIC_SITE_URL=https://meet.is-a.dev
OPENROUTER_API_KEY=sk-or-v1-...
```

## Verification & Indexing

```bash
bun test
bun run typecheck
bun run lint
bun run build
bun run indexnow:submit
```

See [is-a-dev.md](./is-a-dev.md) for domain DNS and Vercel setup notes.
