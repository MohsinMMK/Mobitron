import type { Metadata } from "next";
import { Figtree, Geist_Mono, Orbitron } from "next/font/google";

import { getSiteUrl, siteConfig } from "@/lib/site-config";
import { socialImage } from "@/lib/seo";

import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: "500",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Mobitron | Devices, repairs, and business technology in Doha",
    template: "%s | Mobitron",
  },
  description: siteConfig.description,
  openGraph: {
    title: "Mobitron technology in Doha",
    description: siteConfig.description,
    url: getSiteUrl(),
    siteName: "Mobitron",
    locale: "en_QA",
    type: "website",
    images: [socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mobitron technology in Doha",
    description: siteConfig.description,
    images: [socialImage],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      data-scroll-behavior="smooth"
      className={`dark h-full antialiased ${figtree.variable} ${geistMono.variable} ${orbitron.variable}`}
      style={{ colorScheme: "dark" }}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
