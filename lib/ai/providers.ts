import { openai } from "@ai-sdk/openai";
import type { LanguageModel } from "ai";
import type { ModelId } from "./model-id";

export function getLanguageModel(modelId: ModelId): LanguageModel {
  return openai(modelId);
}

// Helper to resolve LinkedIn provider defaulting to "manual" unless envs provided
export function getLinkedInProvider(): "apify" | "phantombuster" | "manual" {
  const hasApify = Boolean(process.env.APIFY_API_KEY);
  const hasPhantom = Boolean(process.env.PHANTOMBUSTER_API_KEY);
  if (hasApify) return "apify";
  if (hasPhantom) return "phantombuster";
  return "manual";
}
