import type { PublicPage } from "./public-content";

export type VisitorJourney = "buying" | "repair" | "business" | "help";
export interface NextStep {
  heading: string;
  description: string;
  href: string;
  label: string;
  copyBrief?: boolean;
}
const buyingGuides = new Set([
  "pre-owned-phone-checklist",
  "choosing-a-work-laptop",
  "tablet-or-laptop",
  "accessory-compatibility",
  "buying-checklist",
]);
const businessGuides = new Set([
  "business-device-brief",
  "deployment-handover",
  "support-scope",
  "business-requirements",
]);

export function getVisitorJourney(page: PublicPage): VisitorJourney {
  const slug = page.path.split("/").at(-1) ?? "";
  if (page.group === "Shop" || buyingGuides.has(slug)) return "buying";
  if (page.group === "Business" || businessGuides.has(slug)) return "business";
  if (
    page.group === "Repairs" ||
    page.group === "Guides" ||
    page.group === "Blog"
  )
    return "repair";
  return "help";
}
export function getNextStep(page: PublicPage): NextStep {
  if (page.path === "help/tracking")
    return {
      heading: "Check your existing repair.",
      description: "Have your tracking code or private status link ready.",
      href: "/track",
      label: "Track my repair",
    };
  if (page.path === "help/repair-quotes")
    return {
      heading: "Review the quote for your request.",
      description:
        "Open your private status link to view the quote and any available approval action.",
      href: "/track",
      label: "Open my repair status",
    };
  if (page.path === "contact" || page.path === "support")
    return {
      heading: "Still have a question?",
      description:
        "Check the common questions about booking, quotes, tracking, and purchases.",
      href: "/faq",
      label: "Read common questions",
    };
  if (
    page.path === "help/preparing-your-device" ||
    getVisitorJourney(page) === "repair"
  )
    return {
      heading: "Tell us about your device.",
      description:
        "Choose your device and describe the problem. Repair work starts only after you approve a quote.",
      href: "/book",
      label: "Start a repair request",
    };
  if (page.group === "Shop")
    return {
      heading: "Ask about availability.",
      description:
        "Contact Mobitron with the item, specification, and quantity you need. Confirm availability and the complete offer before an order.",
      href: "/contact",
      label: "Contact Mobitron",
    };
  if (getVisitorJourney(page) === "buying")
    return {
      heading: "Explore devices and accessories.",
      description:
        "Browse categories, then confirm the exact specification, availability, and price before an order.",
      href: "/shop",
      label: "Browse the shop",
    };
  if (getVisitorJourney(page) === "business")
    return {
      heading: "Prepare your project brief.",
      description:
        "Add your products, quantities, locations, timing, and support needs. Copying this checklist prepares a brief; it does not submit an enquiry.",
      href: "/business/request-proposal",
      label: "Prepare a business brief",
      copyBrief: true,
    };
  return {
    heading: "Choose the right enquiry route.",
    description:
      "Get started with a purchase, a repair, an existing request, or a business project.",
    href: "/contact",
    label: "Choose an enquiry route",
  };
}

export const resourceStartingPoints = [
  {
    href: "/guides/buying",
    title: "Choose a device",
    description: "Compare options and understand pre-owned condition.",
  },
  {
    href: "/guides/repairs",
    title: "Understand a repair",
    description: "Prepare your device and know how quotes work.",
  },
  {
    href: "/guides/business",
    title: "Plan business technology",
    description: "Prepare requirements for procurement and rollout.",
  },
] as const;
