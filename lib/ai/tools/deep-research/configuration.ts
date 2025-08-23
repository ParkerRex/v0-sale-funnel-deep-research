import { z } from "zod";

// Deep research configuration schema
export const DeepResearchConfigSchema = z.object({
  // Search configuration
  search_api: z.enum(["tavily", "firecrawl", "none"]).default("tavily"),
  max_search_results: z.number().default(10),
  search_api_max_queries: z.number().default(50),

  // MCP configuration
  mcp_config: z
    .object({
      url: z.string().optional(),
      tools: z.array(z.string()).optional(),
    })
    .optional(),
  mcp_prompt: z.string().optional(),

  // Model configuration
  research_model: z.string().default("gpt-4o-mini"),
  research_model_max_tokens: z.number().default(4096),
  synthesis_model: z.string().default("gpt-4o"),
  compression_model: z.string().default("gpt-4o-mini"),
  compression_model_max_tokens: z.number().default(2048),
  final_report_model: z.string().default("gpt-4o"),
  final_report_model_max_tokens: z.number().default(8192),

  // Research depth configuration
  max_research_depth: z.number().default(3),
  max_research_iterations: z.number().default(5),
  max_researcher_iterations: z.number().default(5),
  max_concurrent_research_units: z.number().default(4),

  // Features
  allow_clarification: z.boolean().default(false),

  // Output configuration
  include_raw_sources: z.boolean().default(false),
  max_output_length: z.number().default(10000),
});

export type DeepResearchConfig = z.infer<typeof DeepResearchConfigSchema>;

export type SearchAPI = DeepResearchConfig["search_api"];

export function createDeepResearchConfig(
  input?: Partial<DeepResearchConfig>,
): DeepResearchConfig {
  return DeepResearchConfigSchema.parse(input || {});
}
