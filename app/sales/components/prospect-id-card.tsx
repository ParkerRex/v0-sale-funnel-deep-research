"use client";
import { Calendar, Mail, Phone } from "lucide-react";
import { memo } from "react";
import VCard from "@/app/contact/components/v-card";
import { useProspectWithQuery } from "@/app/sales/components/prospect-context-with-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProspectIdCardSkeleton } from "./loading-states";

export const ProspectIdCard = memo(function ProspectIdCard() {
  const { selectedProspect, addInteraction, isLoading } =
    useProspectWithQuery();

  // Show skeleton while loading
  if (isLoading) {
    return <ProspectIdCardSkeleton />;
  }

  if (!selectedProspect) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-heading-16">Prospect</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          Select a prospect from the left sidebar.
        </CardContent>
      </Card>
    );
  }

  function logAction(type: "call" | "email" | "meeting") {
    if (!selectedProspect) return;
    addInteraction(selectedProspect.id, {
      id: crypto.randomUUID(),
      type,
      summary:
        type === "call"
          ? "Click-to-call initiated"
          : type === "email"
            ? "Click-to-email opened"
            : "Meeting scheduled",
      timestamp: new Date().toISOString(),
    });
  }

  return (
    <div className="space-y-4">
      <VCard
        fullName={selectedProspect.name}
        company={selectedProspect.company}
        email={selectedProspect.email}
        companySize={selectedProspect.companySize}
        size="md"
      />
      <div className="flex gap-2">
        <button
          onClick={() => logAction("call")}
          className="flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2 font-medium text-sm transition-colors hover:bg-secondary/50"
        >
          <Phone className="h-4 w-4" />
          Call
        </button>
        <button
          onClick={() => logAction("email")}
          className="flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2 font-medium text-sm transition-colors hover:bg-secondary/50"
        >
          <Mail className="h-4 w-4" />
          Email
        </button>
        <button
          onClick={() => logAction("meeting")}
          className="flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2 font-medium text-sm transition-colors hover:bg-secondary/50"
        >
          <Calendar className="h-4 w-4" />
          Schedule
        </button>
      </div>
    </div>
  );
});
