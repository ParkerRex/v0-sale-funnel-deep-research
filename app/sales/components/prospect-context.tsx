"use client";

import React from "react";
import type { Prospect } from "@/app/sales/data/prospects";
import type {
  Prospect as DBProspect,
  ResearchSessionRecord,
} from "@/lib/db/schema";

export type Interaction = {
  id: string;
  type:
    | "call"
    | "email"
    | "meeting"
    | "note"
    | "ai-artifact"
    | "research"
    | "signup"
    | "research-session";
  summary: string;
  timestamp: string;
  details?: string;
};

export type ResearchSession = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
};

type State = {
  selectedId: string | null;
  selectedProspect: Prospect | null;
  prospects: Prospect[];
  setSelectedId: (id: string) => void;
  addInteraction: (prospectId: string, interaction: Interaction) => void;
  interactionsByProspect: Record<string, Interaction[]>;
  upsertNote: (prospectId: string, note: string) => void;
  notesByProspect: Record<string, string>;
  researchSessionsByProspect: Record<string, ResearchSession[]>;
  // Global search (shared across views)
  globalQuery: string;
  setGlobalQuery: (q: string) => void;
};

const ProspectCtx = React.createContext<State | null>(null);

function coerceIso(value: unknown) {
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "number") return new Date(value).toISOString();
  return new Date().toISOString();
}

export function ProspectProvider({ children }: { children: React.ReactNode }) {
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [prospects, setProspects] = React.useState<Prospect[]>([]);
  const [globalQuery, setGlobalQuery] = React.useState<string>("");

  const [interactionsByProspect, setInteractions] = React.useState<
    Record<string, Interaction[]>
  >({});
  const [notesByProspect, setNotes] = React.useState<Record<string, string>>(
    {},
  );
  const [researchSessionsByProspect, setResearchSessions] = React.useState<
    Record<string, ResearchSession[]>
  >({});

  React.useEffect(() => {
    let abort = false;
    async function load() {
      try {
        const res = await fetch(`/api/prospects?limit=100`);
        const json = (await res.json()) as { prospects?: DBProspect[] };
        const rows = json.prospects ?? [];
        const mapped: Prospect[] = rows.map((r) => ({
          id: r.id,
          name: r.fullName,
          company: r.companyName,
          title: "",
          email: r.workEmail,
          phone: "",
          lastContacted: coerceIso(r.updatedAt ?? r.createdAt),
          signupDate: coerceIso(r.createdAt),
          avatarUrl: "/placeholder.svg?height=64&width=64&query=avatar",
        }));
        if (!abort) {
          setProspects(mapped);
          if (!selectedId && mapped[0]) setSelectedId(mapped[0].id);
        }
      } catch {
        // no-op
      }
    }
    void load();
    return () => {
      abort = true;
    };
  }, [selectedId]);

  // Fetch research sessions when prospect is selected
  React.useEffect(() => {
    if (!selectedId) return;

    let abort = false;
    async function loadResearchSessions() {
      try {
        const res = await fetch(
          `/api/research-sessions?prospectId=${selectedId}`,
        );
        const json = (await res.json()) as {
          sessions?: ResearchSessionRecord[];
        };
        const sessions = json.sessions ?? [];

        if (!abort && selectedId) {
          setResearchSessions((prev) => ({
            ...prev,
            [selectedId]: sessions.map((s) => ({
              id: s.id,
              title: s.title,
              createdAt: coerceIso(s.createdAt),
              updatedAt: coerceIso(s.updatedAt),
            })),
          }));
        }
      } catch {
        // no-op
      }
    }
    void loadResearchSessions();
    return () => {
      abort = true;
    };
  }, [selectedId]);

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
    researchSessionsByProspect,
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
