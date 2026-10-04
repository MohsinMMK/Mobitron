import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it } from "vitest";
import { CompanyContact } from "./CompanyContact";

describe("company profile contact information", () => {
  it("provides both source phone numbers, the source email, map link, and registration", () => {
    render(<CompanyContact />);
    expect(screen.getByRole("link", { name: /Call Mobitron/ })).toHaveAttribute(
      "href",
      "tel:+97471517671",
    );
    expect(
      screen.getByRole("link", { name: /Additional contact/ }),
    ).toHaveAttribute("href", "tel:+97471517672");
    expect(screen.getByRole("link", { name: /WhatsApp \+974 71517671/ })).toHaveAttribute("href", "https://wa.me/97471517671");
    expect(screen.getByRole("link", { name: /WhatsApp \+974 71517672/ })).toHaveAttribute("href", "https://wa.me/97471517672");
    expect(
      screen.getByRole("link", { name: /Email your enquiry/ }),
    ).toHaveAttribute("href", "mailto:Hello@mobitron.in");
    expect(
      screen.getByRole("link", { name: /Open in Google Maps/ }),
    ).toHaveAttribute("href", "https://maps.google.com/?q=25.269522,51.536572");
    expect(
      screen.getByText(/Commercial Registration \(CR\): 247924/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Unit No\. 11, Building No\. 66/),
    ).toBeInTheDocument();
  });
});
