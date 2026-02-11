export type ResearchStatus = "pending" | "in_progress" | "completed" | "failed";

export interface Prospect {
  id: string;
  createdAt: string;
  updatedAt: string;
  fullName: string;
  companyName: string;
  workEmail: string;
  jobTitle?: string | null;
  phoneNumber?: string | null;
  linkedInUrl?: string | null;
  companySize?: string | null;
  industry?: string | null;
  location?: string | null;
  lastResearchedAt?: string | null;
  researchStatus: ResearchStatus;
  leadSource?: string | null;
  leadScore?: number | null;
  tags: string[];
  notes?: string | null;
  deletedAt?: string | null;
  deletedBy?: string | null;
}

export interface ResearchSessionRecord {
  id: string;
  prospectId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}
