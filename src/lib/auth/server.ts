import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import { canAccessRole, type ProtectedRole } from "./roles";

async function getCurrentAuthContext() {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return null;

  const { data, error } = await supabase.rpc("current_role");

  if (error || !data) return null;

  return {
    supabase,
    userId: user.id,
    role: data,
  };
}

export async function getCurrentProfileRole() {
  const context = await getCurrentAuthContext();
  return context?.role ?? null;
}

export async function getCurrentTechnicianId() {
  const context = await getCurrentAuthContext();
  if (!context || context.role !== "technician") return null;

  const { data, error } = await context.supabase
    .from("technicians")
    .select("id")
    .eq("profile_id", context.userId)
    .eq("active", true)
    .maybeSingle();

  if (error || !data) return null;
  return String(data.id);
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

export async function authorizeTechnicianApi() {
  const technicianId = await getCurrentTechnicianId();

  if (!technicianId) {
    return {
      technicianId: null,
      unauthorized: Response.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  return { technicianId, unauthorized: null };
}

export async function requireTechnicianId(nextPath: string) {
  const technicianId = await getCurrentTechnicianId();

  if (!technicianId) {
    redirect(
      `/login?next=${encodeURIComponent(nextPath)}&role=technician`,
    );
  }

  return technicianId;
}
