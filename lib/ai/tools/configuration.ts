// config schema

import { z } from "zod";
export const ProspectResearchConfigSchema = z.object({
  // General Configuration
  max_structured_output_retries: z.number().default(3),
  max_concurrent_research_units: z.number().default(4), // All 4 steps in parallel

  // LinkedIn Configuration
  linkedin_api: z.enum(["apify", "phantombuster", "manual"]).default("manual"),
  linkedin_search_depth: z.enum(["basic", "detailed"]).default("detailed"),

  // Network Search Configuration
  crm_integration: z.enum(["salesforce", "hubspot", "none"]).default("none"),

  // Model Configuration
  research_model: z.string().default("gpt-4o-mini"),
  email_generation_model: z.string().default("gpt-4o"),
  talking_points_model: z.string().default("gpt-4o-mini"),
});

export type ProspectResearchConfig = z.infer<
  typeof ProspectResearchConfigSchema
>;

export function createProspectResearchConfig(
  input?: Partial<ProspectResearchConfig>,
): ProspectResearchConfig {
  // Prefer explicit input, else infer provider from envs
  const hasApify = Boolean(process.env.APIFY_API_KEY);
  const hasPhantom = Boolean(process.env.PHANTOMBUSTER_API_KEY);
  const linkedin_api = input?.linkedin_api
    ? input.linkedin_api
    : hasApify
      ? "apify"
      : hasPhantom
        ? "phantombuster"
        : "manual";

  return ProspectResearchConfigSchema.parse({
    ...input,
    linkedin_api,
  });
}
