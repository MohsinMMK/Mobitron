import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/LoginForm";
import { Logo } from "@/components/brand/Logo";
import { getSafeStaffNextPath } from "@/lib/auth/redirects";

export const metadata: Metadata = {
  title: "Staff login",
  robots: { index: false, follow: false },
};

export default async function LoginPage(props: {
  searchParams: Promise<{
    next?: string | string[];
    role?: string | string[];
  }>;
}) {
  const searchParams = await props.searchParams;
  const expectedRole = Array.isArray(searchParams.role)
    ? searchParams.role[0]
    : searchParams.role;

  return (
    <main className="grid min-h-screen place-items-center bg-white px-4 text-[#181d26]">
      <section className="w-full max-w-md rounded-xl border border-[#dddddd] bg-white p-8">
        <Logo />
        <h1 className="mt-8 text-3xl font-normal leading-tight">
          Mobitron staff login
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#333840]">
          Sign in with a Supabase Auth user that has the required profile role.
        </p>
        <LoginForm
          nextPath={getSafeStaffNextPath(searchParams.next)}
          expectedRole={
            expectedRole === "admin" || expectedRole === "technician"
              ? expectedRole
              : undefined
          }
        />
      </section>
    </main>
  );
}
