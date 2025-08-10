import { CodeBlock } from "@/components/ai-elements/code-block";

export default function SalesHub() {
  const roadmap = `# Roadmap

- Left sidebar with prospects sorted by status (lead, reached out, contract sent, etc)
- CustomerDetail component that appears when salesperson clicks on prospect

\`\`\`typescript
interface CustomerDetail {
  fullName: string
  email: string
  companyWebsite: string
  technologyStack: {
    frontend: string[]
    backend: string[]
    infrastructure: string[]
  }
  recentNews: {
    date: string
    headline: string // The headline of the news or event
    summary: string // A 1-2 sentence summary of the event
    triggerType: "Funding" | "ProductLaunch" | "LeadershipChange" | "HiringSpike" | "Acquisition" | "Partnership"
  }
}
\`\`\`

## AI SDK Tools

### 1. getProfessionalSummary
Searches LinkedIn for the prospect's profile, scrapes and summarizes their role, responsibilities, and accomplishments.

**Output:**
\`\`\`typescript
z.object({
  currentTitle: z.string(),
  timeInRole: z.string(),
  keyResponsibilities: z.array(z.string()).describe("Inferred responsibilities from their profile description"),
  recentActivity: z.string().describe("Summary of recent posts or articles they've shared")
})
\`\`\`

### 2. findInternalConnections
Checks for warm connections through your team's network.

**Input:** prospectName, companyName

**Output:**
\`\`\`typescript
z.object({
  hasConnection: z.boolean(),
  connectionDetails: z.string().optional().describe("e.g., 'Your colleague, Jane Doe, is a 1st-degree connection.'")
})
\`\`\`

### 3. generateOutreachEmail
Combines multiple data points into a hyper-personalized outreach message.

**Input:** Output from getTechnologyStack, findRecentTriggers, and getProfessionalSummary

**Output:**
\`\`\`typescript
z.object({
  subjectLine: z.string(),
  emailBody: z.string()
})
\`\`\`

### 4. createTalkingPoints
Generates actionable talking points for sales calls.

**Input:** All gathered data about the company and prospect

**Output:**
\`\`\`typescript
z.object({
  talkingPoints: z.array(z.object({
    category: z.enum(["Rapport", "PainPoint", "Solution", "Competitor"]),
    point: z.string().describe("The concise talking point for the salesperson.")
  }))
})
\`\`\`

Example: { category: "PainPoint", point: "Ask them how they're handling CI/CD costs, as their job board mentions extensive use of GitHub Actions on self-hosted runners." }`;

  return (
    <div className="min-h-screen p-8">
      <div className="flex items-center justify-center min-h-screen">
        <CodeBlock code={roadmap} language="markdown" className="max-w-6xl" />
      </div>
    </div>
  );
}
