import { z } from "zod";

/**
 * Schema for classifying user intents in the sales chat
 */
export const UserIntentSchema = z.object({
  intent: z
    .enum([
      "research_request", // User wants prospect research, reports, analysis
      "general_conversation", // General questions, greetings, clarifications
      "help_request", // User asking what the system can do
      "email_generation", // User wants email drafts or outreach content
      "talking_points", // User wants talking points for calls
      "company_info", // User wants company/tech stack information
      "follow_up", // User is following up on previous research
    ])
    .describe("The primary intent behind the user's message"),

  confidence: z
    .number()
    .min(0)
    .max(1)
    .describe("Confidence score for the intent classification (0-1)"),

  requiresProspectContext: z
    .boolean()
    .describe(
      "Whether this intent requires a selected prospect to be meaningful",
    ),

  reasoning: z
    .string()
    .describe("Brief explanation of why this intent was chosen"),

  suggestedResponse: z
    .enum([
      "use_tool", // Should call a specific tool
      "conversational", // Should respond conversationally without tools
      "clarification", // Should ask for clarification
    ])
    .describe("Suggested response approach"),
});

export type UserIntent = z.infer<typeof UserIntentSchema>;

/**
 * Intent classification patterns for common user inputs
 */
export const INTENT_PATTERNS = {
  research_request: [
    /research\s+(this\s+)?prospect/i,
    /generate\s+(a\s+)?(prospect\s+)?report/i,
    /analyze\s+(this\s+)?(prospect|company)/i,
    /tell\s+me\s+about\s+(this\s+)?(prospect|person)/i,
    /background\s+(on|about)/i,
    /professional\s+summary/i,
    /research\s+and\s+draft/i,
    /comprehensive\s+research/i,
  ],

  general_conversation: [
    /^(hi|hello|hey|good\s+(morning|afternoon|evening))/i,
    /how\s+are\s+you/i,
    /thanks?(\s+you)?$/i,
    /thank\s+you/i,
    /that's\s+(great|good|helpful)/i,
    /sounds?\s+good/i,
    /perfect/i,
    /^ok$/i,
    /^okay$/i,
    /got\s+it/i,
  ],

  help_request: [
    /what\s+can\s+you\s+(do|help)/i,
    /how\s+can\s+you\s+help/i,
    /what\s+(are\s+your\s+)?capabilities/i,
    /what\s+(do\s+you\s+)?offer/i,
    /what\s+features/i,
    /help$/i,
    /what\s+should\s+I\s+(do|ask)/i,
  ],

  email_generation: [
    /draft\s+(an?\s+)?email/i,
    /write\s+(an?\s+)?email/i,
    /outreach\s+email/i,
    /email\s+(template|draft|copy)/i,
    /send\s+(an?\s+)?email/i,
    /compose\s+(an?\s+)?email/i,
  ],

  talking_points: [
    /talking\s+points/i,
    /conversation\s+topics/i,
    /what\s+should\s+I\s+(say|discuss)/i,
    /call\s+preparation/i,
    /meeting\s+prep/i,
    /discussion\s+topics/i,
  ],

  company_info: [
    /company\s+(tech\s+stack|technology|info)/i,
    /tech\s+stack/i,
    /what\s+technology/i,
    /company\s+information/i,
    /about\s+the\s+company/i,
  ],
} as const;

/**
 * Classification function using pattern matching
 */
export function classifyIntentByPatterns(
  userInput: string,
): Partial<UserIntent> {
  const input = userInput.toLowerCase().trim();

  for (const [intent, patterns] of Object.entries(INTENT_PATTERNS)) {
    for (const pattern of patterns) {
      if (pattern.test(input)) {
        const confidence = calculatePatternConfidence(input, pattern);
        return {
          intent: intent as UserIntent["intent"],
          confidence,
          requiresProspectContext: [
            "research_request",
            "email_generation",
            "talking_points",
            "company_info",
          ].includes(intent),
          reasoning: `Matched pattern for ${intent}`,
          suggestedResponse:
            intent === "general_conversation" || intent === "help_request"
              ? "conversational"
              : "use_tool",
        };
      }
    }
  }

  // Default classification for unclear inputs
  return {
    intent: "general_conversation",
    confidence: 0.3,
    requiresProspectContext: false,
    reasoning: "No specific pattern matched, defaulting to conversation",
    suggestedResponse: "conversational",
  };
}

/**
 * Calculate confidence based on pattern match quality
 */
function calculatePatternConfidence(input: string, pattern: RegExp): number {
  const match = input.match(pattern);
  if (!match) return 0;

  // Higher confidence for longer matches and exact keyword matches
  const matchLength = match[0].length;
  const inputLength = input.length;
  const coverage = matchLength / inputLength;

  // Base confidence based on coverage, with minimum of 0.6 for any match
  return Math.max(0.6, Math.min(0.95, 0.6 + coverage * 0.35));
}

/**
 * Enhanced intent classification prompt for LLM
 */
export function createIntentClassificationPrompt(
  userInput: string,
  hasProspect: boolean,
): string {
  return `Analyze the following user message and classify its intent for a sales assistant chat interface.

User message: "${userInput}"
Has selected prospect: ${hasProspect ? "Yes" : "No"}

Classify this message according to these intent types:

1. **research_request** - User wants prospect research, reports, analysis, or background information
   - Examples: "research this prospect", "generate a report", "tell me about this person"
   - Requires: Selected prospect
   
2. **general_conversation** - General questions, greetings, acknowledgments, or casual responses
   - Examples: "hello", "thanks", "that's helpful", "sounds good"
   - Requires: No prospect needed
   
3. **help_request** - User asking what the system can do or how to use it
   - Examples: "what can you help with?", "what are your capabilities?"
   - Requires: No prospect needed
   
4. **email_generation** - User wants email drafts or outreach content
   - Examples: "draft an email", "write outreach email", "compose email"
   - Requires: Selected prospect (usually)
   
5. **talking_points** - User wants talking points or conversation topics for calls
   - Examples: "talking points", "what should I discuss?", "call preparation"
   - Requires: Selected prospect (usually)
   
6. **company_info** - User wants company or technology information
   - Examples: "company tech stack", "what technology do they use?"
   - Requires: Selected prospect
   
7. **follow_up** - User following up on previous research or asking for more details
   - Examples: "tell me more about that", "can you expand on this?", "what else?"
   - Requires: Context-dependent

Response guidelines:
- **use_tool**: When user clearly wants research, analysis, or specific deliverables
- **conversational**: When user is greeting, thanking, or asking general questions
- **clarification**: When intent is unclear or more information is needed

Consider context and be conservative - when in doubt, prefer conversational responses for natural chat flow.`;
}
