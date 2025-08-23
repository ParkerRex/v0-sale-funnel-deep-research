"use client";

import { useEffect, useRef, useState } from "react";
import { useDataStream } from "@/components/data-stream-provider";
import { useResearchStatus } from "../components/research-status-provider";

export function useResearchStream() {
  const [isConnected, setIsConnected] = useState(false);
  const [connectionId, setConnectionId] = useState<string | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);
  const { setDataStream } = useDataStream();
  const { updateResearchStatus } = useResearchStatus();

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

        // Forward research updates to both data stream and research status
        if (data.prospectId) {
          // Forward to data stream provider for artifact system
          setDataStream((prev) => [...prev, data]);

          // Update research status tracking
          if (data.type && data.title) {
            updateResearchStatus(data.prospectId, {
              type: data.type,
              title: data.title,
              timestamp: data.timestamp || Date.now(),
              status: data.status || "running",
            });
          }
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
  }, [setDataStream, updateResearchStatus]);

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
