"use client";

import type { DataUIPart } from "ai";
import { Check, ChevronUp, Paperclip, Sparkles, Wrench } from "lucide-react";
import Image from "next/image";
import React from "react";
import { useProspect } from "@/app/sales/components/prospect-context";
import { Task, TaskContent, TaskTrigger } from "@/components/ai-elements/task";
import { Artifact } from "@/components/artifact";
import { DataStreamHandler } from "@/components/data-stream-handler";
import { useDataStream } from "@/components/data-stream-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { Textarea } from "@/components/ui/textarea";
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
  const { selectedProspect, addInteraction } = useProspect();
  const [tools, setTools] = React.useState<ToolKey[]>([
    "getCompanyTechnology",
    "generateTalkingPoints",
  ]);
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: "m1",
      role: "assistant",
      content:
        "Hi! I can research prospects, generate talking points, and draft outreach emails. Select tools below and tell me what you need.",
      at: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = React.useState(
    "Draft me a short intro email and key talking points.",
  );
  // TODO: Wire to real chat id once Neon-backed chat store is in place
  const chatId = React.useMemo(
    () => chatIdProp ?? crypto.randomUUID(),
    [chatIdProp],
  );
  const { dataStream, setDataStream } = useDataStream();
  const [assistantStream, setAssistantStream] = React.useState("");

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

  function toggleTool(k: ToolKey) {
    setTools((prev) =>
      prev.includes(k) ? prev.filter((t) => t !== k) : [...prev, k],
    );
  }

  function simulateAssistantResponse(_userText: string) {
    const now = new Date();
    const artifactTitle = tools.includes("generateEmail")
      ? "Email Draft: Intro Outreach"
      : tools.includes("generateTalkingPoints")
        ? "Talking Points"
        : "Prospect Research Summary";

    const artifactBody = tools.includes("generateEmail")
      ? `Subject: Quick intro\n\nHi ${selectedProspect?.name?.split(" ")?.[0] || "there"},\n\nNoticed ${selectedProspect?.company} is scaling...`
      : tools.includes("generateTalkingPoints")
        ? `- Align on ${selectedProspect?.company}'s roadmap\n- Reference recent initiative\n- Propose a 15-min call`
        : `Company tech stack appears to include: React, Next.js, and a modern CI/CD pipeline.`;

    const assistantText = `Used tools: ${tools.join(", ")}.\n\n${artifactTitle}\n\n${artifactBody}`;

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
      className="border-l"
    >
      <SidebarHeader className="p-2" />
      <SidebarContent>
        <div className="flex flex-col gap-2 p-2">
          {/* Research progress chips */}
          <Task defaultOpen={true}>
            <TaskTrigger title="Research Progress" />
            <TaskContent>
              <div className="flex flex-wrap gap-2">
                {researchUpdates.length === 0 ? (
                  <span className="text-xs text-muted-foreground">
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

          {/* Chat transcript */}
          <ScrollArea className="h-[calc(100svh-200px)] rounded-md border">
            <div className="space-y-4 p-3">
              {messages.map((m) => (
                <div key={m.id} className="flex items-start gap-2">
                  {m.role === "assistant" ? (
                    <div className="relative mt-1 size-6 overflow-hidden rounded-[50%] bg-muted flex items-center justify-center">
                      <Sparkles className="size-3.5" />
                    </div>
                  ) : (
                    <div className="relative mt-1 size-6 overflow-hidden rounded-[50%]">
                      <Image
                        src={
                          selectedProspect?.avatarUrl ||
                          "/placeholder.svg?height=48&width=48&query=user%20avatar"
                        }
                        alt="You"
                        fill
                        sizes="24px"
                      />
                    </div>
                  )}
                  <div className="max-w-[80%] rounded-[var(--radius-md)] border bg-card p-2 text-sm">
                    <pre className="whitespace-pre-wrap break-words font-sans text-[13px]">
                      {m.content}
                    </pre>
                    {/* Render streamed artifact panel (driven by DataStreamHandler) */}
                    {m.role === "assistant" && (
                      <div className="mt-2">
                        {(() => {
                          const emptyParts: UIChatMessage["parts"] = [];
                          return <Artifact parts={emptyParts} />;
                        })()}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {/* Live assistant text stream while receiving tokens */}
              {assistantStream && (
                <div className="flex items-start gap-2">
                  <div className="relative mt-1 size-6 overflow-hidden rounded-[50%] bg-muted flex items-center justify-center">
                    <Sparkles className="size-3.5" />
                  </div>
                  <div className="max-w-[80%] rounded-[var(--radius-md)] border bg-card p-2 text-sm">
                    <pre className="whitespace-pre-wrap break-words font-sans text-[13px]">
                      {assistantStream}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </SidebarContent>
      <SidebarFooter className="p-3">
        <div className="flex flex-col gap-2">
          <div className="relative flex items-center gap-2 rounded-2xl border bg-muted/30 p-1.5">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 gap-1.5 rounded-xl border bg-background px-3 hover:bg-muted ml-1"
                >
                  <Wrench className="size-3.5" />
                  <span className="text-xs font-medium">
                    {tools.length > 0
                      ? `${tools.length} tool${tools.length > 1 ? "s" : ""}`
                      : "Select tools"}
                  </span>
                  <ChevronUp className="size-3 opacity-50" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                side="top"
                sideOffset={8}
                className="w-64"
              >
                <DropdownMenuLabel className="text-xs font-medium">
                  Available Tools
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {TOOL_KEYS.map((k) => {
                  const isChecked = tools.includes(k);
                  const toolLabels: Record<ToolKey, string> = {
                    getCompanyTechnology: "Company Technology",
                    getProspectBackground: "Prospect Background",
                    generateTalkingPoints: "Talking Points",
                    generateEmail: "Email Generator",
                  };
                  return (
                    <DropdownMenuCheckboxItem
                      key={k}
                      checked={isChecked}
                      onCheckedChange={() => toggleTool(k)}
                      className="text-sm hover:bg-accent/50 focus:bg-accent/50 data-[state=checked]:bg-transparent"
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className={isChecked ? "font-medium" : ""}>
                          {toolLabels[k]}
                        </span>
                        {isChecked && (
                          <Check className="size-3.5 ml-2 text-foreground" />
                        )}
                      </div>
                    </DropdownMenuCheckboxItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            <div className="flex-1 flex items-center">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Research prospects, generate talking points, draft emails..."
                className="min-h-[32px] max-h-[120px] resize-none border-0 bg-transparent pl-3 pr-1 py-1.5 text-sm shadow-none focus-visible:outline-none focus-visible:ring-0 placeholder:text-muted-foreground/60"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    onSend();
                  }
                }}
              />
            </div>

            <div className="flex items-center gap-1 mr-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 rounded-lg hover:bg-accent"
                type="button"
              >
                <Paperclip className="size-3.5" />
              </Button>
              <Button
                onClick={onSend}
                size="icon"
                variant={input.trim() ? "default" : "ghost"}
                className={`h-7 w-7 rounded-lg transition-all ${
                  input.trim()
                    ? "bg-foreground hover:bg-foreground/90"
                    : "opacity-30 cursor-not-allowed"
                }`}
                disabled={!input.trim()}
              >
                <Image
                  src="/arrow-up.svg"
                  alt="Send"
                  width={14}
                  height={14}
                  className={input.trim() ? "invert" : ""}
                />
              </Button>
            </div>
          </div>
        </div>
      </SidebarFooter>
      {/* Consume data stream for artifact updates */}
      <DataStreamHandler id={chatId} />
    </Sidebar>
  );
}
