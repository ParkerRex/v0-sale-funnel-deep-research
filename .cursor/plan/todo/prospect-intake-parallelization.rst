OPEN QUESTIONS (answered)
- DB: Neon Postgres via Vercel Marketplace (serverless)
- Uniqueness: unique on ``workEmail``
- UI surface: minimal progress in ``app/contact/lobby/components/prospect-lobby.tsx``; richer UI later.

TASK CHECKLIST
- Phase 1 — Tooling/types wiring and lint fixes
  ☑ Export inferred TS types from ``lib/ai/tools/state.ts`` and fix ``zod`` import
  ☑ Make ``email-generation.ts`` map callback typed to avoid implicit any
  ☑ Simplify ``lib/ai/types.ts`` to only export minimal ``StreamWriter``/``ChatMessage`` (remove broken imports)
  ☑ Import and expose ``prospectResearch`` in ``lib/ai/tools/tools.ts``; extend tools typing (or keep permissive typing)
  ☑ Default LinkedIn-related provider to ``"manual"`` in ``lib/ai/providers.ts`` unless required env vars exist
- Phase 2 — Drizzle + Vercel Postgres persistence + API
  ☑ Implement ``Prospect`` table and add ``prospectId`` to ``Chat`` via migration
  ☑ Implement ``POST /api/prospects`` to insert a record (validates body via zod)
  ☑ Add queries: ``findOrCreateProspect``, ``listProspects``
- Phase 3 — Parallelize intake on Finish and kick off research stream
  ☑ Update ``app/contact/components/prospect-form.tsx`` to POST to ``/api/prospects`` and navigate
  ☐ Sales route will host the chat client; initiate research stream from Sales UI, not contact lobby
  ☑ Update ``app/api/chat/route.ts`` stopWhen to finish on ``prospectResearch`` prospect_report

PHASE 1 — Tooling/types wiring and lint fixes
Affected files
- ``lib/ai/tools/state.ts``: export inferred TS types; correct zod import
- ``lib/ai/tools/steps/email-generation.ts``: type map callback; ensure imports match the new types
- ``lib/ai/types.ts``: replace with minimal, self-contained types (no deep-research imports)
- ``lib/ai/tools/tools.ts``: import and include ``prospectResearch`` in returned tools object; ensure exports

Edits
- ``lib/ai/tools/state.ts``
  - Change ``import z from "zod"`` to ``import { z } from "zod"``.
  - Add TS exports:
    - ``export type ProspectInput = z.infer<typeof ProspectInputSchema>``
    - ``export type ProfessionalSummary = z.infer<typeof ProfessionalSummarySchema>``
    - ``export type InternalConnections = z.infer<typeof InternalConnectionsSchema>``
    - ``export type OutreachEmail = z.infer<typeof OutreachEmailSchema>``
    - ``export type TalkingPoints = z.infer<typeof TalkingPointsSchema>``
- ``lib/ai/tools/steps/email-generation.ts``
  - Ensure imports read: ``import type { ProspectInput, ProfessionalSummary, InternalConnections } from "../state"``
  - Update callback typing: ``.map((responsibility: string) => ...)``
- ``lib/ai/types.ts``
  - Align with our real toolset and remove broken imports:
    - Keep only imports from "ai" and zod schemas we actually use
    - Set ``toolNameSchema`` and ``frontendToolsSchema`` to include just ``prospectResearch`` (deepResearch removed for now)
    - Define ``ChatTools`` with only ``prospectResearch`` using ``InferUITool``
    - Ensure ``CustomUIDataTypes`` retains ``textDelta``, ``id``, ``messageId``, ``title``, ``kind``, ``clear``, ``finish``, ``researchUpdate``
    - Export ``ChatMessage`` and ``StreamWriter`` accordingly (no references to non-existent tool modules)
- ``lib/ai/tools/tools.ts``
  - Import ``prospectResearch`` from ``@/lib/ai/tools/prospect-research`` (deepResearch removed)
  - Export ``getTools`` returning only ``prospectResearch``

Unit tests (lint-level)
- Build succeeds with no unresolved imports in the touched files
- Type-check passes for ``email-generation.ts`` map callback and state type exports

PHASE 2 — Drizzle + Vercel Postgres persistence + API
Affected files
- ``lib/db/schema.ts`` + ``lib/db/migrations/schema.ts``: add ``Prospect`` and ``Chat.prospectId``
- ``lib/db/migrations/relations.ts``: wire relations
- ``lib/db/queries.ts``: implement prospect/session helpers
- ``app/api/prospects/route.ts``: new — POST handler validates and inserts via query helpers

Edits
- ``lib/db/schema.ts`` + migrations
  - Add ``Prospect`` table and ``prospectId`` to ``Chat`` (nullable), FK to Prospect
- ``lib/db/queries.ts``
  - Implement ``findOrCreateProspect``, ``listProspects``
- ``app/api/prospects/route.ts`` (new)
  - ``runtime = "nodejs"`` to ensure DB access (avoid Edge)
  - ``POST``: validate with zod; normalize ``workEmail`` via ``email.toLowerCase().trim()``; call ``findOrCreateProspect``; return 200 with { id }
  - Handle unique ``workEmail`` conflict with 409
  - Ensure any DB-using ``/api/chat`` code paths declare ``runtime = "nodejs"``

Unit tests
- Migrations run clean; insert + unique email enforced

PHASE 3 — Parallelize intake and research
Affected files
- ``app/contact/components/prospect-form.tsx``: update final step handler
- ``app/contact/lobby/components/prospect-lobby.tsx``: create/initiate research stream; render minimal progress
- ``lib/ai/tools/tools.ts``: already exposes ``prospectResearch``
- ``app/api/chat/route.ts``: update ``stopWhen`` to end when ``prospectResearch`` returns ``format === 'prospect_report'`` (deepResearch branch removed)

Edits
- ``app/contact/components/prospect-form.tsx``
  - In the "Finish" path, construct ``input = { fullName, companyName, workEmail: email.toLowerCase().trim() }``
  - Fire-and-forget ``fetch('/api/prospects', { method: 'POST', body: JSON.stringify(input) })`` (no blocking UI); concurrently navigate to lobby with query params
- ``app/contact/lobby/components/prospect-lobby.tsx``
  - On mount, read ``name``, ``email``, ``company`` from ``searchParams`` (upgrade page to receive them or pass via props)
  - Kick off a ``POST /api/chat`` request with payload creating a new ``id`` and a single user message that clearly asks the model to run ``prospectResearch`` with the provided input
  - Consume the SSE stream and display a minimal list of status updates (map ``data-researchUpdate`` events to a local state array)

Unit tests / verification
- Manual E2E: submit form → record appears in DB (verify via temporary GET or console); lobby shows streaming status and final artifacts
- Verify parallelization: DB insert does not block the research stream start (e.g., measure timings in logs)

Notes on implementation details (concise)
- Tool-call prompting: user message content like: *"Run prospect research for: {fullName}, {companyName}, {workEmail}. Use the prospectResearch tool."* ensures the model selects the correct tool.
- If ``@util/chat-store`` is unavailable, implement a minimal in-memory store or pass a static ``id`` for the session to unblock; otherwise keep current infra.

PHASE 4 — Sales client streaming + real tools and Neon-backed records
Affected files
- ``app/sales/components/sales-chat.tsx``: replace with real chat that uses AI SDK stream + tool selector wired to actual tools
- ``app/sales/components/app-left-sidebar.tsx``: load customer/prospect records from Neon (``listProspects``), show recent activity
- ``app/sales/layout.tsx``: wrap in ``DataStreamProvider`` and ``ArtifactProvider``; include recent conversations list via ``readAllChats``; wire right sidebar streaming
- ``app/sales/page.tsx``: create a new chat session id with ``generateId()``; render Chat and ``DataStreamHandler``
- ``components/artifact.tsx``: ensure rendering of streamed artifact remains; add support for ``tool-prospectResearch`` and prefer streamed artifact content/title
- ``components/data-stream-provider.tsx``, ``components/data-stream-handler.tsx``: use as-is to connect stream events to UI

Edits
- ``app/sales/components/sales-chat.tsx``
  - Remove mock simulateAssistantResponse and fake tools. Replace with a chat component that:
    - Maintains messages state and sends to ``/api/chat`` with the current chat id
    - Renders streamed assistant messages and tool UI parts (using existing ai-elements components)
    - Tool selector lists real tools: ``deepResearch``, ``prospectResearch``; toggling influences the user prompt or system meta
- ``app/sales/components/app-left-sidebar.tsx``
  - Fetch prospects via server action or route using ``listProspects()`` from Neon
  - Render list grouped by company as before, but from DB results instead of static seed
- ``app/sales/layout.tsx``
  - Wrap children with ``<DataStreamProvider>`` and ``<ArtifactProvider>`` (see example)
  - Status: ☑ done
  - Render conversations fetched via ``readAllChats()`` in a left nav (or keep current left sidebar UI but ensure providers are present)
- ``app/sales/page.tsx``
  - Generate a ``chatId = generateId()`` and render a chat container that includes ``<DataStreamHandler id={chatId} />``
  - Pass initial empty messages to the chat component

Verification
- Manually start a chat; see streamed tokens in the right sidebar and artifacts appear when tools run
- Confirm left sidebar loads real prospects from Neon

PHASE 5 — Artifact wiring for prospectResearch (sales-facing report in chat)
Affected files
- ``lib/ai/tools/prospect-research.ts``: emit artifact stream events and final artifact for the tool
- ``lib/ai/tools/prospect-researcher.ts`` and agents: keep ``data-prospectUpdate`` writes; optionally also mirror high-level progress via ``researchUpdate``
 - ``lib/ai/tools/prospect-researcher.ts`` and agents: standardize progress events to ``data-researchUpdate``
- ``components/artifact.tsx``: support ``tool-prospectResearch`` parts and fall back to streamed artifact state
- ``components/data-stream-handler.tsx``: optionally handle ``data-researchUpdate`` to show status chips (or leave to lobby)
- ``lib/ai/types.ts``: ensure ``CustomUIDataTypes`` covers ``id``, ``messageId``, ``title``, ``kind``, ``clear``, ``finish``, and ``researchUpdate`` (already present)
- ``lib/ai/tools/artifact-tool-result.ts`` and ``lib/artifacts/artifact-kind.ts``: keep existing ``text`` kind; no schema changes needed

Edits
- ``lib/ai/tools/prospect-research.ts``
  - After successful ``runProspectResearcher`` call, also stream an artifact:
    - ``dataStream.write({ type: 'data-title', data: 'Prospect Research Report' })``
    - ``dataStream.write({ type: 'data-kind', data: 'text' })``
    - ``dataStream.write({ type: 'data-clear', data: null })``
    - Build a markdown content summarizing: Professional Summary, Internal Connections, Outreach Email (subject + body), Talking Points (grouped)
    - ``dataStream.write({ type: 'data-textDelta', data: chunk })`` while composing, or a single final write
    - ``dataStream.write({ type: 'data-finish', data: null })``
  - Return the structured ``prospect_report`` as the tool output as-is (for programmatic use)
- ``components/artifact.tsx``
  - Extend detection to also read ``tool-prospectResearch`` parts similar to existing deepResearch logic (use ``part.type === 'tool-prospectResearch'`` and check ``output.format === 'prospect_report'``); if present, prefer the streamed artifact content and title
- ``components/data-stream-handler.tsx`` (optional)
  - Add a branch to handle ``data-researchUpdate`` and forward to a small status list if we want status in the sales UI; otherwise keep for lobby only

BEFORE VERCEL DEPLOY — Critical tasks to enable testing
- Replace file-based chat store with Neon-backed Drizzle adapter (Vercel FS is read-only):
  - ``util/chat-store.ts`` should use Drizzle to implement ``createChat``, ``readChat``, ``saveChat``, ``appendMessageToChat``, ``readAllChats``
- Implement artifact streaming in ``lib/ai/tools/prospect-research.ts`` using ``data-title``, ``data-kind``, ``data-clear``, ``data-textDelta``, ``data-finish``
- Standardize progress events to ``data-researchUpdate`` in agents (or handle both names in the UI consumer)
- Confirm client artifact handler appends text deltas:
  - ``lib/artifacts/text/client.tsx`` already appends on ``data-textDelta`` and toggles visibility
- Ensure migrations/env are ready:
  - Migrations define ``Prospect`` and ``Chat.prospectId``; build runs ``tsx lib/db/migrate && next build``
  - Set env vars on Vercel: ``POSTGRES_URL``, ``OPENAI_API_KEY`` (optional ``REDIS_URL`` if later re-enabling resumable streams)

Verification
- Trigger ``prospectResearch`` from sales chat and see a "Prospect Research Report" artifact stream in, including the email and talking points
- Ensure deepResearch artifact behavior remains unchanged

BUILD / ENV
- Required env vars: ``POSTGRES_URL``, ``OPENAI_API_KEY``; optional: ``REDIS_URL`` (gate resumable streams if present; otherwise no-op)
- Ensure build runs migrations first: e.g., ``tsx lib/db/migrate && next build``
- Declare ``runtime = "nodejs"`` on DB-backed API routes (``/api/prospects``, any DB-using ``/api/chat`` path)

Additional acceptance
- ``Chat.updatedAt`` exists in schema and is updated by queries that modify chats/messages
- Normalized, lowercased ``workEmail`` is enforced unique; conflicts return 409

PHASE 2a — Extend Neon schema for users, research sessions, messages
Affected files
- ``lib/db/client.ts``: add DDL for tables and helper functions
- ``app/api/**``: add routes for sessions if needed (optional; can use server actions)

Schema (SQL)
- ``users``: id UUID PK, email TEXT UNIQUE NOT NULL, name TEXT, created_at TIMESTAMPTZ DEFAULT now()
- ``prospects``: id UUID PK, full_name TEXT NOT NULL, company_name TEXT NOT NULL, work_email TEXT UNIQUE NOT NULL, created_at TIMESTAMPTZ DEFAULT now()
- ``research_sessions``: id UUID PK, prospect_id UUID REFERENCES prospects(id) ON DELETE CASCADE, created_by UUID REFERENCES users(id) ON DELETE SET NULL, title TEXT, status TEXT DEFAULT 'active', created_at TIMESTAMPTZ DEFAULT now(), updated_at TIMESTAMPTZ DEFAULT now()
- ``research_messages``: id UUID PK, session_id UUID REFERENCES research_sessions(id) ON DELETE CASCADE, role TEXT NOT NULL, content JSONB NOT NULL, created_at TIMESTAMPTZ DEFAULT now()

Helpers
- ``findOrCreateUser({ email, name })`` → userId
- ``findOrCreateProspect({ fullName, companyName, workEmail })`` → prospectId
- ``createResearchSession({ prospectId, createdBy, title? })`` → sessionId
- ``listResearchSessionsByProspect(prospectId)`` → sessions
- ``getResearchSession(sessionId)`` → session row
- ``listResearchMessages(sessionId)`` → messages (ordered)
- ``appendResearchMessage({ sessionId, role, content })``

Unit tests
- Insert/find-unique semantics on users and prospects
- FK integrity: deleting prospect cascades sessions/messages

PHASE 6 — URL state + research route + Neon-backed chat store
Affected files
- ``app/sales/components/app-left-sidebar.tsx``: on company/person click, push URL state and show sessions
- ``app/sales/research/[researchId]/page.tsx``: server component loads session + initial messages
- ``app/sales/research/[researchId]/chat.tsx|message.tsx|chat-input.tsx``: client chat components wired to /api/chat
- ``util/chat-store.ts``: migrate to Neon adapter preserving same API used by ``/api/chat``

Edits
- ``app/sales/components/app-left-sidebar.tsx``
  - On select company/person: ``router.push(`/sales?prospectId=${encodeURIComponent(prospectId)}`)``
  - In right pane (or main content), fetch ``listResearchSessionsByProspect(prospectId)`` and render selectable sessions; provide "New Research" button to create session, then navigate to ``/sales/research/{sessionId}``
- ``app/sales/research/[researchId]/page.tsx``
  - Load messages via Neon-backed chat store (``readChat(id)``)
  - Render chat shell: Chat component + ``<DataStreamHandler id={researchId} />``
- ``util/chat-store.ts``
  - Replace file-based IO with Neon:
    - ``createChat()`` → create session row (or keep separate helper and let UI call ``createResearchSession``)
    - ``readChat(id)`` → return { id, messages: rows mapped to UIMessage, createdAt }
    - ``saveChat({ id, messages, activeStreamId })`` → upsert messages: minimal approach writes full snapshot; better: append-only via ``appendResearchMessage`` during streaming path (``appendMessageToChat`` stays append-only)
    - ``readAllChats()`` → list recent sessions joined with prospect/name for layout sidebar

Verification
- Click a company → URL includes ``prospectId`` and sessions list updates
- Click a session → navigates to ``/sales/research/[researchId]`` and loads historic messages; new messages stream in and persist
- Multiple research sessions per prospect are visible and independently loadable

PHASE 2b — Adapt existing Drizzle DB (lib/db) to prospects + research sessions
Context
- The repo already includes Drizzle (postgres-js) with tables: ``User``, ``Chat``, ``Message``, ``Document``, ``Suggestion``, ``Vote`` under ``lib/db/schema.ts`` and matching migrations and queries.
- We will extend/reuse this instead of introducing a parallel store.

Affected files
- ``lib/db/schema.ts`` + ``lib/db/migrations/schema.ts``: add Prospects and link Chats to Prospects (or introduce explicit ResearchSession)
- ``lib/db/migrations/relations.ts``: add relations for Prospect↔Chat and Chat↔Message
- ``lib/db/queries.ts``: add prospect/session helpers and retrieval by prospect
- ``lib/db/migrate.ts``: run migrations

Schema adjustments
- Add ``Prospect`` table (Drizzle):
  - ``id`` UUID PK defaultRandom
  - ``fullName`` TEXT, ``companyName`` TEXT, ``workEmail`` VARCHAR UNIQUE, ``createdAt`` timestamp defaultNow
- Extend ``Chat`` to support prospect linkage and semantics as a "research session":
  - Add ``prospectId`` UUID references ``Prospect.id`` (nullable for legacy)
  - Keep existing ``userId``, ``title``, ``visibility``, ``isPinned`` fields
- Keep ``Message`` as-is, messages are linked to a Chat (session)

Queries to add/update (lib/db/queries.ts)
- ``findOrCreateProspect({ fullName, companyName, workEmail })``
- ``listProspects({ search?, limit?, offset? })``
- ``createResearchSession({ prospectId, userId, title })`` → insert into ``Chat`` with ``prospectId``
- ``listResearchSessionsByProspect({ prospectId })`` → filter ``Chat`` by ``prospectId``
- ``getResearchSession({ id })`` → select ``Chat`` row + prospect join
- ``getAllMessagesByChatId`` already exists; reuse for session messages

Migration strategy
- Create a migration that:
  - Creates ``Prospect``
  - Adds ``prospectId`` to ``Chat`` (nullable), backfills as NULL
  - Adds FK constraint

Verification
- ``drizzle-kit`` migration runs via ``lib/db/migrate.ts`` without errors
- Insert a prospect, create a session, append messages; verify joins in queries
