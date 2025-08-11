"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  parts: Array<{ type: string; text?: string }>;
  metadata?: {
    createdAt: string;
    parentMessageId?: string | null;
    selectedModel?: string;
  };
};

type Chat = {
  id: string;
  messages: ChatMessage[];
};

async function fetchChat(chatId: string): Promise<Chat> {
  const res = await fetch(`/api/chat/${chatId}`);
  if (!res.ok) throw new Error("Failed to fetch chat");
  return res.json();
}

async function createChat(): Promise<{ id: string }> {
  const res = await fetch("/api/chat/create", { method: "POST" });
  if (!res.ok) throw new Error("Failed to create chat");
  return res.json();
}

export function useChat(chatId?: string) {
  return useQuery({
    queryKey: ["chat", chatId],
    queryFn: () => fetchChat(chatId!),
    enabled: !!chatId,
    staleTime: 0, // Always refetch chat data
  });
}

export function useCreateChat() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: createChat,
    onSuccess: (data) => {
      // Invalidate and refetch chats list if needed
      queryClient.invalidateQueries({ queryKey: ["chats"] });
    },
  });
}