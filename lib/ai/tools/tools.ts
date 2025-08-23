import type { ModelMessage } from "ai";
import { intentClassifier } from "@/lib/ai/tools/intent-classifier";
import { prospectResearch } from "@/lib/ai/tools/prospect-research";
import type { StreamWriter } from "../types";

export function getTools({
  dataStream,
  messageId,
  contextForLLM,
}: {
  dataStream: StreamWriter;
  messageId: string;
  contextForLLM: ModelMessage[];
}) {
  return {
    prospectResearch: prospectResearch({
      dataStream,
      messageId,
      messages: contextForLLM,
    }),

    // Intent classification tool for better routing decisions
    intentClassifier: intentClassifier(),
  };
}
