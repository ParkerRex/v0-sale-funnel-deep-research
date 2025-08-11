// main tool entry point
// main tool entry point

import { type ModelMessage, tool } from "ai";
import type { StreamWriter } from "../types";
import type { ProspectResearchConfig } from "./configuration";
import { createProspectResearchConfig } from "./configuration";
import { runProspectResearcher } from "./prospect-researcher";
import { ProspectInputSchema } from "./state";

export const prospectResearch = ({
  dataStream,
  messageId,
  messages = [],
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

        // Stream artifact to client (text kind)
        dataStream.write({
          type: "data-title",
          data: "Prospect Research Report",
        });
        dataStream.write({ type: "data-kind", data: "text" });
        dataStream.write({ type: "data-clear", data: null });

        const {
          professionalSummary,
          internalConnections,
          outreachEmail,
          talkingPoints,
        } = researchResult.data;

        const sections: string[] = [];
        sections.push(`# Prospect Research Report\n`);
        sections.push(
          `## Professional Summary\n- Title: ${professionalSummary.currentTitle}\n- Time in Role: ${professionalSummary.timeInRole}\n- Key Responsibilities: ${professionalSummary.keyResponsibilities.join(", ")}\n- Recent Activity: ${professionalSummary.recentActivity}\n`,
        );
        sections.push(
          `\n## Internal Connections\n- Has Connection: ${internalConnections.hasConnection ? "Yes" : "No"}\n- Details: ${internalConnections.connectionDetails ?? "N/A"}\n`,
        );
        sections.push(
          `\n## Outreach Email\n**Subject:** ${outreachEmail.subjectLine}\n\n${outreachEmail.emailBody}\n`,
        );
        sections.push(
          `\n## Talking Points\n${talkingPoints.talkingPoints
            .map(
              (tp: { category: string; point: string }) =>
                `- **${tp.category}**: ${tp.point}`,
            )
            .join("\n")}\n`,
        );

        const content = sections.join("\n");
        const chunks = content.match(/(.|\n){1,500}/g) ?? [content];
        for (const chunk of chunks) {
          dataStream.write({ type: "data-textDelta", data: chunk });
        }
        dataStream.write({ type: "data-finish", data: null });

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
