"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { createClient } from "@/lib/supabase/browser";

export function LoginForm({
  nextPath,
  expectedRole,
}: {
  nextPath: string;
  expectedRole?: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    if (!supabase) {
      setError("Supabase environment variables are not configured.");
      setLoading(false);
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    router.replace(nextPath);
    router.refresh();
  }

  return (
    <form className="mt-6 grid gap-4" onSubmit={submit}>
      {expectedRole ? (
        <div className="rounded-lg bg-[#f8fafc] p-3 text-sm font-medium text-[#41454d]">
          Required role: {expectedRole}
        </div>
      ) : null}
      <label
        className="grid gap-1 text-sm font-medium text-[#333840]"
        htmlFor="staff-email"
      >
        Email
        <input
          id="staff-email"
          name="email"
          className="h-11 rounded-md border border-[#dddddd] px-3 text-sm text-[#181d26] outline-none focus:border-[#458fff] focus:ring-4 focus:ring-[#458fff]/10"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </label>
      <label
        className="grid gap-1 text-sm font-medium text-[#333840]"
        htmlFor="staff-password"
      >
        Password
        <input
          id="staff-password"
          name="password"
          className="h-11 rounded-md border border-[#dddddd] px-3 text-sm text-[#181d26] outline-none focus:border-[#458fff] focus:ring-4 focus:ring-[#458fff]/10"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </label>
      <button
        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#181d26] px-4 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:bg-[#9297a0]"
        disabled={loading}
        type="submit"
      >
        {loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        Sign in
      </button>
      {error ? <p className="text-sm font-medium text-[#aa2d00]">{error}</p> : null}
    </form>
  );
}
