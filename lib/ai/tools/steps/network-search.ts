// Internal network search implementation

import type { StreamWriter } from "../../types";

export type CRMProvider = "salesforce" | "none";

export type NetworkSearchOptions = {
  crmProvider: CRMProvider;
  searchDepth: "basic" | "detailed";
  includeSecondDegree?: boolean;
  includeCompanyConnections?: boolean;
};

export type NetworkConnection = {
  connectionType: "1st" | "2nd" | "company" | "mutual";
  contactName: string;
  contactTitle?: string;
  contactCompany?: string;
  relationshipStrength: "strong" | "medium" | "weak";
  lastInteraction?: string;
  connectionPath?: string;
  notes?: string;
};

export type NetworkSearchResult = {
  hasConnections: boolean;
  connections: NetworkConnection[];
  totalConnections: number;
  strongConnections: number;
  companyConnections: number;
};

export type NetworkSearchResponse = {
  result: NetworkSearchResult;
  error?: string;
  source: CRMProvider;
};

export async function networkSearchStep({
  prospectName,
  companyName,
  prospectEmail,
  options,
  dataStream: _dataStream,
}: {
  prospectName: string;
  companyName: string;
  prospectEmail: string;
  options: NetworkSearchOptions;
  dataStream: StreamWriter;
}): Promise<NetworkSearchResponse> {
  try {
    let result: NetworkSearchResult;

    switch (options.crmProvider) {
      case "salesforce":
        result = await searchSalesforce(
          prospectName,
          companyName,
          prospectEmail,
          options,
        );
        break;
      case "none":
        result = await searchWithoutCRM(
          prospectName,
          companyName,
          prospectEmail,
          options,
        );
        break;
      default:
        throw new Error(`Unsupported CRM provider: ${options.crmProvider}`);
    }

    return { result, source: options.crmProvider };
  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error));
    console.error("Error in networkSearchStep:", {
      error: err,
      message: err.message,
      prospectName,
      companyName,
      options,
    });
    return {
      result: {
        hasConnections: false,
        connections: [],
        totalConnections: 0,
        strongConnections: 0,
        companyConnections: 0,
      },
      error: err.message,
      source: options.crmProvider,
    };
  }
}

async function searchSalesforce(
  prospectName: string,
  companyName: string,
  prospectEmail: string,
  options: NetworkSearchOptions,
): Promise<NetworkSearchResult> {
  // Mock Salesforce API integration
  // In production, this would use Salesforce REST API or SOQL queries

  // For mock purposes, skip credential check to allow testing
  const _salesforceApiKey = process.env.SALESFORCE_API_KEY;
  const _salesforceInstanceUrl = process.env.SALESFORCE_INSTANCE_URL;

  console.log(
    `[MOCK] Searching Salesforce for connections to ${prospectName} at ${companyName}`,
  );

  // Mock implementation simulating Salesforce data
  // In real implementation, you would:
  // 1. Use SOQL to query Contact object: SELECT Id, Name, Title, Account.Name FROM Contact WHERE Account.Name LIKE '%{companyName}%'
  // 2. Query Lead object for potential connections: SELECT Id, Name, Title, Company FROM Lead WHERE Company = '{companyName}'
  // 3. Check Opportunity object for deals: SELECT Id, Account.Name, ContactId FROM Opportunity WHERE Account.Name = '{companyName}'
  // 4. Look up AccountContactRelation for indirect connections
  // 5. Query Activity/Task objects for recent interactions

  const mockConnections: NetworkConnection[] = [];

  // Simulate finding connections based on search depth
  if (options.searchDepth === "detailed") {
    // Direct contacts from Account
    mockConnections.push({
      connectionType: "1st",
      contactName: "Sarah Johnson",
      contactTitle: "VP of Engineering",
      contactCompany: companyName,
      relationshipStrength: "strong",
      lastInteraction: "2 weeks ago",
      connectionPath: "Account Contact - Active Opportunity Owner",
      notes:
        "Open opportunity: Enterprise License Deal ($250K) - Stage: Negotiation",
    });

    // Contact from related opportunities
    mockConnections.push({
      connectionType: "1st",
      contactName: "Michael Chen",
      contactTitle: "Director of Product",
      contactCompany: companyName,
      relationshipStrength: "medium",
      lastInteraction: "1 month ago",
      connectionPath: "Opportunity Contact Role - Decision Maker",
      notes:
        "Involved in Q3 2024 evaluation process, key technical stakeholder",
    });

    if (options.includeSecondDegree) {
      // Second-degree through account relationships
      mockConnections.push({
        connectionType: "2nd",
        contactName: "Lisa Martinez",
        contactTitle: "CTO",
        contactCompany: companyName,
        relationshipStrength: "weak",
        lastInteraction: "3 months ago",
        connectionPath: "Connected via Partner Account: TechVentures Inc",
        notes: "Mutual partner connection, attended same Dreamforce session",
      });
    }

    if (options.includeCompanyConnections) {
      // Company-level connection through campaign
      mockConnections.push({
        connectionType: "company",
        contactName: "David Kim",
        contactTitle: "Solutions Architect",
        contactCompany: companyName,
        relationshipStrength: "medium",
        lastInteraction: "2 weeks ago",
        connectionPath: "Campaign Member - Product Launch Webinar",
        notes: "Engaged with marketing campaign, downloaded whitepaper",
      });

      // Historical deal connection
      mockConnections.push({
        connectionType: "company",
        contactName: "Jennifer Walsh",
        contactTitle: "Procurement Manager",
        contactCompany: companyName,
        relationshipStrength: "strong",
        lastInteraction: "6 months ago",
        connectionPath: "Closed Won Opportunity - Renewal Contact",
        notes:
          "Successfully closed $150K deal last year, upcoming renewal in Q2",
      });
    }
  } else {
    // Basic search - just primary contacts
    mockConnections.push({
      connectionType: "1st",
      contactName: "Sarah Johnson",
      contactTitle: "VP of Engineering",
      contactCompany: companyName,
      relationshipStrength: "strong",
      lastInteraction: "2 weeks ago",
      connectionPath: "Direct Salesforce Contact",
      notes: "Active opportunity in pipeline",
    });
  }

  // Add email domain matching (mock)
  const emailDomain = prospectEmail.split("@")[1];
  if (emailDomain && mockConnections.length > 0) {
    console.log(
      `[MOCK] Found ${mockConnections.length} connections with ${emailDomain} domain`,
    );
  }

  return {
    hasConnections: mockConnections.length > 0,
    connections: mockConnections,
    totalConnections: mockConnections.length,
    strongConnections: mockConnections.filter(
      (c) => c.relationshipStrength === "strong",
    ).length,
    companyConnections: mockConnections.filter(
      (c) => c.connectionType === "company",
    ).length,
  };
}

async function searchWithoutCRM(
  prospectName: string,
  companyName: string,
  _prospectEmail: string,
  _options: NetworkSearchOptions,
): Promise<NetworkSearchResult> {
  // Search without CRM integration
  // This could involve LinkedIn Sales Navigator, email analysis, or other methods

  console.log(
    `Searching for connections to ${prospectName} at ${companyName} without CRM`,
  );

  // In a real implementation, you might:
  // 1. Use LinkedIn Sales Navigator API
  // 2. Analyze email signatures and domains
  // 3. Check social media connections
  // 4. Use third-party data providers

  // Mock implementation - typically would return fewer connections without CRM
  return {
    hasConnections: false,
    connections: [],
    totalConnections: 0,
    strongConnections: 0,
    companyConnections: 0,
  };
}

// Helper function to score connection strength
export function scoreConnectionStrength(connection: NetworkConnection): number {
  let score = 0;

  // Connection type scoring
  switch (connection.connectionType) {
    case "1st":
      score += 10;
      break;
    case "company":
      score += 8;
      break;
    case "2nd":
      score += 5;
      break;
    case "mutual":
      score += 3;
      break;
  }

  // Relationship strength scoring
  switch (connection.relationshipStrength) {
    case "strong":
      score += 10;
      break;
    case "medium":
      score += 5;
      break;
    case "weak":
      score += 2;
      break;
  }

  // Recent interaction bonus
  if (connection.lastInteraction) {
    const interaction = connection.lastInteraction.toLowerCase();
    if (interaction.includes("week")) {
      score += 5;
    } else if (interaction.includes("month")) {
      score += 3;
    } else if (interaction.includes("year")) {
      score += 1;
    }
  }

  return score;
}

// Helper function to format connection details for display
export function formatConnectionDetails(
  connections: NetworkConnection[],
): string {
  if (connections.length === 0) {
    return "No internal connections found";
  }

  const strongConnections = connections.filter(
    (c) => c.relationshipStrength === "strong",
  );
  const firstDegreeConnections = connections.filter(
    (c) => c.connectionType === "1st",
  );

  if (strongConnections.length > 0) {
    const connection = strongConnections[0];
    return `Strong connection: ${connection.contactName} (${connection.contactTitle}) - ${connection.connectionPath}`;
  }

  if (firstDegreeConnections.length > 0) {
    const connection = firstDegreeConnections[0];
    return `Direct connection: ${connection.contactName} (${connection.contactTitle}) - ${connection.connectionPath}`;
  }

  const connection = connections[0];
  return `${connection.connectionType} degree connection: ${connection.contactName} - ${connection.connectionPath}`;
}
