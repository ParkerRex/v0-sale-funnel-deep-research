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
      (part.type === "tool-deepResearch" ||
        part.type === "tool-prospectResearch") &&
      part.state === "input-available"
    ) {
      artifactGenerating = true;
    }

    if (
      part.type === "tool-deepResearch" &&
      part.state === "output-available" &&
      part.output.format === "report"
    ) {
      artifactOutput = part.output;
    }

    if (
      part.type === "tool-prospectResearch" &&
      part.state === "output-available" &&
      part.output.format === "prospect_report"
    ) {
      artifactOutput = {
        title: "Prospect Research Report",
        kind: "text" as ArtifactKind,
        content: JSON.stringify(part.output),
      };
    }
  }

  const artifactContent = artifactOutput?.content || streamedArtifact.content;
  const artifact: UIArtifact = {
    content: artifactContent,
    isVisible:
      Boolean(artifactOutput) || (artifactGenerating && artifactContent !== ""),
    status: artifactOutput ? "idle" : streamedArtifact.status,
    title: artifactOutput?.title || streamedArtifact.title,
    kind: artifactOutput?.kind || streamedArtifact.kind,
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
      className="mt-4 border rounded-lg bg-background"
    >
      <div className="p-4 border-b">
        <h3 className="text-lg font-semibold">{artifact.title}</h3>
      </div>
      <div className="p-4">
        <ScrollArea className="h-[600px]">
          <artifactDefinition.content content={artifact.content} />
        </ScrollArea>
      </div>
    </div>
  );
}
