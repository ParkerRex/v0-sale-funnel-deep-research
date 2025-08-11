// Email generation utilities and templates

import type {
  InternalConnections,
  ProfessionalSummary,
  ProspectInput,
} from "../state";

export type EmailTemplate = {
  name: string;
  description: string;
  subjectTemplate: string;
  bodyTemplate: string;
  variables: string[];
};

export type EmailPersonalization = {
  personalDetails: string[];
  companyDetails: string[];
  roleSpecificPoints: string[];
  connectionMentions: string[];
  valuePropositions: string[];
};

export type EmailTone = "professional" | "friendly" | "casual" | "formal";
export type EmailLength = "short" | "medium" | "long";

export type EmailGenerationOptions = {
  tone: EmailTone;
  length: EmailLength;
  includeConnectionMention: boolean;
  includeRecentActivity: boolean;
  includeValueProp: boolean;
  templateName?: string;
};

// TODO: actually write these templates.
export const EMAIL_TEMPLATES: Record<string, EmailTemplate> = {
  introduction: {
    name: "Introduction",
    description: "Basic introduction email for new prospects",
    subjectTemplate: "Quick question about {companyName}'s {relevantArea}",
    bodyTemplate: `Hi {firstName},

I noticed {personalDetail} and thought you might be interested in {valueProposition}.

{connectionMention}

{callToAction}

Best regards,
{senderName}`,
    variables: [
      "firstName",
      "personalDetail",
      "valueProposition",
      "connectionMention",
      "callToAction",
      "senderName",
    ],
  },

  referral: {
    name: "Referral",
    description: "Email mentioning mutual connections",
    subjectTemplate: "{connectionName} suggested I reach out",
    bodyTemplate: `Hi {firstName},

{connectionName} mentioned that you're working on {relevantProject} at {companyName} and suggested I reach out.

{personalDetail}

{valueProposition}

Would you be open to a brief 15-minute call to discuss how we might be able to help?

Best,
{senderName}`,
    variables: [
      "firstName",
      "connectionName",
      "relevantProject",
      "companyName",
      "personalDetail",
      "valueProposition",
      "senderName",
    ],
  },

  recentActivity: {
    name: "Recent Activity",
    description: "Email referencing prospect's recent posts or activity",
    subjectTemplate: "Loved your recent post about {activityTopic}",
    bodyTemplate: `Hi {firstName},

I saw your recent {activityType} about {activityTopic} and completely agree with your perspective on {specificPoint}.

{personalConnection}

{valueProposition}

{callToAction}

Cheers,
{senderName}`,
    variables: [
      "firstName",
      "activityType",
      "activityTopic",
      "specificPoint",
      "personalConnection",
      "valueProposition",
      "callToAction",
      "senderName",
    ],
  },

  problemSolution: {
    name: "Problem-Solution",
    description: "Email focusing on specific problems and solutions",
    subjectTemplate: "Solving {specificProblem} at {companyName}",
    bodyTemplate: `Hi {firstName},

As a {title} at {companyName}, I imagine you're dealing with {specificProblem}.

{problemContext}

{solutionPreview}

{socialProof}

Would you be interested in a quick call to see how we've helped similar companies?

Best,
{senderName}`,
    variables: [
      "firstName",
      "title",
      "companyName",
      "specificProblem",
      "problemContext",
      "solutionPreview",
      "socialProof",
      "senderName",
    ],
  },
};

// Helper function to extract personalization elements
export function extractPersonalizationElements(
  prospect: ProspectInput,
  professionalSummary: ProfessionalSummary,
  internalConnections: InternalConnections,
): EmailPersonalization {
  const personalDetails = [
    `you've been in your role as ${professionalSummary.currentTitle} for ${professionalSummary.timeInRole}`,
    professionalSummary.recentActivity,
  ].filter(Boolean);

  const companyDetails = [
    `${prospect.companyName}`,
    `your work at ${prospect.companyName}`,
  ];

  const roleSpecificPoints = professionalSummary.keyResponsibilities.map(
    (responsibility: string) => `your focus on ${responsibility.toLowerCase()}`,
  );

  const connectionMentions =
    internalConnections.hasConnection && internalConnections.connectionDetails
      ? [internalConnections.connectionDetails]
      : [];
  // todo: make these not dumb as hell
  const valuePropositions = [
    "streamline your workflow",
    "improve team efficiency",
    "reduce manual processes",
    "enhance data visibility",
  ];

  return {
    personalDetails,
    companyDetails,
    roleSpecificPoints,
    connectionMentions,
    valuePropositions,
  };
}

// Helper function to select appropriate template
export function selectEmailTemplate(
  internalConnections: InternalConnections,
  professionalSummary: ProfessionalSummary,
  options: EmailGenerationOptions,
): EmailTemplate {
  if (options.templateName && EMAIL_TEMPLATES[options.templateName]) {
    return EMAIL_TEMPLATES[options.templateName];
  }

  // Auto-select based on available data
  if (internalConnections.hasConnection) {
    return EMAIL_TEMPLATES.referral;
  }

  if (professionalSummary.recentActivity && options.includeRecentActivity) {
    return EMAIL_TEMPLATES.recentActivity;
  }

  return EMAIL_TEMPLATES.introduction;
}

// Helper function to generate subject line variations
export function generateSubjectLineVariations(baseSubject: string): string[] {
  const variations = [baseSubject];

  // Add question variations
  if (!baseSubject.includes("?")) {
    variations.push(`${baseSubject}?`);
  }

  // Add time-sensitive variations
  variations.push(`Quick ${baseSubject.toLowerCase()}`);
  variations.push(`Brief ${baseSubject.toLowerCase()}`);

  // Add personal variations
  variations.push(`Re: ${baseSubject}`);

  return variations.slice(0, 3); // Return top 3 variations
}

// Helper function to validate email content
export function validateEmailContent(
  subject: string,
  body: string,
): {
  isValid: boolean;
  issues: string[];
  suggestions: string[];
} {
  const issues: string[] = [];
  const suggestions: string[] = [];

  // Subject line validation
  if (subject.length > 50) {
    issues.push("Subject line is too long (over 50 characters)");
    suggestions.push("Shorten subject line for better mobile display");
  }

  if (subject.length < 10) {
    issues.push("Subject line is too short");
    suggestions.push("Add more context to subject line");
  }

  // Body validation
  if (body.length > 1000) {
    issues.push("Email body is too long");
    suggestions.push("Consider shortening the email for better engagement");
  }

  if (body.length < 50) {
    issues.push("Email body is too short");
    suggestions.push("Add more context and value proposition");
  }

  // Content validation
  if (!body.includes("?")) {
    suggestions.push("Consider adding a question to encourage response");
  }

  if (body.split("\n\n").length < 2) {
    suggestions.push("Break up text into shorter paragraphs");
  }

  // Personalization check
  if (
    !body.toLowerCase().includes("you") &&
    !body.toLowerCase().includes("your")
  ) {
    issues.push("Email lacks personalization");
    suggestions.push("Add more personal references to the prospect");
  }

  return {
    isValid: issues.length === 0,
    issues,
    suggestions,
  };
}

// Helper function to calculate email engagement score
export function calculateEngagementScore(
  subject: string,
  body: string,
  personalization: EmailPersonalization,
): number {
  let score = 0;

  // Subject line scoring
  if (subject.length >= 10 && subject.length <= 50) score += 10;
  if (subject.includes("?")) score += 5;
  if (
    personalization.personalDetails.some((detail) =>
      subject.toLowerCase().includes(detail.toLowerCase()),
    )
  )
    score += 10;

  // Body length scoring
  if (body.length >= 100 && body.length <= 500) score += 15;
  else if (body.length >= 50 && body.length <= 800) score += 10;

  // Personalization scoring
  score += personalization.personalDetails.length * 5;
  score += personalization.connectionMentions.length * 10;
  score += personalization.roleSpecificPoints.length * 3;

  // Structure scoring
  const paragraphs = body.split("\n\n").length;
  if (paragraphs >= 2 && paragraphs <= 4) score += 10;

  // Call-to-action scoring
  if (
    body.includes("call") ||
    body.includes("chat") ||
    body.includes("meeting")
  )
    score += 5;
  if (body.includes("?")) score += 5;

  return Math.min(score, 100); // Cap at 100
}
