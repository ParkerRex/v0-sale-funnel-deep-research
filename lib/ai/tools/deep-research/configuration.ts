import { z } from 'zod';

// Deep research configuration schema
export const DeepResearchConfigSchema = z.object({
  // Search configuration
  search_api: z.enum(['tavily', 'firecrawl', 'none']).default('tavily'),
  max_search_results: z.number().default(10),
  
  // MCP configuration
  mcp_config: z.object({
    url: z.string().optional(),
    tools: z.array(z.string()).optional(),
  }).optional(),
  
  // Model configuration
  research_model: z.string().default('gpt-4o-mini'),
  synthesis_model: z.string().default('gpt-4o'),
  
  // Research depth configuration
  max_research_depth: z.number().default(3),
  max_research_iterations: z.number().default(5),
  
  // Output configuration
  include_raw_sources: z.boolean().default(false),
  max_output_length: z.number().default(10000),
});

export type DeepResearchConfig = z.infer<typeof DeepResearchConfigSchema>;

export type SearchAPI = DeepResearchConfig['search_api'];

export function createDeepResearchConfig(
  input?: Partial<DeepResearchConfig>
): DeepResearchConfig {
  return DeepResearchConfigSchema.parse(input || {});
}