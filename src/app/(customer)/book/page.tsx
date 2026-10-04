import type { Metadata } from "next";

import { RepairWizard } from "@/components/public/RepairWizard";
import {
  getBrandsForCategory,
  getIssuesForCategory,
  getModelsForBrand,
  seededCatalog,
} from "@/lib/catalog";
import type { RepairRequestFormValues } from "@/lib/schemas";

export const metadata: Metadata = {
  title: "Book a repair",
  description:
    "Choose your device and problem to request a quote-first Mobitron repair.",
  robots: {
    index: false,
    follow: false,
  },
};

type BookPageSearchParams = {
  category?: string | string[];
  brand?: string | string[];
  model?: string | string[];
  issue?: string | string[];
  sourcePath?: string | string[];
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function getBookPreset(
  searchParams: BookPageSearchParams,
): Partial<RepairRequestFormValues> {
  const requestedCategory = firstValue(searchParams.category);
  const categorySlug = seededCatalog.categories.some(
    (category) => category.slug === requestedCategory,
  )
    ? requestedCategory
    : undefined;

  if (!categorySlug) {
    return {};
  }

  const requestedBrand = firstValue(searchParams.brand);
  const brandSlug = getBrandsForCategory(categorySlug).some(
    (brand) => brand.slug === requestedBrand,
  )
    ? requestedBrand
    : undefined;

  const requestedModel = firstValue(searchParams.model);
  const modelSlug =
    brandSlug &&
    getModelsForBrand(categorySlug, brandSlug).some(
      (model) => model.slug === requestedModel,
    )
      ? requestedModel
      : undefined;

  const requestedIssue = firstValue(searchParams.issue);
  const issueSlug = getIssuesForCategory(categorySlug).some(
    (issue) => issue.slug === requestedIssue,
  )
    ? requestedIssue
    : undefined;

  return {
    categorySlug,
    ...(brandSlug ? { brandSlug } : {}),
    ...(modelSlug ? { modelSlug } : {}),
    ...(issueSlug ? { issueSlug } : {}),
  };
}

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<BookPageSearchParams>;
}) {
  const resolvedSearchParams = await searchParams;
  const initialValues = getBookPreset(resolvedSearchParams);
  const requestedSourcePath = firstValue(resolvedSearchParams.sourcePath);
  const sourcePath =
    requestedSourcePath?.startsWith("/") && requestedSourcePath.length <= 256
      ? requestedSourcePath
      : "/book";
  const wizardKey = [
    sourcePath,
    initialValues.categorySlug,
    initialValues.brandSlug,
    initialValues.modelSlug,
    initialValues.issueSlug,
  ]
    .filter(Boolean)
    .join("|");

  return (
    <main className="customer-booking-surface h-[calc(100dvh-4.5rem)] lg:h-[calc(100dvh-5.5rem)] overflow-hidden bg-[var(--site-bg)]">
      <div
        className="mx-auto h-full max-w-5xl px-0 py-0 sm:px-6 sm:py-8"
        data-page-intro
      >
        <RepairWizard
          key={wizardKey}
          className="h-full"
          initialValues={initialValues}
          presentation="page"
          sourcePath={sourcePath}
        />
      </div>
    </main>
  );
}
