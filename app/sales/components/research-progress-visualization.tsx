"use client";

import {
  CheckCircle,
  Clock,
  Loader2,
  Mail,
  MessageSquare,
  User,
  Users,
} from "lucide-react";
import type React from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { ResearchStatus } from "./research-status-provider";
import { useResearchStatus } from "./research-status-provider";

interface AgentConfig {
  key: keyof ResearchStatus["agents"];
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

const AGENT_CONFIGS: AgentConfig[] = [
  {
    key: "linkedin",
    name: "LinkedIn Research",
    description: "Analyzing LinkedIn profile and professional background",
    icon: User,
    color: "blue",
  },
  {
    key: "connections",
    name: "Connection Analysis",
    description: "Finding mutual connections and network insights",
    icon: Users,
    color: "green",
  },
  {
    key: "outreach",
    name: "Outreach Strategy",
    description: "Crafting personalized outreach emails and messages",
    icon: Mail,
    color: "purple",
  },
  {
    key: "talkingPoints",
    name: "Talking Points",
    description: "Generating conversation starters and meeting topics",
    icon: MessageSquare,
    color: "orange",
  },
];

interface ResearchProgressVisualizationProps {
  prospectId: string;
  className?: string;
  compact?: boolean;
}

export function ResearchProgressVisualization({
  prospectId,
  className,
  compact = false,
}: ResearchProgressVisualizationProps) {
  const { getResearchStatus } = useResearchStatus();
  const status = getResearchStatus(prospectId);

  if (!status || (status.updates.length === 0 && !status.isActive)) {
    return null;
  }

  const getStatusIcon = (agentStatus: string) => {
    switch (agentStatus) {
      case "running":
        return <Loader2 className="h-4 w-4 animate-spin" />;
      case "completed":
        return <CheckCircle className="h-4 w-4" />;
      case "error":
        return <CheckCircle className="h-4 w-4 text-destructive" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (agentStatus: string, baseColor: string) => {
    switch (agentStatus) {
      case "running":
        return `text-${baseColor}-600 bg-${baseColor}-50 border-${baseColor}-200`;
      case "completed":
        return "text-green-600 bg-green-50 border-green-200";
      case "error":
        return "text-red-600 bg-red-50 border-red-200";
      default:
        return "text-muted-foreground bg-muted border-border";
    }
  };

  const activeAgents = AGENT_CONFIGS.filter(
    (config) => status.agents[config.key] !== "idle",
  );

  const completedCount = Object.values(status.agents).filter(
    (agentStatus) => agentStatus === "completed",
  ).length;

  const totalActiveCount = activeAgents.length;
  const progressPercentage =
    totalActiveCount > 0 ? (completedCount / totalActiveCount) * 100 : 0;

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (compact) {
    return (
      <div className={cn("space-y-2", className)}>
        <div className="flex items-center justify-between">
          <span className="font-medium text-sm">Research Progress</span>
          <Badge
            variant={status.isActive ? "secondary" : "default"}
            className="text-xs"
          >
            {status.isActive ? "In Progress" : "Complete"}
          </Badge>
        </div>
        <Progress value={progressPercentage} className="h-2" />
        <div className="flex justify-between text-muted-foreground text-xs">
          <span>
            {completedCount} of {totalActiveCount} agents complete
          </span>
          {status.startedAt && (
            <span>Started {formatTimestamp(status.startedAt)}</span>
          )}
        </div>
      </div>
    );
  }

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">AI Research Progress</CardTitle>
          <Badge
            variant={status.isActive ? "secondary" : "default"}
            className={cn("text-xs", status.isActive && "animate-pulse")}
          >
            {status.isActive ? (
              <>
                <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                Researching
              </>
            ) : (
              <>
                <CheckCircle className="mr-1 h-3 w-3" />
                Complete
              </>
            )}
          </Badge>
        </div>
        {totalActiveCount > 0 && (
          <div className="space-y-2">
            <Progress value={progressPercentage} className="h-2" />
            <div className="flex justify-between text-muted-foreground text-xs">
              <span>
                {completedCount} of {totalActiveCount} agents complete
              </span>
              <span>{Math.round(progressPercentage)}%</span>
            </div>
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {activeAgents.map((config) => {
          const agentStatus = status.agents[config.key];
          const IconComponent = config.icon;

          return (
            <div
              key={config.key}
              className={cn(
                "flex items-center gap-3 rounded-lg border p-3 transition-colors",
                getStatusColor(agentStatus, config.color),
              )}
            >
              <div className="flex-shrink-0">
                <IconComponent className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{config.name}</span>
                  {getStatusIcon(agentStatus)}
                </div>
                <p className="text-muted-foreground text-xs">
                  {config.description}
                </p>
              </div>
            </div>
          );
        })}

        {/* Timestamps */}
        {(status.startedAt || status.completedAt) && (
          <div className="border-t pt-3 text-muted-foreground text-xs">
            {status.startedAt && (
              <div>Started: {formatTimestamp(status.startedAt)}</div>
            )}
            {status.completedAt && (
              <div>Completed: {formatTimestamp(status.completedAt)}</div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Hook-based version for easier integration
export function useResearchProgressVisualization(prospectId: string) {
  const { getResearchStatus } = useResearchStatus();
  const status = getResearchStatus(prospectId);

  return {
    status,
    hasResearch: Boolean(
      status && (status.isActive || status.updates.length > 0),
    ),
    isActive: status?.isActive || false,
    completedCount: status
      ? Object.values(status.agents).filter((s) => s === "completed").length
      : 0,
    totalCount: status
      ? Object.values(status.agents).filter((s) => s !== "idle").length
      : 0,
    progressPercentage: status
      ? (Object.values(status.agents).filter((s) => s === "completed").length /
          Math.max(
            1,
            Object.values(status.agents).filter((s) => s !== "idle").length,
          )) *
        100
      : 0,
  };
}
