"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Edit, Loader2, Save, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import type { Prospect } from "@/app/sales/data/prospects";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const ProspectEditSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  companyName: z.string().min(1, "Company name is required"),
  workEmail: z.string().email("Valid email is required"),
  jobTitle: z.string().optional(),
  phoneNumber: z.string().optional(),
  linkedInUrl: z
    .string()
    .url("Must be a valid URL")
    .optional()
    .or(z.literal("")),
  companySize: z.string().optional(),
  industry: z.string().optional(),
  location: z.string().optional(),
  leadSource: z.string().optional(),
  leadScore: z.coerce.number().min(0).max(100).optional(),
  tags: z.string().optional(), // We'll handle tags as comma-separated string
  notes: z.string().optional(),
});

type ProspectEditFormData = z.infer<typeof ProspectEditSchema>;

interface ProspectEditModalProps {
  prospect: Prospect;
  onProspectUpdated?: (updatedProspect: Prospect) => void;
  trigger?: React.ReactNode;
}

const COMPANY_SIZE_OPTIONS = [
  "1-10 employees",
  "11-50 employees",
  "51-200 employees",
  "201-500 employees",
  "501-1000 employees",
  "1001-5000 employees",
  "5001+ employees",
];

const LEAD_SOURCE_OPTIONS = [
  "website",
  "referral",
  "cold_outreach",
  "social_media",
  "event",
  "partner",
  "other",
];

export function ProspectEditModal({
  prospect,
  onProspectUpdated,
  trigger,
}: ProspectEditModalProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm({
    resolver: zodResolver(ProspectEditSchema),
    defaultValues: {
      fullName: prospect.name,
      companyName: prospect.company,
      workEmail: prospect.email,
      jobTitle: prospect.title || "",
      phoneNumber: prospect.phone || "",
      linkedInUrl: prospect.linkedInUrl || "",
      companySize: prospect.companySize || "",
      industry: prospect.industry || "",
      location: prospect.location || "",
      leadSource: prospect.leadSource || "",
      leadScore: prospect.leadScore || 0,
      tags: prospect.tags?.join(", ") || "",
      notes: prospect.notes || "",
    },
  });

  const onSubmit = async (data: ProspectEditFormData) => {
    setIsSubmitting(true);

    try {
      // Convert tags string back to array
      const tags = data.tags
        ? data.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
        : [];

      const response = await fetch(`/api/prospects/${prospect.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          tags,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update prospect");
      }

      const result = await response.json();

      toast.success("Prospect updated successfully");

      // Call the callback with updated prospect data
      if (onProspectUpdated && result.prospect) {
        // Map the database prospect back to our UI format
        const updatedProspect: Prospect = {
          id: result.prospect.id,
          name: result.prospect.fullName,
          company: result.prospect.companyName,
          title: result.prospect.jobTitle || "",
          email: result.prospect.workEmail,
          phone: result.prospect.phoneNumber || "",
          lastContacted: result.prospect.updatedAt,
          signupDate: result.prospect.createdAt,
          avatarUrl: prospect.avatarUrl, // Keep existing avatar
          linkedInUrl: result.prospect.linkedInUrl,
          companySize: result.prospect.companySize,
          industry: result.prospect.industry,
          location: result.prospect.location,
          leadSource: result.prospect.leadSource,
          leadScore: result.prospect.leadScore,
          tags: result.prospect.tags || [],
          notes: result.prospect.notes,
          researchStatus: result.prospect.researchStatus,
        };
        onProspectUpdated(updatedProspect);
      }

      setOpen(false);
    } catch (error) {
      console.error("Failed to update prospect:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to update prospect",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Prospect Information</DialogTitle>
          <DialogDescription>
            Update prospect details to improve research accuracy and outreach
            effectiveness.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Basic Information */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name *</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="workEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Work Email *</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="companyName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company Name *</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="jobTitle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Job Title</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="phoneNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="linkedInUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>LinkedIn URL</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="https://linkedin.com/in/..."
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Company Information */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="companySize"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company Size</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select company size" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {COMPANY_SIZE_OPTIONS.map((size) => (
                          <SelectItem key={size} value={size}>
                            {size}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="industry"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Industry</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="City, State/Country" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Sales Information */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="leadSource"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lead Source</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select lead source" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {LEAD_SOURCE_OPTIONS.map((source) => (
                          <SelectItem key={source} value={source}>
                            {source
                              .replace("_", " ")
                              .replace(/\b\w/g, (l) => l.toUpperCase())}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="leadScore"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lead Score (0-100)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        {...field}
                        value={field.value?.toString() || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="tags"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tags</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="enterprise, decision-maker, hot-lead (comma-separated)"
                    />
                  </FormControl>
                  <FormDescription>
                    Separate multiple tags with commas
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Internal Notes</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Action Buttons */}
            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isSubmitting}
              >
                <X className="mr-2 h-4 w-4" />
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save Changes
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
