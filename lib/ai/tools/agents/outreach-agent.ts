// generateOutreachEmail
// generateOutreachEmail

import { generateObject } from "ai";
import type { ModelId } from "@/lib/ai/model-id";
import { getLanguageModel } from "@/lib/ai/providers";
import { generateUUID } from "@/lib/utils";
import type { StreamWriter } from "../../types";
import type { ProspectResearchConfig } from "../configuration";
import type {
  InternalConnections,
  OutreachEmail,
  ProfessionalSummary,
  ProspectInput,
} from "../state";
import { OutreachEmailSchema } from "../state";

export class OutreachAgent {
  private agentId: string;

  constructor(
    private config: ProspectResearchConfig,
    private dataStream: StreamWriter,
  ) {
    this.agentId = generateUUID();
  }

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

    try {
      const result = await generateObject({
        model: getLanguageModel(this.config.email_generation_model as ModelId),
        schema: OutreachEmailSchema,
        messages: [
          {
            role: "system",
            content: `You are an expert sales copywriter creating personalized outreach emails.
            Use the prospect's professional information and any internal connections to create a compelling, personalized email.
            
            Guidelines:
            - Keep it concise (under 150 words)
            - Professional but friendly tone
            - Reference specific details from their profile
            - Mention mutual connections if available
            - Focus on value proposition, not product features
            - Include a soft, low-pressure call-to-action
            - Avoid overly salesy language
            - Make it feel personal, not templated`,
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
1. References specific details from their profile or recent activity
2. Mentions any mutual connections if available
3. Provides clear value proposition relevant to their role
4. Includes a soft call-to-action (like asking for a brief chat)
5. Maintains professional tone while being personable
6. Keeps reasonable length (under 150 words for body)

The email should feel like it was written specifically for them, not from a template.`,
          },
        ],
        maxOutputTokens: this.config.email_generation_model_max_tokens,
        experimental_telemetry: {
          isEnabled: true,
          functionId: "generateOutreachEmail",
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
          type: "outreach",
          title: "Outreach Email Generated",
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
          type: "outreach",
          title: "Outreach Email Generation Failed",
          status: "completed",
        },
      });
      throw error;
    }
  }

  // Helper method to generate multiple email variations
  async generateEmailVariations(
    prospect: ProspectInput,
    professionalSummary: ProfessionalSummary,
    internalConnections: InternalConnections,
    requestId: string,
    count: number = 3,
  ): Promise<OutreachEmail[]> {
    const variations: OutreachEmail[] = [];

    for (let i = 0; i < count; i++) {
      const variation = await this.generateOutreachEmail(
        prospect,
        professionalSummary,
        internalConnections,
        requestId,
      );
      variations.push(variation);
    }

    return variations;
  }

  // Helper method to generate follow-up emails
  async generateFollowUpEmail(
    prospect: ProspectInput,
    professionalSummary: ProfessionalSummary,
    originalEmail: OutreachEmail,
    requestId: string,
  ): Promise<OutreachEmail> {
    const result = await generateObject({
      model: getLanguageModel(this.config.email_generation_model as ModelId),
      schema: OutreachEmailSchema,
      messages: [
        {
          role: "system",
          content: `You are creating a follow-up email for a prospect who didn't respond to the initial outreach.
          The follow-up should be shorter, add new value, and have a different angle than the original email.
          Keep it friendly and not pushy.`,
        },
        {
          role: "user",
          content: `Create a follow-up email for ${prospect.fullName} at ${prospect.companyName}.
          
Original email subject: ${originalEmail.subjectLine}
Original email body: ${originalEmail.emailBody}

Professional context:
- Title: ${professionalSummary.currentTitle}
- Recent Activity: ${professionalSummary.recentActivity}

Create a follow-up that:
1. References the original email briefly
2. Adds new value or insight
3. Uses a different angle or approach
4. Remains professional and not pushy
5. Has a clear but soft call-to-action`,
        },
      ],
      maxOutputTokens: this.config.email_generation_model_max_tokens,
    });

    return result.object;
  }
}
