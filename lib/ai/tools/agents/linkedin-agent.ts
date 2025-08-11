// getProfessionalSummary
// getProfessionalSummary

import { generateObject } from "ai";
import type { ModelId } from "@/lib/ai/model-id";
import { getLanguageModel } from "@/lib/ai/providers";
import { generateUUID } from "@/lib/utils";
import type { StreamWriter } from "../../types";
import type { ProspectResearchConfig } from "../configuration";
import type { ProfessionalSummary, ProspectInput } from "../state";
import { ProfessionalSummarySchema } from "../state";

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
            Extract the current title, estimate time in role, infer key responsibilities, and summarize recent activity.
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
  }> {
    // Implementation depends on configured LinkedIn API
    switch (this.config.linkedin_api) {
      case "apify":
        return this.searchWithApify(fullName, companyName);
      case "phantombuster":
        return this.searchWithPhantombuster(fullName, companyName);
      case "manual":
        return this.searchManually(fullName, companyName);
      default:
        throw new Error(
          `Unsupported LinkedIn API: ${this.config.linkedin_api}`,
        );
    }
  }

  private async searchWithApify(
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
  }> {
    // TODO: Implement Apify LinkedIn scraping
    // This would use the Apify LinkedIn Profile Scraper
    console.log(
      `Searching LinkedIn via Apify for ${fullName} at ${companyName}`,
    );

    // Mock response for now
    return {
      name: fullName,
      company: companyName,
      title: "Senior Software Engineer",
      experience: "3+ years in current role",
      recentPosts: "Recently shared article about AI in software development",
      profile_summary:
        "Experienced software engineer with focus on full-stack development and AI integration",
      skills: ["JavaScript", "React", "Node.js", "AI/ML"],
      education: "Computer Science degree",
    };
  }

  private async searchWithPhantombuster(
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
  }> {
    // TODO: Implement Phantombuster LinkedIn scraping
    console.log(
      `Searching LinkedIn via Phantombuster for ${fullName} at ${companyName}`,
    );

    // Mock response for now
    return {
      name: fullName,
      company: companyName,
      title: "Product Manager",
      experience: "2+ years in current role",
      recentPosts: "Recently posted about product strategy and user experience",
      profile_summary:
        "Product manager focused on user-centric design and growth strategies",
      skills: ["Product Management", "Analytics", "User Research"],
      education: "MBA",
    };
  }

  private async searchManually(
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
  }> {
    // Manual search would involve web scraping or API calls
    console.log(`Manual LinkedIn search for ${fullName} at ${companyName}`);

    // Mock response for now - in reality this would scrape LinkedIn
    return {
      name: fullName,
      company: companyName,
      title: "Marketing Director",
      experience: "1+ years in current role",
      recentPosts: "Recently shared insights about digital marketing trends",
      profile_summary:
        "Marketing professional with expertise in digital campaigns and brand strategy",
      skills: ["Digital Marketing", "Brand Strategy", "Analytics"],
      education: "Marketing degree",
    };
  }
}
