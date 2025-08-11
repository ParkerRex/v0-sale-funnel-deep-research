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

export const prospect = pgTable(
  "Prospect",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    createdAt: timestamp({ mode: "string" }).notNull(),
    fullName: text().notNull(),
    companyName: text().notNull(),
    workEmail: varchar({ length: 256 }).notNull(),
  },
  (table) => {
    return {
      Prospect_workEmail_unique: uniqueIndex("Prospect_workEmail_unique").on(
        table.workEmail,
      ),
    };
  },
);

export const chat = pgTable(
  "Chat",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    createdAt: timestamp({ mode: "string" }).notNull(),
    updatedAt: timestamp({ mode: "string" }).defaultNow().notNull(),
    userId: uuid().notNull(),
    title: text().notNull(),
    prospectId: uuid(),
    visibility: varchar().default("private").notNull(),
    isPinned: boolean().default(false).notNull(),
  },
  (table) => {
    return {
      chatUserIdUserIdFk: foreignKey({
        columns: [table.userId],
        foreignColumns: [user.id],
        name: "Chat_userId_User_id_fk",
      }),
      chatProspectIdProspectIdFk: foreignKey({
        columns: [table.prospectId],
        foreignColumns: [prospect.id],
        name: "Chat_prospectId_Prospect_id_fk",
      }),
    };
  },
);

export const message = pgTable(
  "Message",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    chatId: uuid().notNull(),
    role: varchar().notNull(),
    createdAt: timestamp({ mode: "string" }).notNull(),
    parts: json().notNull(),
    attachments: json().notNull(),
    annotations: json(),
    isPartial: boolean().default(false).notNull(),
    parentMessageId: uuid(),
    selectedModel: varchar({ length: 256 }).default(""),
  },
  (table) => {
    return {
      messageChatIdChatIdFk: foreignKey({
        columns: [table.chatId],
        foreignColumns: [chat.id],
        name: "Message_chatId_Chat_id_fk",
      }).onDelete("cascade"),
    };
  },
);

export const suggestion = pgTable(
  "Suggestion",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    documentId: uuid().notNull(),
    documentCreatedAt: timestamp({ mode: "string" }).notNull(),
    originalText: text().notNull(),
    suggestedText: text().notNull(),
    description: text(),
    isResolved: boolean().default(false).notNull(),
    userId: uuid().notNull(),
    createdAt: timestamp({ mode: "string" }).notNull(),
  },
  (table) => {
    return {
      suggestionUserIdUserIdFk: foreignKey({
        columns: [table.userId],
        foreignColumns: [user.id],
        name: "Suggestion_userId_User_id_fk",
      }),
      suggestionDocumentIdDocumentCreatedAtDocumentIdCreatedAtF: foreignKey({
        columns: [table.documentId, table.documentCreatedAt],
        foreignColumns: [document.id, document.createdAt],
        name: "Suggestion_documentId_documentCreatedAt_Document_id_createdAt_f",
      }),
    };
  },
);

export const user = pgTable("User", {
  id: uuid().defaultRandom().primaryKey().notNull(),
  email: varchar({ length: 64 }).notNull(),
  name: varchar({ length: 64 }),
  image: varchar({ length: 256 }),
  credits: integer().default(500).notNull(),
  reservedCredits: integer().default(0).notNull(),
});

export const vote = pgTable(
  "Vote",
  {
    chatId: uuid().notNull(),
    messageId: uuid().notNull(),
    isUpvoted: boolean().notNull(),
  },
  (table) => {
    return {
      voteChatIdChatIdFk: foreignKey({
        columns: [table.chatId],
        foreignColumns: [chat.id],
        name: "Vote_chatId_Chat_id_fk",
      }).onDelete("cascade"),
      voteMessageIdMessageIdFk: foreignKey({
        columns: [table.messageId],
        foreignColumns: [message.id],
        name: "Vote_messageId_Message_id_fk",
      }).onDelete("cascade"),
      voteChatIdMessageIdPk: primaryKey({
        columns: [table.chatId, table.messageId],
        name: "Vote_chatId_messageId_pk",
      }),
    };
  },
);

export const document = pgTable(
  "Document",
  {
    id: uuid().defaultRandom().notNull(),
    createdAt: timestamp({ mode: "string" }).notNull(),
    title: text().notNull(),
    content: text(),
    userId: uuid().notNull(),
    text: varchar().default("text").notNull(),
    messageId: uuid().notNull(),
  },
  (table) => {
    return {
      documentUserIdUserIdFk: foreignKey({
        columns: [table.userId],
        foreignColumns: [user.id],
        name: "Document_userId_User_id_fk",
      }),
      documentMessageIdMessageIdFk: foreignKey({
        columns: [table.messageId],
        foreignColumns: [message.id],
        name: "Document_messageId_Message_id_fk",
      }).onDelete("cascade"),
      documentIdCreatedAtPk: primaryKey({
        columns: [table.id, table.createdAt],
        name: "Document_id_createdAt_pk",
      }),
    };
  },
);
