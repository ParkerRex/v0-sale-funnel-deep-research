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

// Function to add a connection
export function addConnection(
  connectionId: string,
  controller: ReadableStreamDefaultController,
) {
  connections.set(connectionId, controller);
}

// Function to remove a connection
export function removeConnection(connectionId: string) {
  connections.delete(connectionId);
}
