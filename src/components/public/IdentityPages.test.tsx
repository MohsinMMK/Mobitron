import { render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it } from "vitest";
import { BlogIndex, IdentityPage } from "./IdentityPages";
import { ContentHub } from "./ContentPages";
import { pagesForHub, publicPages } from "@/lib/public-content";

function pageFor(path: string) {
  const page = publicPages.find((item) => item.path === path);
  if (!page) throw new Error(`Missing page: ${path}`);
  return page;
}

describe("distinct public destinations", () => {
  it("offers direct answers on the FAQ page without a resource directory", () => {
    render(<IdentityPage page={pageFor("faq")} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Frequently asked questions",
    );
    const question = screen.getByText("Does a booking approve the repair?");
    expect(question.tagName).toBe("SUMMARY");
    expect(question.closest("details")).toHaveTextContent(
      "Repair work starts after you approve a quote",
    );
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    expect(
      within(
        screen.getByRole("navigation", { name: "Breadcrumb" }),
      ).queryByRole("link", { name: "Help & guides" }),
    ).not.toBeInTheDocument();
  });
  it("puts tracking and contact actions first on customer help", () => {
    render(<IdentityPage page={pageFor("support")} />);
    const actions = screen.getByRole("navigation", {
      name: "Customer help actions",
    });
    expect(
      within(actions).getByRole("link", { name: /Track your repair/ }),
    ).toHaveAttribute("href", "/track");
    expect(
      within(actions).getByRole("link", { name: /Contact Mobitron/ }),
    ).toHaveAttribute("href", "/contact");
    expect(
      screen.getByRole("link", { name: /Understanding repair quotes/ }),
    ).toHaveAttribute("href", "/help/repair-quotes");
    expect(
      screen.queryByRole("link", {
        name: /Prepare your device for assessment/,
      }),
    ).not.toBeInTheDocument();
  });
  it("gives About a company story and capability links", () => {
    render(<IdentityPage page={pageFor("about")} />);
    expect(
      screen.getByRole("navigation", { name: "Discover Mobitron" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Find us in Al Mansoura, Doha" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  });
  it("keeps articles on the blog and uses article links", () => {
    render(<BlogIndex pages={pagesForHub("blog")} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "The Mobitron Blog",
    );
    expect(
      screen
        .getAllByRole("link", { name: "Read article" })
        .every((link) => link.getAttribute("href")?.startsWith("/blog/")),
    ).toBe(true);
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  });
  it("searches only guidance in Help and Guides", () => {
    render(
      <ContentHub
        title="Help & guides"
        summary="Practical guidance"
        path="resources"
        pages={pagesForHub("resources")}
      />,
    );
    const directory = screen.getByRole("region", {
      name: "Search and browse topics",
    });
    const targets = within(directory)
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"));
    expect(targets).toContain("/guides/repair-process");
    expect(
      targets.some(
        (target) =>
          target?.startsWith("/blog/") ||
          ["/about", "/support", "/contact", "/faq"].includes(target ?? ""),
      ),
    ).toBe(false);
  });
});
