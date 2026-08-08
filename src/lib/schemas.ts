import { z } from "zod";

export const repairRequestSchema = z.object({
  customerName: z.string().min(2, "Enter the customer name").max(80),
  phone: z.string().min(8, "Enter a reachable phone number").max(20),
  whatsapp: z.string().min(8, "Enter a WhatsApp number").max(20),
  address: z.string().min(8, "Enter a Hyderabad address or area").max(240),
  categorySlug: z.string().min(1).max(80),
  brandSlug: z.string().min(1).max(80),
  modelSlug: z.string().min(1).max(80),
  issueSlug: z.string().min(1).max(80),
  notes: z.string().max(600).default(""),
  photoUrls: z.array(z.string()).max(3).default([]),
  sourcePath: z.string().max(256).default("/"),
});

export type RepairRequestFormValues = z.input<typeof repairRequestSchema>;
export type RepairRequestPayload = z.output<typeof repairRequestSchema>;

export const quoteSchema = z.object({
  amount: z.coerce.number().finite().positive().max(10_000_000),
});

export const completionSchema = z.object({
  finalAmount: z.coerce.number().finite().positive().max(10_000_000),
  commissionRate: z.coerce.number().finite().min(0).max(1).default(0.15),
});

const requestIdSchema = z.string().uuid();

export const adminRequestUpdateSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("assign"),
    requestId: requestIdSchema,
    technicianId: z.string().uuid(),
  }),
  z.object({
    action: z.literal("quote"),
    requestId: requestIdSchema,
    amount: quoteSchema.shape.amount,
  }),
  z.object({
    action: z.literal("complete"),
    requestId: requestIdSchema,
    finalAmount: completionSchema.shape.finalAmount,
  }),
]);

export const technicianRequestUpdateSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("quote"),
    requestId: requestIdSchema,
    amount: quoteSchema.shape.amount,
  }),
  z.object({
    action: z.literal("complete"),
    requestId: requestIdSchema,
    finalAmount: completionSchema.shape.finalAmount,
  }),
]);
