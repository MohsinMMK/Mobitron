import { describe, expect, it } from "vitest";
import {
  acceptQuote,
  assignTechnician,
  calculateCommission,
  createRepairRequest,
  getCustomerStatusView,
  getTechnicianJobView,
  markJobCompleted,
  recordQuote,
} from "./workflow";

describe("Mobitron repair workflow", () => {
  it("creates a no-price-upfront repair request with a private status token", () => {
    const request = createRepairRequest({
      customerName: "Ayesha Rao",
      phone: "+919999999999",
      whatsapp: "+919999999999",
      address: "Banjara Hills, Hyderabad",
      categorySlug: "mobile",
      brandSlug: "samsung",
      modelSlug: "galaxy-s24",
      issueSlug: "screen-repair",
      notes: "Dropped phone, display is green on one side.",
      photoUrls: ["/uploads/lead-1/front.jpg"],
      sourcePath: "/",
    });

    expect(request.status).toBe("new");
    expect(request.statusToken).toMatch(/^mobi_[a-f0-9]{32}$/);
    expect(request.quotedAmount).toBeNull();
    expect(request.timeline[0]).toMatchObject({
      status: "request_received",
      visibleToCustomer: true,
    });

    const customerView = getCustomerStatusView(request, request.statusToken);
    expect(customerView?.customerName).toBe("Ayesha Rao");
    expect(customerView?.timeline).toHaveLength(1);
  });

  it("unlocks customer contact only after admin assignment to a technician", () => {
    const request = createRepairRequest({
      customerName: "Rohan Mehta",
      phone: "+918888888888",
      whatsapp: "+918888888888",
      address: "Madhapur, Hyderabad",
      categorySlug: "tablet",
      brandSlug: "apple",
      modelSlug: "ipad-air-m2",
      issueSlug: "battery-replacement",
      notes: "",
      photoUrls: [],
      sourcePath: "/hyderabad/tablet/apple/ipad-air-m2/battery-replacement",
    });

    const assigned = assignTechnician(request, {
      id: "tech-1",
      name: "Imran Khan",
      phone: "+917777777777",
      whatsapp: "+917777777777",
      serviceAreas: ["Madhapur", "HITEC City"],
      services: ["tablet", "mobile"],
    });

    const jobView = getTechnicianJobView(assigned, "tech-1");
    expect(jobView?.customer.phone).toBe("+918888888888");
    expect(jobView?.actions.whatsappUrl).toContain("wa.me");
    expect(assigned.status).toBe("assigned");
  });

  it("records quote, direct payment completion, commission, and 90-day warranty", () => {
    const request = createRepairRequest({
      customerName: "Nisha Varma",
      phone: "+917000000000",
      whatsapp: "+917000000000",
      address: "Gachibowli, Hyderabad",
      categorySlug: "laptop",
      brandSlug: "dell",
      modelSlug: "xps-13",
      issueSlug: "keyboard-repair",
      notes: "Keys not responding after spill.",
      photoUrls: [],
      sourcePath: "/",
    });

    const quoted = recordQuote(request, { amount: 5200 });
    expect(quoted.status).toBe("quote_sent");
    expect(quoted.quoteAccepted).toBeNull();

    const accepted = acceptQuote(quoted);
    const completed = markJobCompleted(accepted, {
      paidDirectlyToTechnician: true,
      finalAmount: 5200,
      commissionRate: 0.15,
    });

    expect(completed.paymentStatus).toBe("paid_direct_to_technician");
    expect(completed.mobitronCommission).toBe(780);
    expect(completed.warranty?.days).toBe(90);
    expect(completed.status).toBe("completed");
    expect(calculateCommission(5200, 0.15)).toBe(780);
  });
});
