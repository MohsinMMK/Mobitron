import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ThemeToggle } from "./ThemeToggle";

describe("ThemeToggle", () => {
  const themeStore = new Map<string, string>();

  beforeEach(() => {
    themeStore.clear();
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        clear: () => themeStore.clear(),
        getItem: (key: string) => themeStore.get(key) ?? null,
        removeItem: (key: string) => themeStore.delete(key),
        setItem: (key: string, value: string) => themeStore.set(key, value),
      },
    });
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn().mockReturnValue({
        addEventListener: vi.fn(),
        matches: false,
        removeEventListener: vi.fn(),
      }),
    });
  });

  afterEach(() => {
    cleanup();
    delete document.documentElement.dataset.theme;
    document.documentElement.style.colorScheme = "";
    window.localStorage.clear();
  });

  it("exposes a stable pressed state and persists the selected theme", async () => {
    document.documentElement.dataset.theme = "light";
    render(<ThemeToggle />);

    const toggle = screen.getByRole("button", { name: "Dark theme" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(toggle).toHaveAttribute("title", "Switch to dark theme");

    await act(async () => {
      fireEvent.click(toggle);
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Dark theme" })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    });
    expect(toggle).toHaveAttribute("title", "Switch to light theme");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");
    expect(window.localStorage.getItem("mobitron-theme")).toBe("dark");
  });
});
