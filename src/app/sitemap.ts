import { publicPages, resourceHubs } from "@/lib/public-content";
import type { MetadataRoute } from "next";

import { getGeneratedSeoPages } from "@/lib/catalog";
import { getSiteUrl } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const baseUrl = getSiteUrl();

  return [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/shop`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/business`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/how-it-works`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.82,
    },
    ...[...publicPages, ...resourceHubs, { path: "sitemap" }].map((page) => ({
      url: `${baseUrl}/${page.path}`,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    })),
    ...getGeneratedSeoPages().map((page) => ({
      url: `${baseUrl}/${page.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.72,
    })),
  ];
}
