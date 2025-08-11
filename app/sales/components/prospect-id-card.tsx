"use client";
import { Calendar, Mail, Phone } from "lucide-react";
import { useProspectWithQuery } from "@/app/sales/components/prospect-context-with-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProspectIdCardSkeleton } from "./loading-states";
import { memo } from "react";
import VCard from "@/app/contact/components/v-card";

export const ProspectIdCard = memo(function ProspectIdCard() {
  const { selectedProspect, addInteraction, isLoading } = useProspectWithQuery();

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
        <CardContent className="text-sm text-muted-foreground">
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
          className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium bg-background border border-border rounded-lg hover:bg-secondary/50 transition-colors"
        >
          <Phone className="h-4 w-4" />
          Call
        </button>
        <button
          onClick={() => logAction("email")}
          className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium bg-background border border-border rounded-lg hover:bg-secondary/50 transition-colors"
        >
          <Mail className="h-4 w-4" />
          Email
        </button>
        <button
          onClick={() => logAction("meeting")}
          className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium bg-background border border-border rounded-lg hover:bg-secondary/50 transition-colors"
        >
          <Calendar className="h-4 w-4" />
          Schedule
        </button>
      </div>
    </div>
  );
});
