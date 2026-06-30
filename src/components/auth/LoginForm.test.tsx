import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it, vi } from "vitest";

import { LoginForm } from "./LoginForm";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: vi.fn(),
    replace: vi.fn(),
  }),
}));

vi.mock("@/lib/supabase/browser", () => ({
  createClient: () => null,
}));

describe("LoginForm", () => {
  it("exposes explicit labels, ids, and names for staff credentials", () => {
    render(<LoginForm nextPath="/admin" expectedRole="admin" />);

    const email = screen.getByLabelText("Email");
    const password = screen.getByLabelText("Password");

    expect(email).toHaveAttribute("id", "staff-email");
    expect(email).toHaveAttribute("name", "email");
    expect(password).toHaveAttribute("id", "staff-password");
    expect(password).toHaveAttribute("name", "password");
  });
});
