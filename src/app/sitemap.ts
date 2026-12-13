import type { MetadataRoute } from "next";
import { catalog } from "@/lib/templateCatalog";

const SITE_URL = "https://createfreeresume.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: "2026-09-23",
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/templates`,
      lastModified: "2026-12-10",
      changeFrequency: "monthly",
      priority: 0.9,
    },
    ...catalog.map((t) => ({
      url: `${SITE_URL}/templates/${t.slug}`,
      lastModified: "2026-12-10",
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    {
      url: `${SITE_URL}/templates/examples`,
      lastModified: "2026-12-10",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/pricing`,
      lastModified: "2026-12-13",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: "2026-08-15",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: "2026-08-15",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/refund`,
      lastModified: "2026-12-13",
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: "2026-12-13",
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: "2026-12-13",
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
