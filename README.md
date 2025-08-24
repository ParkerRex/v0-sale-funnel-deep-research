# Deep Research Funnel

**Deep Research Funnel** is an AI-powered B2B sales intelligence platform that automates prospect research and generates personalized outreach materials. The application helps sales teams conduct comprehensive prospect research, generate personalized emails, and create actionable talking points for sales conversations.

## 📋 Changelog

### 🎯 **v2.3.0** - Prospect Deletion System *(Latest)*
- ✅ **Safe Prospect Deletion**: Comprehensive deletion system with soft delete, confirmation dialogs, and cascade handling
- ✅ **Bulk Deletion Operations**: Select and delete multiple prospects at once with safety limits (max 50)
- ✅ **Recently Deleted View**: Dedicated interface for viewing and restoring soft-deleted prospects within 30 days
- ✅ **Type-to-Confirm Safety**: Double confirmation requiring users to type prospect name or "DELETE" to prevent accidents
- ✅ **Hard Delete for Admins**: Permanent deletion option with stronger warnings and impact previews
- ✅ **Restore Functionality**: One-click restore for accidentally deleted prospects with full data recovery
- ✅ **Audit Trail**: Track who deleted prospects and when for accountability and compliance

### 🎯 **v2.2.0** - Prospect Information Editing System
- ✅ **Comprehensive Prospect Editing**: Full-featured modal for editing prospect information with validation
- ✅ **Extended Database Schema**: Added 12+ new fields including job title, phone, LinkedIn URL, company size, industry, location, lead scoring, and tags
- ✅ **Smart Form Validation**: Zod-based validation with proper error handling and user feedback
- ✅ **Real-time Updates**: Automatic cache invalidation and UI updates after prospect edits
- ✅ **Enhanced Search**: Improved prospect search to include job title and industry fields
- ✅ **Lead Management**: Lead scoring (0-100), source tracking, and flexible tagging system
- ✅ **Research Status Tracking**: Database-level research status with proper indexing

### 🎯 **v2.1.0** - Enhanced Research UI & Status Tracking
- ✅ **Real-time Research Status Indicators**: Added progress chips showing AI agent status (LinkedIn, Connections, Outreach, Talking Points)
- ✅ **Enhanced Streaming UI**: Comprehensive research progress visualization with timestamps and completion percentages
- ✅ **Completed Research Display**: New component to fetch and display finished research results with proper formatting
- ✅ **Error Handling & Recovery**: Manual research trigger, error states, and retry mechanisms with toast notifications
- ✅ **Research Status Provider**: Global state management for tracking research progress across all prospects
- ✅ **Improved Artifact Rendering**: Enhanced research report display with streaming indicators and prose styling
- ✅ **Left Sidebar Indicators**: Compact research status chips in prospect list showing active/completed research

### 🚀 **v2.0.0** - Automatic AI Agent Triggering System
- ✅ **Fixed Critical Bug**: AI agents now automatically trigger when new prospects sign up
- ✅ **Background Processing**: Research starts immediately after prospect creation without manual intervention
- ✅ **Fire-and-Forget Architecture**: Prospect creation doesn't wait for research completion
- ✅ **Real-time Research Streaming Infrastructure**: Server-Sent Events for live updates
- ✅ **Broadcasting System**: `broadcastResearchUpdate()` streams progress to all connected sales users
- ✅ **React Integration**: `useResearchStream()` hook and `ResearchStreamManager` component

### 📡 **API Endpoints**
- `POST /api/prospects` - Create new prospects with automatic research triggering
- `GET /api/prospects` - List prospects with search and pagination
- `GET /api/prospects/[id]` - Get individual prospect details
- `PATCH /api/prospects/[id]` - Update prospect information with validation
- `DELETE /api/prospects/[id]` - Soft/hard delete prospect with confirmation
- `POST /api/prospects/[id]/restore` - Restore soft-deleted prospect
- `DELETE /api/prospects/bulk` - Bulk delete multiple prospects (max 50)
- `GET /api/prospects/deleted` - List recently deleted prospects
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

app/sales/components/    # Sales-specific components
├── research-status-provider.tsx      # Global research state management
├── research-status-components.tsx    # Reusable status indicators
├── research-progress-visualization.tsx # Comprehensive progress display
├── completed-research-display.tsx    # Finished research results
└── manual-research-trigger.tsx       # Manual research controls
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
  updatedAt: timestamp
  // Extended prospect information
  jobTitle?: string
  phoneNumber?: string
  linkedInUrl?: string
  companySize?: string
  industry?: string
  location?: string
  // Research and sales tracking
  lastResearchedAt?: timestamp
  researchStatus: 'pending' | 'in_progress' | 'completed' | 'failed'
  leadSource?: string
  leadScore: number (0-100)
  tags: string[]
  notes?: string
  // Soft delete support
  deletedAt?: timestamp
  deletedBy?: string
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

### Enhanced Prospect Research Flow
1. **Prospect Creation**: User submits prospect information via contact form
2. **Database Storage**: Prospect record created/found in database
3. **Automatic Triggering**: Research automatically starts in background
4. **Parallel Processing**: Multiple AI agents run concurrently:
   - LinkedIn profile analysis
   - Internal connection search
   - Email generation
   - Talking points creation
5. **Real-time Streaming**: Progress updates broadcast to all connected sales users via Server-Sent Events
6. **Status Tracking**: Research progress displayed with agent-specific status indicators and completion percentages
7. **Artifact Generation**: Final research report streamed and stored for later access
8. **Error Recovery**: Manual research triggers available if automatic research fails

### AI Workflow Architecture
```
Prospect Signup → Database → Auto Research Trigger
                                      ↓
Research Agents (Parallel) → Background Processing → Real-time Streaming
                                      ↓
Sales Dashboard ← Server-Sent Events ← Broadcasting System
                                      ↓
Status Tracking → Progress Indicators → Completed Research Display
```

### Enhanced Streaming Architecture
- **Real-time Updates**: Server-Sent Events (SSE) for live AI responses and research progress
- **Broadcasting**: `broadcastResearchUpdate()` sends updates to all connected clients
- **Research Status Provider**: Global state management for tracking research progress across prospects
- **Data Stream Provider**: React context for managing streaming data and research updates
- **Artifact System**: Renders AI-generated content with enhanced research report formatting
- **Progress Visualization**: Real-time progress bars, agent status chips, and completion indicators
- **Error Handling**: Comprehensive error states with manual recovery options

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
- **Prospect Management**: Search, filter, and select prospects with research status indicators
- **Timeline View**: Interaction history and notes
- **Real-time Research Updates**: Live streaming of research progress with visual indicators
- **Research Progress Visualization**: Comprehensive progress tracking with agent-specific status
- **Completed Research Display**: Access to finished research reports with proper formatting
- **Manual Research Controls**: Ability to trigger research manually if automatic research fails
- **AI Chat Interface**: Natural language queries for research and generation

### Contact Form (`app/contact/`)
- **Multi-step Form**: Company → Name → Email collection
- **Smart Validation**: Email normalization and duplicate detection
- **🆕 Automatic Research**: Research triggers immediately after prospect creation

### AI Research System
- **Background Processing**: Research runs automatically without user intervention
- **Parallel Processing**: Multiple research tasks run concurrently (LinkedIn, Connections, Outreach, Talking Points)
- **Real-time Progress**: Live updates streamed to sales dashboard with visual progress indicators
- **Status Tracking**: Agent-specific progress tracking with completion percentages and timestamps
- **Error Handling**: Comprehensive error states with manual recovery and retry mechanisms
- **Result Storage**: Completed research stored and accessible for later viewing
- **Configurable Providers**: Support for different LinkedIn scraping services

## 🛣️ Roadmap & Up Next

### 🎯 **Next Priority: Research Session Dropdown**
- [ ] **Research Session Dropdown**: Add dropdown in sales chat to select/switch between different research sessions for a prospect
- [ ] **Session History**: Display list of previous research sessions with timestamps and status
- [ ] **Session Management**: Create, rename, and delete research sessions
- [ ] **Session-specific Chat**: Link chat conversations to specific research sessions
- [ ] **Session Artifacts**: Display artifacts associated with selected research session

### Immediate Priorities
- [x] ~~Client-side Artifact Display~~ ✅ **Completed in v2.1.0**
- [x] ~~Enhanced Streaming UI~~ ✅ **Completed in v2.1.0**
- [x] ~~Research Status Indicators~~ ✅ **Completed in v2.1.0**
- [x] ~~Error Handling UI~~ ✅ **Completed in v2.1.0**

### Planned Improvements

#### 🎯 **High Priority Sales Research Enhancements**
- [x] ~~**Prospect Information Editing System**~~ ✅ **Completed in v2.2.0**: Full prospect editing with extended schema, validation, and real-time updates
- [x] ~~**Prospect Deletion System**~~ ✅ **Completed in v2.3.0**: Safe deletion with soft delete, bulk operations, restore functionality, and audit trail
- [ ] **Enhanced Research Result Storage**: Move from in-memory storage to database storage with proper schema design for research results
- [ ] **Research Result Editing Capabilities**: Enable sales reps to edit and correct AI-generated research results when inaccurate or incomplete
- [ ] **Improved On-Demand Research Triggers**: Enhanced manual research system with better error handling, progress tracking, and user feedback

#### 🔧 **Core Platform Improvements**
- [ ] **Smart Customer Routing**: Intelligent routing based on company tier (Fortune 1000 vs Pro plan)
- [ ] **Enhanced Technology Stack Detection**: Improved company tech analysis
- [ ] **Advanced Trigger Event Monitoring**: Better detection of sales opportunities
- [ ] **LinkedIn Integration Options**: Multiple LinkedIn scraping providers
- [ ] **Sales Pipeline Analytics**: Advanced reporting and insights
- [ ] **Research Session Templates**: Pre-configured research templates for different use cases

### Technical Debt
- [x] ~~Event Naming Standardization~~ ✅ **Completed - standardized `data-researchUpdate` events**
- [ ] **Deep Research Module**: Fix or exclude deep research components causing build issues
- [x] ~~Progress UI Components~~ ✅ **Completed - comprehensive research progress components**

## 🔒 Security & Performance

### Security Features
- **Content Security Policy**: Configured in `next.config.ts`
- **Input Validation**: Zod schemas for all API inputs
- **Email Normalization**: Prevents duplicate prospects
- **Error Boundaries**: Global error handling

### Performance Optimizations
- **Background Processing**: Non-blocking research execution
- **Real-time Streaming**: Efficient Server-Sent Events with connection management
- **Parallel Processing**: Concurrent research tasks with agent-specific tracking
- **State Management**: Optimized React context providers for research status
- **Caching**: Redis for chat storage and research result caching
- **Database Indexing**: Optimized queries with proper indexes

## 📊 Current Status

### ✅ Working Features
- Core prospect research pipeline with automatic triggering
- AI tools integration with comprehensive streaming
- Database schema and API routes
- Automatic AI agent triggering on prospect creation
- Real-time research streaming with Server-Sent Events
- Background research processing with parallel agents
- Real-time research status indicators and progress visualization
- Completed research display with proper formatting
- Error handling and manual research recovery
- Research status tracking across all prospects
- Comprehensive prospect information editing with extended schema
- Lead scoring, tagging, and source tracking
- Enhanced search across job titles and industries
- Real-time UI updates with automatic cache invalidation
- **NEW**: Safe prospect deletion with soft delete and restore capabilities
- **NEW**: Bulk deletion operations with confirmation safeguards
- **NEW**: Recently deleted view with 30-day recovery window
- **NEW**: Type-to-confirm deletion safety and audit trail tracking

### ⚠️ Known Issues
- Some research agents may timeout on complex queries
- Deep research module excluded from build (tsconfig)
- Research session management needs enhancement (next priority)

---

This application represents a sophisticated AI-powered sales tool that combines modern web technologies with advanced AI capabilities to automate and enhance B2B sales processes.
