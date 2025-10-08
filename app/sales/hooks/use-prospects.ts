"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Prospect } from "@/app/sales/data/prospects";
import type { Prospect as DBProspect } from "@/lib/db/schema";

function coerceIso(value: unknown) {
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "number") return new Date(value).toISOString();
  return new Date().toISOString();
}

async function fetchProspects(search?: string): Promise<Prospect[]> {
  const params = new URLSearchParams();
  params.set("limit", "100");
  if (search) params.set("search", search);

  const res = await fetch(`/api/prospects?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch prospects");

  const json = (await res.json()) as { prospects?: DBProspect[] };
  const rows = json.prospects ?? [];

  return rows.map((r) => ({
    id: r.id,
    name: r.fullName,
    company: r.companyName,
    title: r.jobTitle || "",
    email: r.workEmail,
    phone: r.phoneNumber || "",
    lastContacted: coerceIso(r.updatedAt),
    signupDate: coerceIso(r.createdAt),
    avatarUrl: "/placeholder.svg?height=64&width=64&query=avatar",
    // Extended fields
    linkedInUrl: r.linkedInUrl || undefined,
    companySize: r.companySize || undefined,
    industry: r.industry || undefined,
    location: r.location || undefined,
    leadSource: r.leadSource || undefined,
    leadScore: r.leadScore || undefined,
    tags: (r.tags as string[]) || [],
    notes: r.notes || undefined,
    researchStatus:
      (r.researchStatus as
        | "pending"
        | "in_progress"
        | "completed"
        | "failed") || "pending",
  }));
}

export function useProspects(search?: string) {
  return useQuery({
    queryKey: ["prospects", search],
    queryFn: () => fetchProspects(search),
    staleTime: 30 * 1000, // Consider data fresh for 30 seconds
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
  });
}

export function usePrefetchProspects() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.prefetchQuery({
      queryKey: ["prospects"],
      queryFn: () => fetchProspects(),
    });
  };
}

export function useUpdateProspect() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<
        Omit<Prospect, "id" | "lastContacted" | "signupDate" | "avatarUrl">
      >;
    }) => {
      const response = await fetch(`/api/prospects/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update prospect");
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch prospects list
      queryClient.invalidateQueries({ queryKey: ["prospects"] });
    },
  });
}

export function useDeleteProspect() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      hard = false,
      deletedBy = "current-user",
    }: {
      id: string;
      hard?: boolean;
      deletedBy?: string;
    }) => {
      const url = new URL(`/api/prospects/${id}`, window.location.origin);
      if (hard) {
        url.searchParams.set("hard", "true");
      }
      url.searchParams.set("deletedBy", deletedBy);

      const response = await fetch(url.toString(), {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete prospect");
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch prospects list
      queryClient.invalidateQueries({ queryKey: ["prospects"] });
    },
  });
}

export function useBulkDeleteProspects() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      ids,
      deletedBy = "current-user",
    }: {
      ids: string[];
      deletedBy?: string;
    }) => {
      const response = await fetch("/api/prospects/bulk", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids, deletedBy }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete prospects");
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch prospects list
      queryClient.invalidateQueries({ queryKey: ["prospects"] });
    },
  });
}

export function useRestoreProspect() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/prospects/${id}/restore`, {
        method: "POST",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to restore prospect");
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch prospects list
      queryClient.invalidateQueries({ queryKey: ["prospects"] });
    },
  });
}
