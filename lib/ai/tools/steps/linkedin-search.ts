/**
 * LinkedIn Search Implementation
 *
 * SETUP INSTRUCTIONS:
 *
 * =====================================
 * 1. APIFY SETUP (Recommended - Easiest)
 * =====================================
 *
 * You DON'T need to create your own actor! Just use existing public actors:
 *
 * a) Your API token is already set: APIFY_TOKEN in .env.local
 * b) We use the public actor "apimaestro/linkedin-profile-posts" which is maintained and updated
 * c) No additional setup needed - it will work out of the box!
 *
 * The actor ID "apimaestro/linkedin-profile-posts" is a public actor that:
 * - Scrapes LinkedIn profiles
 * - Extracts posts and activity
 * - Works with profile URLs or search queries
 * - Is regularly maintained
 *
 * =====================================
 * 2. PHANTOMBUSTER SETUP (Alternative)
 * =====================================
 *
 * To get your Phantombuster Agent ID:
 *
 * a) Go to https://phantombuster.com
 * b) Sign in to your account
 * c) Click "Phantoms" in the left sidebar
 * d) Click "+ Use Phantom" button
 * e) Search for "LinkedIn Profile Scraper" and click it
 * f) Click "Use this Phantom"
 * g) Once created, you'll be redirected to the phantom page
 * h) In the URL, you'll see: phantombuster.com/phantoms/[YOUR_AGENT_ID]
 * i) Copy that ID and add to .env.local as:
 *    PHANTOMBUSTER_AGENT_ID=your_agent_id_here
 *
 * j) You also need a LinkedIn session cookie:
 *    - Log into LinkedIn in your browser
 *    - Open Developer Tools (F12)
 *    - Go to Application > Cookies > linkedin.com
 *    - Find the cookie named "li_at"
 *    - Copy its value and add to .env.local as:
 *      LINKEDIN_SESSION_COOKIE=your_li_at_cookie_value
 *
 * =====================================
 * 3. ENVIRONMENT VARIABLES NEEDED
 * =====================================
 *
 * For Apify (already set):
 * - APIFY_TOKEN=your_token_here
 *
 * For Phantombuster:
 * - PHANTOMBUSTER_API_KEY=your_key_here (already set)
 * - PHANTOMBUSTER_AGENT_ID=your_agent_id (need to add)
 * - LINKEDIN_SESSION_COOKIE=your_li_at_cookie (need to add)
 */

import type { StreamWriter } from "../../types";

export type LinkedInProvider = "apify" | "phantombuster" | "manual";

export type LinkedInSearchOptions = {
  provider: LinkedInProvider;
  searchDepth: "basic" | "detailed";
  includeRecentActivity?: boolean;
  includeSkills?: boolean;
  includeEducation?: boolean;
};

export type LinkedInSearchResult = {
  name: string;
  company: string;
  title: string;
  experience?: string;
  profileSummary?: string;
  recentPosts?: string;
  skills?: string[];
  education?: string;
  profileUrl?: string;
  imageUrl?: string;
  connections?: number;
  location?: string;
  employeeCount?: string; // e.g., "10-50", "51-200", "201-500", "501-1000", "1001-5000", "5000+"
};

export type LinkedInSearchResponse = {
  result: LinkedInSearchResult | null;
  error?: string;
  source: LinkedInProvider;
};

type LinkedInSkillEntry = string | { name?: string };

type LinkedInPostEntry = {
  postContent?: string;
  text?: string;
  commentary?: string;
};

type LinkedInPositionEntry = {
  title?: string;
  companyName?: string;
  duration?: string;
  date?: string;
};

type LinkedInEducationEntry = {
  schoolName?: string;
  degreeName?: string;
  fieldOfStudy?: string;
};

type LinkedInRawProfile = {
  name?: string;
  fullName?: string;
  currentCompany?: string;
  company?: string;
  headline?: string;
  title?: string;
  positions?: LinkedInPositionEntry[];
  pastJobs?: LinkedInPositionEntry[];
  posts?: LinkedInPostEntry[];
  skills?: LinkedInSkillEntry[];
  education?: LinkedInEducationEntry[];
  schools?: LinkedInEducationEntry[];
  [key: string]: unknown;
};

function hasContent(value: string | undefined): value is string {
  return Boolean(value?.trim());
}

function toNonEmptyString(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function toNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string") {
    const parsed = Number(value.replace(/[^\d.-]/g, ""));
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

function formatPositions(
  positions?: LinkedInPositionEntry[],
): string | undefined {
  if (!positions?.length) return undefined;
  const entries = positions
    .map((pos) => {
      const title = pos.title?.trim();
      const company = pos.companyName?.trim();
      const duration = pos.duration?.trim() ?? pos.date?.trim();
      if (!title && !company && !duration) {
        return null;
      }
      const titlePart = title ?? "Role";
      const companyPart = company ?? "Company";
      return duration
        ? `${titlePart} at ${companyPart} (${duration})`
        : `${titlePart} at ${companyPart}`;
    })
    .filter((entry): entry is string => Boolean(entry));
  return entries.length > 0 ? entries.join("; ") : undefined;
}

function formatPosts(
  posts?: LinkedInPostEntry[],
  limit = 3,
): string | undefined {
  if (!posts?.length) return undefined;
  const entries = posts
    .slice(0, limit)
    .map((post) => post.postContent ?? post.text ?? post.commentary)
    .filter((entry): entry is string => hasContent(entry));
  return entries.length > 0 ? entries.join("; ") : undefined;
}

function formatSkills(skills?: LinkedInSkillEntry[]): string[] | undefined {
  if (!skills?.length) return undefined;
  const entries = skills
    .map((skill) =>
      typeof skill === "string" ? skill.trim() : (skill?.name?.trim() ?? ""),
    )
    .filter((entry): entry is string => hasContent(entry));
  return entries.length > 0 ? entries : undefined;
}

function formatEducation(
  education?: LinkedInEducationEntry[],
): string | undefined {
  if (!education?.length) return undefined;
  const entries = education
    .map((edu) => {
      const school = edu.schoolName?.trim();
      const detail = edu.degreeName?.trim() ?? edu.fieldOfStudy?.trim();
      if (!school && !detail) {
        return null;
      }
      if (school && detail) {
        return `${school} - ${detail}`;
      }
      return school ?? detail ?? null;
    })
    .filter((entry): entry is string => Boolean(entry));
  return entries.length > 0 ? entries.join("; ") : undefined;
}

export async function linkedInSearchStep({
  fullName,
  companyName,
  options,
  dataStream: _dataStream,
}: {
  fullName: string;
  companyName: string;
  options: LinkedInSearchOptions;
  dataStream: StreamWriter;
}): Promise<LinkedInSearchResponse> {
  try {
    let result: LinkedInSearchResult | null = null;

    switch (options.provider) {
      case "apify":
        result = await searchWithApify(fullName, companyName, options);
        break;
      case "phantombuster":
        result = await searchWithPhantombuster(fullName, companyName, options);
        break;
      case "manual":
        result = await searchManually(fullName, companyName, options);
        break;
      default:
        throw new Error(`Unsupported LinkedIn provider: ${options.provider}`);
    }

    // If the primary provider fails, fallback to manual search
    if (!result || !validateLinkedInResult(result)) {
      console.log(
        `Primary provider ${options.provider} failed, falling back to manual search`,
      );
      result = await searchManually(fullName, companyName, options);
    }

    return { result, source: options.provider };
  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error));
    console.error("Error in linkedInSearchStep:", {
      error: err,
      message: err.message,
      fullName,
      companyName,
      options,
    });

    // Always try to provide some result
    const fallbackResult = await searchManually(fullName, companyName, options);

    return {
      result: fallbackResult,
      error: err.message,
      source: options.provider,
    };
  }
}

async function searchWithApify(
  fullName: string,
  companyName: string,
  options: LinkedInSearchOptions,
): Promise<LinkedInSearchResult | null> {
  const apifyToken = process.env.APIFY_TOKEN;
  if (!apifyToken) {
    throw new Error(
      "APIFY_TOKEN environment variable is required for Apify LinkedIn search",
    );
  }

  console.log(`Searching LinkedIn via Apify for ${fullName} at ${companyName}`);

  try {
    // Using a public Apify actor that's well-maintained
    // This actor scrapes LinkedIn profiles and posts
    const actorId = "apimaestro/linkedin-profile-posts";
    const apiUrl = `https://api.apify.com/v2/acts/${actorId}/runs`;

    // Prepare the search query
    const searchQuery = `${fullName} ${companyName}`;

    // Start the actor run
    const runResponse = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apifyToken}`,
      },
      body: JSON.stringify({
        profileUrls: [
          `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(searchQuery)}`,
        ],
        postCount: options.includeRecentActivity ? 5 : 0,
        proxyConfiguration: {
          useApifyProxy: true,
        },
      }),
    });

    if (!runResponse.ok) {
      const errorText = await runResponse.text();
      console.error("Apify API error:", errorText);
      throw new Error(`Apify API error: ${runResponse.status}`);
    }

    const runData = await runResponse.json();
    const runId = runData.data ? runData.data.id : runData.id;

    // Wait for the run to complete (max 60 seconds)
    let attempts = 0;
    const maxAttempts = 20;
    let resultData: LinkedInRawProfile | null = null;

    while (attempts < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, 3000)); // Wait 3 seconds

      const statusResponse = await fetch(
        `https://api.apify.com/v2/actor-runs/${runId}`,
        {
          headers: {
            Authorization: `Bearer ${apifyToken}`,
          },
        },
      );

      if (statusResponse.ok) {
        const statusData = await statusResponse.json();

        if (statusData.data.status === "SUCCEEDED") {
          // Get the dataset ID first
          const datasetId = statusData.data.defaultDatasetId;
          // Get the results from the dataset
          const resultsResponse = await fetch(
            `https://api.apify.com/v2/datasets/${datasetId}/items`,
            {
              headers: {
                Authorization: `Bearer ${apifyToken}`,
              },
            },
          );

          if (resultsResponse.ok) {
            const results = await resultsResponse.json();
            if (results && results.length > 0) {
              resultData = results[0] as LinkedInRawProfile;
              break;
            }
          }
        } else if (
          statusData.data.status === "FAILED" ||
          statusData.data.status === "ABORTED"
        ) {
          throw new Error(
            `Apify run failed with status: ${statusData.data.status}`,
          );
        }
      }

      attempts++;
    }

    if (!resultData) {
      // If no data from API, return a basic result
      return {
        name: fullName,
        company: companyName,
        title: "Not available",
        profileSummary: "Profile information not available at this time",
        profileUrl: `https://linkedin.com/search/results/people/?keywords=${encodeURIComponent(searchQuery)}`,
      };
    }

    // Parse and return the LinkedIn profile data
    return {
      name:
        toNonEmptyString(resultData.name) ||
        toNonEmptyString(resultData.fullName) ||
        fullName,
      company:
        toNonEmptyString(resultData.currentCompany) ||
        toNonEmptyString(resultData.company) ||
        companyName,
      title:
        toNonEmptyString(resultData.headline) ||
        toNonEmptyString(resultData.title) ||
        "Not specified",
      experience: formatPositions(resultData.positions),
      profileSummary:
        toNonEmptyString(resultData.about) ||
        toNonEmptyString(resultData.summary),
      recentPosts:
        options.includeRecentActivity && resultData.posts
          ? formatPosts(resultData.posts)
          : undefined,
      skills: formatSkills(resultData.skills),
      education: formatEducation(resultData.education),
      profileUrl:
        toNonEmptyString(resultData.profileUrl) ||
        toNonEmptyString(resultData.url) ||
        toNonEmptyString(resultData.linkedInProfileUrl),
      imageUrl:
        toNonEmptyString(resultData.profilePicture) ||
        toNonEmptyString(resultData.profilePictureUrl),
      connections:
        toNumber(resultData.connections) ||
        toNumber(resultData.connectionsCount),
      location: toNonEmptyString(resultData.location),
      employeeCount:
        toNonEmptyString(resultData.companySize) ||
        toNonEmptyString(resultData.employeeCount) ||
        toNonEmptyString(resultData.companyEmployeeCount),
    };
  } catch (error: unknown) {
    console.error("Error calling Apify API:", error);

    // Return fallback data on error
    return {
      name: fullName,
      company: companyName,
      title: "Information unavailable",
      profileSummary: `Unable to retrieve LinkedIn profile for ${fullName} at ${companyName}`,
      profileUrl: `https://linkedin.com/search/results/people/?keywords=${encodeURIComponent(`${fullName} ${companyName}`)}`,
    };
  }
}

async function searchWithPhantombuster(
  fullName: string,
  companyName: string,
  options: LinkedInSearchOptions,
): Promise<LinkedInSearchResult | null> {
  const phantombusterApiKey = process.env.PHANTOMBUSTER_API_KEY;
  if (!phantombusterApiKey) {
    throw new Error(
      "PHANTOMBUSTER_API_KEY environment variable is required for Phantombuster LinkedIn search",
    );
  }

  console.log(
    `Searching LinkedIn via Phantombuster for ${fullName} at ${companyName}`,
  );

  try {
    // Phantombuster LinkedIn Profile Scraper API
    // Get your agent ID from phantombuster.com/phantoms/[YOUR_AGENT_ID]
    const agentId = process.env.PHANTOMBUSTER_AGENT_ID;
    if (!agentId) {
      throw new Error(
        "PHANTOMBUSTER_AGENT_ID environment variable is required. " +
          "Get it from your Phantombuster dashboard at phantombuster.com/phantoms",
      );
    }

    // Launch the agent
    const launchResponse = await fetch(
      `https://api.phantombuster.com/api/v2/agents/launch`,
      {
        method: "POST",
        headers: {
          "X-Phantombuster-Key": phantombusterApiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: agentId,
          argument: {
            sessionCookie: process.env.LINKEDIN_SESSION_COOKIE || "",
            profileUrls: [
              `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(`${fullName} ${companyName}`)}`,
            ],
            numberOfProfilesToScrape: 1,
            saveImg: false,
            takeScreenshot: false,
          },
        }),
      },
    );

    if (!launchResponse.ok) {
      const errorText = await launchResponse.text();
      console.error("Phantombuster API error:", errorText);
      throw new Error(`Phantombuster API error: ${launchResponse.status}`);
    }

    const launchData = await launchResponse.json();
    const containerId = launchData.containerId;

    // Wait for the agent to complete (max 60 seconds)
    let attempts = 0;
    const maxAttempts = 20;
    let resultData: LinkedInRawProfile | null = null;

    while (attempts < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, 3000)); // Wait 3 seconds

      const outputResponse = await fetch(
        `https://api.phantombuster.com/api/v2/containers/fetch-output`,
        {
          method: "POST",
          headers: {
            "X-Phantombuster-Key": phantombusterApiKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: containerId,
          }),
        },
      );

      if (outputResponse.ok) {
        const outputData = await outputResponse.json();

        if (outputData.finished) {
          // Get the result data
          const resultResponse = await fetch(
            `https://api.phantombuster.com/api/v2/containers/fetch-result-object`,
            {
              method: "POST",
              headers: {
                "X-Phantombuster-Key": phantombusterApiKey,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                id: containerId,
              }),
            },
          );

          if (resultResponse.ok) {
            const results = await resultResponse.json();
            if (results?.resultObject && results.resultObject.length > 0) {
              resultData = results.resultObject[0] as LinkedInRawProfile;
              break;
            }
          }
        }
      }

      attempts++;
    }

    if (!resultData) {
      // If no data from API, return a basic result
      return {
        name: fullName,
        company: companyName,
        title: "Not available",
        profileSummary: "Profile information not available at this time",
        profileUrl: `https://linkedin.com/search/results/people/?keywords=${encodeURIComponent(`${fullName} ${companyName}`)}`,
      };
    }

    // Parse and return the LinkedIn profile data
    const connectionDegree = toNonEmptyString(resultData.connectionDegree);
    return {
      name:
        toNonEmptyString(resultData.name) ||
        toNonEmptyString(resultData.fullName) ||
        fullName,
      company:
        toNonEmptyString(resultData.currentCompany) ||
        toNonEmptyString(resultData.company) ||
        companyName,
      title:
        toNonEmptyString(resultData.currentJob) ||
        toNonEmptyString(resultData.headline) ||
        "Not specified",
      experience: formatPositions(resultData.pastJobs),
      profileSummary:
        toNonEmptyString(resultData.description) ||
        toNonEmptyString(resultData.summary),
      recentPosts:
        options.includeRecentActivity && resultData.posts
          ? formatPosts(resultData.posts)
          : undefined,
      skills:
        options.includeSkills && resultData.skills
          ? formatSkills(resultData.skills)
          : undefined,
      education:
        options.includeEducation && resultData.schools
          ? formatEducation(resultData.schools)
          : undefined,
      profileUrl:
        toNonEmptyString(resultData.profileUrl) ||
        toNonEmptyString(resultData.linkedinProfile),
      imageUrl:
        toNonEmptyString(resultData.profileImageUrl) ||
        toNonEmptyString(resultData.imgUrl),
      connections:
        connectionDegree === "1st"
          ? 1
          : connectionDegree === "2nd"
            ? 2
            : connectionDegree === "3rd"
              ? 3
              : undefined,
      location: toNonEmptyString(resultData.location),
      employeeCount:
        toNonEmptyString(resultData.companySize) ||
        toNonEmptyString(resultData.employeeCount) ||
        toNonEmptyString(resultData.companyEmployeeCount),
    };
  } catch (error: unknown) {
    console.error("Error calling Phantombuster API:", error);

    // Return fallback data on error
    return {
      name: fullName,
      company: companyName,
      title: "Information unavailable",
      profileSummary: `Unable to retrieve LinkedIn profile for ${fullName} at ${companyName}`,
      profileUrl: `https://linkedin.com/search/results/people/?keywords=${encodeURIComponent(`${fullName} ${companyName}`)}`,
    };
  }
}

async function searchManually(
  fullName: string,
  companyName: string,
  _options: LinkedInSearchOptions,
): Promise<LinkedInSearchResult | null> {
  console.log(`Manual LinkedIn search for ${fullName} at ${companyName}`);

  try {
    // Use a general web search API to find LinkedIn profiles
    // This is a fallback option when specialized scrapers aren't available
    const _searchQuery = `site:linkedin.com/in "${fullName}" "${companyName}"`;

    // You could integrate with various search APIs here:
    // - Google Custom Search API
    // - Bing Web Search API
    // - DuckDuckGo API
    // - SerpAPI

    // For now, we'll construct a manual search URL
    const linkedInSearchUrl = `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(`${fullName} ${companyName}`)}`;

    // In a production environment, you might:
    // 1. Use a headless browser (Puppeteer/Playwright) to scrape
    // 2. Use a proxy service to avoid rate limiting
    // 3. Parse structured data from LinkedIn pages
    // 4. Use LinkedIn's official API if you have access

    // Return a structured response with search URL
    return {
      name: fullName,
      company: companyName,
      title: "View LinkedIn profile for full details",
      profileSummary: `Manual search initiated for ${fullName} at ${companyName}. Click the profile URL to view on LinkedIn.`,
      profileUrl: linkedInSearchUrl,
      location: "See LinkedIn profile",
    };
  } catch (error: unknown) {
    console.error("Error in manual LinkedIn search:", error);

    return {
      name: fullName,
      company: companyName,
      title: "Search failed",
      profileSummary: `Unable to perform manual search for ${fullName} at ${companyName}`,
      profileUrl: `https://linkedin.com/search/results/people/?keywords=${encodeURIComponent(`${fullName} ${companyName}`)}`,
    };
  }
}

// Helper function to validate LinkedIn profile data
export function validateLinkedInResult(result: LinkedInSearchResult): boolean {
  return !!(result.name && result.company && result.title);
}

// Helper function to enrich LinkedIn data with additional context
export function enrichLinkedInData(
  result: LinkedInSearchResult,
  additionalContext?: Record<string, unknown>,
): LinkedInSearchResult {
  return {
    ...result,
    ...additionalContext,
  };
}
