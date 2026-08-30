import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { CustomerStatusView } from "@/lib/types";
import { StatusTracker } from "./StatusTracker";

const { refreshMock } = vi.hoisted(() => ({ refreshMock: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: refreshMock }),
}));

vi.mock("@/components/public/CustomerRepairController", () => ({
  CustomerRepairController: ({
    children,
  }: {
    children: (actions: { openRepair: () => void }) => ReactNode;
  }) => <>{children({ openRepair: vi.fn() })}</>,
}));

const quotedStatus: CustomerStatusView = {
  id: "request-1",
  customerName: "Asha",
  status: "quote_sent",
  deviceLabel: "Samsung Galaxy S24",
  issueLabel: "Screen repair",
  quotedAmount: 320,
  quoteAccepted: null,
  timeline: [
    {
      id: "event-1",
      status: "quote_shared",
      label: "Quote shared",
      note: "Review before work begins.",
      createdAt: "2026-08-30T10:00:00.000Z",
      visibleToCustomer: true,
    },
  ],
  warranty: null,
};

describe("StatusTracker", () => {
  beforeEach(() => refreshMock.mockReset());
  afterEach(() => vi.unstubAllGlobals());

  it("uses readable status copy and announces a refreshed server view", async () => {
    const { rerender } = render(
      <StatusTracker
        initialStatusView={quotedStatus}
        sourcePath="/status/mobi_quote"
      />,
    );

    expect(
      screen.getByRole("heading", { name: /ready for quote approval/i }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^refresh$/i }));
    expect(refreshMock).toHaveBeenCalledOnce();
    expect(screen.getByRole("list")).toBeInTheDocument();

    rerender(
      <StatusTracker
        initialStatusView={{ ...quotedStatus, status: "in_progress" }}
        sourcePath="/status/mobi_quote"
      />,
    );
    expect(
      await screen.findByRole("status", { name: /repair status refresh/i }),
    ).toHaveTextContent(/status refreshed: in progress/i);
  });

  it("requires inline confirmation before approving a quote", async () => {
    const updatedStatus = {
      ...quotedStatus,
      status: "quote_accepted" as const,
      quoteAccepted: true,
    };
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => updatedStatus,
    });
    vi.stubGlobal("fetch", fetchMock);
    render(
      <StatusTracker
        initialStatusView={quotedStatus}
        sourcePath="/status/mobi_quote"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /approve quote/i }));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(
      screen.getByRole("group", { name: /confirm quote approval/i }),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: /confirm quote/i }),
      ).toHaveFocus(),
    );
    expect(screen.getByRole("button", { name: /^refresh$/i })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: /confirm quote/i }));

    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/status/mobi_quote/quote",
        { method: "POST" },
      ),
    );
    const successMessage = await screen.findByRole("status", {
      name: /quote approval update/i,
    });
    expect(successMessage).toHaveTextContent(/quote approved/i);
    await waitFor(() => expect(successMessage).toHaveFocus());
  });

  it("returns focus to quote approval when confirmation is cancelled", async () => {
    render(
      <StatusTracker
        initialStatusView={quotedStatus}
        sourcePath="/status/mobi_quote"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /approve quote/i }));
    fireEvent.click(screen.getByRole("button", { name: /^cancel$/i }));

    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: /approve quote/i }),
      ).toHaveFocus(),
    );
  });
});
