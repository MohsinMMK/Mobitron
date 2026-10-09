import type { MetadataRoute } from "next";
import { publicPages, resourceHubs } from "@/lib/public-content";
import { getSiteUrl } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  // Model/fault combinations are noindex booking entry points, not articles.
  // Omit lastmod until a truthful content modification date is maintained.
  const paths = ["", "shop", "services", "business", "how-it-works",
    ...publicPages.map((page) => page.path),
    ...resourceHubs.map((page) => page.path), "sitemap"];
  return paths.map((path) => ({ url: `${getSiteUrl()}/${path}` }));
}
