"use client";

import { Tabs } from "@base-ui/react/tabs";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { PublicHairlineFigure } from "./PublicHairlineFigure";

const paths = [
  {
    title: "Shop",
    detail: "Devices, ready when you are.",
    description: "New, checked pre-owned, and accessories.",
    href: "/shop",
    action: "Shop devices",
    items: ["New devices", "Checked pre-owned", "Accessories"],
  },
  {
    title: "Services",
    detail: "Repair without the guesswork.",
    description: "Book, approve, and track your repair.",
    href: "/services",
    action: "Book repair",
    items: ["Device diagnosis", "Quote approval", "Repair tracking"],
  },
  {
    title: "Business",
    detail: "Technology for your team.",
    description: "Procurement, setup, rollout, and support.",
    href: "/business",
    action: "Plan project",
    items: ["Hardware procurement", "Project deployment", "Ongoing support"],
  },
] as const;

export function HomePathTabs() {
  return (
    <Tabs.Root defaultValue="Shop" className="mobitron-path-tabs">
      <Tabs.List
        activateOnFocus
        className="mobitron-tab-list"
        aria-label="Explore Mobitron"
      >
        {paths.map((path) => (
          <Tabs.Tab
            key={path.title}
            value={path.title}
            className="mobitron-path-tab"
          >
            <span>{path.title}</span>
            <ArrowUpRight size={20} aria-hidden="true" />
          </Tabs.Tab>
        ))}
        <Tabs.Indicator className="mobitron-tab-indicator" />
      </Tabs.List>
      <div className="mobitron-tab-stage">
        {paths.map((path) => (
          <Tabs.Panel
            key={path.title}
            value={path.title}
            className="mobitron-tab-panel"
          >
            <div className="mobitron-tab-copy">
              <h3>{path.detail}</h3>
              <p>{path.description}</p>
              <ul>
                {path.items.map((item) => (
                  <li key={item}>
                    <span>{item}</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </li>
                ))}
              </ul>
              <Link
                href={path.href}
                aria-label={`${path.action}: ${path.detail}`}
                className="mobitron-tab-action"
              >
                <span>{path.action}</span>
                <ArrowRight size={20} aria-hidden="true" />
              </Link>
            </div>
            <PublicHairlineFigure path={path.title} />
          </Tabs.Panel>
        ))}
      </div>
    </Tabs.Root>
  );
}
