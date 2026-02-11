"use client";

import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import type { Prospect } from "@/app/sales/data/prospects";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

interface BulkDeleteActionsProps {
  selectedProspects: Prospect[];
  onProspectsDeleted?: (deletedProspectIds: string[]) => void;
  onClearSelection?: () => void;
}

export function BulkDeleteActions({
  selectedProspects,
  onProspectsDeleted,
  onClearSelection,
}: BulkDeleteActionsProps) {
  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmationText, setConfirmationText] = useState("");
  const confirmationInputId = useId();

  const selectedCount = selectedProspects.length;
  const isConfirmationValid = confirmationText === "DELETE";

  if (selectedCount === 0) {
    return null;
  }

  const handleBulkDelete = async () => {
    if (!isConfirmationValid) {
      toast.error("Please type DELETE to confirm bulk deletion");
      return;
    }

    setIsDeleting(true);

    try {
      const response = await fetch("/api/prospects/bulk", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ids: selectedProspects.map((p) => p.id),
          deletedBy: "current-user", // TODO: Get actual user
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete prospects");
      }

      const result = await response.json();

      toast.success(`Successfully deleted ${result.deletedCount} prospects`);

      if (onProspectsDeleted) {
        onProspectsDeleted(selectedProspects.map((p) => p.id));
      }

      if (onClearSelection) {
        onClearSelection();
      }

      setOpen(false);
      setConfirmationText("");
    } catch (error) {
      console.error("Failed to bulk delete prospects:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to delete prospects",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancel = () => {
    setOpen(false);
    setConfirmationText("");
  };

  return (
    <div className="flex items-center gap-2 rounded-lg border bg-muted/50 p-3">
      <Checkbox checked={true} disabled />
      <span className="font-medium text-sm">
        {selectedCount} prospect{selectedCount !== 1 ? "s" : ""} selected
      </span>

      <div className="ml-auto flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onClearSelection}>
          <X className="mr-2 h-4 w-4" />
          Clear Selection
        </Button>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="destructive" size="sm">
              <Trash2 className="mr-2 h-4 w-4" />
              Delete Selected
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                Delete Multiple Prospects
              </DialogTitle>
              <DialogDescription>
                This will move {selectedCount} prospect
                {selectedCount !== 1 ? "s" : ""} to the trash. You can restore
                them later if needed.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {/* Selected Prospects Preview */}
              <div className="max-h-32 overflow-y-auto rounded-lg bg-muted p-3">
                <div className="mb-2 font-medium text-sm">
                  Selected prospects:
                </div>
                <div className="space-y-1">
                  {selectedProspects.slice(0, 5).map((prospect) => (
                    <div
                      key={prospect.id}
                      className="text-muted-foreground text-sm"
                    >
                      {prospect.name} - {prospect.company}
                    </div>
                  ))}
                  {selectedCount > 5 && (
                    <div className="text-muted-foreground text-sm italic">
                      ...and {selectedCount - 5} more
                    </div>
                  )}
                </div>
              </div>

              {/* Impact Warning */}
              <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-destructive" />
                  <div className="text-sm">
                    <div className="mb-1 font-medium text-destructive">
                      Bulk Deletion
                    </div>
                    <div className="text-destructive/80">
                      Research results and interactions will be preserved and
                      can be restored with the prospects.
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Confirmation Input */}
              <div className="space-y-2">
                <Label htmlFor={confirmationInputId}>
                  Type <span className="font-mono font-semibold">DELETE</span>{" "}
                  to confirm:
                </Label>
                <Input
                  id={confirmationInputId}
                  value={confirmationText}
                  onChange={(e) => setConfirmationText(e.target.value)}
                  placeholder="DELETE"
                  disabled={isDeleting}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-2 pt-2">
                <Button
                  variant="outline"
                  onClick={handleCancel}
                  disabled={isDeleting}
                >
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleBulkDelete}
                  disabled={!isConfirmationValid || isDeleting}
                >
                  {isDeleting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="mr-2 h-4 w-4" />
                  )}
                  Delete {selectedCount} Prospect
                  {selectedCount !== 1 ? "s" : ""}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
