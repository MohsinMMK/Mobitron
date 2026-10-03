import { ExploreTopics } from "@/components/public/ContentPages";
import {
  ArrowDown,
  ArrowRight,
  BadgeCheck,
  Headphones,
  Laptop,
  PackageCheck,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { ShopSectionNav } from "@/components/public/ShopSectionNav";

export const metadata: Metadata = {
  title: "Shop devices and accessories",
  description:
    "Explore new devices, checked pre-owned technology, and accessories from Mobitron in Doha, Qatar.",
};

const catalogueSections = [
  {
    id: "new",
    eyebrow: "New",
    title: "New devices, clearly sourced.",
    description:
      "Phones, laptops, desktops, tablets, and wearables. Availability and price confirmed before every order.",
    categories: [
      { name: "Mobile phones", detail: "Apple and Android", icon: Smartphone },
      { name: "Laptops", detail: "Personal, professional, and business systems", icon: Laptop },
      { name: "Audio & wearables", detail: "Everyday connected devices", icon: Headphones },
    ],
  },
  {
    id: "pre-owned",
    eyebrow: "Checked pre-owned",
    title: "Pre-owned, clearly checked.",
    description:
      "Each device is inspected and its condition is stated before you decide.",
    categories: [
      { name: "Condition checked", detail: "Cosmetic and functional", icon: BadgeCheck },
      { name: "Core functions tested", detail: "Display, battery, ports, connectivity", icon: ShieldCheck },
      { name: "Ready to use", detail: "Reset, cleaned, prepared", icon: PackageCheck },
    ],
  },
  {
    id: "accessories",
    eyebrow: "Accessories",
    title: "Accessories that fit.",
    description:
      "Power, protection, audio, and workspace essentials.",
    categories: [
      { name: "Power", detail: "Chargers, cables, power banks", icon: PackageCheck },
      { name: "Protection", detail: "Cases, screen guards, sleeves", icon: ShieldCheck },
      { name: "Work & audio", detail: "Hubs, keyboards, headphones", icon: Headphones },
    ],
  },
] as const;

export default function ShopPage() {
  return (
    <main data-page-intro className="site-page">
      <section className="site-integrated-hero site-subpage-hero" data-signal-surface>
        <Image
          src="/mobitron/shop-devices-neutral.png"
          alt="Premium phones and devices arranged for the Mobitron catalogue"
          fill
          priority
          sizes="100vw"
          className="site-subpage-hero-media object-center"
        />
        <div className="site-subpage-hero-scrim" aria-hidden="true" />
        <div className="site-subpage-hero-content">
          <div>
            <p className="site-hero-label">
              Shop / Doha
            </p>
            <h1 className="site-subpage-hero-title mt-6">
              Find your next device.
            </h1>
          </div>

          <div className="site-subpage-hero-support">
            <p className="site-subpage-hero-copy">
              New, checked pre-owned, and accessories.
            </p>
            <Link href="#shop-sections" className="mobitron-dark-outline-button">
              Browse categories
              <ArrowDown className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <div id="shop-sections" className="scroll-mt-20">
        <ShopSectionNav
          sections={catalogueSections.map((section) => ({
            id: section.id,
            label: section.eyebrow,
          }))}
        />
      </div>

      <div>
        {catalogueSections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="scroll-mt-28 border-b border-[var(--site-line)] py-16 sm:py-24"
          >
            <div className="site-frame grid gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <p className="site-rule-label">{section.eyebrow}</p>
                <h2 className="site-section-heading mt-5 max-w-2xl">{section.title}</h2>
                <p className="site-body-copy mt-5 max-w-xl">{section.description}</p>
              </div>

              <ul className="border-t border-[var(--site-line)] lg:col-span-7">
                {section.categories.map((category) => {
                  const Icon = category.icon;
                  return (
                    <li
                      key={category.name}
                      className="grid grid-cols-[2.75rem_1fr] items-center gap-4 border-b border-[var(--site-line)] py-6 sm:py-8"
                    >
                      <span className="grid size-11 place-items-center rounded-full bg-[var(--site-surface-strong)] text-[var(--site-maroon)]">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block text-lg font-medium tracking-[-0.02em]">{category.name}</span>
                        <span className="mt-1 block text-sm leading-6 text-[var(--site-muted)]">
                          {category.detail}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        ))}
      </div>

      <section className="site-maroon-band py-16 text-[var(--site-on-maroon)] sm:py-24">
        <div className="site-frame flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="max-w-3xl text-4xl font-normal leading-[0.98] tracking-[-0.04em] sm:text-6xl">
              Buying for work?
            </h2>
          </div>
          <Link href="/business" className="site-light-button shrink-0">
            Explore Business
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
      <section className="content-topic-section"><div className="site-frame"><h2 className="site-section-heading">More from Mobitron.</h2><p className="site-body-copy mt-5">Our wider trading categories include perfumes and cosmetics. Ask the team about products and availability.</p><div className="content-topic-links"><Link href="/shop/perfumes">Perfumes<ArrowRight size={18} aria-hidden="true" /></Link><Link href="/shop/cosmetics">Cosmetics<ArrowRight size={18} aria-hidden="true" /></Link></div></div></section>
      <ExploreTopics group="Shop" />
    </main>
  );
}
