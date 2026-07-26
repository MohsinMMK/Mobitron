import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it } from "vitest";

import { SeoRepairRequestPanel } from "./SeoRepairRequestPanel";

function renderPanel(
  sourcePath = "/hyderabad/mobile/samsung/galaxy-s24/screen-repair",
) {
  render(
    <SeoRepairRequestPanel
      sourcePath={sourcePath}
      deviceLabel="Samsung Galaxy S24"
      issueLabel="Screen repair"
      repairMode="doorstep"
      warrantyLabel="90 days eligible"
      hint="Screen repair is usually doorstep eligible after technician review."
    />,
  );
}

describe("SeoRepairRequestPanel", () => {
  it("keeps the default Mobitron panel even for Samsung repair pages", () => {
    renderPanel();

    expect(screen.queryByAltText("Samsung logo")).not.toBeInTheDocument();
    expect(screen.queryByText("Galaxy repair request")).not.toBeInTheDocument();
    expect(
      screen.queryByText(/independent mobitron repair intake/i),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /start repair request/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /start samsung repair request/i }),
    ).not.toBeInTheDocument();
  });

  it("keeps the default panel when no supported brand identity is provided", () => {
    renderPanel();

    expect(screen.queryByText("Galaxy repair request")).not.toBeInTheDocument();
    expect(
      screen.queryByText(/independent mobitron repair intake/i),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /start repair request/i }),
    ).toBeInTheDocument();
  });

  it("prefills the booking route from the SEO source path on both CTAs", () => {
    renderPanel();

    const expectedHref =
      "/book?category=mobile&brand=samsung&model=galaxy-s24&issue=screen-repair&sourcePath=%2Fhyderabad%2Fmobile%2Fsamsung%2Fgalaxy-s24%2Fscreen-repair";

    expect(screen.getByTestId("seo-repair-primary-link")).toHaveAttribute(
      "href",
      expectedHref,
    );
    expect(screen.getByTestId("seo-repair-mobile-link")).toHaveAttribute(
      "href",
      expectedHref,
    );
  });

  it("normalizes absolute source URLs before deriving booking slugs", () => {
    renderPanel(
      "https://mobitron.in/hyderabad/mobile/apple/iphone-15/battery-service/?campaign=seo#book",
    );

    const href = screen
      .getByTestId("seo-repair-primary-link")
      .getAttribute("href");
    const bookingUrl = new URL(href ?? "", "https://mobitron.in");

    expect(bookingUrl.pathname).toBe("/book");
    expect(bookingUrl.searchParams.get("category")).toBe("mobile");
    expect(bookingUrl.searchParams.get("brand")).toBe("apple");
    expect(bookingUrl.searchParams.get("model")).toBe("iphone-15");
    expect(bookingUrl.searchParams.get("issue")).toBe("battery-service");
    expect(bookingUrl.searchParams.get("sourcePath")).toBe(
      "/hyderabad/mobile/apple/iphone-15/battery-service",
    );
  });
});
