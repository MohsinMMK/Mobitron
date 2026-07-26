import {
  findRepairPath,
  getDeviceLabel,
  getIssueLabel,
} from "./catalog";
import type {
  CustomerStatusView,
  RepairRequest,
  RepairRequestInput,
  TechnicianJobView,
  TechnicianProfile,
  TimelineEvent,
  TimelineStatus,
  WarrantyRecord,
} from "./types";

function nowIso() {
  return new Date().toISOString();
}

function makeId(prefix: string) {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${random}`;
}

function makeStatusToken() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `mobi_${crypto.randomUUID().replaceAll("-", "")}`;
  }

  const random = Array.from({ length: 4 }, () =>
    Math.random().toString(36).slice(2, 10),
  ).join("");
  return `mobi_${random}`;
}

function makeUuid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (value) =>
    (
      Number(value) ^
      (Math.random() * 16) >> (Number(value) / 4)
    ).toString(16),
  );
}

function makeTimelineEvent(
  status: TimelineStatus,
  note: string,
  visibleToCustomer = true,
): TimelineEvent {
  const labels: Record<TimelineStatus, string> = {
    request_received: "Request received",
    technician_assigned: "Technician assigned",
    customer_contacted: "Customer contacted",
    quote_shared: "Quote shared",
    quote_accepted: "Quote accepted",
    repair_started: "Repair started",
    repair_completed: "Repair completed",
    warranty_issued: "Warranty issued",
    cancelled: "Cancelled",
  };

  return {
    id: makeId("evt"),
    status,
    label: labels[status],
    note,
    createdAt: nowIso(),
    visibleToCustomer,
  };
}

function withTimeline(
  request: RepairRequest,
  status: TimelineStatus,
  note: string,
  visibleToCustomer = true,
) {
  return {
    ...request,
    updatedAt: nowIso(),
    timeline: [
      ...request.timeline,
      makeTimelineEvent(status, note, visibleToCustomer),
    ],
  };
}

export function createRepairRequest(input: RepairRequestInput): RepairRequest {
  const path = findRepairPath(input);
  const createdAt = nowIso();

  return {
    ...input,
    id: makeUuid(),
    statusToken: makeStatusToken(),
    status: "new",
    createdAt,
    updatedAt: createdAt,
    quotedAmount: null,
    quoteAccepted: null,
    assignedTechnician: null,
    paymentStatus: "awaiting_quote",
    finalAmount: null,
    mobitronCommission: null,
    warranty: null,
    timeline: [
      makeTimelineEvent(
        "request_received",
        path
          ? `Mobitron received your ${path.brand.name} ${path.model.name} ${path.issue.name.toLowerCase()} request. A coordinator will assign a vetted technician.`
          : "Mobitron received your repair request. A coordinator will review it.",
      ),
    ],
  };
}

export function assignTechnician(
  request: RepairRequest,
  technician: TechnicianProfile,
): RepairRequest {
  return withTimeline(
    {
      ...request,
      status: "assigned",
      assignedTechnician: {
        ...technician,
        active: technician.active ?? true,
        verified: technician.verified ?? true,
      },
    },
    "technician_assigned",
    `${technician.name} has been assigned and can now contact the customer.`,
  );
}

export function recordQuote(
  request: RepairRequest,
  quote: {
    amount: number;
  },
): RepairRequest {
  return withTimeline(
    {
      ...request,
      status: "quote_sent",
      quotedAmount: quote.amount,
      quoteAccepted: null,
      paymentStatus: "awaiting_quote",
    },
    "quote_shared",
    `Technician shared a quote of Rs ${quote.amount}.`,
  );
}

export function acceptQuote(request: RepairRequest): RepairRequest {
  if (request.status !== "quote_sent" || request.quotedAmount == null) {
    return request;
  }

  return withTimeline(
    {
      ...request,
      status: "quote_accepted",
      quoteAccepted: true,
    },
    "quote_accepted",
    `Customer accepted the technician quote of Rs ${request.quotedAmount}.`,
  );
}

export function calculateCommission(amount: number, commissionRate: number) {
  return Math.round(amount * commissionRate);
}

export function markJobCompleted(
  request: RepairRequest,
  input: {
    paidDirectlyToTechnician: boolean;
    finalAmount: number;
    commissionRate: number;
  },
): RepairRequest {
  const path = findRepairPath(request);
  const completed = withTimeline(
    {
      ...request,
      status: "completed",
      finalAmount: input.finalAmount,
      paymentStatus: input.paidDirectlyToTechnician
        ? "paid_direct_to_technician"
        : request.paymentStatus,
      mobitronCommission: calculateCommission(
        input.finalAmount,
        input.commissionRate,
      ),
      warranty: path?.issue.warrantyEligible
        ? makeWarranty(path.issue.warrantyDays)
        : null,
    },
    "repair_completed",
    "Repair marked complete. Payment was handled directly with the technician.",
  );

  if (!completed.warranty) {
    return completed;
  }

  return withTimeline(
    completed,
    "warranty_issued",
    `${completed.warranty.days}-day eligible repair warranty is active.`,
  );
}

function makeWarranty(days: number): WarrantyRecord {
  const startsAt = new Date();
  const expiresAt = new Date(startsAt);
  expiresAt.setDate(startsAt.getDate() + days);

  return {
    id: makeId("warranty"),
    days,
    startsAt: startsAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
    notes:
      "Warranty applies to eligible repaired parts and excludes fresh physical or liquid damage.",
  };
}

export function getCustomerStatusView(
  request: RepairRequest,
  token: string,
): CustomerStatusView | null {
  if (request.statusToken !== token) {
    return null;
  }

  return {
    id: request.id,
    customerName: request.customerName,
    status: request.status,
    deviceLabel: getDeviceLabel(request),
    issueLabel: getIssueLabel(request.issueSlug),
    quotedAmount: request.quotedAmount,
    quoteAccepted: request.quoteAccepted,
    timeline: request.timeline.filter((event) => event.visibleToCustomer),
    warranty: request.warranty,
  };
}

export function getTechnicianJobView(
  request: RepairRequest,
  technicianId: string,
): TechnicianJobView | null {
  if (request.assignedTechnician?.id !== technicianId) {
    return null;
  }

  const whatsappNumber = request.whatsapp.replace(/\D/g, "");
  const message = encodeURIComponent(
    `Hi ${request.customerName}, this is ${request.assignedTechnician.name} from Mobitron about your ${getDeviceLabel(request)} ${getIssueLabel(request.issueSlug).toLowerCase()} request.`,
  );

  return {
    id: request.id,
    status: request.status,
    customer: {
      name: request.customerName,
      phone: request.phone,
      whatsapp: request.whatsapp,
      address: request.address,
    },
    deviceLabel: getDeviceLabel(request),
    issueLabel: getIssueLabel(request.issueSlug),
    notes: request.notes,
    photoUrls: request.photoUrls,
    actions: {
      whatsappUrl: `https://wa.me/${whatsappNumber}?text=${message}`,
      callUrl: `tel:${request.phone}`,
    },
  };
}
