import type { ChatMessage } from "@/lib/ai/types";
import type { ArtifactKind } from "@/lib/artifacts/artifact-kind";
import { textArtifact } from "@/lib/artifacts/text/client";
import { ScrollArea } from "./ui/scroll-area";
import { useArtifact } from "./use-artifact";

export const artifactDefinitions = [textArtifact];

export interface UIArtifact {
  title: string;
  documentId: string;
  kind: ArtifactKind;
  content: string;
  messageId: string;
  isVisible: boolean;
  status: "streaming" | "idle";
}

export function Artifact({ parts }: { parts: ChatMessage["parts"] }) {
  const { artifact: streamedArtifact } = useArtifact();

  // Assume at most one artifact-producing tool output per message
  let artifactOutput: {
    title: string;
    kind: ArtifactKind;
    content: string;
  } | null = null;
  let artifactGenerating: boolean = false;
  for (const part of parts) {
    if (
      part.type === "tool-prospectResearch" &&
      part.state === "input-available"
    ) {
      artifactGenerating = true;
    }

    // deepResearch is currently excluded from build; ignore its outputs here

    if (
      part.type === "tool-prospectResearch" &&
      part.state === "output-available" &&
      part.output.format === "prospect_report"
    ) {
      // Prefer streamed artifact content for prospect research; do not override with JSON
      artifactOutput = {
        title: "Prospect Research Report",
        kind: "text" as ArtifactKind,
        content: "",
      };
    }
  }

  // Prefer streamed artifact content/title over static tool output
  const artifactContent =
    streamedArtifact.content || artifactOutput?.content || "";
  const artifact: UIArtifact = {
    content: artifactContent,
    isVisible:
      artifactContent !== "" || artifactGenerating || Boolean(artifactOutput),
    status: streamedArtifact.status,
    title: streamedArtifact.title || artifactOutput?.title || "",
    kind:
      streamedArtifact.kind || artifactOutput?.kind || ("text" as ArtifactKind),
    documentId: "", // use document id for more than 1 artifact per message
    messageId: "", // use message id for more than 1 artifact per message
  };

  if (!artifact.isVisible) {
    return null;
  }

  const artifactDefinition = artifactDefinitions.find(
    (definition) => definition.kind === artifact.kind,
  );

  if (!artifactDefinition) {
    throw new Error("Artifact definition not found!");
  }

  return (
    <div
      data-testid="artifact"
      className="mt-4 rounded-lg border bg-background"
    >
      <div className="border-b p-4">
        <h3 className="font-semibold text-lg">{artifact.title}</h3>
      </div>
      <div className="p-4">
        <ScrollArea className="h-[600px]">
          <artifactDefinition.content content={artifact.content} />
        </ScrollArea>
      </div>
    </div>
  );
}
