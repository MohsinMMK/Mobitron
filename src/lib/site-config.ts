export const siteConfig = {
  name: "Mobitron",
  city: "Doha",
  country: "Qatar",
  locale: "en-QA",
  currency: "QAR",
  description:
    "Devices, expert repair services, and business technology projects across Doha.",
} as const;

export function getSiteUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (!configuredUrl) {
    return "https://mobitron.in";
  }

  try {
    return new URL(configuredUrl).origin;
  } catch {
    return "https://mobitron.in";
  }
}
