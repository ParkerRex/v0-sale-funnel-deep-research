"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
import type { ResearchUpdate } from "@/lib/ai/tools/research-updates-schema";

export interface ResearchStatus {
  prospectId: string;
  isActive: boolean;
  startedAt?: number;
  completedAt?: number;
  updates: ResearchUpdate[];
  agents: {
    linkedin: "idle" | "running" | "completed" | "error";
    connections: "idle" | "running" | "completed" | "error";
    outreach: "idle" | "running" | "completed" | "error";
    talkingPoints: "idle" | "running" | "completed" | "error";
  };
}

interface ResearchStatusContextValue {
  researchStatuses: Record<string, ResearchStatus>;
  updateResearchStatus: (prospectId: string, update: ResearchUpdate) => void;
  getResearchStatus: (prospectId: string) => ResearchStatus | null;
  clearResearchStatus: (prospectId: string) => void;
  getActiveResearchCount: () => number;
}

const ResearchStatusContext = createContext<ResearchStatusContextValue | null>(
  null,
);

export function ResearchStatusProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [researchStatuses, setResearchStatuses] = useState<
    Record<string, ResearchStatus>
  >({});

  const updateResearchStatus = React.useCallback(
    (prospectId: string, update: ResearchUpdate) => {
      setResearchStatuses((prev) => {
        const existing = prev[prospectId] || {
          prospectId,
          isActive: false,
          updates: [],
          agents: {
            linkedin: "idle",
            connections: "idle",
            outreach: "idle",
            talkingPoints: "idle",
          },
        };

        const newUpdates = [...existing.updates, update];
        const newAgents = { ...existing.agents };
        let isActive = existing.isActive;
        let startedAt = existing.startedAt;
        let completedAt = existing.completedAt;

        // Update agent status based on the update type and title
        if (update.type === "started") {
          isActive = true;
          startedAt = update.timestamp;
          // Determine which agent started based on title
          if (update.title.toLowerCase().includes("linkedin")) {
            newAgents.linkedin = "running";
          } else if (update.title.toLowerCase().includes("connection")) {
            newAgents.connections = "running";
          } else if (update.title.toLowerCase().includes("outreach")) {
            newAgents.outreach = "running";
          } else if (update.title.toLowerCase().includes("talking")) {
            newAgents.talkingPoints = "running";
          }
        } else if (update.type === "completed") {
          // Determine which agent completed based on title
          if (update.title.toLowerCase().includes("linkedin")) {
            newAgents.linkedin = "completed";
          } else if (update.title.toLowerCase().includes("connection")) {
            newAgents.connections = "completed";
          } else if (update.title.toLowerCase().includes("outreach")) {
            newAgents.outreach = "completed";
          } else if (update.title.toLowerCase().includes("talking")) {
            newAgents.talkingPoints = "completed";
          }

          // Check if all agents are completed
          const allCompleted = Object.values(newAgents).every(
            (status) => status === "completed" || status === "idle",
          );
          if (allCompleted) {
            isActive = false;
            completedAt = update.timestamp;
          }
        } else if (update.type === "error") {
          // Handle error states
          if (update.title.toLowerCase().includes("linkedin")) {
            newAgents.linkedin = "error";
          } else if (update.title.toLowerCase().includes("connection")) {
            newAgents.connections = "error";
          } else if (update.title.toLowerCase().includes("outreach")) {
            newAgents.outreach = "error";
          } else if (update.title.toLowerCase().includes("talking")) {
            newAgents.talkingPoints = "error";
          }

          // If any agent errors, mark research as inactive
          isActive = false;
          completedAt = update.timestamp;
        }

        return {
          ...prev,
          [prospectId]: {
            ...existing,
            isActive,
            startedAt,
            completedAt,
            updates: newUpdates,
            agents: newAgents,
          },
        };
      });
    },
    [],
  );

  const getResearchStatus = React.useCallback(
    (prospectId: string): ResearchStatus | null => {
      return researchStatuses[prospectId] || null;
    },
    [researchStatuses],
  );

  const clearResearchStatus = React.useCallback((prospectId: string) => {
    setResearchStatuses((prev) => {
      const { [prospectId]: _, ...rest } = prev;
      return rest;
    });
  }, []);

  const getActiveResearchCount = React.useCallback(() => {
    return Object.values(researchStatuses).filter((status) => status.isActive)
      .length;
  }, [researchStatuses]);

  const value = useMemo(
    () => ({
      researchStatuses,
      updateResearchStatus,
      getResearchStatus,
      clearResearchStatus,
      getActiveResearchCount,
    }),
    [
      researchStatuses,
      updateResearchStatus,
      getResearchStatus,
      clearResearchStatus,
      getActiveResearchCount,
    ],
  );

  return (
    <ResearchStatusContext.Provider value={value}>
      {children}
    </ResearchStatusContext.Provider>
  );
}

export function useResearchStatus() {
  const context = useContext(ResearchStatusContext);
  if (!context) {
    throw new Error(
      "useResearchStatus must be used within a ResearchStatusProvider",
    );
  }
  return context;
}
