import Footer from "@/components/footer";
import Header from "@/components/header";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function Page() {
  const workLogItems = [
    {
      phase: "Research",
      tasks: [
        "Study existing funnel",
        "Look at funnel I like",
        "Research job description of the sales engineer",
        "Kick off search on Reddit and X for top complaints",
        "Ideate on how to leverage them",
      ],
    },
    {
      phase: "Prototype",
      tasks: [
        "Put together Figma board",
        "Found a project G liked",
        "Spoke to that dev",
        "Figured out inexpensive enrichment wins",
        "Pulled down Hayden's project",
        "Matched style",
      ],
    },
    {
      phase: "Dev",
      tasks: [],
    },
  ];

  const productAuditItems = [
    { issue: "Existing funnel hard to find", severity: "High" },
    { issue: "2 separate submissions, no outreach", severity: "High" },
    { issue: "Contact forms suck", severity: "Critical" },
  ];

  const formImprovements = [
    {
      category: "Lead Qualification",
      items: [
        "Add company size/employee count selector",
        "Add role/job title field",
        "Implement phone number (international)",
        "Add 'How did you hear about us?' dropdown",
        "Add use case/project description textarea",
        "Add country/region selection",
        "Add timeline field ('When to get started?')",
        "Add budget range selector",
      ],
    },
    {
      category: "UX Enhancements",
      items: [
        "Research Vercel's actual sales flow",
        "Progressive disclosure (single page)",
        "Auto-save form data in localStorage",
        "Work email validation only",
        "Better error handling & messages",
        "Loading states & success page",
      ],
    },
    {
      category: "Sales Operations",
      items: [
        "HubSpot/Salesforce integration",
        "Calendar scheduling for demos",
        "Lead routing by region",
        "Attribution tracking",
        "Form analytics (abandonment rates)",
        "A/B testing capability",
      ],
    },
    {
      category: "Compliance",
      items: ["GDPR compliance checkbox", "Privacy policy link"],
    },
  ];

  return (
    <>
      <Header />
      <div className="relative min-h-screen p-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Work Log */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Work Log</h2>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Phase</TableHead>
                    <TableHead>Tasks</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {workLogItems.map((item) => (
                    <TableRow key={item.phase}>
                      <TableCell className="font-medium align-top">
                        {item.phase}
                      </TableCell>
                      <TableCell>
                        {item.tasks.length > 0 ? (
                          <ul className="space-y-1">
                            {item.tasks.map((task, idx) => (
                              <li key={idx} className="text-sm">
                                • {task}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-muted-foreground text-sm">
                            In progress
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Product Audit */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Product Audit</h2>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Issue</TableHead>
                    <TableHead>Severity</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {productAuditItems.map((item, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{item.issue}</TableCell>
                      <TableCell>
                        <span
                          className={
                            item.severity === "Critical"
                              ? "text-destructive font-medium"
                              : item.severity === "High"
                                ? "text-orange-600 dark:text-orange-400 font-medium"
                                : ""
                          }
                        >
                          {item.severity}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Form Improvements */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Form Improvements Roadmap</h2>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead>Improvements</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {formImprovements.map((section) => (
                    <TableRow key={section.category}>
                      <TableCell className="font-medium align-top">
                        {section.category}
                      </TableCell>
                      <TableCell>
                        <ul className="space-y-1">
                          {section.items.map((item, idx) => (
                            <li key={idx} className="text-sm">
                              • {item}
                            </li>
                          ))}
                        </ul>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
