"use client";

import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import type { Prospect } from "@/app/sales/data/prospects";
import { useDeleteProspect } from "@/app/sales/hooks/use-prospects";
import { Button } from "@/components/ui/button";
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

interface ProspectDeleteModalProps {
  prospect: Prospect;
  onProspectDeleted?: (deletedProspectId: string) => void;
  trigger?: React.ReactNode;
  variant?: "soft" | "hard";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function ProspectDeleteModal({
  prospect,
  onProspectDeleted,
  trigger,
  variant = "soft",
  open: externalOpen,
  onOpenChange: externalOnOpenChange,
}: ProspectDeleteModalProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [confirmationText, setConfirmationText] = useState("");
  const deleteProspectMutation = useDeleteProspect();
  const confirmationInputId = useId();

  // Use external open state if provided, otherwise use internal state
  const open = externalOpen !== undefined ? externalOpen : internalOpen;
  const setOpen = externalOnOpenChange || setInternalOpen;

  const isConfirmationValid = confirmationText === prospect.name;
  const isHardDelete = variant === "hard";

  const handleDelete = async () => {
    if (!isConfirmationValid) {
      toast.error("Please type the prospect's name to confirm deletion");
      return;
    }

    try {
      await deleteProspectMutation.mutateAsync({
        id: prospect.id,
        hard: isHardDelete,
        deletedBy: "current-user", // TODO: Get actual user
      });

      toast.success(
        isHardDelete
          ? "Prospect permanently deleted"
          : "Prospect deleted successfully",
      );

      if (onProspectDeleted) {
        onProspectDeleted(prospect.id);
      }

      setOpen(false);
      setConfirmationText("");
    } catch (error) {
      console.error("Failed to delete prospect:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to delete prospect",
      );
    }
  };

  const handleCancel = () => {
    setOpen(false);
    setConfirmationText("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="destructive" size="sm">
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            {isHardDelete ? "Permanently Delete Prospect" : "Delete Prospect"}
          </DialogTitle>
          <DialogDescription>
            {isHardDelete
              ? "This action cannot be undone. The prospect and all related data will be permanently removed from the database."
              : "This will move the prospect to the trash. You can restore it later if needed."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Prospect Details */}
          <div className="rounded-lg bg-muted p-3">
            <div className="font-medium text-sm">{prospect.name}</div>
            <div className="text-muted-foreground text-sm">
              {prospect.company}
            </div>
            <div className="text-muted-foreground text-sm">
              {prospect.email}
            </div>
          </div>

          {/* Impact Warning */}
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-destructive" />
              <div className="text-sm">
                <div className="mb-1 font-medium text-destructive">
                  {isHardDelete ? "Data Loss Warning" : "Related Data"}
                </div>
                <div className="text-destructive/80">
                  {isHardDelete
                    ? "All research results, interactions, and related data will be permanently lost."
                    : "Research results and interactions will be preserved and can be restored with the prospect."}
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Confirmation Input */}
          <div className="space-y-2">
            <Label htmlFor={confirmationInputId}>
              Type{" "}
              <span className="font-mono font-semibold">{prospect.name}</span>{" "}
              to confirm:
            </Label>
            <Input
              id={confirmationInputId}
              value={confirmationText}
              onChange={(e) => setConfirmationText(e.target.value)}
              placeholder={prospect.name}
              disabled={deleteProspectMutation.isPending}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-2 pt-2">
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={deleteProspectMutation.isPending}
            >
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={
                !isConfirmationValid || deleteProspectMutation.isPending
              }
            >
              {deleteProspectMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="mr-2 h-4 w-4" />
              )}
              {isHardDelete ? "Permanently Delete" : "Delete Prospect"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
