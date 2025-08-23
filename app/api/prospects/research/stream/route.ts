import type { NextRequest } from "next/server";

export const runtime = "nodejs";

// In-memory store for active SSE connections
const connections = new Map<string, ReadableStreamDefaultController>();

// Global function to broadcast research updates to all connected clients
export function broadcastResearchUpdate(
  prospectId: string,
  data: Record<string, unknown>,
) {
  // Format the data as expected by the frontend data stream
  const streamData = {
    prospectId,
    ...data,
  };

  const message = `data: ${JSON.stringify(streamData)}\n\n`;

  connections.forEach((controller, connectionId) => {
    try {
      controller.enqueue(new TextEncoder().encode(message));
    } catch (error) {
      console.error(`Failed to send to connection ${connectionId}:`, error);
      connections.delete(connectionId);
    }
  });
}

export async function GET(_req: NextRequest) {
  const connectionId = crypto.randomUUID();

  const stream = new ReadableStream({
    start(controller) {
      // Store the controller for broadcasting
      connections.set(connectionId, controller);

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
      connections.delete(connectionId);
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
