// Main orchestrator (like deep-researcher.ts)

import { generateObject, type ModelMessage } from "ai";
import type { ModelId } from "@/lib/ai/model-id";
import { getLanguageModel } from "@/lib/ai/providers";
import { generateUUID } from "@/lib/utils";
import type { StreamWriter } from "../types";
import type { ProspectResearchConfig } from "./configuration";
import {
  type InternalConnections,
  InternalConnectionsSchema,
  type OutreachEmail,
  OutreachEmailSchema,
  type ProfessionalSummary,
  ProfessionalSummarySchema,
  type ProspectInput,
  type TalkingPoints,
  TalkingPointsSchema,
} from "./state";
import {
  type LinkedInSearchResult,
  linkedInSearchStep,
} from "./steps/linkedin-search";
import {
  formatConnectionDetails,
  type NetworkSearchResult,
  networkSearchStep,
} from "./steps/network-search";

// Agent base class
abstract class Agent {
  protected agentId: string;

  constructor(
    protected config: ProspectResearchConfig,
    protected dataStream: StreamWriter,
  ) {
    this.agentId = generateUUID();
  }
}

// LinkedIn Agent
class LinkedInAgent extends Agent {
  async getProfessionalSummary(
    prospect: ProspectInput,
    requestId: string,
  ): Promise<ProfessionalSummary> {
    const updateId = generateUUID();

    // Start progress update
    this.dataStream.write({
      id: updateId,
      type: "data-researchUpdate",
      data: {
        type: "started",
        title: "Researching LinkedIn Profile",
        timestamp: Date.now(),
      },
    });

    // Step 1: Search LinkedIn via configured provider
    const liResponse = await linkedInSearchStep({
      fullName: prospect.fullName,
      companyName: prospect.companyName,
      options: {
        provider: this.config.linkedin_api,
        searchDepth: this.config.linkedin_search_depth,
        includeRecentActivity: true,
        includeSkills: true,
        includeEducation: true,
      },
      dataStream: this.dataStream,
    });
    const linkedinData: LinkedInSearchResult | null = liResponse.result;

    // Step 2: Use LLM to extract structured data
    const result = await generateObject({
      model: getLanguageModel(this.config.research_model as ModelId),
      schema: ProfessionalSummarySchema,
      messages: [
        {
          role: "system",
          content: `You are a professional researcher extracting key information from LinkedIn profiles. 
          Extract the current title, estimate time in role, infer key responsibilities, and summarize recent activity.
          Be specific and professional in your analysis.`,
        },
        {
          role: "user",
          content: `Extract professional summary for ${prospect.fullName} at ${prospect.companyName}.
          
LinkedIn data: ${JSON.stringify(linkedinData)}

Focus on:
- Current job title and responsibilities
- How long they've been in their current role
- Key responsibilities you can infer from their profile
- Recent posts, articles, or professional activity`,
        },
      ],
      experimental_telemetry: {
        isEnabled: true,
        functionId: "getProfessionalSummary",
        metadata: {
          requestId,
          agentId: this.agentId,
        },
      },
    });

    // Complete progress update
    this.dataStream.write({
      id: updateId,
      type: "data-researchUpdate",
      data: {
        type: "completed",
        title: "LinkedIn Research Complete",
        timestamp: Date.now(),
      },
    });

    return result.object;
  }

  // LinkedIn search moved to step implementation
}

// Connections Agent
class ConnectionsAgent extends Agent {
  async findInternalConnections(
    prospect: ProspectInput,
    _requestId: string,
  ): Promise<InternalConnections> {
    const updateId = generateUUID();

    this.dataStream.write({
      id: updateId,
      type: "data-researchUpdate",
      data: {
        type: "started",
        title: "Searching Internal Network",
        timestamp: Date.now(),
      },
    });

    // Search internal network via configured CRM provider
    const netResponse = await networkSearchStep({
      prospectName: prospect.fullName,
      companyName: prospect.companyName,
      prospectEmail: prospect.workEmail,
      options: {
        crmProvider: this.config.crm_integration,
        searchDepth: "detailed",
        includeSecondDegree: true,
        includeCompanyConnections: true,
      },
      dataStream: this.dataStream,
    });
    const networkData: NetworkSearchResult = netResponse.result;

    const result = await generateObject({
      model: getLanguageModel(this.config.research_model as ModelId),
      schema: InternalConnectionsSchema,
      messages: [
        {
          role: "system",
          content: `You are analyzing internal network connections to find warm introductions for sales prospects.
          Determine if there are any meaningful connections and provide specific details about the connection.`,
        },
        {
          role: "user",
          content: `Check for internal connections to ${prospect.fullName} at ${prospect.companyName}.
          
Network search results: ${JSON.stringify(networkData)}

Determine if there are any warm connections and provide specific details about how they're connected.`,
        },
      ],
    });

    this.dataStream.write({
      id: updateId,
      type: "data-researchUpdate",
      data: {
        type: "completed",
        title: "Network Search Complete",
        timestamp: Date.now(),
      },
    });

    // If LLM output fails, fallback to deterministic mapping
    if (!result.object) {
      const has =
        networkData.hasConnections && networkData.connections.length > 0;
      return {
        hasConnection: has,
        connectionDetails: has
          ? formatConnectionDetails(networkData.connections)
          : undefined,
      };
    }
    return result.object;
  }

  // Network search moved to step implementation
}

// Outreach Agent
class OutreachAgent extends Agent {
  async generateOutreachEmail(
    prospect: ProspectInput,
    professionalSummary: ProfessionalSummary,
    internalConnections: InternalConnections,
    _requestId: string,
  ): Promise<OutreachEmail> {
    const updateId = generateUUID();

    this.dataStream.write({
      id: updateId,
      type: "data-researchUpdate",
      data: {
        type: "started",
        title: "Generating Outreach Email",
        timestamp: Date.now(),
      },
    });

    const result = await generateObject({
      model: getLanguageModel(this.config.email_generation_model as ModelId),
      schema: OutreachEmailSchema,
      messages: [
        {
          role: "system",
          content: `You are an expert sales copywriter creating personalized outreach emails.
          Use the prospect's professional information and any internal connections to create a compelling, personalized email.
          Keep it concise, professional, and focused on value proposition.`,
        },
        {
          role: "user",
          content: `Create a personalized outreach email for:

Prospect: ${prospect.fullName}
Company: ${prospect.companyName}
Email: ${prospect.workEmail}

Professional Summary:
- Title: ${professionalSummary.currentTitle}
- Time in Role: ${professionalSummary.timeInRole}
- Key Responsibilities: ${professionalSummary.keyResponsibilities.join(", ")}
- Recent Activity: ${professionalSummary.recentActivity}

Internal Connections:
- Has Connection: ${internalConnections.hasConnection}
- Connection Details: ${internalConnections.connectionDetails || "None"}

Create a subject line and email body that:
1. References specific details from their profile
2. Mentions any mutual connections if available
3. Provides clear value proposition
4. Includes a soft call-to-action
5. Keeps professional tone and reasonable length`,
        },
      ],
    });

    this.dataStream.write({
      id: updateId,
      type: "data-researchUpdate",
      data: {
        type: "completed",
        title: "Outreach Email Generated",
        timestamp: Date.now(),
      },
    });

    return result.object;
  }
}

// Talking Points Agent
class TalkingPointsAgent extends Agent {
  async createTalkingPoints(
    prospect: ProspectInput,
    professionalSummary: ProfessionalSummary,
    internalConnections: InternalConnections,
    _requestId: string,
  ): Promise<TalkingPoints> {
    const updateId = generateUUID();

    this.dataStream.write({
      id: updateId,
      type: "data-researchUpdate",
      data: {
        type: "started",
        title: "Creating Talking Points",
        timestamp: Date.now(),
      },
    });

    const result = await generateObject({
      model: getLanguageModel(this.config.talking_points_model as ModelId),
      schema: TalkingPointsSchema,
      messages: [
        {
          role: "system",
          content: `You are a sales strategist creating actionable talking points for sales calls.
          Generate specific, actionable talking points categorized by Rapport, PainPoint, Solution, and Competitor.
          Each point should be concise and directly usable by a salesperson.`,
        },
        {
          role: "user",
          content: `Create talking points for a sales call with:

Prospect: ${prospect.fullName}
Company: ${prospect.companyName}
Title: ${professionalSummary.currentTitle}
Responsibilities: ${professionalSummary.keyResponsibilities.join(", ")}
Recent Activity: ${professionalSummary.recentActivity}
Internal Connections: ${internalConnections.hasConnection ? internalConnections.connectionDetails : "None"}

Create talking points in these categories:
- Rapport: Personal connection points and conversation starters
- PainPoint: Likely challenges they face in their role
- Solution: How your product/service could help
- Competitor: Competitive advantages to highlight

Each talking point should be specific, actionable, and directly relevant to their role and company.`,
        },
      ],
    });

    this.dataStream.write({
      id: updateId,
      type: "data-researchUpdate",
      data: {
        type: "completed",
        title: "Talking Points Created",
        timestamp: Date.now(),
      },
    });

    return result.object;
  }
}

// Main orchestrator function
export async function runProspectResearcher(
  input: {
    requestId: string;
    messages: ModelMessage[];
    prospect: ProspectInput;
  },
  config: ProspectResearchConfig,
  dataStream: StreamWriter,
): Promise<
  | {
      type: "prospect_report";
      data: {
        professionalSummary: ProfessionalSummary;
        internalConnections: InternalConnections;
        outreachEmail: OutreachEmail;
        talkingPoints: TalkingPoints;
      };
    }
  | never
> {
  // Initialize agents
  const linkedinAgent = new LinkedInAgent(config, dataStream);
  const connectionsAgent = new ConnectionsAgent(config, dataStream);
  const outreachAgent = new OutreachAgent(config, dataStream);
  const talkingPointsAgent = new TalkingPointsAgent(config, dataStream);

  try {
    // Step 1: Parallel research execution for independent tasks
    const [professionalSummary, internalConnections] = await Promise.all([
      linkedinAgent.getProfessionalSummary(input.prospect, input.requestId),
      connectionsAgent.findInternalConnections(input.prospect, input.requestId),
    ]);

    // Step 2: Generate outputs using research data (these depend on the research results)
    const [outreachEmail, talkingPoints] = await Promise.all([
      outreachAgent.generateOutreachEmail(
        input.prospect,
        professionalSummary,
        internalConnections,
        input.requestId,
      ),
      talkingPointsAgent.createTalkingPoints(
        input.prospect,
        professionalSummary,
        internalConnections,
        input.requestId,
      ),
    ]);

    return {
      type: "prospect_report",
      data: {
        professionalSummary,
        internalConnections,
        outreachEmail,
        talkingPoints,
      },
    };
  } catch (error) {
    console.error("Error in prospect research:", error);
    throw error;
  }
}
