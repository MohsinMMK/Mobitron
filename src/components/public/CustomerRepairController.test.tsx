import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it, vi } from "vitest";

import { CustomerRepairController } from "./CustomerRepairController";

vi.mock("./RepairRequestDrawer", () => ({
  RepairRequestDrawer: ({
    open,
    sourcePath,
  }: {
    open: boolean;
    sourcePath?: string;
  }) =>
    open ? (
      <div role="dialog">Drawer opened for {sourcePath ?? "/"}</div>
    ) : null,
}));

describe("CustomerRepairController", () => {
  it("renders a fixed bottom repair CTA and opens the shared drawer", () => {
    render(
      <CustomerRepairController
        sourcePath="/hyderabad/mobile/apple/iphone-15/screen-repair"
        bottomLabel="iPhone 15 screen repair"
        bottomContext="Quote before work"
      >
        {({ openRepair }) => (
          <button type="button" onClick={openRepair}>
            Hero repair CTA
          </button>
        )}
      </CustomerRepairController>,
    );

    const bottomBar = screen.getByTestId("customer-bottom-bar");
    expect(bottomBar.className).toContain("fixed");
    expect(bottomBar.firstElementChild).toHaveClass(
      "border-[#dddddd]",
      "bg-white/95",
    );
    expect(screen.getByTestId("customer-bottom-icon")).toHaveClass(
      "bg-[#181d26]",
    );
    expect(screen.getByTestId("customer-bottom-action")).toHaveClass(
      "bg-[#181d26]",
      "rounded-xl",
    );
    expect(screen.getByText("iPhone 15 screen repair")).toBeInTheDocument();
    expect(screen.getByText("Quote before work")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /start repair request/i }));
    expect(screen.getByRole("dialog")).toHaveTextContent(
      "Drawer opened for /hyderabad/mobile/apple/iphone-15/screen-repair",
    );
  });

  it("shares the same drawer opener with page-level CTAs", () => {
    render(
      <CustomerRepairController sourcePath="/status/test-token">
        {({ openRepair }) => (
          <button type="button" onClick={openRepair}>
            New request from page
          </button>
        )}
      </CustomerRepairController>,
    );

    fireEvent.click(screen.getByRole("button", { name: /new request from page/i }));
    expect(screen.getByRole("dialog")).toHaveTextContent(
      "Drawer opened for /status/test-token",
    );
  });

  it("allows pages with their own desktop CTA to hide the bottom bar at large breakpoints", () => {
    render(
      <CustomerRepairController
        sourcePath="/hyderabad/mobile/samsung/galaxy-s24/screen-repair"
        bottomBarClassName="lg:hidden"
      >
        {({ openRepair }) => (
          <button type="button" onClick={openRepair}>
            Book this repair
          </button>
        )}
      </CustomerRepairController>,
    );

    expect(screen.getByTestId("customer-bottom-bar")).toHaveClass("lg:hidden");
  });
});
