"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import type { PublicPage } from "@/lib/public-content";

const pageSize = 8;
const categoryLabels: Record<string, string> = {
  All: "All topics",
  Repairs: "Repair services",
  Shop: "Devices & accessories",
  Business: "For business",
  Company: "About Mobitron",
  Help: "Customer help",
  Guides: "Practical guides",
  Blog: "Blog articles",
};
export function ResourceDirectory({
  pages,
  searchLabel = "Search help and guides",
}: {
  pages: PublicPage[];
  searchLabel?: string;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const searchId = useId();
  const resultsId = useId();
  const categories = ["All", ...new Set(pages.map((page) => page.group))];
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results = pages.filter((page) => {
    const text =
      `${page.title} ${page.summary} ${page.sections.map((section) => `${section.heading} ${section.paragraphs.join(" ")} ${section.items?.join(" ") ?? ""}`).join(" ")}`.toLowerCase();
    return (
      (category === "All" || category === page.group) &&
      words.every((word) => text.includes(word))
    );
  });
  const startingTopics = [
    "faq",
    "help/tracking",
    "blog/before-device-repair",
    "blog/pre-owned-phone-checklist",
    "business/request-proposal",
    "help/repair-quotes",
    "shop/condition-guide",
    "contact",
  ];
  if (!words.length && category === "All") {
    results.sort((first, second) => {
      const rank = (path: string) => {
        const index = startingTopics.indexOf(path);
        return index < 0 ? startingTopics.length : index;
      };
      return rank(first.path) - rank(second.path);
    });
  }
  const visiblePages = results.slice(0, visibleCount);
  const countMessage = query.trim()
    ? `${results.length} ${results.length === 1 ? "topic" : "topics"} matching “${query.trim()}”. Showing ${visiblePages.length}.`
    : `${results.length} ${results.length === 1 ? "topic" : "topics"} available. Showing ${visiblePages.length}.`;
  function resetDirectory() {
    setQuery("");
    setCategory("All");
    setVisibleCount(pageSize);
  }
  return (
    <section
      className="resource-directory"
      aria-label="Search and browse topics"
    >
      <div className="resource-search">
        <label htmlFor={searchId}>{searchLabel}</label>
        <div>
          <Search size={20} aria-hidden="true" />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setVisibleCount(pageSize);
            }}
            placeholder="Try device preparation or the repair process"
          />
        </div>
      </div>
      {categories.length > 2 && (
        <details
          className="resource-filter-disclosure"
          open={category !== "All" || undefined}
        >
          <summary>
            Filter by topic
            {category !== "All" ? `: ${categoryLabels[category]}` : ""}
          </summary>
          <div
            className="resource-filters"
            role="group"
            aria-label="Filter topics"
          >
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                onClick={() => {
                  setCategory(item);
                  setVisibleCount(pageSize);
                }}
              >
                {categoryLabels[item]}
              </button>
            ))}
          </div>
        </details>
      )}
      <div className="resource-results-heading">
        <h2>
          {query.trim() || category !== "All"
            ? "Matching topics"
            : "Browse topics"}
        </h2>
        {(query || category !== "All") && (
          <button type="button" onClick={resetDirectory}>
            Clear search and filters
          </button>
        )}
      </div>
      <p className="resource-count" role="status" aria-live="polite">
        {countMessage}
      </p>
      <div className="resource-results" id={resultsId}>
        {visiblePages.map((page) => (
          <Link
            href={`/${page.path}`}
            key={page.path}
            className="resource-result"
          >
            <span className="resource-result-group">
              {categoryLabels[page.group]}
            </span>
            <span>
              <h3>{page.title}</h3>
              <p>{page.summary}</p>
            </span>
            <ArrowUpRight size={22} aria-hidden="true" />
          </Link>
        ))}
      </div>
      {visiblePages.length < results.length && (
        <button
          type="button"
          className="site-secondary-button resource-show-more"
          aria-controls={resultsId}
          onClick={() => setVisibleCount((count) => count + pageSize)}
        >
          Show {Math.min(pageSize, results.length - visiblePages.length)} more
          topics
        </button>
      )}
      {results.length === 0 && (
        <div className="resource-empty">
          <h3>No matching topics.</h3>
          <p>
            Try a device name or a shorter phrase. You can also clear the
            filters above.
          </p>
          <Link href="/contact">Choose an enquiry route</Link>
        </div>
      )}
    </section>
  );
}
