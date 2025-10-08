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
import {
  type CompanyResearch,
  generateEmailPrompt,
} from "../steps/email-generation";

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
    _internalConnections: InternalConnections,
    requestId: string,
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

    try {
      // TODO: Extract company research data from earlier steps if available
      const companyResearch: CompanyResearch = {
        // This could be populated from earlier research steps
        industry: undefined,
        employeeCount: undefined,
        recentNews: [],
        currentChallenges: [],
      };

      const emailPrompt = generateEmailPrompt(
        prospect,
        professionalSummary,
        companyResearch,
        [], // techStack - could be extracted from research
        [], // recentInitiatives - could be extracted from research
      );

      const result = await generateObject({
        model: getLanguageModel(this.config.email_generation_model as ModelId),
        schema: OutreachEmailSchema,
        messages: [
          {
            role: "system",
            content:
              "You are an expert enterprise sales specialist for Vercel. Generate personalized follow-up emails based on the provided instructions.",
          },
          {
            role: "user",
            content: emailPrompt,
          },
        ],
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
        type: "data-researchUpdate",
        data: {
          type: "completed",
          title: "Outreach Email Generated",
          timestamp: Date.now(),
        },
      });

      return result.object;
    } catch (error) {
      this.dataStream.write({
        id: updateId,
        type: "data-researchUpdate",
        data: {
          type: "completed",
          title: "Outreach Email Generation Failed",
          timestamp: Date.now(),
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
    _requestId: string,
  ): Promise<OutreachEmail> {
    // For follow-ups, we'll still use a custom prompt since this is different from initial outreach
    const result = await generateObject({
      model: getLanguageModel(this.config.email_generation_model as ModelId),
      schema: OutreachEmailSchema,
      messages: [
        {
          role: "system",
          content: `You are creating a follow-up email for a Vercel enterprise prospect who didn't respond to the initial outreach.
          The follow-up should be shorter, add new value, and have a different angle than the original email.
          Keep it friendly and not pushy. Focus on Vercel's unique value propositions.`,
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
2. Adds new vai-specific value or insight (performance improvements, developer velocity, etc.)
3. Uses a different angle or approach
4. Remains professional and not pushy
5. Has a clear but soft call-to-action focused on technical discovery`,
        },
      ],
    });

    return result.object;
  }
}
