import { seededCatalog } from "./catalog";
import type { RepairRequest, RepairRequestInput, TechnicianProfile } from "./types";
import {
  acceptQuote,
  assignTechnician,
  createRepairRequest,
  markJobCompleted,
  recordQuote,
} from "./workflow";

const REQUESTS_KEY = "mobitron.requests.v1";

export const demoTechnicians: TechnicianProfile[] = [
  {
    id: "tech-imran",
    name: "Imran Khan",
    email: "imran@mobitron.demo",
    phone: "+917777700001",
    whatsapp: "+917777700001",
    serviceAreas: ["Madhapur", "HITEC City", "Gachibowli"],
    services: ["mobile", "tablet", "laptop"],
    verified: true,
    active: true,
    documentUrls: ["/docs/imran-id.pdf", "/docs/imran-certification.pdf"],
  },
  {
    id: "tech-sana",
    name: "Sana Fatima",
    email: "sana@mobitron.demo",
    phone: "+917777700002",
    whatsapp: "+917777700002",
    serviceAreas: ["Banjara Hills", "Jubilee Hills", "Begumpet"],
    services: ["mobile", "watch", "audio"],
    verified: true,
    active: true,
    documentUrls: ["/docs/sana-id.pdf"],
  },
  {
    id: "tech-arjun",
    name: "Arjun Reddy",
    email: "arjun@mobitron.demo",
    phone: "+917777700003",
    whatsapp: "+917777700003",
    serviceAreas: ["Secunderabad", "Kukatpally", "Ameerpet"],
    services: ["mobile", "tablet", "laptop", "audio"],
    verified: true,
    active: true,
    documentUrls: ["/docs/arjun-id.pdf"],
  },
];

function canUseStorage() {
  return typeof window !== "undefined" && "localStorage" in window;
}

function read<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function createSeedRequests() {
  const first = assignTechnician(
    createRepairRequest({
      customerName: "Ayesha Rao",
      phone: "+919876543210",
      whatsapp: "+919876543210",
      address: "Banjara Hills, Hyderabad",
      categorySlug: "mobile",
      brandSlug: "samsung",
      modelSlug: "galaxy-s24",
      issueSlug: "screen-repair",
      notes: "Display is cracked and touch works only on the left side.",
      photoUrls: [],
      sourcePath: "/",
    }),
    demoTechnicians[1],
  );

  const second = createRepairRequest({
    customerName: "Rohan Mehta",
    phone: "+919812345678",
    whatsapp: "+919812345678",
    address: "Madhapur, Hyderabad",
    categorySlug: "laptop",
    brandSlug: "dell",
    modelSlug: "xps-13",
    issueSlug: "keyboard-repair",
    notes: "Several keys stopped working after tea spill.",
    photoUrls: [],
    sourcePath: "/hyderabad/laptop/dell/xps-13/keyboard-repair",
  });

  const third = markJobCompleted(
    acceptQuote(
      recordQuote(
        assignTechnician(
          createRepairRequest({
          customerName: "Nisha Varma",
          phone: "+919700000000",
          whatsapp: "+919700000000",
          address: "Gachibowli, Hyderabad",
          categorySlug: "tablet",
          brandSlug: "apple",
          modelSlug: "ipad-air-m2",
          issueSlug: "battery-replacement",
          notes: "Battery drains in two hours.",
          photoUrls: [],
          sourcePath: "/",
          }),
          demoTechnicians[0],
        ),
        { amount: 4800 },
      ),
    ),
    { paidDirectlyToTechnician: true, finalAmount: 4800, commissionRate: 0.15 },
  );

  return [first, second, third];
}

export function getRequests() {
  const current = read<RepairRequest[]>(REQUESTS_KEY, []);
  if (current.length > 0) return current;

  const seeded = createSeedRequests();
  write(REQUESTS_KEY, seeded);
  return seeded;
}

export function saveRequests(requests: RepairRequest[]) {
  write(REQUESTS_KEY, requests);
}

export function addRequest(input: RepairRequestInput) {
  const request = createRepairRequest(input);
  const next = [request, ...getRequests()];
  saveRequests(next);
  return request;
}

export function updateRequest(updated: RepairRequest) {
  const next = getRequests().map((request) =>
    request.id === updated.id ? updated : request,
  );
  saveRequests(next);
  return updated;
}

export function getRequestByToken(token: string) {
  return getRequests().find((request) => request.statusToken === token) ?? null;
}

export function getRequestById(id: string) {
  return getRequests().find((request) => request.id === id) ?? null;
}

export function getTechnicianById(id: string) {
  return demoTechnicians.find((technician) => technician.id === id) ?? null;
}

export function getCatalogSummary() {
  return {
    categories: seededCatalog.categories.length,
    brands: seededCatalog.brands.length,
    models: seededCatalog.models.length,
    issues: seededCatalog.issues.length,
  };
}
