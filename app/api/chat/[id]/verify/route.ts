import { NextResponse } from "next/server";
import type { ChatMessage } from "@/lib/ai/types";
import { readChat } from "@/util/chat-store";

function getMessagePreview(msg: ChatMessage): string {
  for (const part of msg.parts ?? []) {
    if ("text" in part && typeof part.text === "string") {
      return part.text.substring(0, 100);
    }
    if ("data" in part && typeof part.data === "string") {
      return part.data.substring(0, 100);
    }
  }

  return "No content";
}

export async function GET(
  _req: Request,
  props: { params: Promise<{ id: string }> },
) {
  const { id } = await props.params;

  try {
    const chat = await readChat(id);

    return NextResponse.json({
      id: chat.id,
      messageCount: chat.messages?.length || 0,
      messages:
        chat.messages?.map((msg: ChatMessage, idx: number) => ({
          index: idx,
          id: msg.id,
          role: msg.role,
          contentPreview: getMessagePreview(msg),
          hasMetadata: !!msg.metadata,
          timestamp: msg.metadata?.createdAt || "No timestamp",
        })) || [],
      createdAt: new Date(chat.createdAt).toISOString(),
    });
  } catch (error) {
    console.error("[Verify API] Error reading chat:", error);
    return NextResponse.json(
      { error: "Failed to read chat", details: String(error) },
      { status: 500 },
    );
  }
}
