import type { InferSelectModel } from "drizzle-orm";
import {
  boolean,
  foreignKey,
  integer,
  json,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

// Prospect table
export const prospect = pgTable(
  "Prospect",
  {
    id: uuid("id").primaryKey().notNull().defaultRandom(),
    createdAt: timestamp("createdAt").notNull().defaultNow(),
    updatedAt: timestamp("updatedAt").notNull().defaultNow(),
    fullName: text("fullName").notNull(),
    companyName: text("companyName").notNull(),
    workEmail: varchar("workEmail", { length: 256 }).notNull(),
    // Additional fields for better prospect management
    jobTitle: text("jobTitle"),
    phoneNumber: varchar("phoneNumber", { length: 50 }),
    linkedInUrl: varchar("linkedInUrl", { length: 512 }),
    companySize: varchar("companySize", { length: 50 }), // e.g., "51-200 employees"
    industry: varchar("industry", { length: 100 }),
    location: varchar("location", { length: 100 }),
    // Research and engagement tracking
    lastResearchedAt: timestamp("lastResearchedAt"),
    researchStatus: varchar("researchStatus", {
      enum: ["pending", "in_progress", "completed", "failed"],
    }).default("pending"),
    // Sales process tracking
    leadSource: varchar("leadSource", { length: 100 }), // e.g., "website", "referral", "cold_outreach"
    leadScore: integer("leadScore").default(0), // 0-100 scoring
    tags: json("tags").$type<string[]>().default([]), // Flexible tagging system
    notes: text("notes"), // Internal sales notes
    // Soft delete support
    deletedAt: timestamp("deletedAt"),
    deletedBy: varchar("deletedBy", { length: 100 }), // User who deleted the prospect
  },
  (table) => {
    return {
      workEmailUnique: uniqueIndex("Prospect_workEmail_unique").on(
        table.workEmail,
      ),
    };
  },
);

export type Prospect = InferSelectModel<typeof prospect>;

export const user = pgTable("User", {
  id: uuid("id").primaryKey().notNull().defaultRandom(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  email: varchar("email", { length: 64 }).notNull(),
  name: varchar("name", { length: 64 }),
  image: varchar("image", { length: 256 }),
  credits: integer("credits").notNull().default(100),
  reservedCredits: integer("reservedCredits").notNull().default(0),
});

export type User = InferSelectModel<typeof user>;

export const chat = pgTable("Chat", {
  id: uuid("id").primaryKey().notNull().defaultRandom(),
  createdAt: timestamp("createdAt").notNull(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  title: text("title").notNull(),
  userId: uuid("userId")
    .notNull()
    .references(() => user.id),
  prospectId: uuid("prospectId").references(() => prospect.id),
  visibility: varchar("visibility", { enum: ["public", "private"] })
    .notNull()
    .default("private"),
  isPinned: boolean("isPinned").notNull().default(false),
});

export type Chat = InferSelectModel<typeof chat>;

export const message = pgTable("Message", {
  id: uuid("id").primaryKey().notNull().defaultRandom(),
  chatId: uuid("chatId")
    .notNull()
    .references(() => chat.id, {
      onDelete: "cascade",
    }),
  parentMessageId: uuid("parentMessageId"),
  role: varchar("role").notNull(),
  parts: json("parts").notNull(),
  attachments: json("attachments").notNull(),
  createdAt: timestamp("createdAt").notNull(),
  annotations: json("annotations"),
  isPartial: boolean("isPartial").notNull().default(false),
  selectedModel: varchar("selectedModel", { length: 256 }).default(""),
  selectedTool: varchar("selectedTool", { length: 256 }).default(""),
});

export type DBMessage = InferSelectModel<typeof message>;

export const vote = pgTable(
  "Vote",
  {
    chatId: uuid("chatId")
      .notNull()
      .references(() => chat.id, {
        onDelete: "cascade",
      }),
    messageId: uuid("messageId")
      .notNull()
      .references(() => message.id, {
        onDelete: "cascade",
      }),
    isUpvoted: boolean("isUpvoted").notNull(),
  },
  (table) => {
    return {
      pk: primaryKey({ columns: [table.chatId, table.messageId] }),
    };
  },
);

export type Vote = InferSelectModel<typeof vote>;

export const document = pgTable(
  "Document",
  {
    id: uuid("id").notNull().defaultRandom(),
    createdAt: timestamp("createdAt").notNull(),
    title: text("title").notNull(),
    content: text("content"),
    kind: varchar("text", { enum: ["text", "code", "sheet"] })
      .notNull()
      .default("text"),
    userId: uuid("userId")
      .notNull()
      .references(() => user.id),
    messageId: uuid("messageId")
      .notNull()
      .references(() => message.id, {
        onDelete: "cascade",
      }),
  },
  (table) => {
    return {
      pk: primaryKey({ columns: [table.id, table.createdAt] }),
    };
  },
);

export type Document = InferSelectModel<typeof document>;

export const suggestion = pgTable(
  "Suggestion",
  {
    id: uuid("id").notNull().defaultRandom(),
    documentId: uuid("documentId").notNull(),
    documentCreatedAt: timestamp("documentCreatedAt").notNull(),
    originalText: text("originalText").notNull(),
    suggestedText: text("suggestedText").notNull(),
    description: text("description"),
    isResolved: boolean("isResolved").notNull().default(false),
    userId: uuid("userId")
      .notNull()
      .references(() => user.id),
    createdAt: timestamp("createdAt").notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.id] }),
    documentRef: foreignKey({
      columns: [table.documentId, table.documentCreatedAt],
      foreignColumns: [document.id, document.createdAt],
    }),
  }),
);

export type Suggestion = InferSelectModel<typeof suggestion>;
