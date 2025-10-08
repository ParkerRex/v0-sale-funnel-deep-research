"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useId, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useProspectWithQuery } from "./prospect-context-with-query";

export function AddTestAccountPopover() {
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [workEmail, setWorkEmail] = useState("");
  const fullNameId = useId();
  const companyNameId = useId();
  const workEmailId = useId();

  const queryClient = useQueryClient();
  const { setSelectedId } = useProspectWithQuery();

  const createProspectMutation = useMutation({
    mutationFn: async (data: {
      fullName: string;
      companyName: string;
      workEmail: string;
    }) => {
      const response = await fetch("/api/prospects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create test account");
      }

      return response.json();
    },
    onSuccess: (data) => {
      toast.success("Test account created successfully!");
      queryClient.invalidateQueries({ queryKey: ["prospects"] });
      setOpen(false);

      // Select the newly created prospect
      if (data.id) {
        setTimeout(() => {
          setSelectedId(data.id);
        }, 500); // Small delay to ensure the list has refreshed
      }

      // Clear form
      setFullName("");
      setCompanyName("");
      setWorkEmail("");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create test account");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!fullName.trim() || !companyName.trim() || !workEmail.trim()) {
      toast.error("All fields are required");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(workEmail.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }

    createProspectMutation.mutate({
      fullName: fullName.trim(),
      companyName: companyName.trim(),
      workEmail: workEmail.trim().toLowerCase(),
    });
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (newOpen) {
      // Generate test data with timestamp when opening
      const timestamp = Math.floor(Date.now() / 1000) % 100000; // Shorter timestamp for readability
      setFullName(`Test User ${timestamp}`);
      setCompanyName(`Test Company ${timestamp}`);
      setWorkEmail(`test${timestamp}@example.com`);
    }
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button variant="destructive" size="sm">
          Add Test Account
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Add Test Account</h4>
            <p className="text-muted-foreground text-sm">
              Create a test customer account for testing purposes.
            </p>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor={fullNameId}>Full Name</Label>
              <Input
                id={fullNameId}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., John Doe"
                autoComplete="off"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor={companyNameId}>Company Name</Label>
              <Input
                id={companyNameId}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g., Acme Corp"
                autoComplete="off"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor={workEmailId}>Work Email</Label>
              <Input
                id={workEmailId}
                type="email"
                value={workEmail}
                onChange={(e) => setWorkEmail(e.target.value)}
                placeholder="e.g., john@acme.com"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
              disabled={createProspectMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={createProspectMutation.isPending}
            >
              {createProspectMutation.isPending ? "Creating..." : "Add Account"}
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}
