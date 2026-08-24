import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CustomerShell } from "@/components/public/CustomerShell";
import { SeoRepairRequestPanel } from "@/components/public/SeoRepairRequestPanel";
import { findRepairPath, getGeneratedSeoPages } from "@/lib/catalog";
import { getSiteUrl } from "@/lib/site-config";

type SeoParams = Promise<{
  category: string;
  brand: string;
  model: string;
  issue: string;
}>;

export function generateStaticParams() {
  return getGeneratedSeoPages().map((page) => {
    const [, category, brand, model, issue] = page.slug.split("/");
    return { category, brand, model, issue };
  });
}

export async function generateMetadata(props: { params: SeoParams }): Promise<Metadata> {
  const params = await props.params;
  const slug = `doha/${params.category}/${params.brand}/${params.model}/${params.issue}`;
  const page = getGeneratedSeoPages().find((item) => item.slug === slug);

  if (!page) return { title: "Repair request" };

  return {
    title: page.title.replace(" | Mobitron", ""),
    description: page.description,
    alternates: { canonical: `/${page.slug}` },
    openGraph: {
      title: page.title,
      description: page.description,
      url: `/${page.slug}`,
      type: "website",
    },
  };
}

export default async function SeoRepairPage(props: { params: SeoParams }) {
  const params = await props.params;
  const path = findRepairPath({
    categorySlug: params.category,
    brandSlug: params.brand,
    modelSlug: params.model,
    issueSlug: params.issue,
  });

  if (!path) notFound();

  const pagePath = `/doha/${params.category}/${params.brand}/${params.model}/${params.issue}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "Mobitron",
    areaServed: { "@type": "City", name: "Doha" },
    address: { "@type": "PostalAddress", addressLocality: "Doha", addressCountry: "QA" },
    url: `${getSiteUrl()}${pagePath}`,
    description: `Doha repair request for ${path.brand.name} ${path.model.name} ${path.issue.name.toLowerCase()}.`,
    makesOffer: {
      "@type": "Offer",
      itemOffered: `${path.model.name} ${path.issue.name}`,
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <CustomerShell>
    <main className="site-page pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="site-frame grid gap-10 py-16 sm:py-24 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
        <div>
          <p className="site-rule-label">Doha repair request</p>
          <h1 className="mt-5 text-4xl font-normal leading-[0.98] tracking-[-0.04em] sm:text-6xl">
            {path.brand.name} {path.model.name} {path.issue.name.toLowerCase()} in Doha
          </h1>
          <p className="site-body-copy mt-6 max-w-2xl">
            Share the device and issue. We confirm the repair path and quote.
          </p>
          <div className="mt-8 grid gap-px overflow-hidden rounded-[1rem] border border-[var(--site-line)] bg-[var(--site-line)] sm:grid-cols-2">
            <Info label="Repair mode" value={path.issue.repairMode} />
            <Info label="Warranty" value={path.issue.warrantyEligible ? `${path.issue.warrantyDays} days eligible` : "Diagnosis only"} />
            <Info label="Price" value="Quoted after inspection" />
            <Info label="City" value="Doha" />
          </div>
          <div className="mt-8 border-t border-[var(--site-line)] pt-7">
            <h2 className="text-xl font-medium tracking-[-0.025em]">Before you request</h2>
            <div className="site-body-copy mt-4 grid gap-3 text-sm">
              <p>Work starts after you approve the quote.</p>
              <p>We confirm doorstep or pickup after review.</p>
              <p>Eligible repairs include a warranty record.</p>
            </div>
            <Link href="/services" className="site-secondary-button mt-7">View all services</Link>
          </div>
        </div>

        <SeoRepairRequestPanel
          sourcePath={pagePath}
          deviceLabel={`${path.brand.name} ${path.model.name}`}
          issueLabel={path.issue.name}
          repairMode={path.issue.repairMode}
          warrantyLabel={path.issue.warrantyEligible ? `${path.issue.warrantyDays} days eligible` : "Diagnosis only"}
          hint={path.issue.customerHint}
        />
      </section>
    </main>
    </CustomerShell>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[var(--site-surface)] p-5">
      <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--site-muted)]">{label}</div>
      <div className="mt-2 text-base font-medium">{value}</div>
    </div>
  );
}
