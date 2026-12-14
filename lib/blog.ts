import fs from "node:fs";
import path from "node:path";

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  publishedIso: string;
  readingTime: string;
  abstract: string;
  tags: string[];
  body: string;
  rawMarkdown: string;
}

export type MarkdownBlock =
  | { type: "heading"; level: 2 | 3; text: string; id: string }
  | { type: "paragraph"; text: string }
  | { type: "mermaid"; chart: string }
  | { type: "code"; lang: string; code: string }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "quote"; text: string }
  | { type: "hr" };

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

function stripQuotes(val: string): string {
  const t = val.trim();
  if (
    (t.startsWith('"') && t.endsWith('"')) ||
    (t.startsWith("'") && t.endsWith("'"))
  ) {
    return t.slice(1, -1);
  }
  return t;
}

function parseFrontmatter(raw: string): {
  meta: Record<string, string | string[]>;
  body: string;
} {
  const normalized = raw.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return { meta: {}, body: normalized.trim() };
  }

  const endIdx = normalized.indexOf("\n---\n", 4);
  if (endIdx === -1) {
    return { meta: {}, body: normalized.trim() };
  }

  const fmText = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5).trim();
  const meta: Record<string, string | string[]> = {};

  for (const line of fmText.split("\n")) {
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim();
    const rawVal = line.slice(colon + 1).trim();

    if (rawVal.startsWith("[") && rawVal.endsWith("]")) {
      meta[key] = rawVal
        .slice(1, -1)
        .split(",")
        .map((item) => stripQuotes(item))
        .filter(Boolean);
    } else {
      meta[key] = stripQuotes(rawVal);
    }
  }

  return { meta, body };
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function getAllBlogPosts(): BlogPost[] {
  if (!fs.existsSync(BLOG_DIR)) return [];

  const files = fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort();

  const posts: BlogPost[] = files.map((file) => {
    const slug = file.replace(/\.md$/, "");
    const rawMarkdown = fs
      .readFileSync(path.join(BLOG_DIR, file), "utf8")
      .replace(/\r\n/g, "\n");
    const { meta, body } = parseFrontmatter(rawMarkdown);

    return {
      slug,
      title: typeof meta.title === "string" ? meta.title : slug,
      date: typeof meta.date === "string" ? meta.date : "2026-12",
      publishedIso:
        typeof meta.publishedIso === "string" ? meta.publishedIso : "2026-12-14",
      readingTime:
        typeof meta.readingTime === "string" ? meta.readingTime : "5 min",
      abstract: typeof meta.abstract === "string" ? meta.abstract : "",
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      body,
      rawMarkdown,
    };
  });

  return posts.sort((a, b) => b.publishedIso.localeCompare(a.publishedIso));
}

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return getAllBlogPosts().find((p) => p.slug === slug);
}

export function parseMarkdownBlocks(body: string): MarkdownBlock[] {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code / mermaid block
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim().toLowerCase();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      const content = codeLines.join("\n").trim();
      if (lang === "mermaid") {
        blocks.push({ type: "mermaid", chart: content });
      } else {
        blocks.push({ type: "code", lang: lang || "text", code: content });
      }
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    // Headings (## and ###)
    if (trimmed.startsWith("### ")) {
      const text = trimmed.slice(4).trim();
      blocks.push({
        type: "heading",
        level: 3,
        text,
        id: slugifyHeading(text),
      });
      i++;
      continue;
    }
    if (trimmed.startsWith("## ")) {
      const text = trimmed.slice(3).trim();
      blocks.push({
        type: "heading",
        level: 2,
        text,
        id: slugifyHeading(text),
      });
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push({ type: "quote", text: quoteLines.join(" ") });
      continue;
    }

    // Markdown table
    if (
      trimmed.startsWith("|") &&
      i + 1 < lines.length &&
      /^\|\s*:?---/.test(lines[i + 1].trim())
    ) {
      const parseRow = (rowLine: string) =>
        rowLine
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((c) => c.trim());

      const headers = parseRow(trimmed);
      i += 2; // skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    // Lists (ordered or unordered, preserving nested sub-items inline)
    const isUnordered = /^[-*]\s+/.test(trimmed);
    const isOrdered = /^\d+\.\s+/.test(trimmed);
    if (isUnordered || isOrdered) {
      const items: string[] = [];
      while (i < lines.length) {
        const curr = lines[i];
        const currTrim = curr.trim();
        if (!currTrim) break;
        if (isUnordered && /^[-*]\s+/.test(currTrim) && !curr.startsWith("  ")) {
          items.push(currTrim.replace(/^[-*]\s+/, ""));
          i++;
        } else if (isOrdered && /^\d+\.\s+/.test(currTrim) && !curr.startsWith("  ")) {
          items.push(currTrim.replace(/^\d+\.\s+/, ""));
          i++;
        } else if (curr.startsWith("  ") && items.length > 0) {
          const sub = currTrim.replace(/^[-*]\s+/, "");
          items[items.length - 1] = `${items[items.length - 1]} ${sub}`;
          i++;
        } else {
          break;
        }
      }
      blocks.push({ type: "list", ordered: isOrdered, items });
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (i < lines.length) {
      const p = lines[i].trim();
      if (
        !p ||
        p.startsWith("```") ||
        p.startsWith("## ") ||
        p.startsWith("### ") ||
        p.startsWith("> ") ||
        /^---+$/.test(p) ||
        /^[-*]\s+/.test(p) ||
        /^\d+\.\s+/.test(p) ||
        p.startsWith("|")
      ) {
        break;
      }
      paraLines.push(p);
      i++;
    }
    blocks.push({ type: "paragraph", text: paraLines.join(" ") });
  }

  return blocks;
}
