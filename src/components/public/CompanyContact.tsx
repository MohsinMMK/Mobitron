import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

export function CompanyContact() {
  return (
    <section
      className="company-contact"
      aria-labelledby="company-contact-title"
    >
      <h2 id="company-contact-title">Talk to Mobitron.</h2>
      <p>
        Ask about device availability, repairs, quotations, or IT equipment for
        your team.
      </p>
      <div className="company-contact-links">
        <a href={siteConfig.phoneHref}>
          <Phone size={20} aria-hidden="true" />
          <span>
            <span>Call Mobitron</span>
            <strong>{siteConfig.phone}</strong>
          </span>
          <ArrowUpRight size={20} aria-hidden="true" />
        </a>
        <a href={siteConfig.additionalPhoneHref}>
          <Phone size={20} aria-hidden="true" />
          <span>
            <span>Additional contact number</span>
            <strong>{siteConfig.additionalPhone}</strong>
          </span>
          <ArrowUpRight size={20} aria-hidden="true" />
        </a>
        <a href={`mailto:${siteConfig.email}`}>
          <Mail size={20} aria-hidden="true" />
          <span>
            <span>Email your enquiry</span>
            <strong>{siteConfig.email}</strong>
          </span>
          <ArrowUpRight size={20} aria-hidden="true" />
        </a>
      </div>
      <div className="company-location">
        <MapPin size={20} aria-hidden="true" />
        <div>
          <h3>Find us in Al Mansoura.</h3>
          <address>{siteConfig.address}</address>
          <a href={siteConfig.mapUrl} target="_blank" rel="noopener noreferrer">
            Open in Google Maps <ArrowUpRight size={16} aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
      <p className="company-registration">
        {siteConfig.companyName} · Commercial Registration (CR):{" "}
        {siteConfig.commercialRegistration}
      </p>
    </section>
  );
}
