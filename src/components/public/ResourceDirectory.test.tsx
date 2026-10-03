import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it } from "vitest";
import { ResourceDirectory } from "./ResourceDirectory";
import { publicPages } from "@/lib/public-content";

describe("ResourceDirectory", () => {
  it("starts with a short list and resets pagination when the search changes", () => {
    render(<ResourceDirectory pages={publicPages} />);
    expect(screen.getAllByRole("link")).toHaveLength(8);
    fireEvent.click(screen.getByRole("button", { name: "Show 8 more topics" }));
    expect(screen.getAllByRole("link")).toHaveLength(16);
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "repair" },
    });
    expect(screen.getAllByRole("link")).toHaveLength(8);
  });
  it("combines topic and text filters and recovers from an empty search", () => {
    render(<ResourceDirectory pages={publicPages} />);
    const search = screen.getByRole("searchbox", {
      name: "Search help and guides",
    });
    fireEvent.click(screen.getByText("Filter by topic"));
    fireEvent.click(screen.getByRole("button", { name: "For business" }));
    fireEvent.change(search, { target: { value: "procurement" } });
    expect(
      screen.getByRole("link", { name: /Device procurement/ }),
    ).toHaveAttribute("href", "/business/procurement");
    expect(
      screen.queryByRole("link", { name: /Phone repair/ }),
    ).not.toBeInTheDocument();
    fireEvent.change(search, { target: { value: "doesnotexist" } });
    expect(
      screen.getByRole("heading", { name: "No matching topics." }),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Clear search and filters" }),
    );
    expect(search).toHaveValue("");
    fireEvent.click(screen.getByText("Filter by topic"));
    expect(screen.getByRole("button", { name: "All topics" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      `${publicPages.length} topics available. Showing 8.`,
    );
  });
});
