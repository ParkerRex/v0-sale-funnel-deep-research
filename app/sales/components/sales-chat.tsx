"use client";

import type { DataUIPart } from "ai";
import React from "react";
import { useProspectWithQuery } from "@/app/sales/components/prospect-context-with-query";
import {
  Conversation,
  ConversationContent,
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
} from "@/components/ai-elements/prompt-input";
import { Suggestion, Suggestions } from "@/components/ai-elements/suggestion";
import { Task, TaskContent, TaskTrigger } from "@/components/ai-elements/task";
import { Artifact } from "@/components/artifact";
import { DataStreamHandler } from "@/components/data-stream-handler";
import { useDataStream } from "@/components/data-stream-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";
import Image from "next/image";
// replaced textarea/button footer with ai-elements PromptInput
import type { ResearchUpdate } from "@/lib/ai/tools/research-updates-schema";
import type {
  CustomUIDataTypes,
  ChatMessage as UIChatMessage,
} from "@/lib/ai/types";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  at: string;
};

const TOOL_KEYS = [
  "getCompanyTechnology",
  "getProspectBackground",
  "generateTalkingPoints",
  "generateEmail",
] as const;
type ToolKey = (typeof TOOL_KEYS)[number];

export function AppRightSidebar({ chatId: chatIdProp }: { chatId?: string }) {
  const { selectedProspect, addInteraction } = useProspectWithQuery();
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [input, setInput] = React.useState("");
  const [chatId, setChatId] = React.useState<string | null>(chatIdProp ?? null);
  const [isLoadingChat, setIsLoadingChat] = React.useState(false);
  const { dataStream, setDataStream } = useDataStream();
  const [assistantStream, setAssistantStream] = React.useState("");

  // Initialize or load chat from Redis
  React.useEffect(() => {
    async function initChat() {
      if (chatIdProp) {
        // Load existing chat
        setIsLoadingChat(true);
        try {
          const response = await fetch(`/api/chat/${chatIdProp}`);
          if (response.ok) {
            const data = await response.json();
            // Convert ChatMessage format from Redis to local format
            const convertedMessages: ChatMessage[] = data.messages.map((msg: any) => ({
              id: msg.id,
              role: msg.role,
              content: msg.parts?.find((p: any) => p.type === 'text')?.text || '',
              at: msg.metadata?.createdAt || new Date().toISOString(),
            }));
            setMessages(convertedMessages);
          }
        } catch (error) {
          console.error('Failed to load chat:', error);
        } finally {
          setIsLoadingChat(false);
        }
        setChatId(chatIdProp);
      } else {
        // Create new chat
        try {
          const response = await fetch('/api/chat/create', {
            method: 'POST',
          });
          if (response.ok) {
            const { id } = await response.json();
            setChatId(id);
          }
        } catch (error) {
          console.error('Failed to create chat:', error);
          // Fallback to local ID
          setChatId(crypto.randomUUID());
        }
      }
    }
    
    void initChat();
  }, [chatIdProp]);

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
    const prospectPrompt = selectedProspect
      ? `Run prospect research for: ${selectedProspect.name}, ${selectedProspect.company}, ${selectedProspect.email}. Use the prospectResearch tool. ${uMsg.content}`
      : uMsg.content;

    const uiMessage = {
      id: uMsg.id,
      role: "user",
      parts: [{ type: "text", text: prospectPrompt }],
      metadata: {
        createdAt: new Date(),
        parentMessageId: null,
        selectedModel: "gpt-5-mini",
      },
    };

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

      if (!response.body) return;

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let streamBuffer = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() || "";
        for (const evt of events) {
          const lines = evt.split("\n");
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const json = line.slice(6);
              try {
                const parsed = JSON.parse(json);
                if (isStreamPart(parsed)) {
                  if (parsed.type === "data-textDelta") {
                    const t = parsed.data as string;
                    if (typeof t === "string" && t.length) {
                      streamBuffer += t;
                      setAssistantStream((prev) => prev + t);
                    }
                  }
                  setDataStream((prev: StreamPart[]) => [...prev, parsed]);
                } else if (
                  typeof parsed === "object" &&
                  parsed !== null &&
                  (parsed as { type?: unknown }).type === "text-delta"
                ) {
                  const t = (parsed as { text?: unknown }).text;
                  if (typeof t === "string" && t.length) {
                    streamBuffer += t;
                    setAssistantStream((prev) => prev + t);
                  }
                }
              } catch {
                // ignore malformed chunks
              }
            }
          }
        }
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
    } catch {
      // As a fallback, simulate a response
      setTimeout(() => simulateAssistantResponse(uMsg.content), 600);
    }
  }

  return (
    <Sidebar
      side="right"
      variant="inset"
      collapsible="offcanvas"
      className="border-l flex flex-col h-full"
    >
      {/* Header section with research progress */}
      <SidebarHeader className="flex-shrink-0 border-b">
        <div className="p-3">
          <Task defaultOpen={false}>
            <TaskTrigger title="Research Progress" />
            <TaskContent>
              <div className="flex flex-wrap gap-2 mt-2">
                {researchUpdates.length === 0 ? (
                  <span className="text-xs text-muted-foreground">
                    No updates yet
                  </span>
                ) : (
                  researchUpdates.map((u) => (
                    <Badge
                      key={u.id}
                      variant={u.type === "completed" ? "default" : "secondary"}
                      className="inline-flex items-center gap-1 text-xs"
                    >
                      {u.type === "completed" ? "✓" : "•"} {u.title}
                    </Badge>
                  ))
                )}
              </div>
            </TaskContent>
          </Task>
        </div>
      </SidebarHeader>
      
      {/* Main content area - scrollable messages */}
      <SidebarContent className="flex-1 overflow-hidden p-0">
        <Conversation className="h-full">
          <ConversationContent className="px-4 py-4">
            {messages.length === 0 && !assistantStream && (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <p className="text-sm text-muted-foreground">
                  How can I help you with {selectedProspect?.name || "your prospects"}?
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
      <SidebarFooter className="flex-shrink-0 border-t p-0">
        {/* Quick action tags above the input field */}
        {selectedProspect && (
          <div className="flex flex-wrap gap-2 mb-3">
            <button
              onClick={() => {
                const promptText = `Generate prospect report for ${selectedProspect.name}`;
                setInput(promptText);
                setTimeout(() => onSend(), 100);
              }}
              className="px-3 py-1.5 text-sm rounded-full border border-border bg-background hover:bg-accent transition-colors"
            >
              Generate prospect report for {selectedProspect.name}
            </button>
            <button
              onClick={() => {
                const promptText = `Research this prospect and draft an outreach email`;
                setInput(promptText);
                setTimeout(() => onSend(), 100);
              }}
              className="px-3 py-1.5 text-sm rounded-full border border-border bg-background hover:bg-accent transition-colors"
            >
              Research & draft email
            </button>
            <button
              onClick={() => {
                const promptText = `Generate talking points for my next call`;
                setInput(promptText);
                setTimeout(() => onSend(), 100);
              }}
              className="px-3 py-1.5 text-sm rounded-full border border-border bg-background hover:bg-accent transition-colors"
            >
              Generate talking points
            </button>
          </div>
        )}
        <PromptInput
          onSubmit={(e) => {
            e.preventDefault();
            void onSend();
          }}
        >
          <PromptInputTextarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me to research a prospect, generate talking points, or draft an email..."
            minHeight={48}
            maxHeight={160}
          />
          <div className="flex items-center justify-end p-1">
            <PromptInputSubmit aria-label="Send" disabled={!input.trim()} />
          </div>
        </PromptInput>
      </SidebarFooter>
      {/* Consume data stream for artifact updates */}
      {chatId && <DataStreamHandler id={chatId} />}
    </Sidebar>
  );
}
