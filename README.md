# Deep Research Funnel

**Deep Research Funnel** is an AI-powered B2B sales intelligence platform that automates prospect research and generates personalized outreach materials. The application helps sales teams conduct comprehensive prospect research, generate personalized emails, and create actionable talking points for sales conversations.

## 🚀 Recent Updates (Latest Changes)

### ✅ Automatic AI Agent Triggering System
- **Fixed Critical Bug**: AI agents now automatically trigger when new prospects sign up
- **Background Processing**: Research starts immediately after prospect creation without manual intervention
- **Fire-and-Forget Architecture**: Prospect creation doesn't wait for research completion

### ✅ Real-time Research Streaming Infrastructure  
- **Server-Sent Events**: New `/api/prospects/research/stream` endpoint for live updates
- **Broadcasting System**: `broadcastResearchUpdate()` streams progress to all connected sales users
- **React Integration**: `useResearchStream()` hook and `ResearchStreamManager` component

### ✅ Enhanced End-to-End Flow
**Before**: Prospect Signup → Manual Research Request → AI Processing → Results
**Now**: Prospect Signup → **Automatic AI Triggering** → **Real-time Streaming** → Sales Dashboard

### ✅ New API Endpoints
- `POST /api/prospects/research` - Trigger background research for prospects
- `GET /api/prospects/research/stream` - Server-Sent Events for real-time updates
- `GET /api/prospects/research?prospectId=<id>` - Check research status

## 🎯 Core Features

### Primary Use Cases
- **Prospect Research**: Automated LinkedIn profile analysis and professional background research
- **Sales Intelligence**: Company technology stack analysis and recent trigger event detection
- **Outreach Generation**: AI-generated personalized emails and talking points
- **Sales Pipeline Management**: Prospect tracking with interaction timelines and notes

### AI Research Agents
- **LinkedInAgent**: Scrapes and analyzes LinkedIn profiles for professional summaries
- **OutreachAgent**: Generates personalized emails based on research data
- **TalkingPointsAgent**: Creates categorized sales conversation points
- **ConnectionsAgent**: Finds internal network connections for warm introductions

## 🏗️ Technical Architecture

### Framework & Core Technologies
- **Frontend**: Next.js 15.4.6 with React 19.1.0
- **Styling**: Tailwind CSS with shadcn/ui components
- **Database**: PostgreSQL with Drizzle ORM
- **AI Integration**: Vercel AI SDK with OpenAI GPT-4o models
- **Caching**: Vercel KV (Redis) for chat storage
- **Deployment**: Vercel platform

### Key Dependencies
- **AI/ML**: `@ai-sdk/openai`, `@ai-sdk/anthropic`, `ai` (Vercel AI SDK)
- **Database**: `drizzle-orm`, `@vercel/postgres`
- **UI Components**: `@radix-ui/*` components, `lucide-react` icons
- **Forms**: `react-hook-form`, `@hookform/resolvers`
- **State Management**: React Context + `@tanstack/react-query`

### Application Structure
```
app/
├── api/                    # API routes
│   ├── chat/              # AI chat endpoints
│   ├── prospects/         # Prospect CRUD operations
│   │   └── research/      # Background research system
│   └── research-sessions/ # Research session management
├── contact/               # Lead capture forms
├── sales/                 # Main sales dashboard
│   ├── components/        # Sales-specific UI components
│   ├── hooks/            # Custom React hooks (useResearchStream)
│   └── layout.tsx        # Sales layout with sidebars
└── page.tsx              # Landing/dashboard page

lib/
├── ai/                   # AI integration layer
│   ├── tools/           # AI tools and research agents
│   └── types.ts         # AI-related types
├── db/                  # Database layer
│   ├── schema.ts        # Drizzle schema definitions
│   └── queries.ts       # Database queries
└── artifacts/           # AI artifact system

components/
├── ai-elements/         # AI chat UI components
├── ui/                  # shadcn/ui components
├── artifact.tsx        # AI artifact renderer
└── data-stream-*.tsx    # Real-time data streaming
```

### Core Data Models
```typescript
// Primary entities
Prospect {
  id: uuid (PK)
  fullName: string
  companyName: string
  workEmail: string (unique)
  createdAt: timestamp
}

Chat {
  id: uuid (PK)
  title: string
  userId: uuid (FK)
  prospectId: uuid (FK) // Links chats to prospects
  visibility: 'public' | 'private'
  createdAt/updatedAt: timestamp
}
```

## 🔄 Data Flow & Architecture

### Updated Prospect Research Flow
1. **Prospect Creation**: User submits prospect information via contact form
2. **Database Storage**: Prospect record created/found in database
3. **🆕 Automatic Triggering**: Research automatically starts in background
4. **Parallel Processing**: Multiple AI agents run concurrently:
   - LinkedIn profile analysis
   - Internal connection search
   - Email generation
   - Talking points creation
5. **🆕 Real-time Streaming**: Progress updates broadcast to all connected sales users
6. **Artifact Generation**: Final research report streamed to sales dashboard

### AI Workflow Architecture
```
Prospect Signup → Database → Auto Research Trigger
                                      ↓
Research Agents (Parallel) → Background Processing → Real-time Streaming
                                      ↓
Sales Dashboard ← Server-Sent Events ← Broadcasting System
```

### Streaming Architecture
- **Real-time Updates**: Server-Sent Events (SSE) for live AI responses
- **Broadcasting**: `broadcastResearchUpdate()` sends updates to all connected clients
- **Data Stream Provider**: React context for managing streaming data
- **Artifact System**: Renders AI-generated content (reports, emails, etc.)

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and pnpm
- PostgreSQL database
- OpenAI API key

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd deep-research-funnel

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your configuration

# Set up database
pnpm db:migrate

# Start development server
pnpm dev
```

### Required Environment Variables
```env
# Database
POSTGRES_URL=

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

### Development Commands
```bash
pnpm dev              # Start development server
pnpm build            # Build for production
pnpm db:generate      # Generate database migrations
pnpm db:migrate       # Run database migrations
pnpm db:studio        # Open Drizzle Studio
```

## 🎯 Key Components

### Sales Dashboard (`app/sales/`)
- **Dual Sidebar Layout**: Left sidebar for prospects, right sidebar for AI chat
- **Prospect Management**: Search, filter, and select prospects
- **Timeline View**: Interaction history and notes
- **🆕 Real-time Research Updates**: Live streaming of research progress
- **AI Chat Interface**: Natural language queries for research and generation

### Contact Form (`app/contact/`)
- **Multi-step Form**: Company → Name → Email collection
- **Smart Validation**: Email normalization and duplicate detection
- **🆕 Automatic Research**: Research triggers immediately after prospect creation

### AI Research System
- **🆕 Background Processing**: Research runs automatically without user intervention
- **Parallel Processing**: Multiple research tasks run concurrently
- **🆕 Real-time Progress**: Live updates streamed to sales dashboard
- **Configurable Providers**: Support for different LinkedIn scraping services
- **Error Handling**: Graceful degradation when tools fail

## 🛣️ Roadmap & Up Next

### Immediate Priorities
- [ ] **Client-side Artifact Display**: Show research status and progress in sales dashboard UI
- [ ] **Enhanced Streaming UI**: Improve visualization of research artifacts in real-time
- [ ] **Research Status Indicators**: Add progress chips and status indicators in sales interface
- [ ] **Error Handling UI**: Better user feedback when research fails or times out

### Planned Improvements
- [ ] **Smart Customer Routing**: Intelligent routing based on company tier (Fortune 1000 vs Pro plan)
- [ ] **Enhanced Technology Stack Detection**: Improved company tech analysis
- [ ] **Advanced Trigger Event Monitoring**: Better detection of sales opportunities
- [ ] **LinkedIn Integration Options**: Multiple LinkedIn scraping providers
- [ ] **Sales Pipeline Analytics**: Advanced reporting and insights

### Technical Debt
- [ ] **Event Naming Standardization**: Standardize `data-researchUpdate` events
- [ ] **Deep Research Module**: Fix or exclude deep research components causing build issues
- [ ] **Progress UI Components**: Add research update handling in data stream components

## 🔒 Security & Performance

### Security Features
- **Content Security Policy**: Configured in `next.config.ts`
- **Input Validation**: Zod schemas for all API inputs
- **Email Normalization**: Prevents duplicate prospects
- **Error Boundaries**: Global error handling

### Performance Optimizations
- **🆕 Background Processing**: Non-blocking research execution
- **🆕 Real-time Streaming**: Efficient Server-Sent Events
- **Parallel Processing**: Concurrent research tasks
- **Caching**: Redis for chat storage
- **Database Indexing**: Optimized queries with proper indexes

## 📊 Current Status

### ✅ Working Features
- Core prospect research pipeline
- AI tools integration with streaming
- Database schema and API routes
- 🆕 Automatic AI agent triggering
- 🆕 Real-time research streaming
- 🆕 Background research processing

### ⚠️ Known Issues
- Some research agents may timeout on complex queries
- Client-side artifact display needs improvement
- Deep research module excluded from build (tsconfig)

---

This application represents a sophisticated AI-powered sales tool that combines modern web technologies with advanced AI capabilities to automate and enhance B2B sales processes.
