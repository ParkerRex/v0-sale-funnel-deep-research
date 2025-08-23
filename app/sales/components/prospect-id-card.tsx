"use client";
import { Calendar, Mail, Phone } from "lucide-react";
import { memo } from "react";
import VCard from "@/app/contact/components/v-card";
import { useProspectWithQuery } from "@/app/sales/components/prospect-context-with-query";
import { useUpdateProspect } from "@/app/sales/hooks/use-prospects";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CompletedResearchDisplay } from "./completed-research-display";
import { ProspectIdCardSkeleton } from "./loading-states";
import { ManualResearchTrigger } from "./manual-research-trigger";
import { ProspectEditModal } from "./prospect-edit-modal";
import { ResearchProgressVisualization } from "./research-progress-visualization";

export const ProspectIdCard = memo(function ProspectIdCard() {
  const { selectedProspect, addInteraction, isLoading } =
    useProspectWithQuery();
  const updateProspectMutation = useUpdateProspect();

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
      <div className="relative">
        <VCard
          fullName={selectedProspect.name}
          company={selectedProspect.company}
          email={selectedProspect.email}
          companySize={selectedProspect.companySize}
          size="md"
        />

        {/* Edit Button - positioned in top right of VCard */}
        <div className="absolute top-2 right-2">
          <ProspectEditModal
            prospect={selectedProspect}
            onProspectUpdated={(updatedProspect) => {
              // The mutation hook will automatically invalidate the query cache
              // This ensures the UI updates with the latest data
              console.log("Prospect updated:", updatedProspect);
            }}
          />
        </div>
      </div>

      {/* Research Progress Visualization */}
      {selectedProspect && (
        <ResearchProgressVisualization
          prospectId={selectedProspect.id}
          compact={true}
        />
      )}

      {/* Completed Research Display */}
      {selectedProspect && (
        <CompletedResearchDisplay prospectId={selectedProspect.id} />
      )}

      <div className="space-y-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => logAction("call")}
            className="flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2 font-medium text-sm transition-colors hover:bg-secondary/50"
          >
            <Phone className="h-4 w-4" />
            Call
          </button>
          <button
            type="button"
            onClick={() => logAction("email")}
            className="flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2 font-medium text-sm transition-colors hover:bg-secondary/50"
          >
            <Mail className="h-4 w-4" />
            Email
          </button>
          <button
            type="button"
            onClick={() => logAction("meeting")}
            className="flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2 font-medium text-sm transition-colors hover:bg-secondary/50"
          >
            <Calendar className="h-4 w-4" />
            Schedule
          </button>
        </div>

        {/* Manual Research Trigger */}
        {selectedProspect && (
          <ManualResearchTrigger
            prospect={selectedProspect}
            variant="outline"
            size="sm"
            className="w-full"
          />
        )}
      </div>
    </div>
  );
});
