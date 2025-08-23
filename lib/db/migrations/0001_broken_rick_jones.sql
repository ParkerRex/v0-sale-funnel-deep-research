ALTER TABLE "Prospect" ADD COLUMN "updatedAt" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "Prospect" ADD COLUMN "jobTitle" text;--> statement-breakpoint
ALTER TABLE "Prospect" ADD COLUMN "phoneNumber" varchar(50);--> statement-breakpoint
ALTER TABLE "Prospect" ADD COLUMN "linkedInUrl" varchar(512);--> statement-breakpoint
ALTER TABLE "Prospect" ADD COLUMN "companySize" varchar(50);--> statement-breakpoint
ALTER TABLE "Prospect" ADD COLUMN "industry" varchar(100);--> statement-breakpoint
ALTER TABLE "Prospect" ADD COLUMN "location" varchar(100);--> statement-breakpoint
ALTER TABLE "Prospect" ADD COLUMN "lastResearchedAt" timestamp;--> statement-breakpoint
ALTER TABLE "Prospect" ADD COLUMN "researchStatus" varchar DEFAULT 'pending';--> statement-breakpoint
ALTER TABLE "Prospect" ADD COLUMN "leadSource" varchar(100);--> statement-breakpoint
ALTER TABLE "Prospect" ADD COLUMN "leadScore" integer DEFAULT 0;--> statement-breakpoint
ALTER TABLE "Prospect" ADD COLUMN "tags" json DEFAULT '[]'::json;--> statement-breakpoint
ALTER TABLE "Prospect" ADD COLUMN "notes" text;