# Repository Guidelines

## Project Structure & Module Organization
- `app/`: Next.js routes and layouts, including `app/sales` for the dashboard flow and `app/api` for prospect and research endpoints.
- `components/`: Shared UI, AI artifact renderers, and shadcn extensions; prefer sourcing reusable pieces here before building route-specific variants.
- `lib/`: Core services (`lib/ai`, `lib/db`, `lib/artifacts`) and TypeScript helpers that power research agents and database access.
- `hooks/`, `providers/`, `util/`: Cross-cutting React hooks, context providers, and utility helpers; new globals should live alongside these patterns.
- `public/` for static assets, `scripts/` for automation, and `docs/` for product-facing references such as research flows.

## Build, Test, and Development Commands
- `pnpm install`: Sync dependencies (repository is pinned to `pnpm@10.12.1`).
- `pnpm dev`: Launch the Next.js dev server with Turbopack; visit `http://localhost:3000`.
- `pnpm build`: Regenerate Convex types and compile the production bundle.
- `pnpm convex codegen`: Refresh Convex generated types after updating the schema or server functions.
- `pnpm lint` / `pnpm lint:fix`: Run Biome checks; the fix variant writes changes.
- `pnpm typecheck`: Execute the TypeScript compiler with `--noEmit` to catch API contract issues early.

## Coding Style & Naming Conventions
- TypeScript with React 19 and server actions; use functional components and hooks.
- Follow Biome formatting (two-space indent, trailing commas, sorted imports where practical); run `pnpm lint:fix` before review.
- Component files follow kebab-case (`research-status-provider.tsx`), exports in PascalCase, utilities in camelCase. Co-locate route-specific assets under their route folder.
- Favor Tailwind utility classes for styling; extract shared patterns into `components` or `lib` helpers once reused.

## Testing Guidelines
- Automated tests are currently absent; lean on `pnpm typecheck`, linting, and manual QA across prospect creation, research streaming, and deletion flows.
- When adding tests, mirror the routing structure (`app/<route>/__tests__`) and name files `<feature>.test.ts(x)` for clarity.
- Document manual test runs in PR descriptions until we formalize a framework.

## Commit & Pull Request Guidelines
- Prefer Conventional Commit prefixes (`feat:`, `fix:`, `chore:`); keep subject lines under ~65 characters and write in the imperative (e.g., `feat: add prospect restore workflow`).
- Group related changes per PR, reference issues in the description, and capture screenshots or terminal output for UI or workflow updates.
- Ensure CI-critical commands (`pnpm lint`, `pnpm typecheck`, relevant migrations) succeed locally before requesting review.

## Environment & Configuration
- Load secrets via `.env.local`; never commit credentials. Review `convex/schema.ts` and `next.config.ts` before touching database or build settings.
- Use `scripts/` helpers (e.g., dependency bumps) via `pnpm` to keep tooling consistent.
- Database schema changes must update `convex/schema.ts`, run `pnpm convex codegen`, and include updated artifacts in `convex/_generated` and `lib/db`.
