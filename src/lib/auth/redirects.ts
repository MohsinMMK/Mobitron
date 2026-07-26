const staffRoutePrefixes = ["/admin", "/technician"] as const;

export function getSafeStaffNextPath(value: unknown) {
  const candidate = Array.isArray(value) ? value[0] : value;

  if (typeof candidate !== "string" || !candidate.startsWith("/")) {
    return "/admin";
  }

  try {
    const baseUrl = new URL("https://mobitron.invalid");
    const destination = new URL(candidate, baseUrl);
    const isAllowedRoute = staffRoutePrefixes.some(
      (prefix) =>
        destination.pathname === prefix ||
        destination.pathname.startsWith(`${prefix}/`),
    );

    if (destination.origin !== baseUrl.origin || !isAllowedRoute) {
      return "/admin";
    }

    return `${destination.pathname}${destination.search}`;
  } catch {
    return "/admin";
  }
}
