good
- `api/chat/route.ts` uses stopWhen on prospectResearch returning format === 'prospect_report'.
- `api/prospects/route.ts` - validates body, normalizes email, and returns 409 on unique violation
- `ai/tools/prospect-research.ts` - streams artifact events & returns prospect_report`
- `sales/layout.tsx` - has sidebarprovider, datastreamprovider, artifact provider, 
- `sales/components/sales-chat.tsx` posts to `api/chat`, parses sse, feeds datastreamprovider and datastreamhandler
- `DataStreamHandler` forwards events to the text artifact which appends `data-textDelta` - `artifacts/text/client.tsx`
- `db/schema` adds prospect, Chat.prospectId; checks for prospects & sessions
- `util/chat-store.ts` uses Vercel KV

not good
- `prospect-researcher` and tools emit non-standard prog updates
- not properly wired to orchestrator
- company deep research files still around, causes build fails 
- `app-left-sidebar` needs to call `listProspects()` 
todo:
Standardize event names in lib/ai/tools/prospect-researcher.ts:
Replace all type: "data-prospectUpdate" with type: "data-researchUpdate".
Prefer streamed artifact content in components/artifact.tsx:
Use const artifactContent = streamedArtifact.content || artifactOutput?.content;
For tool-prospectResearch branch, avoid JSON.stringify; rely on the streamed Markdown content.
Exclude deep research (if you’re not ready to support it) to avoid build surprises:
Add to tsconfig.json: "exclude": ["node_modules", "lib/ai/tools/deep-research/**"]
Alternatively, ensure deep-research compiles cleanly.
Optional: Show progress chips in Sales
Add minimal handling for data-researchUpdate in a small status list component that subscribes to useDataStream() and renders the updates.

--- 

## Smart Customer Routing System
- [ ] Implement intelligent routing based on customer quality/tier
  - [ ] If Fortune 1000 company → Deploy full toolset
  - [ ] If not Fortune 1000 → Route to Pro plan
- [ ] Trigger API calls on each "Next" button click

## Sales Intelligence Tool Implementation

### 🏢 Company Intelligence Tools

#### 1. `getTechnologyStack`
- [ ] **Purpose:** Discover target company's tech infrastructure for precise positioning
- [ ] **Implementation Details:**
  - [ ] Create scraper for company careers/jobs pages
  - [ ] Extract technical keywords (AWS, Kubernetes, React, Go, Terraform)
  - [ ] Scrape engineering blog for technology mentions
  - [ ] Integrate BuiltWith or Wappalyzer API for front-end tech detection
  - [ ] Analyze GitHub repositories using `specfy/stack-analyser` if org found

**Input Schema:**
```typescript
{
  companyName: string
  companyWebsite: string
}
```

**Output Schema:**
```typescript
z.object({
  frontend: z.array(z.string()).describe("Front-end frameworks, libraries, and CDNs"),
  backend: z.array(z.string()).describe("Backend languages, frameworks, and databases"),
  infrastructure: z.array(z.string()).describe("Cloud providers, CI/CD, IaC, and containerization tools")
})
```

#### 2. `findRecentTriggers`
- [ ] **Purpose:** Identify compelling events that make outreach timely and relevant
- [ ] **Implementation Details:**
  - [ ] Integrate NewsAPI for recent company news (last 3-6 months)
  - [ ] Scrape company press releases page
  - [ ] Monitor financial news sites for relevant events
  - [ ] Categorize triggers by type for better prioritization

**Input Schema:**
```typescript
{
  companyName: string
}
```

**Output Schema:**
```typescript
z.object({
  triggers: z.array(z.object({
    date: z.string(),
    headline: z.string().describe("The headline of the news or event"),
    summary: z.string().describe("A 1-2 sentence summary of the event"),
    triggerType: z.enum(["Funding", "ProductLaunch", "LeadershipChange", "HiringSpike", "Acquisition", "Partnership"])
  }))
})
```

#### 3. `identifyPainPointHypothesis`
- [ ] **Purpose:** Generate intelligent hypotheses about infrastructure challenges based on tech stack
- [ ] **Implementation Details:**
  - [ ] Pure LLM call using generateObject
  - [ ] Feed technology stack data from `getTechnologyStack`
  - [ ] Generate 3 likely pain points per company
  - [ ] Map each pain point to our solution capabilities

**Sample Prompt:**
```typescript
`Given this technology stack: ${techStack}. 
What are 3 likely infrastructure-related pain points this company faces 
regarding scalability, cost-management, or security? 
For example, if they use Heroku, a pain point could be cost at scale.`
```

**Output Schema:**
```typescript
z.object({
  hypotheses: z.array(z.object({
    observedTech: z.string().describe("The technology that leads to the hypothesis"),
    potentialPainPoint: z.string().describe("The likely business or technical challenge"),
    ourSolutionHook: z.string().describe("How our product can be framed as a solution")
  }))
})
```

### 🧑‍💼 Prospect Intelligence Tools

#### 1. `getProfessionalSummary`
- [ ] **Purpose:** Deep research on individual prospect for personalized approach
- [ ] **Implementation Details:**
  - [ ] LinkedIn profile scraper/API integration
  - [ ] Extract current role and time in position
  - [ ] Identify key accomplishments (keywords: "scaled", "launched", "managed", "reduced costs")
  - [ ] Analyze recent posts/articles for current priorities

**Input Schema:**
```typescript
{
  fullName: string
  companyName: string
}
```

**Output Schema:**
```typescript
z.object({
  currentTitle: z.string(),
  timeInRole: z.string(),
  keyResponsibilities: z.array(z.string()).describe("Inferred responsibilities from their profile description"),
  recentActivity: z.string().describe("Summary of recent posts or articles they've shared")
})
```

#### 2. `findInternalConnections`
- [ ] **Purpose:** Identify warm intro opportunities through existing network
- [ ] **Implementation Details:**
  - [ ] Query internal CRM for previous touchpoints with company
  - [ ] Check team's LinkedIn connections (CSV or API)
  - [ ] Identify mutual connections for warm intros
  - [ ] Surface previous successful deals with similar companies

**Input Schema:**
```typescript
{
  prospectName: string
  companyName: string
}
```

**Output Schema:**
```typescript
z.object({
  hasConnection: z.boolean(),
  connectionDetails: z.string().optional().describe("e.g., 'Your colleague, Jane Doe, is a 1st-degree connection.'")
})
```

### ✍️ Action-Oriented & Generative Tools

#### 1. `generateOutreachEmail`
- [ ] **Purpose:** Create hyper-personalized outreach messages combining all intelligence
- [ ] **Implementation Details:**
  - [ ] Aggregate data from all intelligence tools
  - [ ] Use sophisticated LLM prompt engineering
  - [ ] Keep emails under 150 words
  - [ ] Include clear, low-friction CTA
  - [ ] A/B test different templates

**Input Requirements:**
- Output from `getTechnologyStack`
- Output from `findRecentTriggers`
- Output from `getProfessionalSummary`

**Sample Prompt:**
```typescript
`You are a world-class B2B salesperson selling infrastructure. 
Draft a brief, compelling outreach email to ${prospectName}, who is a ${prospectTitle}. 
Reference the recent trigger event: ${triggerHeadline}. 
Connect it to the potential pain point: ${painPointHypothesis}. 
Keep it under 150 words and end with a clear, low-friction call to action.`
```

**Output Schema:**
```typescript
z.object({
  subjectLine: z.string(),
  emailBody: z.string()
})
```

#### 2. `createTalkingPoints`
- [ ] **Purpose:** Generate strategic conversation points for sales calls
- [ ] **Implementation Details:**
  - [ ] Synthesize all gathered intelligence
  - [ ] Categorize by conversation phase
  - [ ] Include specific questions to ask
  - [ ] Provide competitive positioning points

**Output Schema:**
```typescript
z.object({
  talkingPoints: z.array(z.object({
    category: z.enum(["Rapport", "PainPoint", "Solution", "Competitor"]),
    point: z.string().describe("The concise talking point for the salesperson.")
  }))
})
```

**Example Output:**
```typescript
{ 
  category: "PainPoint", 
  point: "Ask them how they're handling CI/CD costs, as their job board mentions extensive use of GitHub Actions on self-hosted runners." 
}
```

## Implementation Workflow

### Architecture in `app/features/sales-lobby/`

1. **Form Submission Flow**
   - [ ] User submits prospect information
   - [ ] Trigger server action in `action.ts`

2. **Main Agent Conductor**
   - [ ] Create orchestration agent that manages tool calls
   - [ ] Implement parallel execution for independent tools
   - [ ] Handle error recovery and fallbacks

3. **Parallel Tool Execution**
   - [ ] Run intelligence gathering tools simultaneously:
     - `getTechnologyStack`
     - `findRecentTriggers`
     - `getProfessionalSummary`
   - [ ] Implement timeout handling (max 10 seconds per tool)

4. **Data Aggregation Layer**
   - [ ] Collect structured JSON from all tools
   - [ ] Validate and normalize data
   - [ ] Handle partial failures gracefully

5. **Synthesis Phase**
   - [ ] Feed aggregated data to action-oriented tools:
     - `generateOutreachEmail`
     - `createTalkingPoints`
   - [ ] Stream results back to client

6. **UI Rendering**
   - [ ] Stream updates using Vercel AI SDK streaming
   - [ ] Render with Shadcn/UI components:
     - `Card` for each intelligence section
     - `Accordion` for expandable details
     - `Alert` for important insights
   - [ ] Add copy-to-clipboard for generated content

## Technical Requirements

### Dependencies to Install
```bash
pnpm add @vercel/ai zod specfy/stack-analyser
```

### Environment Variables Needed
```env
NEWS_API_KEY=
LINKEDIN_API_KEY=
BUILTWITH_API_KEY=
OPENAI_API_KEY=
```

### Error Handling
- [ ] Implement graceful degradation if tools fail
- [ ] Provide fallback responses for each tool
- [ ] Log failures for monitoring
- [ ] Show partial results if some tools succeed 

