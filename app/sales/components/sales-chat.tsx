"use client";

import type { DataUIPart } from "ai";
import { MessageSquare, Plus, X } from "lucide-react";
import React from "react";
import { useProspectWithQuery } from "@/app/sales/components/prospect-context-with-query";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message as AIMessage,
  MessageContent as AIMessageContent,
} from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
} from "@/components/ai-elements/prompt-input";
import { Suggestion, Suggestions } from "@/components/ai-elements/suggestion";
import { Task, TaskContent, TaskTrigger } from "@/components/ai-elements/task";
import { DataStreamHandler } from "@/components/data-stream-handler";
import { useDataStream } from "@/components/data-stream-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
// replaced textarea/button footer with ai-elements PromptInput
import type { ResearchUpdate } from "@/lib/ai/tools/research-updates-schema";
import type { CustomUIDataTypes } from "@/lib/ai/types";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  at: string;
};

// Type for stored chat messages from Redis
type StoredChatMessage = {
  id: string;
  role: "user" | "assistant";
  parts?: Array<{ type: string; text?: string }>;
  metadata?: { createdAt?: string };
};

// Type for chat session data
type ChatSession = {
  id: string;
  messages: StoredChatMessage[];
  createdAt: number;
};

export function AppRightSidebar({ chatId: chatIdProp }: { chatId?: string }) {
  const { selectedProspect, addInteraction } = useProspectWithQuery();
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [input, setInput] = React.useState("");
  const [chatId, setChatId] = React.useState<string | null>(chatIdProp ?? null);

  const { dataStream, setDataStream } = useDataStream();
  const [assistantStream, setAssistantStream] = React.useState("");
  const [chatSessions, setChatSessions] = React.useState<ChatSession[]>([]);

  // Fetch all chat sessions
  React.useEffect(() => {
    async function fetchChatSessions() {
      try {
        const response = await fetch("/api/chats");
        if (response.ok) {
          const data = await response.json();
          setChatSessions(data.chats || []);
        }
      } catch (error) {
        console.error("Failed to fetch chat sessions:", error);
      }
    }

    void fetchChatSessions();
  }, []);

  // Delete chat function
  const deleteChat = async (
    chatIdToDelete: string,
    event: React.MouseEvent,
  ) => {
    // Prevent all event propagation and default behavior
    event.stopPropagation();
    event.preventDefault();
    event.nativeEvent.stopImmediatePropagation();

    try {
      // Optimistically remove from UI first for immediate feedback
      setChatSessions((prev) =>
        prev.filter((session) => session.id !== chatIdToDelete),
      );

      const response = await fetch(`/api/chat/${chatIdToDelete}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        // If API call failed, restore the item
        const restoreResponse = await fetch("/api/chats");
        if (restoreResponse.ok) {
          const data = await restoreResponse.json();
          setChatSessions(data.chats || []);
        }
        console.error("Failed to delete chat");
        return;
      }

      // If we're deleting the current chat, switch to a new one
      if (chatId === chatIdToDelete) {
        // Reset to new chat
        setMessages([]);
        setInput("");
        setAssistantStream("");
        setDataStream([]);

        // Create new chat
        const createResponse = await fetch("/api/chat/create", {
          method: "POST",
        });
        if (createResponse.ok) {
          const { id } = await createResponse.json();
          setChatId(id);
        }
      }
    } catch (error) {
      console.error("Failed to delete chat:", error);
      // Restore the sessions list on error
      const restoreResponse = await fetch("/api/chats");
      if (restoreResponse.ok) {
        const data = await restoreResponse.json();
        setChatSessions(data.chats || []);
      }
    }
  };

  // Initialize or load chat from Redis
  React.useEffect(() => {
    async function initChat() {
      if (chatIdProp) {
        // Load existing chat
        try {
          const response = await fetch(`/api/chat/${chatIdProp}`);
          if (response.ok) {
            const data = await response.json();
            // Convert ChatMessage format from Redis to local format
            const convertedMessages: ChatMessage[] = data.messages.map(
              (msg: StoredChatMessage) => ({
                id: msg.id,
                role: msg.role,
                content: msg.parts?.find((p) => p.type === "text")?.text || "",
                at: msg.metadata?.createdAt || new Date().toISOString(),
              }),
            );
            setMessages(convertedMessages);
          }
        } catch (error) {
          console.error("Failed to load chat:", error);
        }
        setChatId(chatIdProp);
      } else {
        // Create new chat
        try {
          const response = await fetch("/api/chat/create", {
            method: "POST",
          });
          if (response.ok) {
            const { id } = await response.json();
            setChatId(id);
          }
        } catch (error) {
          console.error("Failed to create chat:", error);
          // Fallback to local ID
          setChatId(crypto.randomUUID());
        }
      }
    }

    void initChat();
  }, [chatIdProp]);

  // Create new chat session when selected prospect changes
  React.useEffect(() => {
    if (selectedProspect) {
      // Reset chat state for new prospect
      setMessages([]);
      setInput("");
      setAssistantStream("");
      setDataStream([]);

      // Create new chat session
      async function createNewChat() {
        try {
          const response = await fetch("/api/chat/create", {
            method: "POST",
          });
          if (response.ok) {
            const { id } = await response.json();
            setChatId(id);
            console.log(
              "[Sales Chat] Created new chat session for prospect:",
              selectedProspect?.name,
            );

            // Refresh chat sessions list
            const sessionsResponse = await fetch("/api/chats");
            if (sessionsResponse.ok) {
              const data = await sessionsResponse.json();
              setChatSessions(data.chats || []);
            }
          }
        } catch (error) {
          console.error(
            "Failed to create new chat for prospect change:",
            error,
          );
          setChatId(crypto.randomUUID());
        }
      }

      void createNewChat();
    }
  }, [selectedProspect, setDataStream]); // Watch for prospect changes

  type StreamPart = DataUIPart<CustomUIDataTypes>;
  type ResearchUpdatePart = Extract<
    StreamPart,
    { type: "data-researchUpdate" }
  >;

  const isStreamPart = (value: unknown): value is StreamPart => {
    return (
      typeof value === "object" &&
      value !== null &&
      "type" in (value as Record<string, unknown>) &&
      "data" in (value as Record<string, unknown>)
    );
  };

  const researchUpdates = React.useMemo(() => {
    return dataStream
      .filter((p): p is ResearchUpdatePart => p.type === "data-researchUpdate")
      .map((p, idx) => ({
        id: p.id ?? `u-${idx}`,
        ...(p.data as ResearchUpdate),
      }));
  }, [dataStream]);

  function simulateAssistantResponse(_userText: string) {
    const now = new Date();
    const artifactTitle = "Prospect Research Summary";
    const artifactBody = `Company tech stack appears to include: React, Next.js, and a modern CI/CD pipeline.`;
    const assistantText = `${artifactTitle}\n\n${artifactBody}`;

    // Log to chat
    const aMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: assistantText,
      at: now.toISOString(),
    };
    setMessages((prev) => [...prev, aMsg]);

    // Add AI artifact to timeline
    if (selectedProspect) {
      addInteraction(selectedProspect.id, {
        id: crypto.randomUUID(),
        type: "ai-artifact",
        summary: artifactTitle,
        timestamp: now.toISOString(),
        details: artifactBody,
      });
    }
  }

  async function onSend() {
    if (!input.trim() || !chatId) return;
    const uMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: input.trim(),
      at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, uMsg]);
    setInput("");

    // Build a UIMessage payload for /api/chat
    // Let the AI decide whether to use tools based on user intent and system prompt
    const contextualPrompt = selectedProspect
      ? `[CONTEXT: Selected prospect is ${selectedProspect.name} from ${selectedProspect.company} (${selectedProspect.email})]\n\n${uMsg.content}`
      : uMsg.content;

    const uiMessage = {
      id: uMsg.id,
      role: "user",
      parts: [{ type: "text", text: contextualPrompt }],
      metadata: {
        createdAt: new Date(),
        parentMessageId: null,
        selectedModel: "gpt-4o-mini",
      },
    };

    console.log("[Sales Chat] Sending message:", {
      chatId,
      messageText: contextualPrompt.substring(0, 100),
      hasProspect: !!selectedProspect,
    });

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: chatId,
          message: uiMessage,
          trigger: "submit-message",
          messageId: undefined,
        }),
      });

      console.log("[Sales Chat] Response status:", response.status);

      if (!response.body) return;

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let streamBuffer = "";

      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split("\n\n");
          buffer = events.pop() || "";
          for (const evt of events) {
            if (!evt.trim()) continue; // Skip empty events
            const lines = evt.split("\n");
            for (const line of lines) {
              if (!line.trim()) continue; // Skip empty lines
              if (line.startsWith("data: ")) {
                const json = line.slice(6);

                // Skip [DONE] markers and other non-JSON data
                if (
                  json === "[DONE]" ||
                  json.trim() === "" ||
                  json === "undefined"
                ) {
                  console.log(
                    "[Sales Chat] Stream end marker or empty data:",
                    json,
                  );
                  continue;
                }

                try {
                  const parsed = JSON.parse(json);
                  console.log(
                    "[Sales Chat] Parsed event:",
                    parsed.type || "unknown type",
                    parsed,
                  );

                  if (isStreamPart(parsed)) {
                    if (parsed.type === "data-textDelta") {
                      const t = parsed.data as string;
                      if (typeof t === "string" && t.length) {
                        streamBuffer += t;
                        setAssistantStream((prev) => prev + t);
                      }
                    }
                    // Only add to dataStream if it doesn't already exist (for research updates)
                    setDataStream((prev: StreamPart[]) => {
                      // For research updates, check if this ID already exists
                      if (parsed.type === "data-researchUpdate" && parsed.id) {
                        const exists = prev.some((p) => p.id === parsed.id);
                        if (exists) return prev;
                      }
                      return [...prev, parsed];
                    });
                  } else if (
                    typeof parsed === "object" &&
                    parsed !== null &&
                    (parsed as { type?: unknown }).type === "text-delta"
                  ) {
                    // The text-delta event has a 'delta' property, not 'text'
                    const t = (parsed as { delta?: unknown }).delta;
                    if (typeof t === "string" && t.length) {
                      streamBuffer += t;
                      setAssistantStream((prev) => prev + t);
                    }
                  }
                } catch (e) {
                  console.error("[Sales Chat] Failed to parse chunk:", json, e);
                  // Don't break the stream processing, just log and continue
                }
              }
            }
          }
        }
      } catch (streamError) {
        console.error("[Sales Chat] Stream processing error:", streamError);
      }

      if (streamBuffer.trim().length > 0) {
        const aMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: streamBuffer,
          at: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, aMsg]);
        setAssistantStream("");
      }
    } catch (error) {
      console.error("[Sales Chat] Request failed:", error);
      // As a fallback, simulate a response
      setTimeout(() => simulateAssistantResponse(uMsg.content), 600);
    }
  }

  return (
    <Sidebar
      side="right"
      variant="inset"
      collapsible="offcanvas"
      className="flex h-full flex-col border-l"
    >
      {/* Header section with sessions and new button */}
      <SidebarHeader className="flex-shrink-0 border-b bg-muted/30">
        <div className="space-y-3 p-4">
          {/* Sessions dropdown and new button */}
          <div className="flex items-center gap-2">
            <Select
              value={chatId || "current"}
              onValueChange={async (value) => {
                if (value === "current" || value === chatId) return;

                // Load the selected chat session
                try {
                  const response = await fetch(`/api/chat/${value}`);
                  if (response.ok) {
                    const data = await response.json();
                    const convertedMessages: ChatMessage[] = data.messages.map(
                      (msg: StoredChatMessage) => ({
                        id: msg.id,
                        role: msg.role,
                        content:
                          msg.parts?.find((p) => p.type === "text")?.text || "",
                        at: msg.metadata?.createdAt || new Date().toISOString(),
                      }),
                    );
                    setMessages(convertedMessages);
                    setChatId(value);
                    setAssistantStream("");
                    setDataStream([]);
                  }
                } catch (error) {
                  console.error("Failed to load chat session:", error);
                }
              }}
            >
              <SelectTrigger className="h-10 flex-1 bg-background">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                  <SelectValue placeholder="Current session">
                    {chatId && chatId !== "current"
                      ? (() => {
                          const currentSession = chatSessions.find(
                            (s) => s.id === chatId,
                          );
                          if (currentSession) {
                            const messageCount =
                              currentSession.messages?.length || 0;
                            const date = new Date(
                              currentSession.createdAt,
                            ).toLocaleDateString();
                            return `${messageCount} message${messageCount !== 1 ? "s" : ""} • ${date}`;
                          }
                          return "Current session";
                        })()
                      : "Current session"}
                  </SelectValue>
                </div>
              </SelectTrigger>
              <SelectContent
                position="popper"
                sideOffset={5}
                align="start"
                className="w-[var(--radix-select-trigger-width)]"
              >
                <SelectItem value="current">Current session</SelectItem>
                {chatSessions.map((session) => {
                  const messageCount = session.messages?.length || 0;
                  const lastMessage =
                    session.messages?.[session.messages.length - 1];
                  const preview =
                    lastMessage?.parts
                      ?.find((p) => p.type === "text")
                      ?.text?.substring(0, 50) || "No messages";
                  const date = new Date(session.createdAt).toLocaleDateString();

                  return (
                    <SelectItem
                      key={session.id}
                      value={session.id}
                      className="group transition-all duration-200 hover:bg-muted/50"
                    >
                      <div className="flex w-full items-center justify-between">
                        <div className="flex min-w-0 flex-1 flex-col items-start">
                          <span className="font-medium text-sm">
                            {messageCount} message
                            {messageCount !== 1 ? "s" : ""} • {date}
                          </span>
                          <span className="max-w-[180px] truncate text-muted-foreground text-xs">
                            {preview}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="ml-2 flex h-5 w-5 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 opacity-0 transition-all duration-200 hover:scale-110 hover:bg-muted-foreground/20 hover:text-foreground hover:opacity-100 group-hover:opacity-70"
                          onMouseDown={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            e.nativeEvent.stopImmediatePropagation();
                            deleteChat(session.id, e);
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            e.nativeEvent.stopImmediatePropagation();
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.stopPropagation();
                              e.preventDefault();
                              e.nativeEvent.stopImmediatePropagation();
                              deleteChat(
                                session.id,
                                e as React.MouseEvent<HTMLButtonElement>,
                              );
                            }
                          }}
                          title="Remove chat session"
                          aria-label="Remove chat session"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant="outline"
                  className="h-10 w-10 bg-background"
                  onClick={async () => {
                    // Reset for new chat
                    setMessages([]);
                    setInput("");
                    setAssistantStream("");
                    setDataStream([]);

                    // Create new chat via API
                    try {
                      const response = await fetch("/api/chat/create", {
                        method: "POST",
                      });
                      if (response.ok) {
                        const { id } = await response.json();
                        setChatId(id);

                        // Refresh chat sessions list
                        const sessionsResponse = await fetch("/api/chats");
                        if (sessionsResponse.ok) {
                          const data = await sessionsResponse.json();
                          setChatSessions(data.chats || []);
                        }
                      }
                    } catch (error) {
                      console.error("Failed to create new chat:", error);
                      setChatId(crypto.randomUUID());
                    }
                  }}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>New Research</p>
              </TooltipContent>
            </Tooltip>
          </div>

          {/* Research progress */}
          <Task defaultOpen={true}>
            <TaskTrigger title="Research Progress" />
            <TaskContent>
              <div className="mt-2 space-y-2">
                {researchUpdates.length === 0 ? (
                  <span className="text-muted-foreground text-xs">
                    No active research sessions
                  </span>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-2">
                      {researchUpdates.map((u, idx) => (
                        <Badge
                          key={`${u.id}-${idx}`}
                          variant={
                            u.type === "completed" ? "default" : "secondary"
                          }
                          className="inline-flex items-center gap-1 text-xs"
                        >
                          {u.type === "completed" ? "✓" : "•"} {u.title}
                        </Badge>
                      ))}
                    </div>
                    {selectedProspect && (
                      <div className="mt-3 rounded-lg border bg-muted/30 p-2">
                        <div className="text-muted-foreground text-xs">
                          Research updates will appear here in real-time as AI
                          agents analyze {selectedProspect.name}'s profile and
                          generate insights.
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </TaskContent>
          </Task>
        </div>
      </SidebarHeader>

      {/* Main content area - scrollable messages */}
      <SidebarContent className="flex-1 overflow-hidden bg-background p-0">
        <Conversation className="h-full">
          <ConversationContent className="px-6 py-4">
            {messages.length === 0 && !assistantStream && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <MessageSquare className="mb-4 h-10 w-10 text-muted-foreground/30" />
                <p className="font-medium text-muted-foreground text-sm">
                  How can I help you with{" "}
                  {selectedProspect?.name || "your prospects"}?
                </p>
                <p className="mt-2 text-muted-foreground/70 text-xs">
                  Ask questions or use the suggestions below to get started
                </p>
              </div>
            )}
            <div className="space-y-4">
              {messages.map((m) => (
                <AIMessage key={m.id} from={m.role}>
                  <AIMessageContent>
                    <div className="whitespace-pre-wrap break-words text-sm">
                      {m.content}
                    </div>
                  </AIMessageContent>
                </AIMessage>
              ))}
              {assistantStream && (
                <AIMessage from="assistant">
                  <AIMessageContent>
                    <div className="whitespace-pre-wrap break-words text-sm">
                      {assistantStream}
                    </div>
                  </AIMessageContent>
                </AIMessage>
              )}
            </div>
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>
      </SidebarContent>

      {/* Fixed footer with input */}
      <SidebarFooter className="flex-shrink-0 border-t bg-muted/20 p-4">
        {/* Quick action suggestions - show when no messages */}
        {selectedProspect && messages.length === 0 && (
          <Suggestions className="mb-3 gap-2">
            <Suggestion
              suggestion={`Research ${selectedProspect.name} and generate a comprehensive prospect report`}
              onClick={(suggestion) => {
                setInput(suggestion);
                setTimeout(() => onSend(), 100);
              }}
            >
              Research this prospect
            </Suggestion>
            <Suggestion
              suggestion="Research this prospect and draft an outreach email"
              onClick={(suggestion) => {
                setInput(suggestion);
                setTimeout(() => onSend(), 100);
              }}
            >
              Research & draft email
            </Suggestion>
            <Suggestion
              suggestion="Generate talking points for my next call with this prospect"
              onClick={(suggestion) => {
                setInput(suggestion);
                setTimeout(() => onSend(), 100);
              }}
            >
              Talking points
            </Suggestion>
          </Suggestions>
        )}

        {/* Input area */}
        <PromptInput
          onSubmit={(e) => {
            e.preventDefault();
            void onSend();
          }}
          className="rounded-lg border bg-background shadow-sm"
        >
          <PromptInputTextarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about prospects, generate emails, or get insights..."
            minHeight={60}
            maxHeight={200}
          />
          <PromptInputToolbar>
            <PromptInputTools>
              {/* Empty tools area for future additions */}
            </PromptInputTools>
            <PromptInputSubmit aria-label="Send" disabled={!input.trim()} />
          </PromptInputToolbar>
        </PromptInput>
      </SidebarFooter>
      {/* Consume data stream for artifact updates */}
      {chatId && <DataStreamHandler id={chatId} />}
    </Sidebar>
  );
}
