import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  prospects: defineTable({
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
    deletedAt: v.optional(v.string()),
    deletedBy: v.optional(v.string()),
    createdAt: v.string(),
    updatedAt: v.string(),
  })
    .index("by_work_email", ["workEmail"])
    .index("by_deleted", ["deletedAt"])
    .index("by_updated", ["updatedAt"]),
  researchSessions: defineTable({
    prospectId: v.id("prospects"),
    title: v.string(),
    createdAt: v.string(),
    updatedAt: v.string(),
  })
    .index("by_prospect", ["prospectId"])
    .index("by_updated", ["updatedAt"]),
});
