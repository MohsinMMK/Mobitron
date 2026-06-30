import type { Metadata } from "next";
import { Geist, Geist_Mono, Raleway, Manrope } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const manropeHeading = Manrope({subsets:['latin'],variable:'--font-heading'});

const raleway = Raleway({subsets:['latin'],variable:'--font-sans'});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mobitron.in"),
  title: {
    default: "Mobitron | Doorstep smart-device repair in Hyderabad",
    template: "%s | Mobitron",
  },
  description:
    "Mobitron routes Hyderabad smart-device repair requests to vetted technicians for quote-first doorstep and pickup service.",
  openGraph: {
    title: "Mobitron smart-device repair in Hyderabad",
    description:
      "Guided phone, tablet, laptop, watch, and audio repair requests with technician assignment and warranty tracking.",
    url: "https://mobitron.in",
    siteName: "Mobitron",
    locale: "en_IN",
    type: "website",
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
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", raleway.variable, manropeHeading.variable)}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
