import "server-only";
import { api } from "@/convex/_generated/api";
import { getConvexClient } from "./client";
import type { Prospect, ResearchSessionRecord, ResearchStatus } from "./schema";

type ProspectUpsertInput = {
  fullName: string;
  companyName: string;
  workEmail: string;
  jobTitle?: string;
  phoneNumber?: string;
  linkedInUrl?: string;
  companySize?: string;
  industry?: string;
  location?: string;
  leadSource?: string;
};

type ProspectUpdateInput = {
  id: string;
  fullName?: string;
  companyName?: string;
  workEmail?: string;
  jobTitle?: string;
  phoneNumber?: string;
  linkedInUrl?: string;
  companySize?: string;
  industry?: string;
  location?: string;
  leadSource?: string;
  leadScore?: number;
  tags?: string[];
  notes?: string;
  researchStatus?: ResearchStatus;
  lastResearchedAt?: string;
};

function ensureString(value: unknown) {
  return typeof value === "string" ? value : "";
}

function ensureNullableString(value: unknown) {
  return typeof value === "string" ? value : null;
}

function ensureNullableNumber(value: unknown) {
  return typeof value === "number" ? value : null;
}

function ensureStringArray(value: unknown) {
  return Array.isArray(value)
    ? (value.filter((v) => typeof v === "string") as string[])
    : [];
}

function ensureId(value: unknown) {
  if (typeof value === "string") return value;
  if (typeof value === "number") return value.toString();
  return "";
}

function normalizeProspect(raw: unknown): Prospect {
  if (!raw || typeof raw !== "object") {
    throw new Error("Invalid prospect record");
  }
  const record = raw as Record<string, unknown>;
  return {
    id: ensureId(record.id),
    createdAt: ensureString(record.createdAt),
    updatedAt: ensureString(record.updatedAt),
    fullName: ensureString(record.fullName),
    companyName: ensureString(record.companyName),
    workEmail: ensureString(record.workEmail),
    jobTitle: ensureNullableString(record.jobTitle),
    phoneNumber: ensureNullableString(record.phoneNumber),
    linkedInUrl: ensureNullableString(record.linkedInUrl),
    companySize: ensureNullableString(record.companySize),
    industry: ensureNullableString(record.industry),
    location: ensureNullableString(record.location),
    lastResearchedAt: ensureNullableString(record.lastResearchedAt),
    researchStatus: (record.researchStatus ?? "pending") as ResearchStatus,
    leadSource: ensureNullableString(record.leadSource),
    leadScore: ensureNullableNumber(record.leadScore),
    tags: ensureStringArray(record.tags),
    notes: ensureNullableString(record.notes),
    deletedAt: ensureNullableString(record.deletedAt),
    deletedBy: ensureNullableString(record.deletedBy),
  };
}

function normalizeResearchSession(raw: unknown): ResearchSessionRecord {
  if (!raw || typeof raw !== "object") {
    throw new Error("Invalid research session record");
  }
  const record = raw as Record<string, unknown>;
  return {
    id: ensureId(record.id),
    prospectId: ensureId(record.prospectId),
    title: ensureString(record.title),
    createdAt: ensureString(record.createdAt),
    updatedAt: ensureString(record.updatedAt),
  };
}

export async function findOrCreateProspect(
  input: ProspectUpsertInput,
): Promise<{ id: string } | null> {
  try {
    const convex = getConvexClient();
    const result = await convex.mutation(api.prospects.findOrCreateProspect, {
      ...input,
    });
    if (!result) return null;
    return { id: String(result.id) };
  } catch (error) {
    console.error("Convex findOrCreateProspect failed", error);
    throw error;
  }
}

export async function listProspects({
  search,
  limit,
  offset,
  includeDeleted,
}: {
  search?: string;
  limit?: number;
  offset?: number;
  includeDeleted?: boolean;
}): Promise<Prospect[]> {
  try {
    const convex = getConvexClient();
    const rows = await convex.query(api.prospects.listProspects, {
      search,
      limit,
      offset,
      includeDeleted,
    });
    return (rows as unknown[]).map(normalizeProspect);
  } catch (error) {
    console.error("Convex listProspects failed", error);
    throw error;
  }
}

export async function listDeletedProspects({
  limit,
  offset,
}: {
  limit?: number;
  offset?: number;
}): Promise<Prospect[]> {
  try {
    const convex = getConvexClient();
    const rows = await convex.query(api.prospects.listDeletedProspects, {
      limit,
      offset,
    });
    return (rows as unknown[]).map(normalizeProspect);
  } catch (error) {
    console.error("Convex listDeletedProspects failed", error);
    throw error;
  }
}

export async function getProspectById(id: string): Promise<Prospect | null> {
  try {
    const convex = getConvexClient();
    const row = await convex.query(api.prospects.getProspectById, { id });
    return row ? normalizeProspect(row) : null;
  } catch (error) {
    console.error("Convex getProspectById failed", error);
    throw error;
  }
}

export async function updateProspect(
  input: ProspectUpdateInput,
): Promise<{ id: string } | null> {
  try {
    const convex = getConvexClient();
    const result = await convex.mutation(api.prospects.updateProspect, input);
    if (!result) return null;
    return { id: String(result.id) };
  } catch (error) {
    console.error("Convex updateProspect failed", error);
    throw error;
  }
}

export async function softDeleteProspect({
  id,
  deletedBy,
}: {
  id: string;
  deletedBy: string;
}): Promise<{ id: string } | null> {
  try {
    const convex = getConvexClient();
    const result = await convex.mutation(api.prospects.softDeleteProspect, {
      id,
      deletedBy,
    });
    if (!result) return null;
    return { id: String(result.id) };
  } catch (error) {
    console.error("Convex softDeleteProspect failed", error);
    throw error;
  }
}

export async function hardDeleteProspect(id: string): Promise<boolean> {
  try {
    const convex = getConvexClient();
    return await convex.mutation(api.prospects.hardDeleteProspect, { id });
  } catch (error) {
    console.error("Convex hardDeleteProspect failed", error);
    throw error;
  }
}

export async function restoreProspect(
  id: string,
): Promise<{ id: string } | null> {
  try {
    const convex = getConvexClient();
    const result = await convex.mutation(api.prospects.restoreProspect, { id });
    if (!result) return null;
    return { id: String(result.id) };
  } catch (error) {
    console.error("Convex restoreProspect failed", error);
    throw error;
  }
}

export async function bulkSoftDeleteProspects({
  ids,
  deletedBy,
}: {
  ids: string[];
  deletedBy: string;
}): Promise<number> {
  try {
    const convex = getConvexClient();
    return await convex.mutation(api.prospects.bulkSoftDeleteProspects, {
      ids,
      deletedBy,
    });
  } catch (error) {
    console.error("Convex bulkSoftDeleteProspects failed", error);
    throw error;
  }
}

export async function listResearchSessionsByProspect({
  prospectId,
  limit,
  offset,
}: {
  prospectId: string;
  limit?: number;
  offset?: number;
}): Promise<ResearchSessionRecord[]> {
  try {
    const convex = getConvexClient();
    const sessions = await convex.query(
      api.researchSessions.listResearchSessionsByProspect,
      { prospectId, limit, offset },
    );
    return (sessions as unknown[]).map(normalizeResearchSession);
  } catch (error) {
    console.error("Convex listResearchSessionsByProspect failed", error);
    throw error;
  }
}
