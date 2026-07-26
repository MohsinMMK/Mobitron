import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/technician", "/status", "/book"],
    },
    sitemap: "https://mobitron.in/sitemap.xml",
  };
}
