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
  const workLogItems = [{ phase: "TBD", tasks: ["TBD"] }];

  const productAuditItems = [{ issue: "TBD", severity: "TBD" }];

  const formImprovements = [
    {
      category: "TBD",
      items: ["TBD"],
    },
  ];

  return (
    <>
      <Header />
      <div className="relative min-h-screen p-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Work Log */}
            <div className="space-y-4">
              <h2 className="font-bold text-xl">Work Log</h2>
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
                      <TableCell className="align-top font-medium">
                        {item.phase}
                      </TableCell>
                      <TableCell>
                        {item.tasks.length > 0 ? (
                          <ul className="space-y-1">
                            {item.tasks.map((task, idx) => (
                              <li
                                key={`task-${item.phase}-${task}-${idx}`}
                                className="text-sm"
                              >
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
              <h2 className="font-bold text-xl">Product Audit</h2>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Issue</TableHead>
                    <TableHead>Severity</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {productAuditItems.map((item, idx) => (
                    <TableRow key={`audit-${item.issue}-${idx}`}>
                      <TableCell>{item.issue}</TableCell>
                      <TableCell>
                        <span
                          className={
                            item.severity === "Critical"
                              ? "font-medium text-destructive"
                              : item.severity === "High"
                                ? "font-medium text-orange-600 dark:text-orange-400"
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
              <h2 className="font-bold text-xl">Form Improvements Roadmap</h2>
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
                      <TableCell className="align-top font-medium">
                        {section.category}
                      </TableCell>
                      <TableCell>
                        <ul className="space-y-1">
                          {section.items.map((item, idx) => (
                            <li
                              key={`improvement-${section.category}-${item}-${idx}`}
                              className="text-sm"
                            >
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
