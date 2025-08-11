// # Zod schemas & state definitions

import { z } from "zod";

export const ProspectInputSchema = z.object({
  companyName: z.string(),
  fullName: z.string(),
  workEmail: z.string().email(),
});

export const ProfessionalSummarySchema = z.object({
  currentTitle: z.string(),
  timeInRole: z.string(),
  keyResponsibilities: z.array(z.string()),
  recentActivity: z.string(),
  companySize: z.string().optional(), // e.g., "201-500 employees"
});

export const InternalConnectionsSchema = z.object({
  hasConnection: z.boolean(),
  connectionDetails: z.string().optional(),
});

export const OutreachEmailSchema = z.object({
  subjectLine: z.string(),
  emailBody: z.string(),
});

export const TalkingPointsSchema = z.object({
  talkingPoints: z.array(
    z.object({
      category: z.enum(["Rapport", "PainPoint", "Solution", "Competitor"]),
      point: z.string(),
    }),
  ),
});

// Inferred TypeScript types from schemas
export type ProspectInput = z.infer<typeof ProspectInputSchema>;
export type ProfessionalSummary = z.infer<typeof ProfessionalSummarySchema>;
export type InternalConnections = z.infer<typeof InternalConnectionsSchema>;
export type OutreachEmail = z.infer<typeof OutreachEmailSchema>;
export type TalkingPoints = z.infer<typeof TalkingPointsSchema>;
