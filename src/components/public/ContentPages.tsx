import { CompanyContact } from "@/components/public/CompanyContact";
import { PublicIllustratedHero } from "./PublicIllustratedHero";
import { siteConfig } from "@/lib/site-config";
import { getNextStep, resourceStartingPoints } from "@/lib/public-journeys";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { BusinessBriefAction } from "@/components/public/BusinessBriefAction";
import { ResourceDirectory } from "@/components/public/ResourceDirectory";
import {
  contentParent,
  contentGroups,
  corePublicLinks,
  publicPages,
  relatedPages,
  resourceHubs,
  type PublicPage,
} from "@/lib/public-content";

export function ContentBreadcrumb({
  title,
  parent,
}: {
  title: string;
  parent?: { path: string; title: string };
}) {
  return (
    <nav className="content-breadcrumb" aria-label="Breadcrumb">
      <Link href="/">Home</Link>
      <span aria-hidden="true">/</span>
      {parent && (
        <>
          <Link href={parent.path}>{parent.title}</Link>
          <span aria-hidden="true">/</span>
        </>
      )}
      <span aria-current="page">{title}</span>
    </nav>
  );
}
export function ContentHub({
  title,
  summary,
  pages,
  path,
}: {
  title: string;
  summary: string;
  pages: PublicPage[];
  path: string;
}) {
  return (
    <main className="site-page content-page">
      <div className="site-frame">
        <div className="content-opening">
          <ContentBreadcrumb
            title={
              path === "resources"
                ? "Help & guides"
                : path === "blog"
                  ? "Blog"
                  : title.replace(/\.$/, "")
            }
          />
          <header className="content-intro">
            <h1>{title}</h1>
            <p>{summary}</p>
          </header>
        </div>
        {path === "resources" && (
          <>
            <nav
              className="resource-starting-points"
              aria-label="Choose what you need guidance on"
            >
              {resourceStartingPoints.map((item) => (
                <Link href={item.href} key={item.href}>
                  <span>
                    <h2>{item.title}</h2>
                    <p>{item.description}</p>
                  </span>
                  <ArrowRight size={20} aria-hidden="true" />
                </Link>
              ))}
            </nav>
            <div className="resource-existing-repair">
              <span>Looking for a quick answer?</span>
              <Link href="/faq">
                Read FAQs
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </>
        )}
        <ResourceDirectory pages={pages} />
      </div>
    </main>
  );
}
export function ContentArticle({ page }: { page: PublicPage }) {
  const isContact = page.path === "contact";
  const parent = contentParent(page);
  const nextStep = getNextStep(page);
  return (
    <main className={`site-page content-page${isContact ? " site-illustrated-page" : ""}`}>
      {isContact && <PublicIllustratedHero path="Contact" title={page.title}>
        <a href={siteConfig.phoneHref} className="mobitron-hero-action is-primary">
          <span>Call Mobitron</span>
          <span className="mobitron-hero-action-icon" aria-hidden="true"><ArrowUpRight size={18} /></span>
        </a>
      </PublicIllustratedHero>}
      <div className={`site-frame${isContact ? " site-page-canvas" : ""}`}>
        {!isContact && <div className="content-opening">
          <ContentBreadcrumb title={page.title} parent={parent} />
          <header className="content-intro">
            <h1>{page.title}</h1>
            <p>{page.summary}</p>
            {page.group === "Blog" && (
              <p className="content-reading-time">
                {Math.max(
                  1,
                  Math.ceil(
                    (
                      page.summary +
                      page.sections
                        .flatMap((section) => section.paragraphs)
                        .join(" ")
                    ).split(/\s+/).length / 200,
                  ),
                )}{" "}
                minute read · Mobitron Blog
              </p>
            )}
          </header>
        </div>}
        <div
          className={`content-reading-grid${page.path === "contact" ? " is-contact" : ""}`}
        >
          <aside className="content-contents">
            <p>On this page</p>
            <nav aria-label="Article contents">
              {page.sections.map((section, index) => (
                <a key={section.heading} href={`#section-${index}`}>
                  {section.heading}
                </a>
              ))}
            </nav>
            {parent && (
              <Link href={parent.path}>
                More in {parent.title}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
          </aside>
          <article className="content-article">
            {isContact && <p>{page.summary}</p>}
            {page.path === "contact" && <CompanyContact />}
            {["contact", "support"].includes(page.path) && (
              <nav
                className="content-enquiry-routes"
                aria-label="Choose your enquiry"
              >
                <Link href="/shop">
                  Explore device categories
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link href="/book">
                  Start a repair request
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link href="/track">
                  Track an existing repair
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link href="/business/request-proposal">
                  Prepare a business enquiry
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </nav>
            )}
            {page.sections.map((section, index) => (
              <section key={section.heading} id={`section-${index}`}>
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
            <div className="content-next-step">
              <h2>{nextStep.heading}</h2>
              <p>{nextStep.description}</p>
              {nextStep.copyBrief ? (
                <BusinessBriefAction />
              ) : (
                <Link className="site-primary-button" href={nextStep.href}>
                  {nextStep.label}
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              )}
              {parent && (
                <Link className="content-back-link" href={parent.path}>
                  Back to {parent.title.toLowerCase()}
                </Link>
              )}
            </div>
          </article>
        </div>
        <section className="content-related" aria-labelledby="related-title">
          <h2 id="related-title">Keep exploring.</h2>
          {relatedPages(page).map((item) => (
            <Link key={item.path} href={`/${item.path}`}>
              <span>{item.title}</span>
              <ArrowRight size={20} aria-hidden="true" />
            </Link>
          ))}
        </section>
      </div>
    </main>
  );
}
export function VisitorSitemap() {
  const links = [
    ...corePublicLinks,
    ...publicPages,
    ...resourceHubs.map((hub) => ({
      ...hub,
      group: hub.path === "blog" ? "Blog" : "Guides",
    })),
    { path: "sitemap", title: "Visitor sitemap", group: "Help" },
  ];
  return (
    <main className="site-page content-page">
      <div className="site-frame">
        <div className="content-opening">
          <ContentBreadcrumb title="Sitemap" />
          <header className="content-intro">
            <h1>Every path, in one place.</h1>
            <p>
              Browse every public section of the website. Company information,
              customer help, FAQs, guides, and blog articles each have their own
              home.
            </p>
          </header>
        </div>
        <div className="visitor-sitemap">
          {contentGroups.map((group) => (
            <section key={group}>
              <h2>{group}</h2>
              <ul>
                {links
                  .filter((link) => link.group === group)
                  .map((link) => (
                    <li key={link.path}>
                      <Link href={`/${link.path}`}>{link.title}</Link>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
export function ExploreTopics({ group }: { group: PublicPage["group"] }) {
  return (
    <section className="content-topic-section">
      <div className="site-frame">
        <h2 className="site-section-heading">Explore in more detail.</h2>
        <div className="content-topic-links">
          {publicPages
            .filter((page) => page.group === group)
            .map((page) => (
              <Link href={`/${page.path}`} key={page.path}>
                <span>{page.title}</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            ))}
        </div>
      </div>
    </section>
  );
}
export function HomeResources() {
  return (
    <section className="content-home-resources">
      <div className="site-frame">
        <div className="content-home-heading">
          <h2 className="site-section-heading">
            Good questions.
            <br />
            Useful answers.
          </h2>
        </div>
        <div className="content-home-links">
          {[
            {
              href: "/guides/buying",
              title: "Buying guides",
              detail: "Compare devices and understand pre-owned condition.",
            },
            {
              href: "/guides/repairs",
              title: "Repair guidance",
              detail: "Prepare your device and review the proposed work.",
            },
            {
              href: "/guides/business",
              title: "Business resources",
              detail: "Write a clear brief and plan the handover.",
            },
          ].map((item) => (
            <Link href={item.href} key={item.href}>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
              <ArrowRight aria-hidden="true" />
            </Link>
          ))}
        </div>
        <div className="content-home-close">
          <Link href="/blog">
            Read the blog <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/about">
            Get to know Mobitron <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
