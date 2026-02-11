# Vercel Deployment Guide

This walkthrough covers everything needed to launch the Deep Research Funnel app on your own Vercel account and prep it for demos.

## 1. Prerequisites

- **Accounts**: Vercel (with access to create Storage resources), OpenAI, Tavily (or Firecrawl), Upstash (created automatically when you add Redis in Vercel).
- **Local tooling**: Node.js 20+, `pnpm@10.12.1` (`corepack enable && corepack prepare pnpm@10.12.1 --activate`), Git access to this repository.
- **Optional providers**: Apify or Phantombuster for deeper LinkedIn data, Brandfetch for logo enrichment, Hunter/Tavily equivalents depending on demo scope.

## 2. Local Setup & Smoke Test

1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Create `.env.local` (or duplicate from the template below) and populate real credentials.
3. Generate Convex types and ensure the schema compiles cleanly:
   ```bash
   pnpm convex codegen
   ```
4. (Optional) Start the Convex dev server locally in another terminal if you want a self-hosted backend:
   ```bash
   npx convex dev
   ```
5. Verify the app builds cleanly:
   ```bash
   pnpm lint
   pnpm typecheck
   pnpm build
   ```
   The build script re-runs `pnpm convex codegen`, so keeping the schema compiling locally prevents deploy surprises.

## 3. Provision Convex (Data Layer)

1. Create or select a Convex project (either via the [Convex dashboard](https://dashboard.convex.dev) or by running `npx convex dev` locally).
2. Copy the deployment URL (looks like `https://your-project-name.convex.cloud` or `http://127.0.0.1:...` for local dev).
3. Store this value as `CONVEX_URL` in your `.env.local` and the corresponding Vercel environments (Production/Preview).

## 4. Provision Redis (Chat Storage)

1. In Vercel, go to **Storage → Create Store → Redis**.
2. Bind the new store to your project; Vercel will create `UPSTASH_REDIS_URL` and related variables automatically.
3. Add a new environment variable named `REDIS_URL` with the same value as `UPSTASH_REDIS_URL`, because `util/chat-store.ts` reads `process.env.REDIS_URL`.

## 5. Configure AI & Search Providers

- **Required**
  - `OPENAI_API_KEY`: GPT-4o models back the research and outreach features.
  - `TAVILY_API_KEY`: Default multi-query web search provider. If you prefer Firecrawl, supply `FIRECRAWL_API_KEY` and update the default provider in code before deploying.
- **Recommended**
  - `APIFY_TOKEN`: Enables the preferred LinkedIn agent (scrapes profiles/posts with a public Apify actor).
  - `BRANDFETCH_API_KEY`: Improves logo/brand lookups for prospects.
  - `PHANTOMBUSTER_API_KEY`, `PHANTOMBUSTER_AGENT_ID`, `LINKEDIN_SESSION_COOKIE`: Alternate LinkedIn path if Apify is unavailable.
- **Optional per demo needs**
  - `HUNTER_API_KEY`, `NEWS_API_KEY`, `SALESFORCE_API_KEY`, `SALESFORCE_INSTANCE_URL`, etc. The app degrades gracefully if these are undefined.

## 6. Create the Vercel Project

1. In Vercel, click **Add New → Project → Import** and select your Git repository.
2. Confirm build settings:
   - Install Command: `pnpm install`
   - Build Command: `pnpm build`
   - Output Directory: `.next`
3. Add an environment variable `NODE_VERSION=20` to match local testing.

## 7. Add Environment Variables in Vercel

Apply variables for Production and Preview:

```env
CONVEX_URL=https://your-project.convex.cloud
REDIS_URL=redis://...
OPENAI_API_KEY=sk-...
TAVILY_API_KEY=tvly-...
FIRECRAWL_API_KEY=fc-...            # only if you switch providers
APIFY_TOKEN=apify-...               # optional, recommended
BRANDFETCH_API_KEY=bf-...           # optional
PHANTOMBUSTER_API_KEY=pb-...        # optional
PHANTOMBUSTER_AGENT_ID=...          # optional
LINKEDIN_SESSION_COOKIE=...         # optional
HUNTER_API_KEY=...                  # optional
BRANDFETCH_CLIENT_ID=...            # optional
NEWS_API_KEY=...                    # optional
SALESFORCE_API_KEY=...              # optional
SALESFORCE_INSTANCE_URL=...         # optional
```

Use the **Add from Storage** shortcut for Redis, but remember to manually add both `CONVEX_URL` and `REDIS_URL`.

## 8. Trigger the First Deployment

1. Push your branch to the connected Git provider; Vercel picks up the change automatically.
2. Watch build logs for:
   - Successful dependency install.
   - `Running TypeScript typecheck…` from `pnpm convex codegen`.
   - `next build` completion.

## 9. Post-Deploy Sanity Checks

- Visit the deployed URL; create a test prospect and verify:
  - Automatic research starts (progress stream appears in the UI).
  - Completed research renders with artifacts.
  - Soft delete, restore, and bulk actions behave as expected.
- Confirm chats persist by opening the Upstash dashboard and checking new keys (`chat:*`).
- Inspect Convex data in the [Convex dashboard](https://dashboard.convex.dev) or with `npx convex export` if you want to verify stored documents.

## 10. Demo Preparation

- Seed a handful of prospects so you can show live examples without waiting for research.
- Consider adding Vercel Analytics or a simple feedback form to capture responses from demo viewers.
- Review the strict Content Security Policy in `next.config.ts` if you plan to embed external media; currently only `https:` images and specific media hosts are allowed.
- Add a custom domain through **Project → Domains** once you are ready to share broadly.

## Environment Template

```env
# Required
CONVEX_URL=https://your-project.convex.cloud
REDIS_URL=redis://...
OPENAI_API_KEY=sk-...
TAVILY_API_KEY=tvly-...   # or FIRECRAWL_API_KEY if you switch providers

# Recommended
APIFY_TOKEN=...
BRANDFETCH_API_KEY=...
PHANTOMBUSTER_API_KEY=...
PHANTOMBUSTER_AGENT_ID=...
LINKEDIN_SESSION_COOKIE=...

# Optional integrations
HUNTER_API_KEY=...
BRANDFETCH_CLIENT_ID=...
NEWS_API_KEY=...
SALESFORCE_API_KEY=...
SALESFORCE_INSTANCE_URL=...
```

## Validation Checklist

- [ ] `pnpm build` (which runs `pnpm convex codegen`) succeeds locally.
- [ ] `convex/schema.ts` and `convex/_generated` committed after schema changes.
- [ ] Vercel project connected with required env vars for Production and Preview.
- [ ] Post-deploy smoke test completed (prospect creation, research stream, deletion/restore).
- [ ] Redis and Convex data verified.

Complete these steps and the app will be demo-ready on your own Vercel instance. Iterate on content, gather feedback, and redeploy as you refine the experience.
