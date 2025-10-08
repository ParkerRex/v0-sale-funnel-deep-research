import { v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";

type ProspectDoc = Doc<"prospects">;

function now() {
  return new Date().toISOString();
}

function toNullable(value: string | number | undefined | null) {
  return value ?? null;
}

function serializeProspect(doc: ProspectDoc) {
  return {
    id: doc._id,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    fullName: doc.fullName,
    companyName: doc.companyName,
    workEmail: doc.workEmail,
    jobTitle: toNullable(doc.jobTitle),
    phoneNumber: toNullable(doc.phoneNumber),
    linkedInUrl: toNullable(doc.linkedInUrl),
    companySize: toNullable(doc.companySize),
    industry: toNullable(doc.industry),
    location: toNullable(doc.location),
    leadSource: toNullable(doc.leadSource) as string | null,
    leadScore: toNullable(doc.leadScore) as number | null,
    tags: doc.tags ?? [],
    notes: toNullable(doc.notes),
    researchStatus: doc.researchStatus ?? "pending",
    lastResearchedAt: toNullable(doc.lastResearchedAt),
    deletedAt: toNullable(doc.deletedAt),
    deletedBy: toNullable(doc.deletedBy),
  };
}

function sanitizeString(value: string | undefined | null) {
  if (value === undefined || value === null) return undefined;
  const trimmed = value.trim();
  return trimmed.length === 0 ? undefined : trimmed;
}

export const findOrCreateProspect = mutation({
  args: {
    fullName: v.string(),
    companyName: v.string(),
    workEmail: v.string(),
    jobTitle: v.optional(v.string()),
    phoneNumber: v.optional(v.string()),
    linkedInUrl: v.optional(v.string()),
    companySize: v.optional(v.string()),
    industry: v.optional(v.string()),
    location: v.optional(v.string()),
    leadSource: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const normalizedEmail = args.workEmail.trim().toLowerCase();

    const existing = await ctx.db
      .query("prospects")
      .withIndex("by_work_email", (q) => q.eq("workEmail", normalizedEmail))
      .first();

    if (existing) {
      return { id: existing._id };
    }

    const timestamp = now();
    const insertedId = await ctx.db.insert("prospects", {
      fullName: args.fullName,
      companyName: args.companyName,
      workEmail: normalizedEmail,
      jobTitle: sanitizeString(args.jobTitle),
      phoneNumber: sanitizeString(args.phoneNumber),
      linkedInUrl: sanitizeString(args.linkedInUrl),
      companySize: sanitizeString(args.companySize),
      industry: sanitizeString(args.industry),
      location: sanitizeString(args.location),
      leadSource: sanitizeString(args.leadSource) ?? "website",
      leadScore: 0,
      tags: [],
      notes: undefined,
      researchStatus: "pending",
      lastResearchedAt: undefined,
      deletedAt: undefined,
      deletedBy: undefined,
      createdAt: timestamp,
      updatedAt: timestamp,
    });

    const duplicates = await ctx.db
      .query("prospects")
      .withIndex("by_work_email", (q) => q.eq("workEmail", normalizedEmail))
      .collect();

    if (duplicates.length <= 1) {
      return { id: insertedId };
    }

    duplicates.sort((a, b) => a._creationTime - b._creationTime);
    const canonical = duplicates[0];

    for (const duplicate of duplicates.slice(1)) {
      await ctx.db.delete(duplicate._id);
    }

    return { id: canonical._id };
  },
});

export const listProspects = query({
  args: {
    search: v.optional(v.string()),
    limit: v.optional(v.number()),
    offset: v.optional(v.number()),
    includeDeleted: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const includeDeleted = args.includeDeleted ?? false;
    const search = args.search?.trim().toLowerCase();
    const limit = Math.max(1, Math.min(args.limit ?? 50, 200));
    const offset = Math.max(0, args.offset ?? 0);

    const records = await ctx.db.query("prospects").collect();

    const filtered = records.filter((doc) => {
      if (!includeDeleted && doc.deletedAt) return false;
      if (!search) return true;
      const haystack = [
        doc.fullName,
        doc.companyName,
        doc.workEmail,
        doc.jobTitle ?? "",
        doc.industry ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(search);
    });

    filtered.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );

    return filtered.slice(offset, offset + limit).map(serializeProspect);
  },
});

export const listDeletedProspects = query({
  args: {
    limit: v.optional(v.number()),
    offset: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = Math.max(1, Math.min(args.limit ?? 50, 200));
    const offset = Math.max(0, args.offset ?? 0);

    const deleted = await ctx.db
      .query("prospects")
      .withIndex("by_deleted", (q) => q.gt("deletedAt", ""))
      .collect();

    deleted.sort(
      (a, b) =>
        new Date(b.deletedAt ?? "").getTime() -
        new Date(a.deletedAt ?? "").getTime(),
    );

    return deleted.slice(offset, offset + limit).map(serializeProspect);
  },
});

export const getProspectById = query({
  args: { id: v.string() },
  handler: async (ctx, args) => {
    const prospectId = ctx.db.normalizeId("prospects", args.id);
    if (!prospectId) return null;

    const doc = await ctx.db.get(prospectId);
    if (!doc) return null;

    return serializeProspect(doc);
  },
});

export const updateProspect = mutation({
  args: {
    id: v.string(),
    fullName: v.optional(v.string()),
    companyName: v.optional(v.string()),
    workEmail: v.optional(v.string()),
    jobTitle: v.optional(v.string()),
    phoneNumber: v.optional(v.string()),
    linkedInUrl: v.optional(v.string()),
    companySize: v.optional(v.string()),
    industry: v.optional(v.string()),
    location: v.optional(v.string()),
    leadSource: v.optional(v.string()),
    leadScore: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
    notes: v.optional(v.string()),
    researchStatus: v.optional(
      v.union(
        v.literal("pending"),
        v.literal("in_progress"),
        v.literal("completed"),
        v.literal("failed"),
      ),
    ),
    lastResearchedAt: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const prospectId = ctx.db.normalizeId("prospects", args.id);
    if (!prospectId) return null;

    const existing = await ctx.db.get(prospectId);
    if (!existing) return null;

    const updateData: Partial<ProspectDoc> = {
      updatedAt: now(),
    };

    if (args.fullName !== undefined) updateData.fullName = args.fullName;
    if (args.companyName !== undefined)
      updateData.companyName = args.companyName;
    if (args.workEmail !== undefined)
      updateData.workEmail = args.workEmail.trim().toLowerCase();
    if (args.jobTitle !== undefined)
      updateData.jobTitle = sanitizeString(args.jobTitle);
    if (args.phoneNumber !== undefined)
      updateData.phoneNumber = sanitizeString(args.phoneNumber);
    if (args.linkedInUrl !== undefined)
      updateData.linkedInUrl = sanitizeString(args.linkedInUrl);
    if (args.companySize !== undefined)
      updateData.companySize = sanitizeString(args.companySize);
    if (args.industry !== undefined)
      updateData.industry = sanitizeString(args.industry);
    if (args.location !== undefined)
      updateData.location = sanitizeString(args.location);
    if (args.leadSource !== undefined)
      updateData.leadSource = sanitizeString(args.leadSource);
    if (args.leadScore !== undefined) updateData.leadScore = args.leadScore;
    if (args.tags !== undefined) updateData.tags = args.tags;
    if (args.notes !== undefined)
      updateData.notes = sanitizeString(args.notes) ?? undefined;
    if (args.researchStatus !== undefined)
      updateData.researchStatus = args.researchStatus;
    if (args.lastResearchedAt !== undefined)
      updateData.lastResearchedAt = sanitizeString(args.lastResearchedAt);

    await ctx.db.patch(prospectId, updateData);
    return { id: args.id };
  },
});

export const softDeleteProspect = mutation({
  args: {
    id: v.string(),
    deletedBy: v.string(),
  },
  handler: async (ctx, args) => {
    const prospectId = ctx.db.normalizeId("prospects", args.id);
    if (!prospectId) return null;

    const existing = await ctx.db.get(prospectId);
    if (!existing || existing.deletedAt) {
      return null;
    }

    await ctx.db.patch(prospectId, {
      deletedAt: now(),
      deletedBy: args.deletedBy,
      updatedAt: now(),
    });

    return { id: args.id };
  },
});

export const hardDeleteProspect = mutation({
  args: { id: v.string() },
  handler: async (ctx, args) => {
    const prospectId = ctx.db.normalizeId("prospects", args.id);
    if (!prospectId) return false;

    const existing = await ctx.db.get(prospectId);
    if (!existing) return false;

    await ctx.db.delete(prospectId);
    return true;
  },
});

export const restoreProspect = mutation({
  args: { id: v.string() },
  handler: async (ctx, args) => {
    const prospectId = ctx.db.normalizeId("prospects", args.id);
    if (!prospectId) return null;

    const existing = await ctx.db.get(prospectId);
    if (!existing || !existing.deletedAt) {
      return null;
    }

    await ctx.db.patch(prospectId, {
      deletedAt: undefined,
      deletedBy: undefined,
      updatedAt: now(),
    });

    return { id: args.id };
  },
});

export const bulkSoftDeleteProspects = mutation({
  args: {
    ids: v.array(v.string()),
    deletedBy: v.string(),
  },
  handler: async (ctx, args) => {
    let count = 0;
    for (const id of args.ids) {
      const normalized = ctx.db.normalizeId("prospects", id);
      if (!normalized) continue;

      const existing = await ctx.db.get(normalized);
      if (!existing || existing.deletedAt) continue;

      await ctx.db.patch(normalized, {
        deletedAt: now(),
        deletedBy: args.deletedBy,
        updatedAt: now(),
      });
      count += 1;
    }

    return count;
  },
});
