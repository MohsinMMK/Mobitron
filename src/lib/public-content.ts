import { getVisitorJourney } from "./public-journeys";
import { z } from "zod";
import authoredPages from "@/content/public-pages.json";

export type ContentGroup =
  | "Repairs"
  | "Shop"
  | "Business"
  | "Company"
  | "Help"
  | "Guides"
  | "Blog";
export interface ContentSection {
  heading: string;
  paragraphs: string[];
  items?: string[];
}
export interface PublicPage {
  path: string;
  title: string;
  summary: string;
  group: ContentGroup;
  sections: ContentSection[];
}
const pageSchema = z.object({
  path: z.string().regex(/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/),
  title: z.string().min(1),
  summary: z.string().min(1),
  group: z.enum([
    "Repairs",
    "Shop",
    "Business",
    "Company",
    "Help",
    "Guides",
    "Blog",
  ]),
  sections: z
    .array(
      z.object({
        heading: z.string().min(1),
        paragraphs: z.array(z.string().min(1)),
        items: z.array(z.string().min(1)).optional(),
      }),
    )
    .min(1),
});
export const publicPages: PublicPage[] = z
  .array(pageSchema)
  .parse(authoredPages);
export const contentGroups: ContentGroup[] = [
  "Repairs",
  "Shop",
  "Business",
  "Company",
  "Help",
  "Guides",
  "Blog",
];
export const resourceHubs = [
  {
    path: "resources",
    title: "Help & guides",
    summary:
      "Practical steps for repairs, services, choosing a device, and planning technology for your team.",
    groups: ["Guides"] as ContentGroup[],
  },
  {
    path: "blog",
    title: "The Mobitron Blog",
    summary:
      "Articles on devices, software, and everyday technology decisions. Read, learn, and explore at your own pace.",
    groups: ["Blog"] as ContentGroup[],
  },
  {
    path: "guides/buying",
    title: "Buying guides",
    summary:
      "Understand specifications, condition, and the complete offer before you choose a device.",
    groups: ["Guides"] as ContentGroup[],
  },
  {
    path: "guides/repairs",
    title: "Repair & service guides",
    summary:
      "Prepare your device, choose a service, and understand how a repair request works.",
    groups: ["Guides"] as ContentGroup[],
  },
  {
    path: "guides/business",
    title: "Business guides",
    summary:
      "Prepare requirements for device supply, workstation setup, and ongoing support.",
    groups: ["Guides"] as ContentGroup[],
  },
] as const;
export const buyingArticles = new Set(["buying-checklist"]);
export const businessArticles = new Set(["business-requirements"]);
export function pagesForHub(path: string): PublicPage[] {
  const hub = resourceHubs.find((item) => item.path === path);
  if (!hub) return [];
  return publicPages.filter((page) => {
    if (!hub.groups.includes(page.group)) return false;
    if (!path.startsWith("guides/")) return true;
    const slug = page.path.split("/").at(-1) ?? "";
    return path === "guides/buying"
      ? buyingArticles.has(slug)
      : path === "guides/business"
        ? businessArticles.has(slug)
        : !buyingArticles.has(slug) && !businessArticles.has(slug);
  });
}
export function contentParent(
  page: PublicPage,
): { path: string; title: string } | undefined {
  if (["about", "contact", "support", "faq"].includes(page.path))
    return undefined;
  if (page.path.startsWith("blog/")) return { path: "/blog", title: "Blog" };
  if (page.group === "Guides")
    return { path: "/resources", title: "Help & guides" };
  if (page.group === "Company")
    return { path: "/about", title: "About Mobitron" };
  if (page.group === "Help")
    return { path: "/support", title: "Customer help" };
  return page.group === "Repairs"
    ? { path: "/services", title: "Services" }
    : page.group === "Shop"
      ? { path: "/shop", title: "Shop" }
      : { path: "/business", title: "Business" };
}
export function relatedPages(page: PublicPage): PublicPage[] {
  return publicPages
    .filter(
      (item) =>
        item.group === page.group &&
        item.path !== page.path &&
        ((page.group !== "Guides" && page.group !== "Blog") ||
          getVisitorJourney(item) === getVisitorJourney(page)),
    )
    .slice(0, 3);
}
export const corePublicLinks = [
  { path: "", title: "Home", group: "Company" },
  { path: "shop", title: "Shop", group: "Shop" },
  { path: "services", title: "Services", group: "Repairs" },
  { path: "business", title: "Business", group: "Business" },
  { path: "how-it-works", title: "How repair booking works", group: "Repairs" },
  { path: "book", title: "Book a repair", group: "Help" },
  { path: "track", title: "Track a repair", group: "Help" },
];
