import { pageMetadata, pageGraph } from "@/lib/seo";
import { StructuredData } from "@/components/public/StructuredData";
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
  return pageMetadata(`/${path}`, page?.title ?? "Website sitemap",
    page?.summary ?? "Explore Mobitron devices, repair services, business technology, and practical guides.",
    { article: path.startsWith("blog/") });
}
async function ContentRoute({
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

export default async function PublicContentRoute(props: ContentRouteProps) {
  const path = (await props.params).slug.join("/");
  const page = publicPages.find((item) => item.path === path);
  const hub = resourceHubs.find((item) => item.path === path);
  return <>
    <StructuredData graph={pageGraph(`/${path}`, page?.title ?? hub?.title ?? "Website sitemap",
      page?.summary ?? hub?.summary ?? "Explore Mobitron devices, repair services, business technology, and practical guides.", page)} />
    {await ContentRoute(props)}
  </>;
}
