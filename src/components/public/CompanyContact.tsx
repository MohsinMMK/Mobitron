import { ArrowUpRight, Mail, MapPin, Phone, Send } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

function WhatsAppContact({ number }: { number: string }) {
  return (
    <a href={`https://wa.me/${number.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${number} (opens in a new tab)`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 11.5a9 9 0 0 1-13.5 7.8L3 21l1.7-4.5A9 9 0 1 1 21 11.5Z" />
        <path d="m8.2 7.2 1.5 2.5-1 1.1a7 7 0 0 0 3.5 3.5l1.1-1 2.5 1.5c-.3 1.5-1.2 2-2.5 1.6-3.6-1-6.3-3.7-7.3-7.3-.4-1.3.1-2.2 1.6-2.5Z" />
      </svg>
      <span>
        <span>WhatsApp</span>
        <strong>{number}</strong>
      </span>
      <Send size={20} aria-hidden="true" />
    </a>
  );
}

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
        <WhatsAppContact number={siteConfig.phone} />
        <a href={siteConfig.additionalPhoneHref}>
          <Phone size={20} aria-hidden="true" />
          <span>
            <span>Additional contact number</span>
            <strong>{siteConfig.additionalPhone}</strong>
          </span>
          <ArrowUpRight size={20} aria-hidden="true" />
        </a>
        <WhatsAppContact number={siteConfig.additionalPhone} />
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
