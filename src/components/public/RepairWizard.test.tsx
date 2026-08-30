import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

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
  usePresenceData: () => undefined,
  useReducedMotion: () => true,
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

function continueFlow() {
  fireEvent.click(screen.getByRole("button", { name: /^continue$/i }));
}

describe("RepairWizard", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it("renders compact semantic seven-step progress and a full-page presentation", () => {
    const { rerender } = render(<RepairWizard sourcePath="/test" />);

    const progress = screen.getByRole("progressbar", {
      name: /repair request progress/i,
    });
    expect(progress).toHaveAttribute("aria-valuemin", "1");
    expect(progress).toHaveAttribute("aria-valuemax", "7");
    expect(progress).toHaveAttribute("aria-valuenow", "1");
    expect(progress).toHaveAttribute("aria-valuetext", "Device, step 1 of 7");
    expect(screen.getByTestId("repair-wizard-header-progress")).toHaveClass(
      "bg-[#aa2d00]",
    );
    expect(screen.getByTestId("repair-wizard-primary-action")).toBeDisabled();
    expect(
      screen.queryByRole("button", { name: /audio devices/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: /what are we repairing/i,
      }),
    ).toBeInTheDocument();

    rerender(
      <RepairWizard
        sourcePath="/test"
        presentation="page"
        initialValues={{
          categorySlug: "mobile",
          brandSlug: "samsung",
          modelSlug: "galaxy-s24",
          issueSlug: "screen-repair",
        }}
      />,
    );
    expect(screen.getByTestId("repair-wizard-shell")).toHaveClass(
      "h-full",
      "min-h-0",
    );
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /what are we repairing/i,
      }),
    ).toBeInTheDocument();
  });

  it("keeps selection steps explicit and exposes selected state", () => {
    render(<RepairWizard sourcePath="/test" />);

    const mobile = screen.getByRole("button", { name: /mobile phones/i });
    fireEvent.click(mobile);

    expect(mobile).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("heading", { name: /what are we repairing/i }),
    ).toBeInTheDocument();

    continueFlow();
    expect(
      screen.getByRole("heading", { name: /choose a brand/i }),
    ).toBeInTheDocument();

    const onePlus = screen.getByRole("button", { name: /oneplus/i });
    fireEvent.click(onePlus);
    expect(onePlus).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("heading", { name: /choose a brand/i }),
    ).toBeInTheDocument();

    continueFlow();
    expect(
      screen.getByRole("heading", { name: /choose a model/i }),
    ).toBeInTheDocument();
  });

  it("filters brands and preserves an out-of-order issue preset", () => {
    render(
      <RepairWizard
        sourcePath="/book"
        initialValues={{
          categorySlug: "mobile",
          issueSlug: "screen-repair",
        }}
      />,
    );

    expect(
      screen.getByRole("heading", { name: /choose a brand/i }),
    ).toBeInTheDocument();
    fireEvent.change(screen.getByRole("searchbox", { name: /search brands/i }), {
      target: { value: "sams" },
    });
    expect(screen.getByRole("button", { name: /samsung/i })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /oneplus/i }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /samsung/i }));
    continueFlow();
    fireEvent.click(
      screen.getByRole("button", { name: /select galaxy s24/i }),
    );
    continueFlow();

    expect(
      screen.getByRole("button", { name: /screen repair/i }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("uses horizontal series controls and one-column model selection", () => {
    render(<RepairWizard sourcePath="/test" />);

    fireEvent.click(screen.getByRole("button", { name: /mobile phones/i }));
    continueFlow();
    fireEvent.click(screen.getByRole("button", { name: /apple/i }));
    continueFlow();

    const series = screen.getByRole("group", { name: /model series/i });
    expect(series).toHaveClass("overflow-x-auto");
    fireEvent.click(
      screen.getByRole("button", { name: /show iphone 15 series models/i }),
    );
    expect(
      screen.getByRole("button", { name: /show iphone 15 series models/i }),
    ).toHaveAttribute("aria-pressed", "true");

    const model = screen.getByRole("button", {
      name: /^select iphone 15$/i,
    });
    fireEvent.click(model);
    expect(model).toHaveAttribute("aria-pressed", "true");
    continueFlow();
    expect(
      screen.getByRole("heading", { name: /what’s wrong/i }),
    ).toBeInTheDocument();
  });

  it("supports camera capture, photo removal, contact validation, and review", async () => {
    render(
      <RepairWizard
        sourcePath="/book"
        initialValues={{
          categorySlug: "mobile",
          brandSlug: "samsung",
          modelSlug: "galaxy-s24",
          issueSlug: "screen-repair",
        }}
      />,
    );

    const photoInput = screen.getByLabelText(
      /take or add damage photos/i,
    ) as HTMLInputElement;
    expect(photoInput).toHaveAttribute("capture", "environment");
    expect(photoInput).toHaveAttribute(
      "accept",
      "image/jpeg,image/png,image/webp",
    );

    const photo = new File(["damage"], "damage.jpg", { type: "image/jpeg" });
    fireEvent.change(photoInput, { target: { files: [photo] } });
    expect(screen.getByText("damage.jpg")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/1 photo ready/i);

    const detailPhoto = new File(["detail"], "detail.webp", {
      type: "image/webp",
    });
    fireEvent.change(photoInput, { target: { files: [detailPhoto] } });
    expect(screen.getByText("damage.jpg")).toBeInTheDocument();
    expect(screen.getByText("detail.webp")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/2 photos ready/i);

    fireEvent.click(screen.getByRole("button", { name: /remove damage.jpg/i }));
    expect(screen.queryByText("damage.jpg")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/1 photo ready/i);
    fireEvent.click(screen.getByRole("button", { name: /remove detail.webp/i }));
    expect(screen.queryByText(/photo ready to attach/i)).not.toBeInTheDocument();

    const overflowPhotos = ["one.jpg", "two.jpg", "three.jpg", "four.jpg"].map(
      (name) => new File([name], name, { type: "image/jpeg" }),
    );
    fireEvent.change(photoInput, { target: { files: overflowPhotos } });
    expect(screen.getByRole("status")).toHaveTextContent(
      /only 3 photos can be attached; the first 3 are ready/i,
    );
    expect(screen.queryByText("four.jpg")).not.toBeInTheDocument();

    continueFlow();
    const phone = screen.getByLabelText(/^Phone/);
    expect(phone).toHaveAttribute("type", "tel");
    expect(phone).toHaveAttribute("inputmode", "tel");
    expect(phone).toHaveAttribute("autocomplete", "tel");
    expect(phone).toBeRequired();
    expect(screen.getByLabelText(/name/i)).toBeRequired();
    expect(screen.getByLabelText(/doha area or address/i)).toBeRequired();
    expect(
      screen.getByRole("checkbox", { name: /whatsapp is the same/i }),
    ).toBeChecked();

    continueFlow();
    expect(await screen.findByText(/enter the customer name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Name/)).toHaveAttribute(
      "aria-invalid",
      "true",
    );

    fireEvent.change(screen.getByLabelText(/^Name/), {
      target: { value: "Asha Khan" },
    });
    fireEvent.change(phone, { target: { value: "9000000000" } });
    fireEvent.change(screen.getByLabelText(/doha area or address/i), {
      target: { value: "Banjara Hills" },
    });

    await waitFor(() =>
      expect(screen.getByLabelText(/^Name/)).toHaveAttribute(
        "aria-invalid",
        "false",
      ),
    );
    continueFlow();

    expect(
      await screen.findByRole("heading", { name: /^review$/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Change repair" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Change contact" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Change photos" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("9000000000")).toHaveLength(2);
    expect(
      screen.getByRole("button", { name: /send request/i }),
    ).toBeInTheDocument();
  });

  it("treats URL initial values as authoritative over a stale draft", () => {
    window.sessionStorage.setItem(
      "mobitron.repairWizardDraft.v1",
      JSON.stringify({
        step: 4,
        values: {
          categorySlug: "laptop",
          brandSlug: "dell",
          modelSlug: "xps-13",
          issueSlug: "keyboard-repair",
        },
      }),
    );

    render(
      <RepairWizard
        sourcePath="/book"
        initialValues={{
          categorySlug: "mobile",
          issueSlug: "screen-repair",
        }}
      />,
    );

    expect(
      screen.getByRole("heading", { name: /choose a brand/i }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/saved draft restored/i)).not.toBeInTheDocument();
  });

  it("restores and clears a saved draft when no URL preset is present", () => {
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
