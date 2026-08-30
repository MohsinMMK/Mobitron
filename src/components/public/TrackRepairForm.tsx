"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type TrackRepairFormProps = {
  tone?: "default" | "hero";
};

export function TrackRepairForm({ tone = "default" }: TrackRepairFormProps) {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedToken = token.trim();

    if (!trimmedToken) {
      setError("Enter your tracking code.");
      return;
    }

    setError(null);
    router.push(`/status/${encodeURIComponent(trimmedToken)}`);
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      className={tone === "hero" ? "track-form is-hero" : "track-form"}
    >
      <label
        className="block text-sm font-medium text-[var(--site-ink)]"
        htmlFor="repair-tracking-code"
      >
        Tracking code
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          id="repair-tracking-code"
          name="trackingCode"
          type="text"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          aria-describedby={error ? "repair-tracking-error" : undefined}
          aria-invalid={Boolean(error)}
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          placeholder="mobi_..."
          className="h-12 min-w-0 flex-1 rounded-md border border-[var(--site-line)] bg-[var(--site-surface)] px-4 text-base text-[var(--site-ink)] outline-none placeholder:text-[var(--site-muted)] focus:border-[var(--site-gold)] focus:ring-2 focus:ring-[var(--site-gold)]/20"
        />
        <button
          type="submit"
          className="site-primary-button h-12"
        >
          View status
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
      {error ? (
        <p
          id="repair-tracking-error"
          role="alert"
          className="mt-2 text-sm font-medium text-[var(--site-maroon)]"
        >
          {error}
        </p>
      ) : null}
    </form>
  );
}
