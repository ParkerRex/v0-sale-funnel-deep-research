

What’s left before shipping
- Optional lint polish:
  - Class order warnings in:
    - app/sales/components/sales-chat.tsx: lines around the Sessions header and chips.
    - components/artifact.tsx: a few class order warnings.
  - Minor warnings in lib/ai/tools/prospect-researcher.ts (unused param and a mock any). Cosmetic.

- Typecheck/build
  - Build should succeed:
    - Deep-research excluded in tsconfig.
    - /api/chat is Node runtime; /api/prospects is Node runtime.
    - New /api/chats route is Node runtime and uses KV-safe functions.
  - To run locally:
    - pnpm exec tsc --noEmit
    - pnpm run build

- Env and deploy
  - Required: POSTGRES_URL, OPENAI_API_KEY
  - KV: Link Vercel KV integration in project so util/chat-store works in prod
  - Build command runs DB migrations: tsx lib/db/migrate && next build

Current system overview (for senior engineer)
- Core flow
  - Sales chat streams agent responses via /api/chat (AI SDK streamText), with tools limited to prospectResearch.
  - Prospect research tool runs `runProspectResearcher`, emits research progress updates (data-researchUpdate) and streams an artifact markdown report via data-title/kind/clear/textDelta/finish.
  - UI consumes streamed parts with DataStreamProvider + DataStreamHandler; artifact rendered by components/artifact.tsx with streamed content taking precedence.

- Sessions
  - Vercel KV-backed chat store (util/chat-store) stores sessions/messages.
  - /api/chats:
    - GET: returns recent sessions from KV sorted by updated time
    - POST: creates a new chat id
  - Sales chat supports multiple sessions:
    - `AppRightSidebar` accepts `chatId` prop; dynamic route `/sales/research/[researchId]` passes it
    - Session switcher in chat header lists sessions and “New” creates one

- Persistence and DB
  - Drizzle schema adds `Prospect` and links `Chat.prospectId` (nullable). Queries include `findOrCreateProspect`, `listProspects`, and research session helpers.
  - /api/prospects: validates and creates prospect (unique on lowercased workEmail).

- Types and events
  - Only `prospectResearch` is exposed via `getTools`. deepResearch code is present but excluded from build.
  - Progress events standardized to `data-researchUpdate`. CustomUIDataTypes include textDelta/title/kind/clear/finish/researchUpdate.

- UI
  - Sales layout wraps with DataStreamProvider and ArtifactProvider.
  - Chat UI uses ai-elements:
    - Conversation/Message for transcript
    - PromptInput with Suggestions for entry
    - Task chips for progress
    - Artifact dock for streamed “Prospect Research Report”
  - Contact lobby is decorative; research initiation is from Sales.

- Risks
  - Any reintroduction of deep-research in tsconfig/include or artifact component conditions could cause build/type issues.
  - KV in local dev: ensure KV_REST_API_URL and KV_REST_API_TOKEN if needed.

- Future nice-to-haves
  - Sort Tailwind classes to silence warnings.
  - Replace KV with Neon-backed chat store for unified persistence.
  - Left sidebar recents list fed by /api/chats for quick navigation.
  - Additional agent UIs (e.g., tool cards, richer progress timeline).

