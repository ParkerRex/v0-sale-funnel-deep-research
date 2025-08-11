"use client";

import type { DataUIPart } from "ai";
import { useRouter } from "next/navigation";
import React from "react";
import { useProspect } from "@/app/sales/components/prospect-context";
import {
  Conversation,
  ConversationContent,
} from "@/components/ai-elements/conversation";
import {
  Message as AIMessage,
  MessageContent as AIMessageContent,
  MessageAvatar,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
// import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";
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

export function AppRightSidebar({ chatId: chatIdProp }: { chatId?: string }) {
  const router = useRouter();
  const { selectedProspect, addInteraction } = useProspect();
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [input, setInput] = React.useState("");
  // TODO: Wire to real chat id once Neon-backed chat store is in place
  const initialId = React.useMemo(
    () => chatIdProp ?? crypto.randomUUID(),
    [chatIdProp],
  );
  const [sessionId, setSessionId] = React.useState<string>(initialId);
  React.useEffect(() => {
    setSessionId(initialId);
  }, [initialId]);
  const { dataStream, setDataStream } = useDataStream();
  const [assistantStream, setAssistantStream] = React.useState("");

  type ChatListEntry = { id: string; createdAt: number };
  const [recentChats, setRecentChats] = React.useState<ChatListEntry[]>([]);
  const refreshChats = React.useCallback(async () => {
    try {
      const res = await fetch("/api/chats", { method: "GET" });
      const json = (await res.json()) as {
        chats?: Array<{ id: string; createdAt: number }>;
      };
      setRecentChats(
        (json.chats ?? []).map(({ id, createdAt }) => ({ id, createdAt })),
      );
    } catch {}
  }, []);
  React.useEffect(() => {
    void refreshChats();
  }, [refreshChats]);

  async function createNewSession() {
    try {
      const res = await fetch("/api/chats", { method: "POST" });
      const json = (await res.json()) as { id?: string };
      if (json.id) {
        setSessionId(json.id);
        router.push(`/sales/research/${encodeURIComponent(json.id)}`);
        setMessages([]);
        setAssistantStream("");
        setDataStream([] as unknown as StreamPart[]);
        void refreshChats();
      }
    } catch {}
  }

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
    if (!input.trim()) return;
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
      : `Use the prospectResearch tool. ${uMsg.content}`;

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
          id: sessionId,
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
      className="border-l"
    >
      <SidebarHeader className="p-2" />
      <SidebarContent>
        <div className="flex flex-col gap-2 p-2">
          {/* Session switcher */}
          <div className="flex items-center justify-between">
            <div className="text-muted-foreground text-xs">
              Session: {sessionId.slice(0, 8)}
            </div>
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="rounded-md border px-2 py-1 text-xs hover:bg-muted"
                  >
                    Sessions
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuLabel className="text-xs">
                    Recent Sessions
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {recentChats.length === 0 ? (
                    <div className="px-2 py-1 text-muted-foreground text-xs">
                      No sessions
                    </div>
                  ) : (
                    recentChats
                      .slice()
                      .reverse()
                      .map((c) => (
                        <DropdownMenuItem
                          key={c.id}
                          onClick={() => {
                            setSessionId(c.id);
                            router.push(
                              `/sales/research/${encodeURIComponent(c.id)}`,
                            );
                            setMessages([]);
                            setAssistantStream("");
                            setDataStream([] as unknown as StreamPart[]);
                          }}
                          className="flex items-center justify-between"
                        >
                          <span className="truncate text-xs">{c.id}</span>
                          <span className="ml-2 text-[10px] text-muted-foreground">
                            {new Date(c.createdAt).toLocaleDateString()}
                          </span>
                        </DropdownMenuItem>
                      ))
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
              <button
                type="button"
                onClick={createNewSession}
                className="rounded-md border px-2 py-1 text-xs hover:bg-muted"
              >
                New
              </button>
            </div>
          </div>
          {/* Research progress chips */}
          <Task defaultOpen={true}>
            <TaskTrigger title="Research Progress" />
            <TaskContent>
              <div className="flex flex-wrap gap-2">
                {researchUpdates.length === 0 ? (
                  <span className="text-muted-foreground text-xs">
                    No updates yet
                  </span>
                ) : (
                  researchUpdates.map((u) => (
                    <Badge
                      key={u.id}
                      variant={u.type === "completed" ? "default" : "secondary"}
                      className="inline-flex items-center gap-1"
                    >
                      {u.type === "completed" ? "✓" : "•"} {u.title}
                    </Badge>
                  ))
                )}
              </div>
            </TaskContent>
          </Task>

          {/* Conversation using ai-elements */}
          <div className="h-[calc(100svh-260px)] rounded-md border">
            <Conversation>
              <ConversationContent className="space-y-4 p-3">
                {messages.map((m) => (
                  <AIMessage key={m.id} from={m.role}>
                    <MessageAvatar
                      src={
                        m.role === "assistant"
                          ? "/sparkles.svg"
                          : selectedProspect?.avatarUrl ||
                            "/placeholder.svg?height=48&width=48&query=user%20avatar"
                      }
                      name={
                        m.role === "assistant" ? "AI" : selectedProspect?.name
                      }
                    />
                    <AIMessageContent>
                      <pre className="whitespace-pre-wrap break-words font-sans text-[13px]">
                        {m.content}
                      </pre>
                    </AIMessageContent>
                  </AIMessage>
                ))}
                {assistantStream && (
                  <AIMessage from="assistant">
                    <MessageAvatar src="/sparkles.svg" name="AI" />
                    <AIMessageContent>
                      <pre className="whitespace-pre-wrap break-words font-sans text-[13px]">
                        {assistantStream}
                      </pre>
                    </AIMessageContent>
                  </AIMessage>
                )}
              </ConversationContent>
            </Conversation>
          </div>

          {/* Artifact dock (driven by streamed events) */}
          <div className="mt-3">
            {(() => {
              const emptyParts: UIChatMessage["parts"] = [];
              return <Artifact parts={emptyParts} />;
            })()}
          </div>
        </div>
      </SidebarContent>
      <SidebarFooter className="p-3">
        <PromptInput
          onSubmit={(e) => {
            e.preventDefault();
            void onSend();
          }}
        >
          <PromptInputToolbar>
            <Suggestions>
              {[
                "Research this prospect and draft an outreach email",
                "Generate talking points for my next call with the prospect",
                "Summarize this person's role and recent activity",
              ].map((s) => (
                <Suggestion key={s} suggestion={s} onClick={setInput} />
              ))}
            </Suggestions>
          </PromptInputToolbar>
          <PromptInputTextarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me to research a prospect, generate talking points, or draft an email..."
            minHeight={48}
            maxHeight={160}
          />
          <div className="flex items-center justify-end p-1">
            <PromptInputSubmit aria-label="Send" />
          </div>
        </PromptInput>
      </SidebarFooter>
      {/* Consume data stream for artifact updates */}
      <DataStreamHandler id={sessionId} />
    </Sidebar>
  );
}
