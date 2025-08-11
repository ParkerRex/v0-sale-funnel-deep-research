import type { DataUIPart } from "ai";
import type { ComponentType, Dispatch, SetStateAction } from "react";
import type { CustomUIDataTypes } from "@/lib/ai/types";
import type { ArtifactKind } from "@/lib/artifacts/artifact-kind";
import type { UIArtifact } from "./artifact";

interface ArtifactContentProps {
  content: string;
}

type ArtifactConfig<T extends ArtifactKind> = {
  kind: T;
  description: string;
  content: ComponentType<ArtifactContentProps>;
  onStreamPart: (args: {
    setArtifact: Dispatch<SetStateAction<UIArtifact>>;
    streamPart: DataUIPart<CustomUIDataTypes>;
  }) => void;
};

export class Artifact<T extends ArtifactKind> {
  readonly kind: T;
  readonly description: string;
  readonly content: ComponentType<ArtifactContentProps>;
  readonly onStreamPart: (args: {
    setArtifact: Dispatch<SetStateAction<UIArtifact>>;
    streamPart: DataUIPart<CustomUIDataTypes>;
  }) => void;

  constructor(config: ArtifactConfig<T>) {
    this.kind = config.kind;
    this.description = config.description;
    this.content = config.content;
    this.onStreamPart = config.onStreamPart;
  }
}
