"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./BusinessPage.module.css";

const brands = [
  { name: "Apple", slug: "apple", category: "Computers & mobile" },
  { name: "Dell", slug: "dell", category: "Laptops & desktops" },
  { name: "HP", slug: "hp", category: "Laptops & desktops" },
  { name: "Lenovo", slug: "lenovo", category: "Workplace computing" },
  { name: "ASUS", slug: "asus", category: "Laptops & displays" },
  { name: "Samsung", slug: "samsung", category: "Mobile & displays" },
  { name: "Microsoft", slug: "microsoft", category: "Workplace computing" },
  { name: "Cisco", slug: "cisco", category: "Network equipment" },
  { name: "Logitech", slug: "logitech", category: "Workstation accessories" },
  { name: "TP-Link", slug: "tplink", category: "Network equipment" },
  { name: "Acer", slug: "acer", category: "Laptops & desktops" },
  { name: "MSI", slug: "msi", category: "Workplace computing" },
  { name: "Intel", slug: "intel", category: "Computing hardware" },
  { name: "Kingston", slug: "kingston", category: "Memory & storage" },
  { name: "Canon", slug: "canon", category: "Office printers" },
] as const;

export function BusinessBrandWall() {
  const wallRef = useRef<HTMLDivElement>(null);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    const wall = wallRef.current;
    if (!wall) return;
    let isVisible = false;
    const updateRunning = () => setIsRunning(isVisible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      updateRunning();
    }, { threshold: 0.15 });
    observer.observe(wall);
    document.addEventListener("visibilitychange", updateRunning);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateRunning);
    };
  }, []);

  return (
    <div ref={wallRef} className={styles.brandWall} data-running={isRunning}>
      <div className={styles.sectionHeading}>
        <h2 id="business-brands-title" className={`site-section-heading ${styles.brandHeading}`}><span>Your brands.</span><span>One partner.</span></h2>
        <p className="site-body-copy">Build around the brands your team already uses. We source computers, mobile devices, networking equipment, and accessories to your requirements.</p>
      </div>
      <ul className={styles.brandGrid} aria-label="Brands available for business sourcing">
        {brands.map((brand, index) => (
          <li key={brand.slug} className={styles.brandTile} style={{ "--brand-delay": `${index * 0.05}s` } as CSSProperties}>
            <div className={styles.brandWindow} aria-hidden="true">
              <div className={styles.brandFlipper}>
                <div className={styles.brandFront}>
                  <Image src={`/mobitron/brands/${brand.slug}.svg`} alt="" width={112} height={54} className={styles.brandLogo} data-brand={brand.slug} />
                </div>
                <div className={styles.brandBack}>{brand.category}</div>
              </div>
            </div>
            <span className={styles.brandName}>{brand.name}</span>
          </li>
        ))}
      </ul>
      <div className={styles.brandFootnote}>
        <p>Models, quantities, availability, and terms are confirmed in your proposal.</p>
      </div>
    </div>
  );
}
