export const siteConfig = {
  name: "Mobitron",
  companyName: "MOBITRON - MOBILE CARE",
  tagline: "Your Phone Expert",
  commercialRegistration: "247924",
  phone: "+974 71517671",
  phoneHref: "tel:+97471517671",
  additionalPhone: "+974 71517672",
  additionalPhoneHref: "tel:+97471517672",
  email: "Hello@mobitron.in",
  address: "Unit No. 11, Building No. 66, Street 850, Zone 25, Al Mansoura, Doha",
  mapUrl: "https://maps.google.com/?q=25.269522,51.536572",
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
