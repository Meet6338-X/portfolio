import type { MetadataRoute } from "next";
import { getAllBlogPosts } from "@/lib/blog";
import { getSiteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const siteUpdated = new Date("2026-12-15");
  const ogImg = `${baseUrl}/opengraph-image`;
  const portraitImg = `${baseUrl}/pfpimage.jpg`;
  const legacyPortraitImg = `${baseUrl}/meet-shah-profile.png`;

  const blogEntries: MetadataRoute.Sitemap = getAllBlogPosts().map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.publishedIso),
    changeFrequency: "monthly",
    priority: 0.85,
    images: [ogImg],
  }));

  return [
    {
      url: baseUrl,
      lastModified: siteUpdated,
      changeFrequency: "weekly",
      priority: 1,
      images: [portraitImg, ogImg, legacyPortraitImg],
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: siteUpdated,
      changeFrequency: "weekly",
      priority: 0.9,
      images: [ogImg],
    },
    {
      url: `${baseUrl}/about`,
      lastModified: siteUpdated,
      changeFrequency: "monthly",
      priority: 0.8,
      images: [ogImg],
    },
    {
      url: `${baseUrl}/authors/meet-shah`,
      lastModified: siteUpdated,
      changeFrequency: "monthly",
      priority: 0.75,
      images: [portraitImg],
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: siteUpdated,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${baseUrl}/graph`,
      lastModified: siteUpdated,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/tools/capacity-calculator`,
      lastModified: siteUpdated,
      changeFrequency: "monthly",
      priority: 0.85,
      images: [ogImg],
    },
    {
      url: `${baseUrl}/rss.xml`,
      lastModified: siteUpdated,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/llms.txt`,
      lastModified: siteUpdated,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/llms-full.txt`,
      lastModified: siteUpdated,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    ...blogEntries,
  ];
}
