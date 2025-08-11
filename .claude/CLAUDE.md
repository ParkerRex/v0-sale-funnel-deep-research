# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 15 sales funnel application with TypeScript, focused on B2B sales prospect research and outreach automation. The project uses Vercel AI SDK for streaming AI responses, Drizzle ORM with PostgreSQL, and shadcn/ui components.

## Development Commands

```bash
# Development
pnpm dev                 # Start development server with turbopack

# Database
pnpm db:generate        # Generate Drizzle migrations
pnpm db:migrate         # Run database migrations
pnpm db:studio          # Open Drizzle Studio UI
pnpm db:push           # Push schema changes to database

# Build & Production
pnpm build             # Run migrations + build (tsx lib/db/migrate && next build)
pnpm start             # Start production server

# Code Quality
pnpm lint              # Run Biome checks
pnpm lint:fix          # Fix linting issues
pnpm format            # Format code with Biome
pnpm check             # Run all Biome checks with fixes

# Maintenance
pnpm bump-deps         # Update all dependencies
pnpm bump-ui           # Update shadcn/ui components
```

## Architecture & Key Components

### Core Flow
1. **Prospect Entry**: `/api/prospects/route.ts` - Creates/finds prospects, validates emails, handles unique constraints
2. **Sales Chat**: `/app/sales/components/sales-chat.tsx` - Posts to `/api/chat`, handles SSE streaming
3. **AI Tools**: `/lib/ai/tools/prospect-research.ts` - Main research orchestrator that streams artifacts
4. **Data Streaming**: Uses Vercel AI SDK's `dataStream` for real-time updates to UI components

### Database Schema
- **prospect**: Stores prospect info (fullName, companyName, workEmail with unique constraint)
- **chat**: Links to prospects via `prospectId`, tracks conversations
- **message**: Stores chat messages with attachments and annotations
- **user**: User accounts with credits system

### AI Tools System
- **prospect-research**: Main tool that orchestrates LinkedIn research, email generation, and talking points
- **prospect-researcher**: Runs parallel agents for comprehensive research
- Event streaming: `data-researchUpdate` for progress, `data-textDelta` for content

### State Management
- Chat storage: Vercel KV (`/util/chat-store.ts`)
- Artifact streaming: DataStreamProvider + DataStreamHandler pattern
- Text artifacts: Append content via `data-textDelta` events

## Important Configuration

### Environment Variables Required
```bash
POSTGRES_URL=           # PostgreSQL connection string
OPENAI_API_KEY=         # OpenAI API for AI features
KV_URL=                 # Vercel KV for chat storage
KV_REST_API_URL=        
KV_REST_API_TOKEN=      
FIRECRAWL_API_KEY=      # Web scraping (optional)
TAVILY_API_KEY=         # Web search (optional)
```

### TypeScript Configuration
- Strict mode enabled with `strictNullChecks`
- Path alias: `@/*` maps to project root
- Excludes `lib/ai/tools/deep-research/**` to prevent build issues

### Code Style (Biome)
- 2 spaces indentation
- Semicolons required
- Trailing commas enforced
- Arrow function parentheses always required
- Use `pnpm check` for auto-fixes

## Current Known Issues

1. **Deep research files** cause build failures - excluded in tsconfig.json
2. **Event naming**: Some tools emit non-standard `data-prospectUpdate` instead of `data-researchUpdate`
3. **app-left-sidebar** needs to call `listProspects()` for proper prospect listing
4. **Streaming artifacts**: Prefer `streamedArtifact.content` over `artifactOutput?.content` in components

## Key Implementation Notes

- Always use `pnpm` (not npm or bun)
- TypeScript required for all code
- Biome for linting/formatting (not ESLint/Prettier)
- Stream AI responses using Vercel AI SDK patterns
- Handle unique constraint violations (409) for duplicate emails
- Normalize emails to lowercase before storage