- Objective
  - From contact form (company, full name, work email): persist prospect, then in parallel trigger a prospectResearch tool that produces a streamed “Prospect Research Report.”
  - Sales can create multiple research sessions per prospect. Each session is a chat (Chat row) with messages, all stored in Drizzle + Vercel Postgres. The artifact report streams into the chat UI.

- DB and data model
  - We’re standardizing on Drizzle + Vercel Postgres (lib/db/* already added).
  - Add a Prospect table with unique workEmail; add Chat.prospectId FK to represent “research sessions.”
  - Normalize and store Prospect.workEmail in lowercase; enforce uniqueness on the normalized value.
  - Queries to add in lib/db/queries.ts: findOrCreateProspect, listProspects, createResearchSession, listResearchSessionsByProspect, getResearchSession. Reuse existing message queries for session messages.
  - Ensure migrations and runtime schema match (important):
    - Chat.updatedAt: queries.ts updates updatedAt; verify migrations include that column.
    - Add Prospect and Chat.prospectId via migration; wire relations in migrations/relations.ts.

- Chat persistence and routes
  - Replace util/chat-store file I/O with Drizzle-backed versions preserving the same API used by app/api/chat/route.ts (create/read/save/append; readAllChats should show recents, ideally joined with Prospect).
  - app/api/chat/route.ts: extend stopWhen to also finish when prospectResearch returns format === 'prospect_report'.
  - Ensure DB-backed API routes set runtime = "nodejs" (avoid Edge): /api/chat and new /api/prospects.
  - Add app/api/prospects/route.ts: POST validates body, lowercases workEmail, handles unique conflict with 409.

- Tools and types
  - getTools must import and expose deepResearch and prospectResearch.
  - lib/ai/types.ts must only reference real tools we ship (deepResearch, prospectResearch) and keep CustomUIDataTypes (textDelta, id, messageId, title, kind, clear, finish, researchUpdate). Remove broken imports of non-existent tools.
  - Fix lib/ai/tools/state.ts zod import to named import { z } and export inferred TS types.
  - email-generation.ts: type the map callback param.

- Research orchestration and artifact streaming
  - prospect-research.ts: after runProspectResearcher succeeds, stream artifact events:
    - data-title (“Prospect Research Report”), data-kind (“text”), data-clear, data-textDelta chunks for the markdown summary, then data-finish.
  - components/artifact.tsx: detect tool-prospectResearch with output.format === 'prospect_report'; prefer streamed artifact title/content.
  - Standardize progress events to data-researchUpdate across tools and UI (replace any data-prospectUpdate usage).
  - Keep LinkedIn agent default provider “manual” unless env vars present.

- UI flow
  - Contact form: on Finish, POST /api/prospects with validated zod body, then navigate to lobby; in parallel, send /api/chat message prompting prospectResearch with the provided input.
  - Sales:
    - app-left-sidebar.tsx: selecting a person/company pushes ?prospectId=… and shows sessions via listResearchSessionsByProspect; “New Research” creates a session then navigates to /sales/research/[researchId].
    - /sales/research/[researchId]/page.tsx loads messages via Drizzle and renders chat + <DataStreamHandler id={id} />.
    - sales layout wraps with DataStreamProvider + ArtifactProvider.

- Env and build
  - Required: POSTGRES_URL, OPENAI_API_KEY. Optional: REDIS_URL for resumable streams.
  - Migrations: ensure drizzle config works; build runs tsx lib/db/migrate && next build.
  - Runtime: set runtime = "nodejs" on DB-backed routes to ensure Postgres access.

- Acceptance checks (high-level)
  - Prospect insert enforces unique workEmail; sessions tie to a prospect via Chat.prospectId.
  - From lobby, prospectResearch runs and artifact streams into UI with structured sections.
  - Sales can list and open multiple sessions per prospect; history loads; new messages stream and persist.
  - Lint/typecheck passes; no unresolved imports in lib/ai/types.ts, steps, or agents.

make sure
- Verify lib/db/migrations/schema.ts includes Chat.updatedAt and adjust migration if missing; queries.ts updates that column.

