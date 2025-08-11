"use client";
import { useProspect } from "@/app/sales/components/prospect-context";
import { relativeTimeFromNow } from "@/app/sales/data/relative-time";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function typeColor(t: string) {
  switch (t) {
    case "call":
      return "default";
    case "email":
      return "secondary";
    case "meeting":
      return "outline";
    case "note":
      return "outline";
    case "ai-artifact":
      return "default";
    case "research":
      return "secondary";
    default:
      return "secondary";
  }
}

export function TimelineCard() {
  const { selectedProspect, interactionsByProspect } = useProspect();
  const interactions = selectedProspect
    ? interactionsByProspect[selectedProspect.id] || []
    : [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-heading-16">Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        {selectedProspect ? (
          <ul className="space-y-4">
            {interactions.length === 0 ? (
              <li className="text-sm text-muted-foreground">
                No interactions yet.
              </li>
            ) : (
              interactions.map((item) => (
                <li key={item.id} className="flex items-start gap-3">
                  <div className="mt-0.5">
                    <Badge
                      variant={typeColor(item.type) as any}
                      className="text-[10px] uppercase"
                    >
                      {item.type}
                    </Badge>
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{item.summary}</div>
                    {item.details ? (
                      <div className="whitespace-pre-wrap text-sm text-muted-foreground">
                        {item.details}
                      </div>
                    ) : null}
                    <div className="text-xs text-muted-foreground">
                      {relativeTimeFromNow(item.timestamp)}
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
        ) : (
          <div className="text-sm text-muted-foreground">
            Select a prospect to view timeline.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
