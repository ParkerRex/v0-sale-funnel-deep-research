import { generateObject } from "ai";
import type { ModelId } from "@/lib/ai/model-id";
import { getLanguageModel } from "@/lib/ai/providers";
import { generateUUID } from "@/lib/utils";
import type { StreamWriter } from "../../types";
import type { ProspectResearchConfig } from "../configuration";
import type { ProfessionalSummary, ProspectInput } from "../state";
import { ProfessionalSummarySchema } from "../state";
import {
  type LinkedInSearchOptions,
  linkedInSearchStep,
} from "../steps/linkedin-search";

export class LinkedInAgent {
  private agentId: string;

  constructor(
    private config: ProspectResearchConfig,
    private dataStream: StreamWriter,
  ) {
    this.agentId = generateUUID();
  }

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

    try {
      // Step 1: Search LinkedIn using configured API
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
            Extract the current title, estimate time in role, infer key responsibilities, summarize recent activity, and identify company size.
            Be specific and professional in your analysis. If information is not available, make reasonable inferences based on the role and company.`,
          },
          {
            role: "user",
            content: `Extract professional summary for ${prospect.fullName} at ${prospect.companyName}.
            
LinkedIn data: ${JSON.stringify(linkedinData)}

Focus on:
- Current job title and responsibilities
- How long they've been in their current role (estimate if not explicit)
- Key responsibilities you can infer from their profile and role
- Recent posts, articles, or professional activity (summarize if available)
- Company size (format as "X-Y employees" if available, e.g., "201-500 employees")

If specific information is missing, make educated inferences based on typical responsibilities for their role and industry.`,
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
    } catch (error) {
      // Error progress update
      this.dataStream.write({
        id: updateId,
        type: "data-researchUpdate",
        data: {
          type: "completed",
          title: "LinkedIn Research Failed",
          timestamp: Date.now(),
        },
      });
      throw error;
    }
  }

  private async searchLinkedIn(
    fullName: string,
    companyName: string,
  ): Promise<{
    name: string;
    company: string;
    title: string;
    experience: string;
    recentPosts: string;
    profile_summary: string;
    skills?: string[];
    education?: string;
    employeeCount?: string;
  }> {
    // Use the real LinkedIn search implementation
    const options: LinkedInSearchOptions = {
      provider: this.config.linkedin_api as
        | "apify"
        | "phantombuster"
        | "manual",
      searchDepth: "detailed",
      includeRecentActivity: true,
      includeSkills: true,
      includeEducation: true,
    };

    const response = await linkedInSearchStep({
      fullName,
      companyName,
      options,
      dataStream: this.dataStream,
    });

    if (!response.result) {
      // Return a basic structure if search fails
      return {
        name: fullName,
        company: companyName,
        title: "Not available",
        experience: "Unable to retrieve",
        recentPosts: "No recent activity found",
        profile_summary: `Unable to retrieve LinkedIn profile for ${fullName}`,
        skills: [],
        education: undefined,
      };
    }

    // Map the result to the expected format
    return {
      name: response.result.name,
      company: response.result.company,
      title: response.result.title,
      experience: response.result.experience || "Not specified",
      recentPosts: response.result.recentPosts || "No recent posts",
      profile_summary: response.result.profileSummary || "No summary available",
      skills: response.result.skills,
      education: response.result.education,
      employeeCount: response.result.employeeCount,
    };
  }

  // The individual search methods are no longer needed
  // as we're using the real implementation from linkedin-search.ts
}
