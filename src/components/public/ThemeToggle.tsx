"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

type Theme = "light" | "dark";

const storageKey = "mobitron-theme";

function getActiveTheme(): Theme {
  if (typeof document === "undefined") return "light";

  const explicitTheme = document.documentElement.dataset.theme;
  if (explicitTheme === "dark" || explicitTheme === "light") {
    return explicitTheme;
  }

  return typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function subscribeToTheme(callback: () => void) {
  const colorScheme =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-color-scheme: dark)")
      : null;
  const observer = new MutationObserver(callback);
  function handleStorage(event: StorageEvent) {
    if (
      event.key === storageKey &&
      (event.newValue === "dark" || event.newValue === "light")
    ) {
      document.documentElement.dataset.theme = event.newValue;
      document.documentElement.style.colorScheme = event.newValue;
    }
    callback();
  }

  observer.observe(document.documentElement, {
    attributeFilter: ["data-theme"],
    attributes: true,
  });
  colorScheme?.addEventListener?.("change", callback);
  window.addEventListener("storage", handleStorage);

  return () => {
    observer.disconnect();
    colorScheme?.removeEventListener?.("change", callback);
    window.removeEventListener("storage", handleStorage);
  };
}

export function ThemeToggle() {
  const activeTheme = useSyncExternalStore(
    subscribeToTheme,
    getActiveTheme,
    () => "light" as Theme,
  );
  const nextTheme = activeTheme === "dark" ? "light" : "dark";

  function toggleTheme() {
    document.documentElement.dataset.theme = nextTheme;
    document.documentElement.style.colorScheme = nextTheme;
    try {
      window.localStorage?.setItem(storageKey, nextTheme);
    } catch (error) {
      console.warn("Mobitron could not persist the selected theme.", error);
    }
  }

  return (
    <button
      type="button"
      className="site-icon-button"
      onClick={toggleTheme}
      aria-label="Dark theme"
      aria-pressed={activeTheme === "dark"}
      data-theme-state={activeTheme}
      title={`Switch to ${nextTheme} theme`}
    >
      <Moon className="theme-icon-light size-[18px]" aria-hidden="true" />
      <Sun className="theme-icon-dark size-[18px]" aria-hidden="true" />
    </button>
  );
}
