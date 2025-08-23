import { NextResponse } from "next/server";
import { deleteChat, readChat } from "@/util/chat-store";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const chat = await readChat(id);
    return NextResponse.json(chat);
  } catch (error) {
    console.error("Failed to read chat:", error);
    return NextResponse.json({ error: "Failed to read chat" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    await deleteChat(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete chat:", error);
    return NextResponse.json(
      { error: "Failed to delete chat" },
      { status: 500 },
    );
  }
}
