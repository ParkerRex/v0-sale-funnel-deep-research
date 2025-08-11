"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Prospect } from "@/app/sales/data/prospects";
import type { Prospect as DBProspect } from "@/lib/db/schema";

async function fetchProspects(search?: string): Promise<Prospect[]> {
  const params = new URLSearchParams();
  params.set("limit", "100");
  if (search) params.set("search", search);
  
  const res = await fetch(`/api/prospects?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch prospects");
  
  const json = await res.json() as { prospects?: DBProspect[] };
  const rows = json.prospects ?? [];
  
  return rows.map((r) => ({
    id: r.id,
    name: r.fullName,
    company: r.companyName,
    title: "",
    email: r.workEmail,
    phone: "",
    lastContacted:
      (r.createdAt instanceof Date
        ? r.createdAt.toISOString()
        : (r.createdAt as unknown as string)) ?? new Date().toISOString(),
    signupDate:
      (r.createdAt instanceof Date
        ? r.createdAt.toISOString()
        : (r.createdAt as unknown as string)) ?? new Date().toISOString(),
    avatarUrl: "/placeholder.svg?height=64&width=64&query=avatar",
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