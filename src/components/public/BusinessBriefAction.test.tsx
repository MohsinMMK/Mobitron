import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BusinessBriefAction, businessBriefTemplate } from "./BusinessBriefAction";

describe("BusinessBriefAction", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("copies the concise project checklist and confirms the action", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    render(<BusinessBriefAction />);

    fireEvent.click(screen.getByRole("button", { name: /copy project brief/i }));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith(businessBriefTemplate));
    expect(
      screen.getByRole("button", { name: /copy project brief/i }),
    ).toHaveTextContent(/brief copied/i);
    expect(screen.getByRole("status")).toHaveTextContent(/paste it/i);
  });

  it("explains when clipboard access is unavailable", async () => {
    vi.stubGlobal("navigator", {});
    render(<BusinessBriefAction />);

    fireEvent.click(screen.getByRole("button", { name: /copy project brief/i }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      /copy is unavailable/i,
    );
  });
});
