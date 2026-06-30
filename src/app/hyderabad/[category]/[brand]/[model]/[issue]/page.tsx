import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Logo } from "@/components/brand/Logo";
import { SeoRepairRequestPanel } from "@/components/public/SeoRepairRequestPanel";
import { findRepairPath, getGeneratedSeoPages } from "@/lib/catalog";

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

export async function generateMetadata(props: {
  params: SeoParams;
}): Promise<Metadata> {
  const params = await props.params;
  const slug = `hyderabad/${params.category}/${params.brand}/${params.model}/${params.issue}`;
  const page = getGeneratedSeoPages().find((item) => item.slug === slug);

  if (!page) {
    return { title: "Repair request" };
  }

  return {
    title: page.title.replace(" | Mobitron", ""),
    description: page.description,
    alternates: {
      canonical: `/${page.slug}`,
    },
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

  if (!path) {
    notFound();
  }

  const pagePath = `/hyderabad/${params.category}/${params.brand}/${params.model}/${params.issue}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "Mobitron",
    areaServed: "Hyderabad",
    url: `https://mobitron.in${pagePath}`,
    description: `Hyderabad repair request for ${path.brand.name} ${path.model.name} ${path.issue.name.toLowerCase()}.`,
    makesOffer: {
      "@type": "Offer",
      itemOffered: `${path.model.name} ${path.issue.name}`,
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <main className="min-h-screen bg-white pb-20 text-[#181d26]">
      <header className="border-b border-[#dddddd] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Logo />
          <Link
            href="/"
            className="rounded-xl border border-[#dddddd] px-4 py-2 text-sm font-medium text-[#181d26]"
          >
            Home
          </Link>
        </div>
      </header>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-8 lg:grid-cols-[0.78fr_1.22fr]">
        <div>
          <p className="text-sm font-medium text-[#1b61c9]">
            Hyderabad repair request
          </p>
          <h1 className="mt-4 text-5xl font-normal leading-tight tracking-normal text-[#181d26]">
            {path.brand.name} {path.model.name}{" "}
            {path.issue.name.toLowerCase()} in Hyderabad
          </h1>
          <p className="mt-5 text-sm leading-7 text-[#333840]">
            Request a vetted technician for {path.category.name.toLowerCase()}.
            Share the exact device and issue, then Mobitron matches the request
            with a Hyderabad repair specialist who quotes before any work
            begins.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Info label="Repair mode" value={path.issue.repairMode} />
            <Info
              label="Warranty"
              value={
                path.issue.warrantyEligible
                  ? `${path.issue.warrantyDays} days eligible`
                  : "Diagnosis only"
              }
            />
            <Info label="Price" value="Quoted after inspection" />
            <Info label="City" value="Hyderabad" />
          </div>
          <div className="mt-6 rounded-lg border border-[#dddddd] bg-white p-5">
            <h2 className="text-lg font-medium">Frequently asked questions</h2>
            <div className="mt-4 grid gap-4 text-sm leading-6 text-[#333840]">
              <p>
                Does Mobitron show a fixed price? No. The technician inspects
                the request and shares a quote before work starts.
              </p>
              <p>
                Is this doorstep or pickup? {path.issue.name} is marked as{" "}
                {path.issue.repairMode}; Mobitron confirms the final repair path
                after reviewing the device details.
              </p>
              <p>
                Is warranty included? Eligible completed repairs can receive a
                standard 90-day warranty record.
              </p>
            </div>
          </div>
        </div>
        <SeoRepairRequestPanel
          sourcePath={pagePath}
          deviceLabel={`${path.brand.name} ${path.model.name}`}
          issueLabel={path.issue.name}
          repairMode={path.issue.repairMode}
          warrantyLabel={
            path.issue.warrantyEligible
              ? `${path.issue.warrantyDays} days eligible`
              : "Diagnosis only"
          }
          hint={path.issue.customerHint}
        />
      </section>
    </main>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[#dddddd] bg-white p-4">
      <div className="text-xs font-medium uppercase tracking-[0.12em] text-[#41454d]">
        {label}
      </div>
      <div className="mt-2 text-base font-medium text-[#181d26]">{value}</div>
    </div>
  );
}
