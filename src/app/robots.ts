import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/technician", "/status", "/book"],
    },
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  };
}
