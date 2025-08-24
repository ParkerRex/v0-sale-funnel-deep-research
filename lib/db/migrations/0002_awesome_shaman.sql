ALTER TABLE "Prospect" ADD COLUMN "deletedAt" timestamp;--> statement-breakpoint
ALTER TABLE "Prospect" ADD COLUMN "deletedBy" varchar(100);