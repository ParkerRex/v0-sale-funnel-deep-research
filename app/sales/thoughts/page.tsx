import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function SalesPageThoughts() {
  const aiTools = [
    {
      name: "getProfessionalSummary",
      description:
        "Searches LinkedIn for the prospect's profile, scrapes and summarizes their role, responsibilities, and accomplishments.",
      input: "prospectName, companyName",
      output: "currentTitle, timeInRole, keyResponsibilities[], recentActivity",
    },
    {
      name: "findInternalConnections",
      description: "Checks for warm connections through your team's network.",
      input: "prospectName, companyName",
      output: "hasConnection, connectionDetails",
    },
    {
      name: "generateOutreachEmail",
      description:
        "Combines multiple data points into a hyper-personalized outreach message.",
      input:
        "Output from getTechnologyStack, findRecentTriggers, and getProfessionalSummary",
      output: "subjectLine, emailBody",
    },
    {
      name: "createTalkingPoints",
      description: "Generates actionable talking points for sales calls.",
      input: "All gathered data about the company and prospect",
      output:
        "talkingPoints[] with categories (Rapport, PainPoint, Solution, Competitor)",
    },
  ];

  return (
    <div className="min-h-screen p-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <h1 className="mb-4 font-bold text-3xl">Sales Hub Roadmap</h1>

          <div className="space-y-6">
            <section>
              <h2 className="mb-3 font-semibold text-xl">Core Features</h2>
              <ul className="list-inside list-disc space-y-2 text-muted-foreground">
                <li>
                  Left sidebar with prospects sorted by status (lead, reached
                  out, contract sent, etc)
                </li>
                <li>
                  CustomerDetail component that appears when salesperson clicks
                  on prospect
                </li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 font-semibold text-xl">
                CustomerDetail Interface
              </h2>
              <div className="rounded-lg bg-muted/30 p-4">
                <code className="text-sm">
                  <div>fullName: string</div>
                  <div>email: string</div>
                  <div>companyWebsite: string</div>
                  <div>technologyStack: &#123;</div>
                  <div className="ml-4">frontend: string[]</div>
                  <div className="ml-4">backend: string[]</div>
                  <div className="ml-4">infrastructure: string[]</div>
                  <div>&#125;</div>
                  <div>recentNews: &#123;</div>
                  <div className="ml-4">date: string</div>
                  <div className="ml-4">headline: string</div>
                  <div className="ml-4">summary: string</div>
                  <div className="ml-4">
                    triggerType: "Funding" | "ProductLaunch" |
                    "LeadershipChange" | "HiringSpike" | "Acquisition" |
                    "Partnership"
                  </div>
                  <div>&#125;</div>
                </code>
              </div>
            </section>

            <section>
              <h2 className="mb-3 font-semibold text-xl">AI SDK Tools</h2>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tool Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Input</TableHead>
                    <TableHead>Output</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {aiTools.map((tool) => (
                    <TableRow key={tool.name}>
                      <TableCell className="font-mono text-sm">
                        {tool.name}
                      </TableCell>
                      <TableCell>{tool.description}</TableCell>
                      <TableCell className="text-sm">{tool.input}</TableCell>
                      <TableCell className="text-sm">{tool.output}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
