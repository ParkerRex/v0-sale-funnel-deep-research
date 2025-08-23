import { tool } from "ai";
import { z } from "zod";
import {
  classifyIntentByPatterns,
  createIntentClassificationPrompt,
  type UserIntent,
  UserIntentSchema,
} from "../intent-classification";

/**
 * Intent classification tool for understanding user requests
 * This can be used by the AI to better understand what the user wants
 */
export const intentClassifier = () =>
  tool({
    description: `Classify user intent to determine the best response approach. Use this when the user's intent is unclear or when you need to decide between using tools or responding conversationally.

This tool helps you understand whether the user wants:
- Prospect research and analysis
- General conversation and support
- Help understanding system capabilities  
- Specific deliverables like emails or talking points

Use this tool when the user's message could be interpreted multiple ways or when you're uncertain about the appropriate response approach.`,

    inputSchema: z.object({
      userMessage: z.string().describe("The user's message to classify"),
      hasSelectedProspect: z
        .boolean()
        .describe("Whether a prospect is currently selected"),
      conversationContext: z
        .string()
        .optional()
        .describe("Previous conversation context if relevant"),
    }),

    execute: async (input) => {
      const { userMessage, hasSelectedProspect, conversationContext } = input;

      // First try pattern-based classification
      const patternResult = classifyIntentByPatterns(userMessage);

      // Create a structured classification result
      const classification = {
        intent: patternResult.intent || "general_conversation",
        confidence: patternResult.confidence || 0.5,
        requiresProspectContext: patternResult.requiresProspectContext || false,
        reasoning: patternResult.reasoning || "Pattern-based classification",
        suggestedResponse: patternResult.suggestedResponse || "conversational",

        // Additional context
        hasProspectSelected: hasSelectedProspect,
        canProceed:
          !patternResult.requiresProspectContext || hasSelectedProspect,

        // Recommendations
        recommendedAction: getRecommendedAction(
          patternResult,
          hasSelectedProspect,
        ),

        // Context for conversation flow
        context: {
          isGreeting:
            /^(hi|hello|hey|good\s+(morning|afternoon|evening))/i.test(
              userMessage,
            ),
          isThankYou: /(thanks?|thank\s+you)/i.test(userMessage),
          isQuestion: userMessage.includes("?"),
          mentionsResearch: /research/i.test(userMessage),
          mentionsProspect: /(prospect|person|individual)/i.test(userMessage),
        },
      };

      return classification;
    },
  });

/**
 * Get recommended action based on classification and context
 */
function getRecommendedAction(
  classification: Partial<UserIntent>,
  hasProspect: boolean,
): string {
  const intent = classification.intent;
  const requiresProspect = classification.requiresProspectContext;

  if (intent === "general_conversation" || intent === "help_request") {
    return "respond_conversationally";
  }

  if (requiresProspect && !hasProspect) {
    return "ask_to_select_prospect";
  }

  if (intent === "research_request" && hasProspect) {
    return "use_prospect_research_tool";
  }

  if (classification.confidence && classification.confidence < 0.4) {
    return "ask_for_clarification";
  }

  return classification.suggestedResponse === "use_tool"
    ? "use_appropriate_tool"
    : "respond_conversationally";
}
