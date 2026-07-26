export type RepairMode = "doorstep" | "pickup" | "hybrid";

export type LeadStatus =
  | "new"
  | "assigned"
  | "contacted"
  | "quote_sent"
  | "quote_accepted"
  | "in_progress"
  | "completed"
  | "cancelled";

export type TimelineStatus =
  | "request_received"
  | "technician_assigned"
  | "customer_contacted"
  | "quote_shared"
  | "quote_accepted"
  | "repair_started"
  | "repair_completed"
  | "warranty_issued"
  | "cancelled";

export type PaymentStatus =
  | "not_applicable"
  | "awaiting_quote"
  | "quote_rejected"
  | "paid_direct_to_technician";

export type CatalogCategory = {
  slug: string;
  name: string;
  pluralLabel: string;
  description: string;
};

export type CatalogBrand = {
  slug: string;
  name: string;
  categorySlug: string;
};

export type CatalogModel = {
  slug: string;
  name: string;
  brandSlug: string;
  categorySlug: string;
  seriesSlug: string;
  releaseTier: "current" | "popular" | "legacy";
};

export type CatalogModelSeries = {
  slug: string;
  name: string;
  brandSlug: string;
  categorySlug: string;
  order: number;
};

export type RepairIssue = {
  slug: string;
  name: string;
  categorySlugs: string[];
  repairMode: RepairMode;
  warrantyEligible: boolean;
  warrantyDays: number;
  customerHint: string;
  technicianGuidance: string;
};

export type RepairPath = {
  category: CatalogCategory;
  brand: CatalogBrand;
  model: CatalogModel;
  issue: RepairIssue;
};

export type RepairPhoto = {
  id: string;
  url: string;
  name: string;
};

export type TimelineEvent = {
  id: string;
  status: TimelineStatus;
  label: string;
  note: string;
  createdAt: string;
  visibleToCustomer: boolean;
};

export type TechnicianProfile = {
  id: string;
  name: string;
  phone: string;
  whatsapp: string;
  email?: string;
  serviceAreas: string[];
  services: string[];
  verified?: boolean;
  documentUrls?: string[];
  active?: boolean;
};

export type RepairRequestInput = {
  customerName: string;
  phone: string;
  whatsapp: string;
  address: string;
  categorySlug: string;
  brandSlug: string;
  modelSlug: string;
  issueSlug: string;
  notes: string;
  photoUrls: string[];
  sourcePath: string;
};

export type RepairRequest = RepairRequestInput & {
  id: string;
  statusToken: string;
  status: LeadStatus;
  createdAt: string;
  updatedAt: string;
  quotedAmount: number | null;
  quoteAccepted: boolean | null;
  assignedTechnician: TechnicianProfile | null;
  paymentStatus: PaymentStatus;
  finalAmount: number | null;
  mobitronCommission: number | null;
  warranty: WarrantyRecord | null;
  timeline: TimelineEvent[];
};

export type WarrantyRecord = {
  id: string;
  days: number;
  startsAt: string;
  expiresAt: string;
  notes: string;
};

export type CustomerStatusView = {
  id: string;
  customerName: string;
  status: LeadStatus;
  deviceLabel: string;
  issueLabel: string;
  quotedAmount: number | null;
  quoteAccepted: boolean | null;
  timeline: TimelineEvent[];
  warranty: WarrantyRecord | null;
};

export type TechnicianJobView = {
  id: string;
  status: LeadStatus;
  customer: {
    name: string;
    phone: string;
    whatsapp: string;
    address: string;
  };
  deviceLabel: string;
  issueLabel: string;
  notes: string;
  photoUrls: string[];
  actions: {
    whatsappUrl: string;
    callUrl: string;
  };
};
