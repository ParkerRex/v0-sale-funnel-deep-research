import type { InferUITool, UIMessage, UIMessageStreamWriter } from "ai";
import { z } from "zod";
// deepResearch removed for now; focus on prospectResearch only
import type { prospectResearch } from "@/lib/ai/tools/prospect-research";
import type { ArtifactKind } from "../artifacts/artifact-kind";
import type { ModelId } from "./model-id";
import type { ResearchUpdate } from "./tools/research-updates-schema";

export const toolNameSchema = z.enum(["prospectResearch"]);

const _ = toolNameSchema.options satisfies ToolName[];

type ToolNameInternal = z.infer<typeof toolNameSchema>;

export const frontendToolsSchema = z.enum(["prospectResearch"]);

const __ = frontendToolsSchema.options satisfies ToolNameInternal[];

export type UiToolName = z.infer<typeof frontendToolsSchema>;
export const messageMetadataSchema = z.object({
  createdAt: z.date(),
  parentMessageId: z.string().nullable(),
  selectedModel: z.custom<ModelId>((val) => typeof val === "string"),
  isPartial: z.boolean().optional(),
  selectedTool: frontendToolsSchema.optional(),
});

export type MessageMetadata = z.infer<typeof messageMetadataSchema>;

type prospectResearchTool = InferUITool<ReturnType<typeof prospectResearch>>;

export type ChatTools = {
  prospectResearch: prospectResearchTool;
};

export type CustomUIDataTypes = {
  textDelta: string;
  id: string;
  messageId: string;
  title: string;
  kind: ArtifactKind;
  clear: null;
  finish: null;
  researchUpdate: ResearchUpdate;
};

export type ChatMessage = Omit<
  UIMessage<MessageMetadata, CustomUIDataTypes, ChatTools>,
  "metadata"
> & {
  metadata: MessageMetadata;
};

export type ToolName = keyof ChatTools;

export type StreamWriter = UIMessageStreamWriter<ChatMessage>;

export interface Attachment {
  name: string;
  url: string;
  contentType: string;
}
