import { pageMetadata, pageGraph } from "@/lib/seo";
import { StructuredData } from "@/components/public/StructuredData";
import { ExploreTopics } from "@/components/public/ContentPages";
import { PublicIllustratedHero } from "@/components/public/PublicIllustratedHero";
import { ArrowUpRight, Check } from "lucide-react";
import Image from "next/image";
import type { Metadata } from "next";

import { BusinessBriefAction } from "@/components/public/BusinessBriefAction";
import { BusinessBrandWall } from "@/components/public/BusinessBrandWall";
import { BusinessEquipment } from "@/components/public/BusinessEquipment";
import styles from "@/components/public/BusinessPage.module.css";

export const metadata: Metadata = pageMetadata('/business', 'Business technology projects', 'Device procurement, project contracting, deployment, and technology support for companies in Doha, Qatar.');

const capabilities = [
  { title: "Project contracting", detail: "Agree the equipment list, quantities, terms, and milestones before work starts.", href: "/business/project-contracting" },
  { title: "Deployment & setup", detail: "Workstation preparation, user configuration, approved software, and a clear handover.", href: "/business/deployment" },
  { title: "Maintenance & upgrades", detail: "Repair coordination, office upgrades, peripheral replacement, and ongoing assistance by agreed scope.", href: "/business/maintenance" },
] as const;

const projectSteps = [
  { title: "Share your requirements", detail: "Tell us what you need, how many, where, and when." },
  { title: "Define the scope", detail: "Review specifications, alternatives, setup, and support." },
  { title: "Review the proposal", detail: "Confirm availability, pricing, terms, and delivery milestones." },
  { title: "Supply & hand over", detail: "Proceed with the agreed equipment, deployment, and support scope." },
] as const;

export default function BusinessPage() {
  return (
    <main data-page-intro className="site-page">
      <StructuredData graph={pageGraph('/business', 'Business technology projects', 'Device procurement, project contracting, deployment, and technology support for companies in Doha, Qatar.')} />
      <PublicIllustratedHero
        path="Business"
        title={<>Equip your<br />business.</>}
        description="Laptops, desktops, phones, IT equipment, and accessories. Sourced in quantity, with setup and ongoing support by agreed scope."
      >
        <a href="#business-brands" className="mobitron-hero-action is-primary">
          <span>Explore business</span>
          <span className="mobitron-hero-action-icon" aria-hidden="true">
            <ArrowUpRight className="size-[18px]" />
          </span>
        </a>
      </PublicIllustratedHero>
      <div className="site-page-canvas">

      <section id="business-brands" className={styles.section} aria-labelledby="business-brands-title">
        <div className="site-frame">
          <BusinessBrandWall />
        </div>
      </section>

      <section id="business-equipment" className={styles.section} aria-labelledby="business-equipment-title">
        <div className="site-frame">
          <div className={styles.sectionHeading}>
            <h2 id="business-equipment-title" className="site-section-heading">What does your<br />team need?</h2>
            <p className="site-body-copy">Start with the equipment. Build a single requirement list across devices, office technology, and the accessories that connect them.</p>
          </div>
          <BusinessEquipment />
        </div>
      </section>

      <section id="business-bulk" className={styles.section} aria-labelledby="business-bulk-title">
        <div className={`site-frame ${styles.bulkSection}`}>
          <div className={styles.bulkPhoto}>
            <Image src="/mobitron/business-deployment-neutral.png" alt="Laptops, mobile phones, network equipment, and cables arranged together for a business order" fill sizes="(max-width: 900px) 100vw, 50vw" />
          </div>
          <div className={styles.bulkCopy}>
            <h2 id="business-bulk-title" className="site-section-heading">A whole team.<br />A complete order.</h2>
            <p className="site-body-copy">New starters, office upgrades, or a larger rollout. Bring devices and accessories together in a bulk-order brief.</p>
            <ul>
              <li><Check size={18} aria-hidden="true" />Products and quantities by team or location</li>
              <li><Check size={18} aria-hidden="true" />Packing and delivery requirements</li>
              <li><Check size={18} aria-hidden="true" />Setup, handover, and support scope</li>
            </ul>
            <a href="#business-brief" className={styles.textLink}>Discuss a bulk order <ArrowUpRight size={18} aria-hidden="true" /></a>
          </div>
        </div>
      </section>

      <section id="business-capabilities" className={styles.section} aria-labelledby="business-capabilities-title">
        <div className="site-frame">
          <div className={styles.sectionHeading}>
            <h2 id="business-capabilities-title" className="site-section-heading">Beyond the<br />equipment.</h2>
            <p className="site-body-copy">Plan how it gets installed, handed over, and maintained. Add the services your project needs to the same proposal.</p>
          </div>
          <ul className={styles.supportRows}>
            {capabilities.map((capability) => (
              <li key={capability.title} className={styles.supportRow}>
                <h3>{capability.title}</h3>
                <p className="site-body-copy">{capability.detail}</p>
                <a href={capability.href} className={styles.textLink}>Explore <span className="sr-only">{capability.title}</span><ArrowUpRight size={18} aria-hidden="true" /></a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="business-process-title">
        <div className="site-frame">
          <h2 id="business-process-title" className="site-section-heading">From your list<br />to your workplace.</h2>
          <ol className={styles.steps}>
            {projectSteps.map((step, index) => (
              <li key={step.title}>
                <span className={styles.stepNumber}>0{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="business-brief" className={`site-maroon-band text-white ${styles.section}`} aria-labelledby="business-brief-title">
        <div className={`site-frame ${styles.briefLayout}`}>
          <div>
            <h2 id="business-brief-title" className="site-section-heading">Let’s build<br />your equipment list.</h2>
            <p>Tell us the products, quantities, locations, timing, and support you need. We return a clear proposal.</p>
          </div>
          <div><BusinessBriefAction /></div>
        </div>
      </section>
      <ExploreTopics group="Business" />
      </div>
    </main>
  );
}
