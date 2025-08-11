// # Zod schemas & state definitions

import z from "zod";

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
