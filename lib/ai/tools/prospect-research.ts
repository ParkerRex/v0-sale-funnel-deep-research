// main tool entry point
// main tool entry point

import { type ModelMessage, tool } from "ai";
import { z } from "zod";
import type { StreamWriter } from "../types";
import type { ProspectResearchConfig } from "./configuration";
import { createProspectResearchConfig } from "./configuration";
import { runProspectResearcher } from "./prospect-researcher";
import { ProspectInputSchema } from "./state";

export const prospectResearch = ({
  dataStream,
  messageId,
  messages,
}: {
  dataStream: StreamWriter;
  messageId: string;
  messages: ModelMessage[];
}) =>
  tool({
    description: `Conducts comprehensive prospect research for sales outreach. Takes a company name, full name, and work email, then performs parallel research to gather professional summary from LinkedIn, find internal connections, generate personalized outreach emails, and create actionable talking points for sales calls.

This tool is specifically designed for B2B sales prospecting and will:
1. Search LinkedIn for the prospect's profile and extract professional details
2. Check for warm connections through your team's network
3. Generate hyper-personalized outreach emails
4. Create categorized talking points for sales conversations

Use this when you need to research a specific prospect for sales outreach purposes.`,
    inputSchema: ProspectInputSchema,
    execute: async (input) => {
      // Load default config (can be overridden via createProspectResearchConfig({...}))
      const config: ProspectResearchConfig = createProspectResearchConfig();

      try {
        const researchResult = await runProspectResearcher(
          {
            requestId: messageId,
            messages: messages,
            prospect: input,
          },
          config,
          dataStream,
        );

        return {
          ...researchResult.data,
          format: "prospect_report" as const,
        };
      } catch (error) {
        console.error("Prospect research error:", error);
        return {
          error: `Prospect research failed with error: ${error instanceof Error ? error.message : String(error)}`,
          format: "error" as const,
        };
      }
    },
  });
