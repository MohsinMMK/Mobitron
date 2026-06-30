import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { SeoRepairRequestPanel } from "./SeoRepairRequestPanel";

vi.mock("./CustomerRepairController", () => ({
  CustomerRepairController: ({
    children,
  }: {
    children: (actions: { openRepair: () => void }) => ReactNode;
  }) => <>{children({ openRepair: vi.fn() })}</>,
}));

function renderPanel() {
  render(
    <SeoRepairRequestPanel
      sourcePath="/hyderabad/mobile/samsung/galaxy-s24/screen-repair"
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
    expect(screen.getByRole("button", { name: /start repair request/i })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /start samsung repair request/i }),
    ).not.toBeInTheDocument();
  });

  it("keeps the default panel when no supported brand identity is provided", () => {
    renderPanel();

    expect(screen.queryByText("Galaxy repair request")).not.toBeInTheDocument();
    expect(
      screen.queryByText(/independent mobitron repair intake/i),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /start repair request/i })).toBeInTheDocument();
  });
});
