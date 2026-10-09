import { afterEach, describe, expect, it, vi } from "vitest";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { publicPages } from "./public-content";
import { businessGraph, pageGraph, pageMetadata, serializeStructuredData } from "./seo";
import { getGeneratedSeoPages } from "./catalog";

afterEach(() => vi.unstubAllEnvs());

describe("search publishing contract", () => {
  it("keeps public canonical URLs and social destinations aligned", () => {
    for (const page of publicPages) {
      const meta = pageMetadata(`/${page.path}`, page.title, page.summary);
      expect(meta.alternates?.canonical).toBe(`/${page.path}`);
      expect(meta.openGraph).toMatchObject({ url: `/${page.path}`, description: page.summary });
      expect(meta.twitter).toMatchObject({ card: "summary_large_image", description: page.summary });
      expect(meta.robots).toMatchObject({ index: true, follow: true });
    }
  });

  it("excludes repetitive request forms and private workflows from the canonical sitemap", () => {
    const paths = sitemap().map((page) => new URL(page.url).pathname);
    expect(paths).toHaveLength(73);
    expect(paths).toContain("/");
    expect(paths).not.toContain("/track");
    expect(paths.some((path) => /^\/(doha|book|login|status|api|admin|technician)(\/|$)/.test(path))).toBe(false);
    expect(sitemap().every((page) => !page.lastModified)).toBe(true);
    const policy = robots().rules;
    expect(policy).toMatchObject({ allow: "/" });
    expect(JSON.stringify(policy)).not.toMatch(/\/book|\/doha|\/login|\/track/);
  });

  it("retains request URLs without asserting a warranty for diagnosis-only faults", () => {
    const pages = getGeneratedSeoPages();
    expect(pages).toHaveLength(612);
    for (const page of pages.filter((page) => !page.warrantyEligible)) {
      expect(page.description).not.toMatch(/90-day warranty/);
      expect(page.description).toContain("diagnosis");
    }
  });

  it("uses supplied company facts without invented stock, ratings, hours, or offers", () => {
    const graph = businessGraph();
    expect(graph[0]).toMatchObject({
      name: "Mobitron", telephone: "+974 71517671",
      address: { addressLocality: "Doha", addressCountry: "QA" },
    });
    expect(JSON.stringify(graph)).not.toMatch(/aggregateRating|review|openingHours|InStock|offers/);
    const faq = publicPages.find((page) => page.path === "faq")!;
    const faqGraph = pageGraph("/faq", faq.title, faq.summary, faq);
    expect(faqGraph[0]).toMatchObject({
      "@type": "FAQPage",
      mainEntity: faq.sections.map((section) => ({
        "@type": "Question", name: section.heading,
        acceptedAnswer: { "@type": "Answer", text: section.paragraphs.join(" ") },
      })),
    });
  });

  it("prevents content from closing an inline JSON-LD script", () => {
    const payload = { name: "</script><script>alert(1)</script>" };
    const serialized = serializeStructuredData(payload);
    expect(serialized).not.toContain("<");
    expect(JSON.parse(serialized)).toEqual(payload);
  });
});
