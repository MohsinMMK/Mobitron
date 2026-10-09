import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Public noindex workflows must remain crawlable to expose the directive.
      disallow: ["/api/", "/admin", "/technician", "/status/"],
    },
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  };
}
