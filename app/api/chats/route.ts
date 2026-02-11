import { NextResponse } from "next/server";
import { createChat, readAllChats } from "@/util/chat-store";

export const runtime = "nodejs";

export async function GET() {
  try {
    const chats = await readAllChats();
    return NextResponse.json({ chats }, { status: 200 });
  } catch (_err) {
    return NextResponse.json(
      { error: "Failed to list chats" },
      { status: 500 },
    );
  }
}

export async function POST() {
  try {
    const id = await createChat();
    return NextResponse.json({ id }, { status: 200 });
  } catch (_err) {
    return NextResponse.json(
      { error: "Failed to create chat" },
      { status: 500 },
    );
  }
}
