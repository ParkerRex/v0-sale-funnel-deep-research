// Main orchestrator (like deep-researcher.ts)

import { generateObject, generateText, type ModelMessage } from "ai";
import { z } from "zod";
import type { ModelId } from "@/lib/ai/model-id";
import { getLanguageModel } from "@/lib/ai/providers";
import { truncateMessages } from "@/lib/ai/token-utils";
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
  type ProspectAgentState,
  type ProspectInput,
  type ProspectInputState,
  type ProspectResearchResult,
  type TalkingPoints,
  TalkingPointsSchema,
} from "./state";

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
      type: "data-prospectUpdate",
      data: {
        type: "linkedin",
        title: "Researching LinkedIn Profile",
        status: "running",
      },
    });

    // Step 1: Search LinkedIn (mock implementation for now)
    const linkedinData = await this.searchLinkedIn(
      prospect.fullName,
      prospect.companyName,
    );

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
      maxOutputTokens: this.config.research_model_max_tokens,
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
      type: "data-prospectUpdate",
      data: {
        type: "linkedin",
        title: "LinkedIn Research Complete",
        status: "completed",
        result: result.object,
      },
    });

    return result.object;
  }

  private async searchLinkedIn(
    fullName: string,
    companyName: string,
  ): Promise<any> {
    // Mock LinkedIn search - replace with actual API integration
    // This would use Apify, Phantombuster, or manual scraping
    return {
      name: fullName,
      company: companyName,
      title: "Senior Software Engineer",
      experience: "3+ years in current role",
      recentPosts: "Recently shared article about AI in software development",
      profile_summary:
        "Experienced software engineer with focus on full-stack development and AI integration",
    };
  }
}

// Connections Agent
class ConnectionsAgent extends Agent {
  async findInternalConnections(
    prospect: ProspectInput,
    requestId: string,
  ): Promise<InternalConnections> {
    const updateId = generateUUID();

    this.dataStream.write({
      id: updateId,
      type: "data-prospectUpdate",
      data: {
        type: "connections",
        title: "Searching Internal Network",
        status: "running",
      },
    });

    // Mock network search - replace with CRM integration
    const networkData = await this.searchInternalNetwork(prospect);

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
      maxOutputTokens: this.config.research_model_max_tokens,
    });

    this.dataStream.write({
      id: updateId,
      type: "data-prospectUpdate",
      data: {
        type: "connections",
        title: "Network Search Complete",
        status: "completed",
        result: result.object,
      },
    });

    return result.object;
  }

  private async searchInternalNetwork(prospect: ProspectInput): Promise<any> {
    // Mock network search - replace with CRM/LinkedIn Sales Navigator integration
    return {
      connections_found: false,
      search_results: "No direct connections found in current network",
    };
  }
}

// Outreach Agent
class OutreachAgent extends Agent {
  async generateOutreachEmail(
    prospect: ProspectInput,
    professionalSummary: ProfessionalSummary,
    internalConnections: InternalConnections,
    requestId: string,
  ): Promise<OutreachEmail> {
    const updateId = generateUUID();

    this.dataStream.write({
      id: updateId,
      type: "data-prospectUpdate",
      data: {
        type: "outreach",
        title: "Generating Outreach Email",
        status: "running",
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
      maxOutputTokens: this.config.email_generation_model_max_tokens,
    });

    this.dataStream.write({
      id: updateId,
      type: "data-prospectUpdate",
      data: {
        type: "outreach",
        title: "Outreach Email Generated",
        status: "completed",
        result: result.object,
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
      maxOutputTokens: this.config.talking_points_model_max_tokens,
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
  }
}

// Main orchestrator function
export async function runProspectResearcher(
  input: ProspectInputState,
  config: ProspectResearchConfig,
  dataStream: StreamWriter,
): Promise<ProspectResearchResult> {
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
