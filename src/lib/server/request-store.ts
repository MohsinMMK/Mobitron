import { demoTechnicians } from "@/lib/demo-store";
import { completionSchema, quoteSchema } from "@/lib/schemas";
import type {
  LeadStatus,
  PaymentStatus,
  RepairRequest,
  RepairRequestInput,
  TechnicianProfile,
  TimelineEvent,
  WarrantyRecord,
} from "@/lib/types";
import {
  acceptQuote,
  assignTechnician,
  createRepairRequest,
  markJobCompleted,
  recordQuote,
} from "@/lib/workflow";

import { createServiceClient } from "./supabase-service";

const photoBucket = "repair-photos";
const requestSelection =
  "*, repair_photos(storage_path), timeline_events(*), warranties(*), assigned_technician:technicians(*)";
const memoryKey = "__mobitron_repair_requests__";

type StoredTechnician = {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  whatsapp: string;
  service_areas: string[];
  services: string[];
  verified: boolean;
  active: boolean;
  technician_documents?: { file_path: string }[];
};

type StoredRepairRequest = {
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
  assigned_technician?: StoredTechnician | null;
};

function memoryStore() {
  const globalObject = globalThis as typeof globalThis & {
    [memoryKey]?: RepairRequest[];
  };

  globalObject[memoryKey] ??= [];
  return globalObject[memoryKey];
}

function throwSupabaseError(error: { message: string } | null) {
  if (error) {
    throw new Error(`Supabase request failed: ${error.message}`);
  }
}

function toTechnician(row: StoredTechnician): TechnicianProfile {
  return {
    id: String(row.id),
    name: String(row.name),
    email: row.email ?? undefined,
    phone: String(row.phone),
    whatsapp: String(row.whatsapp),
    serviceAreas: row.service_areas ?? [],
    services: row.services ?? [],
    verified: Boolean(row.verified),
    active: Boolean(row.active),
    documentUrls:
      row.technician_documents?.map((document) => document.file_path) ?? [],
  };
}

function toRepairRequest(row: Record<string, unknown>): RepairRequest {
  const stored = row as Record<string, unknown> & StoredRepairRequest;
  const photos = stored.repair_photos ?? [];
  const events = [...(stored.timeline_events ?? [])].sort((first, second) =>
    first.created_at.localeCompare(second.created_at),
  );
  const warranties = stored.warranties ?? [];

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
    quoteAccepted:
      row.quote_accepted == null ? null : Boolean(row.quote_accepted),
    assignedTechnician: stored.assigned_technician
      ? toTechnician(stored.assigned_technician)
      : null,
    paymentStatus: row.payment_status as PaymentStatus,
    finalAmount: row.final_amount == null ? null : Number(row.final_amount),
    mobitronCommission:
      row.mobitron_commission == null
        ? null
        : Number(row.mobitron_commission),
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

  const { error: deletePhotoError } = await supabase
    .from("repair_photos")
    .delete()
    .eq("repair_request_id", request.id);
  throwSupabaseError(deletePhotoError);

  if (request.photoUrls.length > 0) {
    const { error: photoError } = await supabase.from("repair_photos").insert(
      request.photoUrls.map((storagePath) => ({
        repair_request_id: request.id,
        storage_path: storagePath,
      })),
    );
    throwSupabaseError(photoError);
  }

  const { error: deleteTimelineError } = await supabase
    .from("timeline_events")
    .delete()
    .eq("repair_request_id", request.id);
  throwSupabaseError(deleteTimelineError);

  const { error: timelineError } = await supabase
    .from("timeline_events")
    .insert(timelineRows(request));
  throwSupabaseError(timelineError);

  const { error: deleteWarrantyError } = await supabase
    .from("warranties")
    .delete()
    .eq("repair_request_id", request.id);
  throwSupabaseError(deleteWarrantyError);

  if (request.warranty) {
    const { error: warrantyError } = await supabase
      .from("warranties")
      .insert(warrantyRow(request, request.warranty));
    throwSupabaseError(warrantyError);
  }

  return request;
}

async function getServerRepairRequestById(
  requestId: string,
  technicianId?: string,
) {
  const supabase = createServiceClient();

  if (!supabase) {
    return (
      memoryStore().find(
        (request) =>
          request.id === requestId &&
          (!technicianId ||
            request.assignedTechnician?.id === technicianId),
      ) ?? null
    );
  }

  let query = supabase
    .from("repair_requests")
    .select(requestSelection)
    .eq("id", requestId);

  if (technicianId) {
    query = query.eq("assigned_technician_id", technicianId);
  }

  const { data, error } = await query.maybeSingle();
  throwSupabaseError(error);
  return data ? toRepairRequest(data as Record<string, unknown>) : null;
}

function photoObjectPath(storagePath: string) {
  return storagePath.startsWith(`${photoBucket}/`)
    ? storagePath.slice(photoBucket.length + 1)
    : storagePath;
}

async function withSignedPhotoUrls(requests: RepairRequest[]) {
  const supabase = createServiceClient();
  if (!supabase) return requests;

  const rawPaths = requests.flatMap((request) => request.photoUrls);
  if (rawPaths.length === 0) return requests;

  const objectPaths = rawPaths.map(photoObjectPath);
  const { data, error } = await supabase.storage
    .from(photoBucket)
    .createSignedUrls(objectPaths, 5 * 60);
  throwSupabaseError(error);

  const signedUrlByPath = new Map<string, string>();
  data?.forEach((result, index) => {
    if (result.signedUrl) {
      signedUrlByPath.set(rawPaths[index], result.signedUrl);
    }
  });

  return requests.map((request) => ({
    ...request,
    photoUrls: request.photoUrls.flatMap((path) => {
      const signedUrl = signedUrlByPath.get(path);
      return signedUrl ? [signedUrl] : [];
    }),
  }));
}

export async function createServerRepairRequest(input: RepairRequestInput) {
  return persistRequest(createRepairRequest({ ...input, photoUrls: [] }));
}

export async function listServerRepairRequests() {
  const supabase = createServiceClient();

  if (!supabase) {
    return memoryStore();
  }

  const { data, error } = await supabase
    .from("repair_requests")
    .select(requestSelection)
    .order("created_at", { ascending: false });
  throwSupabaseError(error);

  return (data ?? []).map((row) =>
    toRepairRequest(row as Record<string, unknown>),
  );
}

export async function listServerRepairRequestsForStaff() {
  return withSignedPhotoUrls(await listServerRepairRequests());
}

export async function listServerRepairRequestsForTechnician(
  technicianId: string,
) {
  const supabase = createServiceClient();
  const requests = !supabase
    ? memoryStore().filter(
        (request) => request.assignedTechnician?.id === technicianId,
      )
    : await (async () => {
        const { data, error } = await supabase
          .from("repair_requests")
          .select(requestSelection)
          .eq("assigned_technician_id", technicianId)
          .order("created_at", { ascending: false });
        throwSupabaseError(error);
        return (data ?? []).map((row) =>
          toRepairRequest(row as Record<string, unknown>),
        );
      })();

  return withSignedPhotoUrls(requests);
}

export async function getServerRepairRequestByToken(token: string) {
  const supabase = createServiceClient();

  if (!supabase) {
    return (
      memoryStore().find((request) => request.statusToken === token) ?? null
    );
  }

  const { data, error } = await supabase
    .from("repair_requests")
    .select(requestSelection)
    .eq("status_token", token)
    .maybeSingle();
  throwSupabaseError(error);

  return data ? toRepairRequest(data as Record<string, unknown>) : null;
}

export async function listServerTechnicians() {
  const supabase = createServiceClient();
  if (!supabase) return demoTechnicians;

  const { data, error } = await supabase
    .from("technicians")
    .select("*, technician_documents(file_path)")
    .eq("active", true)
    .order("name", { ascending: true });
  throwSupabaseError(error);

  return (data ?? []).map((row) =>
    toTechnician(row as unknown as StoredTechnician),
  );
}

export async function getServerTechnicianById(technicianId: string) {
  const technicians = await listServerTechnicians();
  return technicians.find((technician) => technician.id === technicianId) ?? null;
}

export async function assignServerTechnician(
  requestId: string,
  technicianId: string,
) {
  const request = await getServerRepairRequestById(requestId);
  const technician = await getServerTechnicianById(technicianId);
  if (
    !request ||
    !technician ||
    !["new", "assigned", "contacted"].includes(request.status)
  ) {
    return null;
  }

  return persistRequest(assignTechnician(request, technician));
}

export async function quoteServerRepairRequest(
  requestId: string,
  amount: number,
  technicianId?: string,
) {
  const parsed = quoteSchema.safeParse({ amount });
  if (!parsed.success) return null;

  const request = await getServerRepairRequestById(requestId, technicianId);
  if (
    !request ||
    !request.assignedTechnician ||
    request.status === "completed" ||
    request.status === "cancelled"
  ) {
    return null;
  }

  return persistRequest(recordQuote(request, parsed.data));
}

export async function acceptServerQuoteByToken(token: string) {
  const request = await getServerRepairRequestByToken(token);
  if (
    !request ||
    request.status !== "quote_sent" ||
    request.quotedAmount == null
  ) {
    return null;
  }

  return persistRequest(acceptQuote(request));
}

export async function completeServerRepairRequest(
  requestId: string,
  finalAmount: number,
  technicianId?: string,
) {
  const parsed = completionSchema.safeParse({ finalAmount });
  if (!parsed.success) return null;

  const request = await getServerRepairRequestById(requestId, technicianId);
  if (
    !request ||
    request.status !== "quote_accepted" ||
    request.quoteAccepted !== true
  ) {
    return null;
  }

  return persistRequest(
    markJobCompleted(request, {
      paidDirectlyToTechnician: true,
      finalAmount: parsed.data.finalAmount,
      commissionRate: parsed.data.commissionRate,
    }),
  );
}

export async function attachServerRepairPhotos(
  requestId: string,
  statusToken: string,
  photoPaths: string[],
) {
  const request = await getServerRepairRequestById(requestId);
  if (
    !request ||
    request.statusToken !== statusToken ||
    request.photoUrls.length > 0 ||
    photoPaths.length === 0 ||
    photoPaths.length > 3
  ) {
    return null;
  }

  return persistRequest({ ...request, photoUrls: photoPaths });
}

export function resetServerRepairRequests() {
  const store = memoryStore();
  store.splice(0, store.length);
}
