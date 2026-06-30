import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import { RepairWizard } from "./RepairWizard";

vi.mock("next/image", () => ({
  default: (
    props: React.ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean },
  ) => {
    const imageProps = { ...props };
    delete imageProps.fill;

    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img alt={props.alt ?? ""} {...imageProps} />
    );
  },
}));

vi.mock("motion/react", () => ({
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
  motion: {
    div: (
      props: React.HTMLAttributes<HTMLDivElement> & {
      animate?: unknown;
      exit?: unknown;
      initial?: unknown;
      transition?: unknown;
    },
    ) => {
      const divProps = { ...props };
      delete divProps.animate;
      delete divProps.exit;
      delete divProps.initial;
      delete divProps.transition;

      return <div {...divProps}>{props.children}</div>;
    },
  },
}));

describe("RepairWizard", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it("uses customer-ready language in the drawer chrome and step guidance", () => {
    render(<RepairWizard sourcePath="/test" />);

    expect(screen.getAllByText("Device").length).toBeGreaterThan(0);

    const drawerText = document.body.textContent ?? "";

    expect(drawerText).not.toMatch(/admin/i);
    expect(drawerText).not.toMatch(/repair intake/i);
    expect(drawerText).not.toMatch(/build the repair request/i);
    expect(drawerText).not.toMatch(/quote before work/i);
    expect(drawerText).not.toMatch(/Step 1 of 6/i);
  });

  it("uses the Design MD editorial form pattern for the customer flow", () => {
    render(<RepairWizard sourcePath="/test" />);

    expect(screen.getByTestId("repair-wizard-shell")).toHaveClass(
      "bg-white",
      "border-[#dddddd]",
      "shadow-none",
    );
    expect(screen.getByTestId("repair-wizard-header")).toHaveClass(
      "bg-white",
      "text-[#181d26]",
    );
    expect(screen.getByTestId("repair-wizard-header")).not.toHaveTextContent(
      "Tell us what needs fixing",
    );
    expect(screen.getByTestId("repair-wizard-header")).not.toHaveTextContent(
      "Step 1 of 6",
    );
    expect(screen.getByTestId("repair-wizard-header")).not.toHaveTextContent(
      "Repair request",
    );
    expect(screen.getByTestId("repair-wizard-header")).not.toHaveTextContent(
      "Start with the broad device type",
    );
    expect(screen.getByTestId("repair-wizard-header-title")).toHaveTextContent(
      "Device",
    );
    expect(screen.getByTestId("repair-wizard-header-progress")).toHaveClass(
      "bg-[#aa2d00]",
    );
    expect(screen.getByTestId("repair-wizard-body")).toHaveClass(
      "justify-center",
      "px-6",
    );
    expect(screen.getByTestId("repair-wizard-footer")).toHaveClass(
      "bg-white",
      "px-6",
      "py-4",
      "shadow-none",
    );
    expect(screen.getByTestId("repair-wizard-footer")).not.toHaveTextContent(
      "Step 1 of 6",
    );
    expect(screen.getByTestId("repair-wizard-footer")).not.toHaveTextContent(
      /quote before work/i,
    );
    expect(screen.queryByTestId("repair-wizard-step-rail")).not.toBeInTheDocument();
    expect(screen.getByTestId("repair-wizard-stepper")).toHaveTextContent(
      "Device",
    );
    expect(screen.getByTestId("repair-wizard-stepper")).toHaveTextContent(
      "Contact",
    );
    expect(screen.getByTestId("repair-wizard-step-Device")).toHaveClass(
      "text-center",
    );
    expect(screen.getByTestId("repair-wizard-primary-action")).toHaveClass(
      "rounded-xl",
      "bg-[#181d26]",
    );
    expect(
      screen.queryByRole("button", { name: /audio devices/i }),
    ).not.toBeInTheDocument();
  });

  it("advances to the next selection step when a choice is clicked", () => {
    render(<RepairWizard sourcePath="/test" />);

    expect(
      screen.getByRole("button", { name: /mobile phones/i }),
    ).toContainElement(
      screen.getByAltText("Photo of a smartphone being repaired"),
    );

    fireEvent.click(screen.getByRole("button", { name: /mobile phones/i }));
    expect(screen.getByRole("heading", { name: /select the brand/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /oneplus/i }));
    expect(screen.getByRole("heading", { name: /pick the model/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /oneplus 12/i }));
    expect(screen.getByRole("heading", { name: /what is broken/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /screen repair/i }));
    expect(
      screen.getByRole("heading", { name: /add photos if available/i }),
    ).toBeInTheDocument();
  });

  it("adds Samsung Galaxy flow context after Samsung is selected", () => {
    render(<RepairWizard sourcePath="/test" />);

    fireEvent.click(screen.getByRole("button", { name: /mobile phones/i }));
    expect(screen.getByRole("button", { name: /samsung/i })).toContainElement(
      screen.getByAltText("Samsung logo"),
    );

    fireEvent.click(screen.getByRole("button", { name: /samsung/i }));

    expect(
      screen.getByRole("heading", { name: /choose your galaxy device/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/samsung galaxy repair/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/independent mobitron repair intake/i),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /select galaxy s24/i }));
    fireEvent.click(screen.getByRole("button", { name: /screen repair/i }));

    expect(
      screen.getByRole("heading", { name: /add photos if available/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("Samsung · Galaxy S24 · Screen repair")).toBeInTheDocument();
    expect(
      screen.queryByText(/independent mobitron repair intake/i),
    ).not.toBeInTheDocument();
  });

  it("adds Apple iPhone flow context after Apple is selected", () => {
    render(<RepairWizard sourcePath="/test" />);

    fireEvent.click(screen.getByRole("button", { name: /mobile phones/i }));
    expect(screen.getByRole("button", { name: /apple/i })).toContainElement(
      screen.getByAltText("Apple logo"),
    );

    fireEvent.click(screen.getByRole("button", { name: /apple/i }));

    expect(
      screen.getByRole("heading", { name: /choose your iphone/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/apple iphone repair/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /show iphone 17 series models/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /show iphone 15 series models/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^select iphone 17 pro$/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /select iphone air/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /^select iphone 15$/i }),
    ).not.toBeInTheDocument();
    expect(screen.getAllByAltText("iPhone 17 product image")).toHaveLength(1);

    fireEvent.click(
      screen.getByRole("button", { name: /show iphone 15 series models/i }),
    );
    expect(
      screen.getByRole("button", { name: /select iphone 15 pro max/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /select iphone 17/i }),
    ).not.toBeInTheDocument();
    expect(screen.getAllByAltText("iPhone 15 product image")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: /^select iphone 15$/i }));
    fireEvent.click(screen.getByRole("button", { name: /screen repair/i }));

    expect(
      screen.getByRole("heading", { name: /add photos if available/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("Apple · iPhone 15 · Screen repair")).toBeInTheDocument();
  });

  it("keeps unbranded pilot brands on the generic model step", () => {
    render(<RepairWizard sourcePath="/test" />);

    fireEvent.click(screen.getByRole("button", { name: /mobile phones/i }));
    fireEvent.click(screen.getByRole("button", { name: /oneplus/i }));

    expect(screen.getByRole("heading", { name: /pick the model/i })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /show oneplus 12 series models/i }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/samsung galaxy repair/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/apple iphone repair/i)).not.toBeInTheDocument();
  });

  it("lets users start over when a saved draft restores a later step", () => {
    window.sessionStorage.setItem(
      "mobitron.repairWizardDraft.v1",
      JSON.stringify({
        step: 1,
        values: {
          sourcePath: "/test",
          categorySlug: "mobile",
        },
      }),
    );

    render(<RepairWizard sourcePath="/test" />);

    expect(
      screen.getByRole("heading", { name: /select the brand/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/saved draft restored/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /start over/i }));

    expect(
      screen.getByRole("heading", { name: /what are we repairing/i }),
    ).toBeInTheDocument();
    expect(
      window.sessionStorage.getItem("mobitron.repairWizardDraft.v1"),
    ).toBeNull();
  });
});
