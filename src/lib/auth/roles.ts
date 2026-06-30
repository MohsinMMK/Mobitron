export type ProtectedRole = "admin" | "technician";

export function isAuthorizedRole(role: unknown): role is ProtectedRole {
  return role === "admin" || role === "technician";
}

export function canAccessRole(
  actualRole: unknown,
  requiredRole: ProtectedRole,
) {
  return actualRole === requiredRole;
}
