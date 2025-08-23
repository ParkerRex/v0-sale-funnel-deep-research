"use client";

import { useEffect, useRef, useState } from "react";
import { useDataStream } from "@/components/data-stream-provider";

export function useResearchStream() {
  const [isConnected, setIsConnected] = useState(false);
  const [connectionId, setConnectionId] = useState<string | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);
  const { setDataStream } = useDataStream();

  useEffect(() => {
    // Connect to the research stream
    const eventSource = new EventSource("/api/prospects/research/stream");
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      console.log("[Research Stream] Connected");
      setIsConnected(true);
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log("[Research Stream] Received:", data);

        if (data.type === "connection") {
          setConnectionId(data.connectionId);
          return;
        }

        // Forward research updates to the data stream provider
        if (data.prospectId) {
          // The data is already in the correct format from the research tool
          // Just forward it to the data stream provider
          setDataStream((prev) => [...prev, data]);
        }
      } catch (error) {
        console.error("[Research Stream] Failed to parse message:", error);
      }
    };

    eventSource.onerror = (error) => {
      console.error("[Research Stream] Error:", error);
      setIsConnected(false);
    };

    // Cleanup on unmount
    return () => {
      eventSource.close();
      setIsConnected(false);
      setConnectionId(null);
    };
  }, [setDataStream]);

  return {
    isConnected,
    connectionId,
    disconnect: () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        setIsConnected(false);
        setConnectionId(null);
      }
    },
  };
}
