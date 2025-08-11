// createTalkingPoints
// createTalkingPoints

import { generateObject } from "ai";
import type { ModelId } from "@/lib/ai/model-id";
import { getLanguageModel } from "@/lib/ai/providers";
import { generateUUID } from "@/lib/utils";
import type { StreamWriter } from "../../types";
import type { ProspectResearchConfig } from "../configuration";
import type {
  InternalConnections,
  ProfessionalSummary,
  ProspectInput,
  TalkingPoints,
} from "../state";
import { TalkingPointsSchema } from "../state";

export class TalkingPointsAgent {
  private agentId: string;

  constructor(
    private config: ProspectResearchConfig,
    private dataStream: StreamWriter,
  ) {
    this.agentId = generateUUID();
  }

  async createTalkingPoints(
    prospect: ProspectInput,
    professionalSummary: ProfessionalSummary,
    internalConnections: InternalConnections,
    requestId: string,
  ): Promise<TalkingPoints> {
    const updateId = generateUUID();

    this.dataStream.write({
      id: updateId,
      type: "data-prospectUpdate",
      data: {
        type: "talking_points",
        title: "Creating Talking Points",
        status: "running",
      },
    });

    try {
      const result = await generateObject({
        model: getLanguageModel(this.config.talking_points_model as ModelId),
        schema: TalkingPointsSchema,
        messages: [
          {
            role: "system",
            content: `You are a sales strategist creating actionable talking points for sales calls.
            Generate specific, actionable talking points categorized by Rapport, PainPoint, Solution, and Competitor.
            
            Guidelines:
            - Each point should be concise and directly usable by a salesperson
            - Rapport points should be personal and help build connection
            - PainPoint points should identify likely challenges they face
            - Solution points should connect your offering to their needs
            - Competitor points should highlight advantages without being negative
            - Make points specific to their role, company, and industry
            - Avoid generic talking points that could apply to anyone`,
          },
          {
            role: "user",
            content: `Create talking points for a sales call with:

Prospect: ${prospect.fullName}
Company: ${prospect.companyName}
Title: ${professionalSummary.currentTitle}
Time in Role: ${professionalSummary.timeInRole}
Key Responsibilities: ${professionalSummary.keyResponsibilities.join(", ")}
Recent Activity: ${professionalSummary.recentActivity}
Internal Connections: ${internalConnections.hasConnection ? internalConnections.connectionDetails : "None"}

Create 2-3 talking points in each category:

RAPPORT (Personal connection points and conversation starters):
- Reference their recent activity, role, or company news
- Find common ground or shared interests
- Use any mutual connections appropriately

PAINPOINT (Likely challenges they face in their role):
- Consider typical challenges for their position
- Think about industry-specific problems
- Reference current market conditions or trends

SOLUTION (How your product/service could help):
- Connect features to their specific responsibilities
- Focus on outcomes and benefits, not just features
- Be specific about how it addresses their pain points

COMPETITOR (Competitive advantages to highlight):
- Highlight unique differentiators
- Address common objections
- Position against likely alternatives they're considering

Each talking point should be specific, actionable, and directly relevant to their role and company context.`,
          },
        ],
        maxOutputTokens: this.config.talking_points_model_max_tokens,
        experimental_telemetry: {
          isEnabled: true,
          functionId: "createTalkingPoints",
          metadata: {
            requestId,
            agentId: this.agentId,
          },
        },
      });

      this.dataStream.write({
        id: updateId,
        type: "data-prospectUpdate",
        data: {
          type: "talking_points",
          title: "Talking Points Created",
          status: "completed",
          result: result.object,
        },
      });

      return result.object;
    } catch (error) {
      this.dataStream.write({
        id: updateId,
        type: "data-prospectUpdate",
        data: {
          type: "talking_points",
          title: "Talking Points Creation Failed",
          status: "completed",
        },
      });
      throw error;
    }
  }

  // Helper method to create role-specific talking points
  async createRoleSpecificTalkingPoints(
    prospect: ProspectInput,
    professionalSummary: ProfessionalSummary,
    roleContext: string,
    requestId: string,
  ): Promise<TalkingPoints> {
    const result = await generateObject({
      model: getLanguageModel(this.config.talking_points_model as ModelId),
      schema: TalkingPointsSchema,
      messages: [
        {
          role: "system",
          content: `Create talking points specifically tailored for someone in a ${professionalSummary.currentTitle} role.
          Focus on the unique challenges, priorities, and success metrics for this specific position.`,
        },
        {
          role: "user",
          content: `Create role-specific talking points for ${prospect.fullName}, a ${professionalSummary.currentTitle} at ${prospect.companyName}.

Role Context: ${roleContext}
Key Responsibilities: ${professionalSummary.keyResponsibilities.join(", ")}
Recent Activity: ${professionalSummary.recentActivity}

Focus on challenges and solutions specific to their role and level of responsibility.`,
        },
      ],
      maxOutputTokens: this.config.talking_points_model_max_tokens,
    });

    return result.object;
  }

  // Helper method to create industry-specific talking points
  async createIndustrySpecificTalkingPoints(
    prospect: ProspectInput,
    professionalSummary: ProfessionalSummary,
    industryContext: string,
    requestId: string,
  ): Promise<TalkingPoints> {
    const result = await generateObject({
      model: getLanguageModel(this.config.talking_points_model as ModelId),
      schema: TalkingPointsSchema,
      messages: [
        {
          role: "system",
          content: `Create talking points specifically tailored for the industry context provided.
          Focus on industry-specific challenges, regulations, trends, and competitive landscape.`,
        },
        {
          role: "user",
          content: `Create industry-specific talking points for ${prospect.fullName} at ${prospect.companyName}.

Industry Context: ${industryContext}
Their Role: ${professionalSummary.currentTitle}
Recent Activity: ${professionalSummary.recentActivity}

Focus on industry trends, regulatory challenges, and competitive pressures specific to their sector.`,
        },
      ],
      maxOutputTokens: this.config.talking_points_model_max_tokens,
    });

    return result.object;
  }
}
