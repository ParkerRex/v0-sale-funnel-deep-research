import type { NextRequest } from "next/server";
import { addConnection, removeConnection } from "@/lib/research-stream";

export const runtime = "nodejs";

export async function GET(_req: NextRequest) {
  const connectionId = crypto.randomUUID();

  const stream = new ReadableStream({
    start(controller) {
      // Store the controller for broadcasting
      addConnection(connectionId, controller);

      // Send initial connection message
      const initialMessage = `data: ${JSON.stringify({
        type: "connection",
        message: "Connected to research stream",
        connectionId,
      })}\n\n`;
      controller.enqueue(new TextEncoder().encode(initialMessage));

      console.log(`[Research Stream] Client connected: ${connectionId}`);
    },
    cancel() {
      // Clean up when client disconnects
      removeConnection(connectionId);
      console.log(`[Research Stream] Client disconnected: ${connectionId}`);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET",
      "Access-Control-Allow-Headers": "Cache-Control",
    },
  });
}
