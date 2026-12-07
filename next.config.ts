import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The VPS container image sets BUILD_STANDALONE=1 to get a self-contained
  // server.js. Other builds (CI, Hostinger) keep the default output so that
  // `next start` still works there.
  output: process.env.BUILD_STANDALONE === "1" ? "standalone" : undefined,
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.mobitron.in" }],
        destination: "https://mobitron.in/:path*",
        permanent: true,
      },
      {
        source: "/hyderabad/:path*",
        destination: "/doha/:path*",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
