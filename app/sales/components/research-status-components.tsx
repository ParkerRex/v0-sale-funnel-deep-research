"use client";

import { CheckCircle, Clock, Loader2, XCircle } from "lucide-react";
import React from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ResearchStatus } from "./research-status-provider";

interface ResearchStatusBadgeProps {
  status: ResearchStatus;
  className?: string;
}

export function ResearchStatusBadge({
  status,
  className,
}: ResearchStatusBadgeProps) {
  if (!status.isActive && status.updates.length === 0) {
    return null;
  }

  const isActive = status.isActive;
  const hasCompleted = status.completedAt && !status.isActive;

  return (
    <Badge
      variant={isActive ? "secondary" : hasCompleted ? "default" : "outline"}
      className={cn(
        "inline-flex items-center gap-1 text-xs",
        isActive && "animate-pulse",
        className,
      )}
    >
      {isActive ? (
        <Loader2 className="h-3 w-3 animate-spin" />
      ) : hasCompleted ? (
        <CheckCircle className="h-3 w-3" />
      ) : (
        <Clock className="h-3 w-3" />
      )}
      {isActive
        ? "Researching..."
        : hasCompleted
          ? "Research Complete"
          : "Research Pending"}
    </Badge>
  );
}

interface AgentStatusChipProps {
  agentName: string;
  status: "idle" | "running" | "completed" | "error";
  className?: string;
}

export function AgentStatusChip({
  agentName,
  status,
  className,
}: AgentStatusChipProps) {
  if (status === "idle") {
    return null;
  }

  const getIcon = () => {
    switch (status) {
      case "running":
        return <Loader2 className="h-3 w-3 animate-spin" />;
      case "completed":
        return <CheckCircle className="h-3 w-3" />;
      case "error":
        return <XCircle className="h-3 w-3" />;
      default:
        return <Clock className="h-3 w-3" />;
    }
  };

  const getVariant = () => {
    switch (status) {
      case "running":
        return "secondary" as const;
      case "completed":
        return "default" as const;
      case "error":
        return "destructive" as const;
      default:
        return "outline" as const;
    }
  };

  const getLabel = () => {
    const capitalizedName =
      agentName.charAt(0).toUpperCase() + agentName.slice(1);
    switch (status) {
      case "running":
        return `${capitalizedName} Running`;
      case "completed":
        return `${capitalizedName} Done`;
      case "error":
        return `${capitalizedName} Error`;
      default:
        return capitalizedName;
    }
  };

  return (
    <Badge
      variant={getVariant()}
      className={cn(
        "inline-flex items-center gap-1 text-xs",
        status === "running" && "animate-pulse",
        className,
      )}
    >
      {getIcon()}
      {getLabel()}
    </Badge>
  );
}

interface ResearchProgressIndicatorProps {
  status: ResearchStatus;
  className?: string;
  showTimestamp?: boolean;
}

export function ResearchProgressIndicator({
  status,
  className,
  showTimestamp = false,
}: ResearchProgressIndicatorProps) {
  const activeAgents = Object.entries(status.agents).filter(
    ([, agentStatus]) => agentStatus !== "idle",
  );

  if (activeAgents.length === 0 && !status.isActive) {
    return null;
  }

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className={cn("space-y-2", className)}>
      {/* Overall status */}
      <ResearchStatusBadge status={status} />

      {/* Agent status chips */}
      {activeAgents.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {activeAgents.map(([agentName, agentStatus]) => (
            <AgentStatusChip
              key={agentName}
              agentName={agentName}
              status={agentStatus}
            />
          ))}
        </div>
      )}

      {/* Timestamp */}
      {showTimestamp && (status.startedAt || status.completedAt) && (
        <div className="text-muted-foreground text-xs">
          {status.isActive && status.startedAt
            ? `Started ${formatTimestamp(status.startedAt)}`
            : status.completedAt
              ? `Completed ${formatTimestamp(status.completedAt)}`
              : null}
        </div>
      )}
    </div>
  );
}

interface ResearchStatusIndicatorProps {
  prospectId: string;
  className?: string;
  showTimestamp?: boolean;
  compact?: boolean;
}

export function ResearchStatusIndicator({
  prospectId,
  className,
  showTimestamp = false,
  compact = false,
}: ResearchStatusIndicatorProps) {
  // This would be used in components that have access to the research status context
  // For now, we'll create a version that can be used with the hook
  return null; // Placeholder - will be implemented when used in specific components
}

// Compact version for use in lists
interface CompactResearchStatusProps {
  status: ResearchStatus;
  className?: string;
}

export function CompactResearchStatus({
  status,
  className,
}: CompactResearchStatusProps) {
  if (!status.isActive && status.updates.length === 0) {
    return null;
  }

  const activeCount = Object.values(status.agents).filter(
    (agentStatus) => agentStatus === "running",
  ).length;

  const completedCount = Object.values(status.agents).filter(
    (agentStatus) => agentStatus === "completed",
  ).length;

  if (status.isActive && activeCount > 0) {
    return (
      <div className={cn("flex items-center gap-1", className)}>
        <Loader2 className="h-3 w-3 animate-spin text-blue-500" />
        <span className="font-medium text-blue-600 text-xs">{activeCount}</span>
      </div>
    );
  }

  if (completedCount > 0) {
    return (
      <div className={cn("flex items-center gap-1", className)}>
        <CheckCircle className="h-3 w-3 text-green-500" />
        <span className="font-medium text-green-600 text-xs">
          {completedCount}
        </span>
      </div>
    );
  }

  return null;
}
