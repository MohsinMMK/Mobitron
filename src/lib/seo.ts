import type { Metadata } from "next";
import { getSiteUrl, siteConfig } from "./site-config";
import { contentParent, type PublicPage } from "./public-content";

export const socialImage = {
  url: "/mobitron/social-card.jpg",
  width: 1200,
  height: 630,
  alt: "Mobitron devices, repairs, and business technology in Doha",
};

export function pageMetadata(path: string, title: string, description: string,
  options: { article?: boolean; index?: boolean } = {}): Metadata {
  return {
    title, description,
    alternates: { canonical: path },
    robots: { index: options.index ?? true, follow: true },
    openGraph: {
      title: `${title} | ${siteConfig.name}`, description, url: path,
      siteName: siteConfig.name, locale: "en_QA",
      type: options.article ? "article" : "website", images: [socialImage],
    },
    twitter: {
      card: "summary_large_image", title: `${title} | ${siteConfig.name}`,
      description, images: [socialImage],
    },
  };
}

export function businessGraph() {
  const url = getSiteUrl();
  return [
    {
      "@type": "LocalBusiness", "@id": `${url}/#business`,
      name: siteConfig.name, legalName: siteConfig.companyName, url,
      description: siteConfig.description, logo: `${url}/apple-icon.png`,
      image: `${url}${socialImage.url}`, telephone: siteConfig.phone, email: siteConfig.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Unit No. 11, Building No. 66, Street 850, Zone 25, Al Mansoura",
        addressLocality: siteConfig.city, addressCountry: "QA",
      },
      areaServed: { "@type": "City", name: siteConfig.city }, hasMap: siteConfig.mapUrl,
    },
    {
      "@type": "WebSite", "@id": `${url}/#website`, url, name: siteConfig.name,
      inLanguage: siteConfig.locale, publisher: { "@id": `${url}/#business` },
    },
  ];
}

export function pageGraph(path: string, title: string, description: string, page?: PublicPage) {
  const base = getSiteUrl();
  const url = new URL(path, base).href;
  const parent = page ? contentParent(page) : undefined;
  const breadcrumbs = [
    { name: "Home", item: `${base}/` },
    ...(parent ? [{ name: parent.title, item: `${base}${parent.path}` }] : []),
    { name: title, item: url },
  ];
  return [
    {
      "@type": page?.group === "Blog" ? "Article" : path === "/contact" ? "ContactPage" : path === "/about" ? "AboutPage" : "WebPage",
      "@id": `${url}#page`, url, name: title, description,
      ...(page?.group === "Blog" ? { headline: title, author: { "@id": `${base}/#business` } } : {}),
      inLanguage: siteConfig.locale, isPartOf: { "@id": `${base}/#website` },
      publisher: { "@id": `${base}/#business` },
      ...(path !== "/" ? { breadcrumb: { "@id": `${url}#breadcrumb` } } : {}),
      ...(page?.path === "faq" ? {
        "@type": "FAQPage",
        mainEntity: page.sections.map((section) => ({
          "@type": "Question", name: section.heading,
          acceptedAnswer: { "@type": "Answer", text: section.paragraphs.join(" ") },
        })),
      } : {}),
    },
    ...(path === "/" ? [] : [{
      "@type": "BreadcrumbList", "@id": `${url}#breadcrumb`,
      itemListElement: breadcrumbs.map((item, index) => ({
        "@type": "ListItem", position: index + 1, ...item,
      })),
    }]),
  ];
}

export function serializeStructuredData(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
