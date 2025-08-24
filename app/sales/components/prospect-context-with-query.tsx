"use client";

import React from "react";
import type { Prospect } from "@/app/sales/data/prospects";
import { useProspects } from "@/app/sales/hooks/use-prospects";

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
  prospects: Prospect[];
  setSelectedId: (id: string | null) => void;
  addInteraction: (prospectId: string, interaction: Interaction) => void;
  interactionsByProspect: Record<string, Interaction[]>;
  upsertNote: (prospectId: string, note: string) => void;
  notesByProspect: Record<string, string>;
  globalQuery: string;
  setGlobalQuery: (q: string) => void;
  isLoading: boolean;
  error: Error | null;
};

const ProspectCtx = React.createContext<State | null>(null);

export function ProspectProviderWithQuery({
  children,
}: {
  children: React.ReactNode;
}) {
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [globalQuery, setGlobalQuery] = React.useState<string>("");
  const [interactionsByProspect, setInteractions] = React.useState<
    Record<string, Interaction[]>
  >({});
  const [notesByProspect, setNotes] = React.useState<Record<string, string>>(
    {},
  );

  // Use React Query to fetch prospects
  const {
    data: prospects = [],
    isLoading,
    error,
  } = useProspects(globalQuery || undefined);

  // Auto-select first prospect when data loads
  React.useEffect(() => {
    if (!selectedId && prospects.length > 0) {
      setSelectedId(prospects[0].id);
    }
  }, [prospects, selectedId]);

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
    () => prospects.find((p) => p.id === selectedId) || null,
    [prospects, selectedId],
  );

  const value: State = {
    selectedId,
    selectedProspect,
    prospects,
    setSelectedId,
    addInteraction,
    interactionsByProspect,
    upsertNote,
    notesByProspect,
    globalQuery,
    setGlobalQuery,
    isLoading,
    error: error as Error | null,
  };

  return <ProspectCtx.Provider value={value}>{children}</ProspectCtx.Provider>;
}

export function useProspectWithQuery() {
  const ctx = React.useContext(ProspectCtx);
  if (!ctx)
    throw new Error(
      "useProspectWithQuery must be used within ProspectProviderWithQuery",
    );
  return ctx;
}
