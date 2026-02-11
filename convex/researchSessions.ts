import { v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import { query } from "./_generated/server";

type ResearchSessionDoc = Doc<"researchSessions">;

function serializeSession(doc: ResearchSessionDoc) {
  return {
    id: doc._id,
    prospectId: doc.prospectId,
    title: doc.title,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export const listResearchSessionsByProspect = query({
  args: {
    prospectId: v.string(),
    limit: v.optional(v.number()),
    offset: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const normalized = ctx.db.normalizeId("prospects", args.prospectId);
    if (!normalized) return [];

    const limit = Math.max(1, Math.min(args.limit ?? 50, 200));
    const offset = Math.max(0, args.offset ?? 0);

    const sessions = await ctx.db
      .query("researchSessions")
      .withIndex("by_prospect", (q) => q.eq("prospectId", normalized))
      .collect();

    sessions.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );

    return sessions.slice(offset, offset + limit).map(serializeSession);
  },
});
