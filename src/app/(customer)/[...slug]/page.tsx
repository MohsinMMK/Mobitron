import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogIndex, IdentityPage } from "@/components/public/IdentityPages";
import {
  ContentArticle,
  ContentHub,
  VisitorSitemap,
} from "@/components/public/ContentPages";
import { pagesForHub, publicPages, resourceHubs } from "@/lib/public-content";

type ContentRouteProps = { params: Promise<{ slug: string[] }> };
export function generateStaticParams() {
  return [...publicPages, ...resourceHubs, { path: "sitemap" }].map((page) => ({
    slug: page.path.split("/"),
  }));
}
export async function generateMetadata({
  params,
}: ContentRouteProps): Promise<Metadata> {
  const path = (await params).slug.join("/");
  const page =
    publicPages.find((item) => item.path === path) ??
    resourceHubs.find((item) => item.path === path);
  if (!page && path !== "sitemap") notFound();
  return {
    title: page?.title ?? "Website sitemap",
    description:
      page?.summary ??
      "Explore Mobitron devices, repair services, business technology, and practical guides.",
    alternates: { canonical: `/${path}` },
    openGraph: {
      title: page?.title ?? "Website sitemap",
      description: page?.summary,
      url: `/${path}`,
      type: path.startsWith("blog/") ? "article" : "website",
    },
  };
}
export default async function PublicContentRoute({
  params,
}: ContentRouteProps) {
  const path = (await params).slug.join("/");
  if (path === "sitemap") return <VisitorSitemap />;
  const hub = resourceHubs.find((item) => item.path === path);
  if (path === "blog") return <BlogIndex pages={pagesForHub("blog")} />;
  if (hub)
    return (
      <ContentHub
        path={path}
        title={hub.title}
        summary={hub.summary}
        pages={pagesForHub(path)}
      />
    );
  const page = publicPages.find((item) => item.path === path);
  if (!page) notFound();
  if (["about", "support", "faq"].includes(path))
    return <IdentityPage page={page} />;
  return <ContentArticle page={page} />;
}
