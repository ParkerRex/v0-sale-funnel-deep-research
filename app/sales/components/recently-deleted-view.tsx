"use client";

import { format } from "date-fns";
import { Loader2, RefreshCw, RotateCcw, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ProspectDeleteModal } from "./prospect-delete-modal";

interface DeletedProspect {
  id: string;
  fullName: string;
  companyName: string;
  workEmail: string;
  jobTitle?: string;
  deletedAt: string;
  deletedBy: string;
}

export function RecentlyDeletedView() {
  const [deletedProspects, setDeletedProspects] = useState<DeletedProspect[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isRestoring, setIsRestoring] = useState<string | null>(null);

  const fetchDeletedProspects = useCallback(async () => {
    try {
      const response = await fetch("/api/prospects/deleted");
      if (!response.ok) {
        throw new Error("Failed to fetch deleted prospects");
      }
      const data = await response.json();
      setDeletedProspects(data.prospects);
    } catch (error) {
      console.error("Failed to fetch deleted prospects:", error);
      toast.error("Failed to load deleted prospects");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDeletedProspects();
  }, [fetchDeletedProspects]);

  const handleRestore = async (prospectId: string) => {
    setIsRestoring(prospectId);

    try {
      const response = await fetch(`/api/prospects/${prospectId}/restore`, {
        method: "POST",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to restore prospect");
      }

      toast.success("Prospect restored successfully");

      // Remove from deleted list
      setDeletedProspects((prev) => prev.filter((p) => p.id !== prospectId));
    } catch (error) {
      console.error("Failed to restore prospect:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to restore prospect",
      );
    } finally {
      setIsRestoring(null);
    }
  };

  const handlePermanentDelete = (prospectId: string) => {
    // Remove from deleted list after permanent deletion
    setDeletedProspects((prev) => prev.filter((p) => p.id !== prospectId));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="mr-2 h-6 w-6 animate-spin" />
        Loading deleted prospects...
      </div>
    );
  }

  if (deletedProspects.length === 0) {
    return (
      <div className="space-y-4">
        <div className="px-2">
          <h3 className="font-medium text-foreground text-sm">
            Recently Deleted
          </h3>
          <p className="text-muted-foreground text-xs">
            Prospects deleted in the last 30 days
          </p>
        </div>
        <div className="py-8 text-center text-muted-foreground">
          <div className="mx-auto mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-muted/50">
            <Trash2 className="h-4 w-4 opacity-50" />
          </div>
          <p className="text-sm">No deleted prospects</p>
          <p className="text-xs opacity-75">
            Deleted prospects appear here for 30 days
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <div>
          <h3 className="font-medium text-foreground text-sm">
            Recently Deleted
          </h3>
          <p className="text-muted-foreground text-xs">
            {deletedProspects.length} prospect
            {deletedProspects.length !== 1 ? "s" : ""} deleted
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={fetchDeletedProspects}
          className="h-6 px-2"
        >
          <RefreshCw className="h-3 w-3" />
        </Button>
      </div>

      <div className="space-y-1">
        {deletedProspects.map((prospect) => (
          <div
            key={prospect.id}
            className="group rounded-lg bg-muted/20 p-3 transition-colors hover:bg-muted/30"
          >
            <div className="space-y-2">
              <div>
                <div className="truncate font-medium text-sm">
                  {prospect.fullName}
                </div>
                <div className="truncate text-muted-foreground text-xs">
                  {prospect.companyName}
                  {prospect.jobTitle && ` • ${prospect.jobTitle}`}
                </div>
                <div className="truncate text-muted-foreground text-xs">
                  {prospect.workEmail}
                </div>
                <div className="text-muted-foreground text-xs">
                  Deleted {format(new Date(prospect.deletedAt), "MMM d")} by{" "}
                  {prospect.deletedBy}
                </div>
              </div>

              <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleRestore(prospect.id)}
                  disabled={isRestoring === prospect.id}
                  className="h-6 px-2 text-xs"
                >
                  {isRestoring === prospect.id ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <RotateCcw className="h-3 w-3" />
                  )}
                  <span className="ml-1">Restore</span>
                </Button>

                <ProspectDeleteModal
                  prospect={{
                    id: prospect.id,
                    name: prospect.fullName,
                    company: prospect.companyName,
                    email: prospect.workEmail,
                    title: prospect.jobTitle || "",
                    phone: "",
                    lastContacted: prospect.deletedAt,
                    signupDate: prospect.deletedAt,
                    avatarUrl: "",
                  }}
                  variant="hard"
                  onProspectDeleted={handlePermanentDelete}
                  trigger={
                    <Button
                      variant="destructive"
                      size="sm"
                      className="h-6 px-2 text-xs"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span className="ml-1">Delete Forever</span>
                    </Button>
                  }
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
