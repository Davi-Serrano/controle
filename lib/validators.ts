import { z } from "zod";
import { NEW_BIDDING_BLOCK } from "@/lib/enums";

const optionalDateIso = z.union([z.string(), z.null()]).optional();

export const contractCreateSchema = z.object({
  contractNumber: z.string().min(1),
  object: z.string().min(1),
  items: z.string().optional().nullable(),
  responsible: z.string().min(1),
  startDate: optionalDateIso,
  dueDate: optionalDateIso,
  proceduralPhaseId: z.string().optional().nullable(),
  phaseDetail: z.string().optional().nullable(),
  comments: z.string().optional().nullable(),
  isArchived: z.boolean().optional(),
});

export const contractUpdateSchema = contractCreateSchema.partial();

export const ataCreateSchema = z.object({
  arpNumber: z.string().min(1),
  object: z.string().min(1),
  items: z.string().optional().nullable(),
  responsible: z.string().min(1),
  startDate: optionalDateIso,
  dueDate: optionalDateIso,
  proceduralPhaseId: z.string().optional().nullable(),
  phaseDetail: z.string().optional().nullable(),
  comments: z.string().optional().nullable(),
  isArchived: z.boolean().optional(),
});

export const ataUpdateSchema = ataCreateSchema.partial();

const blockSchema = z.enum([
  NEW_BIDDING_BLOCK.EXPIRING_CONTRACT,
  NEW_BIDDING_BLOCK.CONTRACT_OR_ARP,
]);

export const newBiddingCreateSchema = z.object({
  identifier: z.string().min(1),
  object: z.string().min(1),
  dueDate: optionalDateIso,
  updatedTotalValue: z.number().optional().nullable(),
  currentSituation: z.string().min(1),
  maxTermMonths: z.number().int().optional().nullable(),
  protocolDeadline: optionalDateIso,
  notes: z.string().optional().nullable(),
  blockType: blockSchema,
  isArchived: z.boolean().optional(),
});

export const newBiddingUpdateSchema = newBiddingCreateSchema.partial();

export const loginSchema = z.object({
  password: z.string().min(1),
});

function parseIsoToDate(s: string | null | undefined): Date | null | undefined {
  if (s === undefined) return undefined;
  if (s === null || s === "") return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function contractBodyToPrisma(
  data: z.infer<typeof contractCreateSchema>,
) {
  return {
    contractNumber: data.contractNumber,
    object: data.object,
    items: data.items ?? null,
    responsible: data.responsible,
    startDate: parseIsoToDate(data.startDate ?? undefined) ?? null,
    dueDate: parseIsoToDate(data.dueDate ?? undefined) ?? null,
    proceduralPhaseId: data.proceduralPhaseId ?? null,
    phaseDetail: data.phaseDetail ?? null,
    comments: data.comments ?? null,
    ...(data.isArchived !== undefined ? { isArchived: data.isArchived } : {}),
  };
}

export function ataBodyToPrisma(data: z.infer<typeof ataCreateSchema>) {
  return {
    arpNumber: data.arpNumber,
    object: data.object,
    items: data.items ?? null,
    responsible: data.responsible,
    startDate: parseIsoToDate(data.startDate ?? undefined) ?? null,
    dueDate: parseIsoToDate(data.dueDate ?? undefined) ?? null,
    proceduralPhaseId: data.proceduralPhaseId ?? null,
    phaseDetail: data.phaseDetail ?? null,
    comments: data.comments ?? null,
    ...(data.isArchived !== undefined ? { isArchived: data.isArchived } : {}),
  };
}

export function newBiddingBodyToPrisma(
  data: z.infer<typeof newBiddingCreateSchema>,
) {
  return {
    identifier: data.identifier,
    object: data.object,
    dueDate: parseIsoToDate(data.dueDate ?? undefined) ?? null,
    updatedTotalValue: data.updatedTotalValue ?? null,
    currentSituation: data.currentSituation,
    maxTermMonths: data.maxTermMonths ?? null,
    protocolDeadline: parseIsoToDate(data.protocolDeadline ?? undefined) ?? null,
    notes: data.notes ?? null,
    blockType: data.blockType,
    ...(data.isArchived !== undefined ? { isArchived: data.isArchived } : {}),
  };
}

export function contractPatchToPrisma(p: z.infer<typeof contractUpdateSchema>) {
  const out: Record<string, unknown> = {};
  if (p.contractNumber !== undefined) out.contractNumber = p.contractNumber;
  if (p.object !== undefined) out.object = p.object;
  if (p.items !== undefined) out.items = p.items;
  if (p.responsible !== undefined) out.responsible = p.responsible;
  if (p.startDate !== undefined) out.startDate = parseIsoToDate(p.startDate) ?? null;
  if (p.dueDate !== undefined) out.dueDate = parseIsoToDate(p.dueDate) ?? null;
  if (p.proceduralPhaseId !== undefined) out.proceduralPhaseId = p.proceduralPhaseId;
  if (p.phaseDetail !== undefined) out.phaseDetail = p.phaseDetail;
  if (p.comments !== undefined) out.comments = p.comments;
  if (p.isArchived !== undefined) out.isArchived = p.isArchived;
  return out;
}

export function ataPatchToPrisma(p: z.infer<typeof ataUpdateSchema>) {
  const out: Record<string, unknown> = {};
  if (p.arpNumber !== undefined) out.arpNumber = p.arpNumber;
  if (p.object !== undefined) out.object = p.object;
  if (p.items !== undefined) out.items = p.items;
  if (p.responsible !== undefined) out.responsible = p.responsible;
  if (p.startDate !== undefined) out.startDate = parseIsoToDate(p.startDate) ?? null;
  if (p.dueDate !== undefined) out.dueDate = parseIsoToDate(p.dueDate) ?? null;
  if (p.proceduralPhaseId !== undefined) out.proceduralPhaseId = p.proceduralPhaseId;
  if (p.phaseDetail !== undefined) out.phaseDetail = p.phaseDetail;
  if (p.comments !== undefined) out.comments = p.comments;
  if (p.isArchived !== undefined) out.isArchived = p.isArchived;
  return out;
}

export function newBiddingPatchToPrisma(
  p: z.infer<typeof newBiddingUpdateSchema>,
) {
  const out: Record<string, unknown> = {};
  if (p.identifier !== undefined) out.identifier = p.identifier;
  if (p.object !== undefined) out.object = p.object;
  if (p.dueDate !== undefined) out.dueDate = parseIsoToDate(p.dueDate) ?? null;
  if (p.updatedTotalValue !== undefined) out.updatedTotalValue = p.updatedTotalValue;
  if (p.currentSituation !== undefined) out.currentSituation = p.currentSituation;
  if (p.maxTermMonths !== undefined) out.maxTermMonths = p.maxTermMonths;
  if (p.protocolDeadline !== undefined) {
    out.protocolDeadline = parseIsoToDate(p.protocolDeadline) ?? null;
  }
  if (p.notes !== undefined) out.notes = p.notes;
  if (p.blockType !== undefined) out.blockType = p.blockType;
  if (p.isArchived !== undefined) out.isArchived = p.isArchived;
  return out;
}
