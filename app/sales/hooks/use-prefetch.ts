"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

export function usePrefetchOnHover() {
  const queryClient = useQueryClient();

  const prefetchProspect = useCallback(
    (prospectId: string) => {
      // Prefetch prospect details
      queryClient.prefetchQuery({
        queryKey: ["prospect", prospectId],
        queryFn: async () => {
          const res = await fetch(`/api/prospects/${prospectId}`);
          if (!res.ok) throw new Error("Failed to fetch prospect");
          return res.json();
        },
        staleTime: 30 * 1000, // Consider data fresh for 30 seconds
      });

      // Prefetch interactions for this prospect
      queryClient.prefetchQuery({
        queryKey: ["interactions", prospectId],
        queryFn: async () => {
          const res = await fetch(`/api/prospects/${prospectId}/interactions`);
          if (!res.ok) throw new Error("Failed to fetch interactions");
          return res.json();
        },
        staleTime: 30 * 1000,
      });
    },
    [queryClient],
  );

  return { prefetchProspect };
}
