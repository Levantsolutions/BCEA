import type { MetadataRoute } from "next";
import { LAUNCH_FLAGS, siteConfig } from "@/config/siteConfig";
import { OPEN_POSITIONS } from "@/data/careers";
import { SEED_CMS_ARTICLES } from "@/data/seedEnterprise";

export const dynamic = "force-static";

/**
 * Production XML Sitemap (`web/out/sitemap.xml`) for Netlify static export.
 * Strictly includes live, indexable public pages and published newsroom articles.
 * Private portals (`/admin/*`, `/board/*`, `/login`, `/staff`, `/api/*`) and
 * parked/retired routes (`/learn`, `/resources`, `/community`, empty `/careers`) are excluded.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url.replace(/\/$/, "");
  const now = new Date();

  const staticRoutes: Array<{
    path: string;
    changeFrequency: "weekly" | "monthly";
    priority: number;
  }> = [
    { path: "", changeFrequency: "weekly", priority: 1.0 },
    { path: "/programs", changeFrequency: "weekly", priority: 0.9 },
    { path: "/register", changeFrequency: "weekly", priority: 0.9 },
    { path: "/about", changeFrequency: "monthly", priority: 0.85 },
    { path: "/about/curriculum", changeFrequency: "monthly", priority: 0.85 },
    { path: "/about/calendar", changeFrequency: "weekly", priority: 0.85 },
    { path: "/about/team", changeFrequency: "monthly", priority: 0.8 },
    { path: "/about/gallery", changeFrequency: "monthly", priority: 0.75 },
    { path: "/about/confidentiality", changeFrequency: "monthly", priority: 0.7 },
    { path: "/news", changeFrequency: "weekly", priority: 0.85 },
    { path: "/news/newsletter", changeFrequency: "weekly", priority: 0.8 },
    { path: "/sponsors", changeFrequency: "monthly", priority: 0.85 },
    { path: "/support", changeFrequency: "monthly", priority: 0.85 },
    ...(LAUNCH_FLAGS.studyPacksEnabled
      ? [{ path: "/resources", changeFrequency: "monthly" as const, priority: 0.8 }]
      : []),
    ...(LAUNCH_FLAGS.wordOfTheDayEnabled
      ? [{ path: "/learn", changeFrequency: "weekly" as const, priority: 0.8 }]
      : []),
    { path: "/games", changeFrequency: "monthly", priority: 0.75 },
    ...(OPEN_POSITIONS.length > 0
      ? [{ path: "/careers", changeFrequency: "monthly" as const, priority: 0.75 }]
      : []),
    { path: "/contact", changeFrequency: "monthly", priority: 0.8 },
  ];

  const publishedArticles = SEED_CMS_ARTICLES.filter(
    (a) => a.status === "published",
  ).map((a) => ({
    url: `${base}/news/${a.slug}`,
    lastModified: new Date(a.published_at ?? a.updated_at),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [
    ...staticRoutes.map((r) => ({
      url: `${base}${r.path || "/"}`,
      lastModified: now,
      changeFrequency: r.changeFrequency,
      priority: r.priority,
    })),
    ...publishedArticles,
  ];
}
