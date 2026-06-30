import type { PostgrestError } from "@supabase/supabase-js";

import { demoTechnicians } from "@/lib/demo-store";
import type { LeadStatus, PaymentStatus, RepairRequest, RepairRequestInput, TimelineEvent, WarrantyRecord } from "@/lib/types";
import {
  assignTechnician,
  createRepairRequest,
  markJobCompleted,
  recordQuote,
} from "@/lib/workflow";

import { createServiceClient } from "./supabase-service";

type StoredRepairRequest = RepairRequest & {
  repair_photos?: { storage_path: string }[];
  timeline_events?: {
    id: string;
    status: string;
    label: string;
    note: string;
    visible_to_customer: boolean;
    created_at: string;
  }[];
  warranties?: {
    id: string;
    days: number;
    starts_at: string;
    expires_at: string;
    notes: string;
  }[];
};

const memoryKey = "__mobitron_repair_requests__";

function memoryStore() {
  const globalObject = globalThis as typeof globalThis & {
    [memoryKey]?: RepairRequest[];
  };

  globalObject[memoryKey] ??= [];
  return globalObject[memoryKey];
}

function throwSupabaseError(error: PostgrestError | null) {
  if (error) {
    throw new Error(error.message);
  }
}

function toRepairRequest(row: Record<string, unknown>): RepairRequest {
  const photos = (row.repair_photos as StoredRepairRequest["repair_photos"]) ?? [];
  const events = (row.timeline_events as StoredRepairRequest["timeline_events"]) ?? [];
  const warranties = (row.warranties as StoredRepairRequest["warranties"]) ?? [];

  return {
    id: String(row.id),
    statusToken: String(row.status_token),
    status: row.status as LeadStatus,
    customerName: String(row.customer_name),
    phone: String(row.phone),
    whatsapp: String(row.whatsapp),
    address: String(row.address),
    categorySlug: String(row.category_slug),
    brandSlug: String(row.brand_slug),
    modelSlug: String(row.model_slug),
    issueSlug: String(row.issue_slug),
    notes: String(row.notes ?? ""),
    sourcePath: String(row.source_path ?? "/"),
    photoUrls: photos.map((photo) => photo.storage_path),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    quotedAmount: row.quoted_amount == null ? null : Number(row.quoted_amount),
    quoteAccepted: row.quote_accepted == null ? null : Boolean(row.quote_accepted),
    assignedTechnician:
      demoTechnicians.find((technician) => technician.id === row.assigned_technician_id) ??
      null,
    paymentStatus: row.payment_status as PaymentStatus,
    finalAmount: row.final_amount == null ? null : Number(row.final_amount),
    mobitronCommission:
      row.mobitron_commission == null ? null : Number(row.mobitron_commission),
    warranty: warranties[0]
      ? {
          id: warranties[0].id,
          days: warranties[0].days,
          startsAt: warranties[0].starts_at,
          expiresAt: warranties[0].expires_at,
          notes: warranties[0].notes,
        }
      : null,
    timeline: events.map((event) => ({
      id: event.id,
      status: event.status as TimelineEvent["status"],
      label: event.label,
      note: event.note,
      visibleToCustomer: event.visible_to_customer,
      createdAt: event.created_at,
    })),
  };
}

function requestColumns(request: RepairRequest) {
  return {
    id: request.id,
    status_token: request.statusToken,
    status: request.status,
    customer_name: request.customerName,
    phone: request.phone,
    whatsapp: request.whatsapp,
    address: request.address,
    category_slug: request.categorySlug,
    brand_slug: request.brandSlug,
    model_slug: request.modelSlug,
    issue_slug: request.issueSlug,
    notes: request.notes,
    source_path: request.sourcePath,
    assigned_technician_id: request.assignedTechnician?.id ?? null,
    quoted_amount: request.quotedAmount,
    quote_accepted: request.quoteAccepted,
    payment_status: request.paymentStatus,
    final_amount: request.finalAmount,
    mobitron_commission: request.mobitronCommission,
    created_at: request.createdAt,
    updated_at: request.updatedAt,
  };
}

function timelineRows(request: RepairRequest) {
  return request.timeline.map((event) => ({
    repair_request_id: request.id,
    status: event.status,
    label: event.label,
    note: event.note,
    visible_to_customer: event.visibleToCustomer,
    created_at: event.createdAt,
  }));
}

function warrantyRow(request: RepairRequest, warranty: WarrantyRecord) {
  return {
    repair_request_id: request.id,
    days: warranty.days,
    starts_at: warranty.startsAt,
    expires_at: warranty.expiresAt,
    notes: warranty.notes,
  };
}

async function persistRequest(request: RepairRequest) {
  const supabase = createServiceClient();

  if (!supabase) {
    const store = memoryStore();
    const existingIndex = store.findIndex((item) => item.id === request.id);
    if (existingIndex >= 0) {
      store[existingIndex] = request;
    } else {
      store.unshift(request);
    }
    return request;
  }

  const { error } = await supabase
    .from("repair_requests")
    .upsert(requestColumns(request), { onConflict: "id" });
  throwSupabaseError(error);

  await supabase.from("repair_photos").delete().eq("repair_request_id", request.id);
  if (request.photoUrls.length > 0) {
    const { error: photoError } = await supabase.from("repair_photos").insert(
      request.photoUrls.map((storagePath) => ({
        repair_request_id: request.id,
        storage_path: storagePath,
      })),
    );
    throwSupabaseError(photoError);
  }

  await supabase.from("timeline_events").delete().eq("repair_request_id", request.id);
  const { error: timelineError } = await supabase
    .from("timeline_events")
    .insert(timelineRows(request));
  throwSupabaseError(timelineError);

  await supabase.from("warranties").delete().eq("repair_request_id", request.id);
  if (request.warranty) {
    const { error: warrantyError } = await supabase
      .from("warranties")
      .insert(warrantyRow(request, request.warranty));
    throwSupabaseError(warrantyError);
  }

  return request;
}

export async function createServerRepairRequest(input: RepairRequestInput) {
  return persistRequest(createRepairRequest(input));
}

export async function listServerRepairRequests() {
  const supabase = createServiceClient();

  if (!supabase) {
    return memoryStore();
  }

  const { data, error } = await supabase
    .from("repair_requests")
    .select("*, repair_photos(storage_path), timeline_events(*), warranties(*)")
    .order("created_at", { ascending: false });
  throwSupabaseError(error);

  return (data ?? []).map((row) => toRepairRequest(row));
}

export async function getServerRepairRequestByToken(token: string) {
  const requests = await listServerRepairRequests();
  return requests.find((request) => request.statusToken === token) ?? null;
}

export async function assignServerTechnician(requestId: string, technicianId: string) {
  const requests = await listServerRepairRequests();
  const request = requests.find((item) => item.id === requestId);
  const technician = demoTechnicians.find((item) => item.id === technicianId);
  if (!request || !technician) return null;
  return persistRequest(assignTechnician(request, technician));
}

export async function quoteServerRepairRequest(requestId: string, amount: number, technicianId: string) {
  const request = (await listServerRepairRequests()).find((item) => item.id === requestId);
  if (!request) return null;
  return persistRequest(recordQuote(request, { amount, accepted: true, technicianId }));
}

export async function completeServerRepairRequest(requestId: string, finalAmount?: number) {
  const request = (await listServerRepairRequests()).find((item) => item.id === requestId);
  const amount = finalAmount ?? request?.quotedAmount;
  if (!request || !amount) return null;
  return persistRequest(
    markJobCompleted(request, {
      paidDirectlyToTechnician: true,
      finalAmount: amount,
      commissionRate: 0.15,
    }),
  );
}

export function resetServerRepairRequests() {
  const store = memoryStore();
  store.splice(0, store.length);
}
