import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TrackRepairForm } from "./TrackRepairForm";

const { pushMock } = vi.hoisted(() => ({
  pushMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
  }),
}));

describe("TrackRepairForm", () => {
  beforeEach(() => {
    pushMock.mockReset();
  });

  it("trims and safely encodes the tracking code", () => {
    render(<TrackRepairForm />);

    fireEvent.change(screen.getByLabelText(/tracking code/i), {
      target: { value: "  mobi_A/B ?  " },
    });
    fireEvent.click(screen.getByRole("button", { name: /view status/i }));

    expect(pushMock).toHaveBeenCalledWith("/status/mobi_A%2FB%20%3F");
  });

  it("keeps the customer on the page when the code is empty", () => {
    render(<TrackRepairForm />);

    fireEvent.click(screen.getByRole("button", { name: /view status/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Enter your tracking code.",
    );
    expect(pushMock).not.toHaveBeenCalled();
  });
});
