"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

export type Interaction = {
  id: string;
  type: "call" | "email" | "meeting" | "note" | "ai-artifact" | "research";
  summary: string;
  timestamp: string;
  details?: string;
  prospectId: string;
};

// Optimistic update for adding interactions
export function useAddInteraction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (interaction: Interaction) => {
      // In a real app, this would POST to your API
      // For now, we'll just return the interaction
      return new Promise<Interaction>((resolve) => {
        setTimeout(() => resolve(interaction), 100);
      });
    },
    onMutate: async (newInteraction) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({
        queryKey: ["interactions", newInteraction.prospectId],
      });

      // Snapshot the previous value
      const previousInteractions = queryClient.getQueryData([
        "interactions",
        newInteraction.prospectId,
      ]);

      // Optimistically update to the new value
      queryClient.setQueryData(
        ["interactions", newInteraction.prospectId],
        (old: Interaction[] = []) => {
          return [newInteraction, ...old];
        },
      );

      // Return a context object with the snapshotted value
      return { previousInteractions };
    },
    onError: (_err, newInteraction, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousInteractions) {
        queryClient.setQueryData(
          ["interactions", newInteraction.prospectId],
          context.previousInteractions,
        );
      }
    },
    onSettled: (_data, _error, variables) => {
      // Always refetch after error or success
      queryClient.invalidateQueries({
        queryKey: ["interactions", variables.prospectId],
      });
    },
  });
}
