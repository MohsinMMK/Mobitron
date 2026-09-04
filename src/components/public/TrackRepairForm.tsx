"use client";

import { ArrowRight, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useId,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";

type TrackRepairFormProps = {
  tone?: "default" | "hero";
};

export function TrackRepairForm({ tone = "default" }: TrackRepairFormProps) {
  const router = useRouter();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [opening, startOpening] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedToken = token.trim();

    if (!trimmedToken) {
      setError("Enter your tracking code.");
      inputRef.current?.focus();
      return;
    }

    setError(null);
    startOpening(() => {
      router.push(
        `/status/${encodeURIComponent(extractTrackingToken(trimmedToken))}`,
      );
    });
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      className={tone === "hero" ? "track-form is-hero" : "track-form"}
    >
      <label
        className="block text-sm font-medium text-[var(--site-ink)]"
        htmlFor={inputId}
      >
        Tracking code
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          ref={inputRef}
          id={inputId}
          name="trackingCode"
          type="text"
          value={token}
          onChange={(event) => {
            setToken(event.target.value);
            if (error) setError(null);
          }}
          aria-describedby={error ? `${inputId}-error` : undefined}
          aria-invalid={Boolean(error)}
          autoCapitalize="none"
          autoComplete="off"
          enterKeyHint="go"
          spellCheck={false}
          placeholder="mobi_..."
          className="h-12 min-h-12 min-w-0 flex-1 rounded-md border border-[var(--site-line)] bg-[var(--site-surface)] px-4 text-base text-[var(--site-ink)] outline-none placeholder:text-[var(--site-muted)] focus:border-[var(--site-accent)] focus:ring-2 focus:ring-[var(--site-accent)]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--site-focus-on-dark)]"
        />
        <button
          type="submit"
          disabled={opening}
          aria-busy={opening}
          className="site-primary-button h-12"
        >
          {opening ? "Opening…" : "View status"}
          {opening ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <ArrowRight className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>
      {error ? (
        <p
          id={`${inputId}-error`}
          role="alert"
          className="mt-2 text-sm font-medium text-[var(--site-maroon)]"
        >
          {error}
        </p>
      ) : null}
    </form>
  );
}

function extractTrackingToken(value: string) {
  const statusPathMatch = value.match(
    /(?:^|https?:\/\/[^/]+)\/status\/([^/?#]+)(?:[/?#]|$)/i,
  );
  if (!statusPathMatch?.[1]) return value;
  const tokenFromPath = statusPathMatch[1].replace(/[),.;!]+$/g, "");

  try {
    return decodeURIComponent(tokenFromPath);
  } catch {
    return tokenFromPath;
  }
}
