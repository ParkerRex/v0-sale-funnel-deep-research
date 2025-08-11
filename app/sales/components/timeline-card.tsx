"use client";
import { useProspectWithQuery } from "@/app/sales/components/prospect-context-with-query";
import { relativeTimeFromNow } from "@/app/sales/data/relative-time";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TimelineCardSkeleton } from "./loading-states";
import type { ResearchSession } from "@/app/sales/components/prospect-context";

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
    case "signup":
      return "default";
    case "research-session":
      return "secondary";
    default:
      return "secondary";
  }
}

export function TimelineCard() {
  const { selectedProspect, interactionsByProspect, isLoading } = useProspectWithQuery();
  const researchSessionsByProspect: Record<string, ResearchSession[]> = {}; // TODO: implement research sessions with React Query
  
  // Show skeleton while loading
  if (isLoading) {
    return <TimelineCardSkeleton />;
  }
  
  const interactions = selectedProspect
    ? interactionsByProspect[selectedProspect.id] || []
    : [];
  
  const researchSessions = selectedProspect
    ? researchSessionsByProspect[selectedProspect.id] || []
    : [];
  
  // Combine all timeline items
  const timelineItems = selectedProspect ? [
    // Add signup event
    {
      id: `signup-${selectedProspect.id}`,
      type: "signup" as const,
      summary: "Signed up",
      timestamp: selectedProspect.signupDate,
      details: `${selectedProspect.name} joined as a prospect`,
    },
    // Add research sessions
    ...researchSessions.map((session) => ({
      id: session.id,
      type: "research-session" as const,
      summary: `Research: ${session.title}`,
      timestamp: session.createdAt,
      details: undefined,
    })),
    // Add existing interactions
    ...interactions,
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()) : [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-heading-16">Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        {selectedProspect ? (
          <ul className="space-y-4">
            {timelineItems.length === 0 ? (
              <li className="text-sm text-muted-foreground">
                No timeline events yet.
              </li>
            ) : (
              timelineItems.map((item) => (
                <li key={item.id} className="flex items-start gap-3">
                  <div className="mt-0.5">
                    <Badge
                      variant={typeColor(item.type) as any}
                      className="text-[10px] uppercase"
                    >
                      {item.type === "research-session" ? "research" : item.type}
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