"use client";

import { Play, RefreshCw } from "lucide-react";
import React, { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Prospect } from "../data/prospects";

interface ManualResearchTriggerProps {
  prospect: Prospect;
  onResearchStarted?: () => void;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg";
  className?: string;
}

export function ManualResearchTrigger({
  prospect,
  onResearchStarted,
  variant = "outline",
  size = "sm",
  className,
}: ManualResearchTriggerProps) {
  const [isTriggering, setIsTriggering] = useState(false);

  const triggerResearch = async () => {
    setIsTriggering(true);

    try {
      const response = await fetch("/api/prospects/research", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prospectId: prospect.id,
          fullName: prospect.name,
          companyName: prospect.company,
          workEmail: prospect.email,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to start research: ${response.statusText}`);
      }

      const result = await response.json();

      toast.success(`AI research started for ${prospect.name}`, {
        description: "You'll see progress updates in real-time.",
      });

      onResearchStarted?.();

      console.log("[Manual Research] Started:", result);
    } catch (error) {
      console.error("[Manual Research] Failed:", error);

      toast.error("Research Failed", {
        description:
          error instanceof Error ? error.message : "Failed to start research",
      });
    } finally {
      setIsTriggering(false);
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={triggerResearch}
      disabled={isTriggering}
      className={className}
    >
      {isTriggering ? (
        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Play className="mr-2 h-4 w-4" />
      )}
      {isTriggering ? "Starting..." : "Start Research"}
    </Button>
  );
}
