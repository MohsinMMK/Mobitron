import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import { canAccessRole, type ProtectedRole } from "./roles";

export async function getCurrentProfileRole() {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return null;

  const { data, error } = await supabase.rpc("current_role");

  if (error) return null;
  return data ?? null;
}

export async function requireRole(role: ProtectedRole, nextPath: string) {
  const actualRole = await getCurrentProfileRole();

  if (!canAccessRole(actualRole, role)) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}&role=${role}`);
  }
}

export async function authorizeApiRole(role: ProtectedRole) {
  const actualRole = await getCurrentProfileRole();

  if (!canAccessRole(actualRole, role)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null;
}
