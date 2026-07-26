"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function TrackRepairForm() {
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
    <form noValidate onSubmit={submit}>
      <label
        className="block text-sm font-medium text-[#181d26]"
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
          className="h-12 min-w-0 flex-1 rounded-md border border-[#dddddd] bg-white px-4 text-base text-[#181d26] outline-none placeholder:text-[#666b73] focus:border-[#aa2d00] focus:ring-2 focus:ring-[#aa2d00]/20"
        />
        <button
          type="submit"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#181d26] px-5 text-sm font-medium text-white active:bg-[#0d1218] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#aa2d00] focus-visible:ring-offset-2"
        >
          View status
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
      {error ? (
        <p
          id="repair-tracking-error"
          role="alert"
          className="mt-2 text-sm font-medium text-[#aa2d00]"
        >
          {error}
        </p>
      ) : null}
    </form>
  );
}
