import { NextResponse } from "next/server";
import { readChat } from "@/util/chat-store";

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
        chat.messages?.map((msg: any, idx: number) => ({
          index: idx,
          id: msg.id,
          role: msg.role,
          contentPreview:
            typeof msg.content === "string"
              ? msg.content.substring(0, 100)
              : msg.parts?.[0]?.text?.substring(0, 100) || "No content",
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
