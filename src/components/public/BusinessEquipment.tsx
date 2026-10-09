"use client";

import { Tabs } from "@base-ui/react/tabs";
import { ArrowUpRight, Laptop, Smartphone, Network, Cable } from "lucide-react";
import styles from "./BusinessPage.module.css";

const categories = [
  {
    id: "computers", label: "Laptops & desktops", icon: Laptop,
    title: "The right computer for every role.",
    description: "Choose by workload, specifications, and quantity. Bring your preferred models or let us help shape the equipment list.",
    items: ["Business laptops", "Desktop computers", "Displays & monitors", "Workstation equipment"],
    brands: "Apple · Dell · HP · Lenovo · ASUS · Microsoft",
    href: "/business/procurement",
  },
  {
    id: "mobile", label: "Phones & tablets", icon: Smartphone,
    title: "Equip the people on the move.",
    description: "Plan mobile devices for your team, with quantities, chargers, accessories, and packing requirements in one brief.",
    items: ["Business mobile phones", "Tablets", "Chargers & cables", "Cases & device accessories"],
    brands: "Apple · Samsung",
    href: "/business/bulk-purchasing",
  },
  {
    id: "network", label: "IT & networking", icon: Network,
    title: "Connect the workplace.",
    description: "Discuss your office network requirements, equipment quantities, and setup scope before choosing the hardware.",
    items: ["Routers", "Network switches", "Wireless access points", "Network accessories"],
    brands: "Cisco · TP-Link",
    href: "/business/network-equipment",
  },
  {
    id: "accessories", label: "Accessories", icon: Cable,
    title: "Complete every workstation.",
    description: "Include the everyday essentials in your order. Check compatibility, quantities, and replacements alongside your main devices.",
    items: ["Keyboards & mice", "Headsets & webcams", "Docks & adapters", "Chargers & peripherals"],
    brands: "Logitech · HP · Dell · Lenovo · Samsung",
    href: "/business/workstation-setup",
  },
] as const;

export function BusinessEquipment() {
  return (
    <Tabs.Root defaultValue="computers" className={styles.equipmentTabs}>
      <Tabs.List className={styles.equipmentTabList} aria-label="Business equipment categories">
        {categories.map((category) => {
          const Icon = category.icon;
          return (
            <Tabs.Tab key={category.id} value={category.id} className={styles.equipmentTab}>
              <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
              {category.label}
            </Tabs.Tab>
          );
        })}
      </Tabs.List>
      {categories.map((category) => (
        <Tabs.Panel key={category.id} value={category.id} className={styles.equipmentPanel}>
          <div>
            <h3>{category.title}</h3>
            <p className="site-body-copy">{category.description}</p>
            <a className={styles.textLink} href={category.href}>Explore {category.label.toLowerCase()} <ArrowUpRight size={18} aria-hidden="true" /></a>
          </div>
          <div className={styles.equipmentList}>
            <ul>{category.items.map((item) => <li key={item}>{item}</li>)}</ul>
            <p>{category.brands}</p>
          </div>
        </Tabs.Panel>
      ))}
    </Tabs.Root>
  );
}
