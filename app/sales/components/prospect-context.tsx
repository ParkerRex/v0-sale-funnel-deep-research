"use client";

import React from "react";
import {
  type Prospect,
  prospects as seedProspects,
} from "@/app/sales/data/prospects";

export type Interaction = {
  id: string;
  type: "call" | "email" | "meeting" | "note" | "ai-artifact" | "research";
  summary: string;
  timestamp: string;
  details?: string;
};

type State = {
  selectedId: string | null;
  selectedProspect: Prospect | null;
  setSelectedId: (id: string) => void;
  addInteraction: (prospectId: string, interaction: Interaction) => void;
  interactionsByProspect: Record<string, Interaction[]>;
  upsertNote: (prospectId: string, note: string) => void;
  notesByProspect: Record<string, string>;
  // Global search (shared across views)
  globalQuery: string;
  setGlobalQuery: (q: string) => void;
};

const ProspectCtx = React.createContext<State | null>(null);

export function ProspectProvider({ children }: { children: React.ReactNode }) {
  const [selectedId, setSelectedId] = React.useState<string | null>(
    seedProspects[0]?.id ?? null,
  );
  const [globalQuery, setGlobalQuery] = React.useState<string>("");

  const [interactionsByProspect, setInteractions] = React.useState<
    Record<string, Interaction[]>
  >(() => {
    const initial: Record<string, Interaction[]> = {};
    for (const p of seedProspects) {
      initial[p.id] = [
        {
          id: crypto.randomUUID(),
          type: "email",
          summary: "Opened product overview email",
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(),
          details: "Clicked the 'Case Studies' link.",
        },
        {
          id: crypto.randomUUID(),
          type: "meeting",
          summary: "Attended webinar: Scaling with Edge",
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
        },
      ];
    }
    return initial;
  });
  const [notesByProspect, setNotes] = React.useState<Record<string, string>>(
    {},
  );

  function addInteraction(prospectId: string, interaction: Interaction) {
    setInteractions((prev) => ({
      ...prev,
      [prospectId]: [interaction, ...(prev[prospectId] || [])],
    }));
  }

  function upsertNote(prospectId: string, note: string) {
    setNotes((prev) => ({ ...prev, [prospectId]: note }));
    if (note.trim()) {
      addInteraction(prospectId, {
        id: crypto.randomUUID(),
        type: "note",
        summary: "Note added",
        details: note.trim(),
        timestamp: new Date().toISOString(),
      });
    }
  }

  const selectedProspect = React.useMemo(
    () => seedProspects.find((p) => p.id === selectedId) || null,
    [selectedId],
  );

  const value: State = {
    selectedId,
    selectedProspect,
    setSelectedId,
    addInteraction,
    interactionsByProspect,
    upsertNote,
    notesByProspect,
    globalQuery,
    setGlobalQuery,
  };

  return <ProspectCtx.Provider value={value}>{children}</ProspectCtx.Provider>;
}

export function useProspect() {
  const ctx = React.useContext(ProspectCtx);
  if (!ctx) throw new Error("useProspect must be used within ProspectProvider");
  return ctx;
}
