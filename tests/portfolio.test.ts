import { expect, test } from "bun:test";
import { contributions, portfolio } from "../data/portfolio";
import {
  getAllBlogPosts,
  getBlogPostBySlug,
  parseMarkdownBlocks,
} from "../lib/blog";
import {
  buildLocalPitchReply,
  buildRecruiterSystemPrompt,
  detectVisitorRole,
} from "../lib/chat-engine";
import { parseGitHubContributionsHtml } from "../lib/github";
import { renderPortfolioMarkdown } from "../lib/markdown";

test("contributions summary matches daily entries", () => {
  const sum = contributions.days.reduce((acc, day) => acc + day.count, 0);
  expect(sum).toBe(contributions.totalContributions);
  expect(contributions.days.length).toBeGreaterThanOrEqual(365);
});

test("work history includes all four experiences and operating domains", () => {
  const companies = portfolio.work.map((w) => w.company);
  expect(companies).toEqual([
    "Kodacy",
    "SHINDE ROADLINES PRIVATE LIMITED",
    "TechGigs LLP",
    "Vijayratna Enterprises",
  ]);
  expect(portfolio.operatingDomains).toContain("consulting");
  expect(portfolio.operatingDomains).toContain("strategy");
  expect(portfolio.operatingDomains).toContain("operations");
});

test("agent markdown includes every project, work entry, open source, and blog post", () => {
  const md = renderPortfolioMarkdown();
  expect(md).toContain(`# ${portfolio.name}`);

  for (const job of portfolio.work) {
    expect(md).toContain(job.company);
    expect(md).toContain(job.role);
  }

  for (const proj of portfolio.projects) {
    expect(md).toContain(proj.name);
  }

  for (const post of getAllBlogPosts()) {
    expect(md).toContain(post.title);
    expect(md).toContain(`/blog/${post.slug}.md`);
  }

  for (const contrib of portfolio.openSource) {
    expect(md).toContain(contrib.project);
    expect(md).toContain(contrib.repo);
  }
});

test("content/blog markdown files parse frontmatter and mermaid diagrams", () => {
  const posts = getAllBlogPosts();
  expect(posts.length).toBeGreaterThanOrEqual(10);

  const slugs = new Set(posts.map((p) => p.slug));
  expect(slugs.size).toBe(posts.length);

  for (const post of posts) {
    expect(post.rawMarkdown.startsWith("---\n")).toBe(true);
    const blocks = parseMarkdownBlocks(post.body);
    const mermaidCount = blocks.filter((b) => b.type === "mermaid").length;
    expect(mermaidCount).toBeGreaterThanOrEqual(1);
  }

  const systemDesignSlugs = [
    "designing-google-search",
    "designing-amazon-ecommerce",
    "designing-instagram-photo-feed",
    "designing-temporal-durable-execution",
    "designing-proximity-search-geospatial",
    "designing-realtime-collaboration",
  ];

  for (const slug of systemDesignSlugs) {
    const post = getBlogPostBySlug(slug);
    expect(post).toBeDefined();
    const blocks = parseMarkdownBlocks(post!.body);
    expect(blocks.filter((b) => b.type === "mermaid").length).toBeGreaterThanOrEqual(3);
    expect(blocks.filter((b) => b.type === "table").length).toBeGreaterThanOrEqual(2);
  }
});

test("chat engine detects visitor role and tailors pitch", () => {
  expect(detectVisitorRole("Hi I am a recruiter hiring for SWE intern")).toBe(
    "recruiter"
  );
  expect(detectVisitorRole("Tell me about Vijayratna business operations")).toBe(
    "founder"
  );
  expect(detectVisitorRole("How does FinVerify API architecture work?")).toBe(
    "engineer"
  );

  const opsPitch = buildLocalPitchReply("Explain Vijayratna consulting ops", "founder");
  expect(opsPitch).toContain("Vijayratna Enterprises");

  const multiProject = buildLocalPitchReply(
    "Walk through Zoolibots, FinVerify, DRISHYA & Shinde Roadlines",
    "engineer"
  );
  expect(multiProject).toContain("Zoolibots");
  expect(multiProject).toContain("FinVerify");
  expect(multiProject).toContain("DRISHYA");
  expect(multiProject).toContain("Shinde Roadlines");

  const aiSwePitch = buildLocalPitchReply(
    "Why hire Meet for an AI / SWE role?",
    "recruiter"
  );
  expect(aiSwePitch).toContain("FinVerify");
  expect(aiSwePitch).toContain("TechGigs");
  expect(aiSwePitch).toContain("calendly.com/meet6338");

  const recruiterPrompt = buildRecruiterSystemPrompt("recruiter");
  expect(recruiterPrompt).toContain("9.29 CGPA");
  expect(recruiterPrompt).toContain("Vijayratna Enterprises");
});

test("github contributions parser computes totals and streaks accurately", () => {
  const cells = Array.from({ length: 365 }, (_, i) => {
    const date = new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
    const active = i >= 10 && i < 15;
    const count = active ? 2 : 0;
    const level = active ? 1 : 0;
    return `<td data-date="${date}" id="c-${i}" data-level="${level}"></td><tool-tip for="c-${i}">${count} contributions on ${date}.</tool-tip>`;
  }).join("");

  const parsed = parseGitHubContributionsHtml(
    `<h2>10 contributions in the last year</h2>${cells}`
  );
  expect(parsed).not.toBeNull();
  expect(parsed?.totalContributions).toBe(10);
  expect(parsed?.activeDays).toBe(5);
  expect(parsed?.longestStreak).toBe(5);
});
