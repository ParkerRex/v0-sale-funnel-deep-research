"use client";
import { Building2, Calendar, Mail, Phone } from "lucide-react";
import Image from "next/image";
import { useProspect } from "@/app/sales/components/prospect-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ProspectIdCard() {
  const { selectedProspect, addInteraction } = useProspect();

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
    <Card>
      <CardHeader className="flex flex-row items-center gap-3">
        <div className="relative size-12 overflow-hidden rounded-[50%]">
          <Image
            src={selectedProspect.avatarUrl || "/placeholder.svg"}
            alt={`${selectedProspect.name} avatar`}
            fill
            sizes="48px"
          />
        </div>
        <div>
          <CardTitle className="text-heading-16">
            {selectedProspect.name}
          </CardTitle>
          <div className="text-xs text-muted-foreground">
            {selectedProspect.title}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm">
          <Building2 className="size-4" />
          <span className="text-foreground">{selectedProspect.company}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Mail className="size-4" />
          <a
            className="text-sm text-muted-foreground hover:text-foreground transition-colors underline-offset-2 hover:underline"
            href={`mailto:${selectedProspect.email}`}
          >
            {selectedProspect.email}
          </a>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Phone className="size-4" />
          <a
            className="text-sm text-muted-foreground hover:text-foreground transition-colors underline-offset-2 hover:underline"
            href={`tel:${selectedProspect.phone}`}
          >
            {selectedProspect.phone}
          </a>
        </div>
        <div className="flex gap-2 pt-1">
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
      </CardContent>
    </Card>
  );
}
