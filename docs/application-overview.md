# Deep Research Funnel - Application Overview

> **Note**: This document has been consolidated into the main [README.md](../README.md) file. Please refer to the README for the most up-to-date and comprehensive documentation.

## Purpose & Core Functionality

**Deep Research Funnel** is an AI-powered B2B sales intelligence platform that automates prospect research and generates personalized outreach materials. The application helps sales teams conduct comprehensive prospect research, generate personalized emails, and create actionable talking points for sales conversations.

### Primary Use Cases
- **Prospect Research**: Automated LinkedIn profile analysis and professional background research
- **Sales Intelligence**: Company technology stack analysis and recent trigger event detection
- **Outreach Generation**: AI-generated personalized emails and talking points
- **Sales Pipeline Management**: Prospect tracking with interaction timelines and notes

## Technical Architecture

### Framework & Core Technologies
- **Frontend**: Next.js 15.4.6 with React 19.1.0
- **Styling**: Tailwind CSS with shadcn/ui components
- **Database**: Convex serverless database
- **AI Integration**: Vercel AI SDK with OpenAI GPT-4o models
- **Caching**: Vercel KV (Redis) for chat storage
- **Deployment**: Vercel platform

### Key Dependencies
- **AI/ML**: `@ai-sdk/openai`, `@ai-sdk/anthropic`, `ai` (Vercel AI SDK)
- **Database**: `convex`
- **UI Components**: `@radix-ui/*` components, `lucide-react` icons
- **Forms**: `react-hook-form`, `@hookform/resolvers`
- **State Management**: React Context + `@tanstack/react-query`

## Application Structure

### Directory Organization
```
app/
├── api/                    # API routes
│   ├── chat/              # AI chat endpoints
│   ├── prospects/         # Prospect CRUD operations
│   └── research-sessions/ # Research session management
├── contact/               # Lead capture forms
├── sales/                 # Main sales dashboard
│   ├── components/        # Sales-specific UI components
│   ├── research/          # Research session pages
│   └── layout.tsx         # Sales layout with sidebars
├── page.tsx              # Landing/dashboard page
└── layout.tsx            # Root layout

lib/
├── ai/                   # AI integration layer
│   ├── tools/           # AI tools and agents
│   └── types.ts         # AI-related types
├── db/                  # Data access layer
│   ├── schema.ts        # Shared data contracts
│   └── queries.ts       # Convex query wrappers
└── artifacts/           # AI artifact system

components/
├── ai-elements/         # AI chat UI components
├── ui/                  # shadcn/ui components
├── artifact.tsx        # AI artifact renderer
└── data-stream-*.tsx    # Real-time data streaming
```

### Core Data Models

#### Database Schema (Convex)
```typescript
// Primary entities
Prospect {
  id: string; // Convex document id
  fullName: string;
  companyName: string;
  workEmail: string;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
  jobTitle?: string | null;
  phoneNumber?: string | null;
  linkedInUrl?: string | null;
  companySize?: string | null;
  industry?: string | null;
  location?: string | null;
  lastResearchedAt?: string | null;
  researchStatus: 'pending' | 'in_progress' | 'completed' | 'failed';
  leadSource?: string | null;
  leadScore?: number | null;
  tags: string[];
  notes?: string | null;
  deletedAt?: string | null;
  deletedBy?: string | null;
}
```

## AI Integration Architecture

### AI Tools System
The application uses a sophisticated AI tools system built on Vercel AI SDK:

#### Core AI Tools
1. **prospectResearch**: Main orchestration tool that coordinates multiple research agents
2. **intentClassifier**: Routes user queries to appropriate tools

#### Research Agents
Located in `lib/ai/tools/agents/`:
- **LinkedInAgent**: Scrapes and analyzes LinkedIn profiles
- **OutreachAgent**: Generates personalized emails
- **TalkingPointsAgent**: Creates sales conversation points
- **ConnectionsAgent**: Finds internal network connections

#### AI Workflow
```
User Input → Chat API → AI Tools → Research Agents → Streaming Response
                ↓
         Data Stream Provider → Artifact System → UI Updates
```

### Streaming Architecture
- **Real-time Updates**: Uses Server-Sent Events (SSE) for live AI responses
- **Data Stream Provider**: React context for managing streaming data
- **Artifact System**: Renders AI-generated content (reports, emails, etc.)

## Key Features & Components

### Sales Dashboard (`app/sales/`)
- **Dual Sidebar Layout**: Left sidebar for prospects, right sidebar for AI chat
- **Prospect Management**: Search, filter, and select prospects
- **Timeline View**: Interaction history and notes
- **AI Chat Interface**: Natural language queries for research and generation

### Contact Form (`app/contact/`)
- **Multi-step Form**: Company → Name → Email collection
- **Smart Validation**: Email normalization and duplicate detection
- **Lead Routing**: Automatic prospect creation in database

### AI Research System
- **Parallel Processing**: Multiple research tasks run concurrently
- **Configurable Providers**: Support for different LinkedIn scraping services
- **Error Handling**: Graceful degradation when tools fail
- **Progress Tracking**: Real-time updates on research progress

## Data Flow

### Prospect Research Flow
1. User submits prospect information via contact form
2. Prospect record created/found in database
3. AI research tool triggered with prospect data
4. Multiple agents run in parallel:
   - LinkedIn profile analysis
   - Internal connection search
   - Email generation
   - Talking points creation
5. Results streamed back to UI via artifacts
6. Final report saved and displayed

### Chat Integration
- Chat sessions linked to specific prospects
- AI context includes prospect information
- Tool selection based on user intent
- Conversation history stored in Redis (Vercel KV)

## Configuration & Environment

### Required Environment Variables
```env
# Convex backend
CONVEX_URL=

# AI Models
OPENAI_API_KEY=

# Optional integrations
APIFY_API_KEY=           # LinkedIn scraping
PHANTOMBUSTER_API_KEY=   # Alternative LinkedIn scraping
NEWS_API_KEY=            # Company news/triggers
BUILTWITH_API_KEY=       # Technology stack detection

# Vercel KV (Redis)
KV_URL=
KV_REST_API_URL=
KV_REST_API_TOKEN=
```

### Build & Development
```bash
# Development
pnpm dev

# Convex code generation
pnpm convex codegen

# Production build
pnpm build
```

## Security & Performance

### Security Features
- **Content Security Policy**: Configured in `next.config.ts`
- **Input Validation**: Zod schemas for all API inputs
- **Email Normalization**: Prevents duplicate prospects
- **Error Boundaries**: Global error handling

### Performance Optimizations
- **Streaming Responses**: Real-time AI output
- **Parallel Processing**: Concurrent research tasks
- **Caching**: Redis for chat storage
- **Database Indexing**: Optimized queries with proper indexes

## Development Notes

### Current Status (from README.md)
- ✅ Core prospect research pipeline working
- ✅ AI tools integration with streaming
- ✅ Database schema and API routes
- ⚠️ Some event naming inconsistencies need standardization
- ⚠️ Deep research module may cause build issues (excluded in tsconfig)

### Future Enhancements
- Smart customer routing based on company tier
- Enhanced technology stack detection
- Advanced trigger event monitoring
- Improved LinkedIn integration options
- Sales pipeline analytics

This application represents a sophisticated AI-powered sales tool that combines modern web technologies with advanced AI capabilities to automate and enhance B2B sales processes.
