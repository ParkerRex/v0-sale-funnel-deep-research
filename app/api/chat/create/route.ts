import { NextResponse } from "next/server";
import { createChat } from "@/util/chat-store";

export async function POST() {
  try {
    const id = await createChat();
    return NextResponse.json({ id });
  } catch (error) {
    console.error("Failed to create chat:", error);
    return NextResponse.json(
      { error: "Failed to create chat" },
      { status: 500 },
    );
  }
}
