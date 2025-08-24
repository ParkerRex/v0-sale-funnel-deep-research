"use client";

import { useResearchStream } from "../hooks/use-research-stream";

export function ResearchStreamManager() {
  const { isConnected, connectionId } = useResearchStream();

  // This component doesn't render anything visible, it just manages the connection
  return (
    <div className="hidden">
      {/* Debug info - remove in production */}
      {process.env.NODE_ENV === "development" && (
        <div className="fixed right-4 bottom-4 z-50 rounded bg-black/80 p-2 text-white text-xs">
          Research Stream: {isConnected ? "Connected" : "Disconnected"}
          {connectionId && <div>ID: {connectionId.slice(0, 8)}</div>}
        </div>
      )}
    </div>
  );
}
