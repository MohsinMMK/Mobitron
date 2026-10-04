import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { PublicIllustratedHero } from "./PublicIllustratedHero";
import { ContentBreadcrumb } from "./ContentPages";
import { CompanyContact } from "./CompanyContact";
import { publicPages, type PublicPage } from "@/lib/public-content";

function PageSections({ page }: { page: PublicPage }) {
  return (
    <>
      {page.sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {section.items && (
            <ul>
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </>
  );
}

export function IdentityPage({ page }: { page: PublicPage }) {
  const isFaq = page.path === "faq";
  const isSupport = page.path === "support";
  const isAbout = page.path === "about";
  const title = isSupport ? "Customer help" : page.title;
  const supportPages = publicPages.filter(
    (item) => item.group === "Help" && item.path.startsWith("help/"),
  );
  return (
    <main
      className={`site-page content-page identity-page ${isFaq ? "faq-page" : isSupport ? "support-page" : "about-page"}${isAbout ? " site-illustrated-page" : ""}`}
    >
      {isAbout && <PublicIllustratedHero path="About" title={title}>
        <Link href="/contact" className="mobitron-hero-action is-primary">
          <span>Contact Mobitron</span>
          <span className="mobitron-hero-action-icon" aria-hidden="true"><ArrowUpRight size={18} /></span>
        </Link>
      </PublicIllustratedHero>}
      <div className={`site-frame${isAbout ? " site-page-canvas" : ""}`}>
        {!isAbout && <div className="content-opening">
          <ContentBreadcrumb title={title} />
          <header className="content-intro">
            <h1>{title}</h1>
            <p>
              {isFaq
                ? "Quick answers about booking, quotes, tracking, purchases, and business enquiries."
                : isSupport
                  ? "Follow an existing repair, understand your quote, or get in touch with Mobitron."
                  : page.summary}
            </p>
          </header>
        </div>}
        {isFaq ? (
          <>
            <div className="faq-answers">
              {page.sections.map((section) => (
                <details key={section.heading}>
                  <summary>
                    {section.heading}
                    <ChevronDown size={20} aria-hidden="true" />
                  </summary>
                  <div>
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </details>
              ))}
            </div>
            <div className="identity-close">
              <h2>Need more detail?</h2>
              <p>
                Use practical guides to prepare your device or understand the
                repair process.
              </p>
              <Link href="/resources">
                Explore help & guides
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/support">
                Get customer help
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </>
        ) : isSupport ? (
          <>
            <nav className="support-actions" aria-label="Customer help actions">
              <Link href="/track">
                <h2>Track your repair</h2>
                <p>Use your tracking code or private status link.</p>
                <ArrowRight aria-hidden="true" />
              </Link>
              <Link href="/contact">
                <h2>Contact Mobitron</h2>
                <p>Call, email, or find our location in Doha.</p>
                <ArrowRight aria-hidden="true" />
              </Link>
            </nav>
            <section className="support-topics">
              <h2>Help with your request or purchase</h2>
              {supportPages.map((item) => (
                <Link href={`/${item.path}`} key={item.path}>
                  <span>
                    <h3>{item.title}</h3>
                    <p>{item.summary}</p>
                  </span>
                  <ArrowRight size={20} aria-hidden="true" />
                </Link>
              ))}
            </section>
            <div className="identity-close">
              <h2>Before you start</h2>
              <p>
                For common questions, visit FAQs. For preparation and service
                instructions, use Help & guides.
              </p>
              <Link href="/faq">
                Read FAQs
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/resources">
                Explore help & guides
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="about-story content-article">
              {isAbout && <p>{page.summary}</p>}
              <PageSections page={page} />
            </div>
            <nav className="about-paths" aria-label="Discover Mobitron">
              {[
                {
                  href: "/shop",
                  title: "Devices & accessories",
                  description:
                    "Explore our trading categories and confirm availability.",
                },
                {
                  href: "/services",
                  title: "Mobile & laptop care",
                  description:
                    "Diagnostics, repairs, upgrades, and software support.",
                },
                {
                  href: "/business",
                  title: "Technology for teams",
                  description:
                    "Device supply, workstation setup, and project support.",
                },
              ].map((item) => (
                <Link key={item.href} href={item.href}>
                  <h2>{item.title}</h2>
                  <p>{item.description}</p>
                  <ArrowRight size={20} aria-hidden="true" />
                </Link>
              ))}
            </nav>
            <div className="identity-close">
              <Link href="/why-mobitron">
                Our approach
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/company/technology">
                Technology for individuals and teams
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <section className="about-location">
              <h2>Find us in Al Mansoura, Doha</h2>
              <CompanyContact />
            </section>
          </>
        )}
      </div>
    </main>
  );
}

function readingMinutes(page: PublicPage): number {
  return Math.max(
    1,
    Math.ceil(
      (
        page.summary +
        page.sections.flatMap((section) => section.paragraphs).join(" ")
      ).split(/\s+/).length / 200,
    ),
  );
}
export function BlogIndex({ pages }: { pages: PublicPage[] }) {
  const [featured, ...articles] = pages;
  return (
    <main className="site-page content-page blog-page">
      <div className="site-frame">
        <div className="content-opening">
          <ContentBreadcrumb title="Blog" />
          <header className="content-intro">
            <h1>The Mobitron Blog</h1>
            <p>
              Perspectives on devices, software, and everyday technology
              decisions.
            </p>
          </header>
        </div>
        {featured && (
          <article className="blog-feature">
            <h2>
              <Link href={`/${featured.path}`}>{featured.title}</Link>
            </h2>
            <p>{featured.summary}</p>
            <span>{readingMinutes(featured)} minute read</span>
            <Link className="blog-read" href={`/${featured.path}`}>
              Read article
              <ArrowRight size={20} aria-hidden="true" />
            </Link>
          </article>
        )}
        <section className="blog-articles" aria-label="More blog articles">
          {articles.map((page) => (
            <article key={page.path}>
              <h2>
                <Link href={`/${page.path}`}>{page.title}</Link>
              </h2>
              <p>{page.summary}</p>
              <span>{readingMinutes(page)} minute read</span>
              <Link href={`/${page.path}`}>
                Read article
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
