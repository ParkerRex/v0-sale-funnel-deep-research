import { smoothStream, streamText } from "ai";

// Fallback update prompt until a richer prompt is added
const updateDocumentPrompt = (content: string, _kind: string) =>
  `Refine and improve the following ${_kind} content. Keep the structure and voice consistent.\n\n---\n${content}\n---`;

import { getLanguageModel } from "@/lib/ai/providers";
import { createDocumentHandler } from "@/lib/artifacts/server";

export const textDocumentHandler = createDocumentHandler<"text">({
  kind: "text",
  onCreateDocument: async ({
    title,
    description,
    dataStream,
    prompt,
    selectedModel,
  }) => {
    let draftContent = "";

    const { fullStream } = streamText({
      model: getLanguageModel(selectedModel),
      providerOptions: {
        telemetry: { isEnabled: true },
      },
      system:
        "Write about the given topic. Markdown is supported. Use headings wherever appropriate.",
      experimental_transform: smoothStream({ chunking: "word" }),
      prompt,
    });

    for await (const delta of fullStream) {
      const { type } = delta;

      if (type === "text-delta") {
        const { text } = delta;

        draftContent += text;

        dataStream.write({
          type: "data-textDelta",
          data: text,
          transient: true,
        });
      }
    }

    return draftContent;
  },
  onUpdateDocument: async ({
    document,
    description,
    dataStream,
    selectedModel,
  }) => {
    let draftContent = "";

    const { fullStream } = streamText({
      model: getLanguageModel(selectedModel),
      system: updateDocumentPrompt(
        String((document as any).content ?? ""),
        "text",
      ),
      experimental_transform: smoothStream({ chunking: "word" }),
      prompt: description,
      experimental_telemetry: {
        isEnabled: true,
        functionId: "refine-text",
      },
      providerOptions: {
        openai: {
          prediction: {
            type: "content",
            content: String((document as any).content ?? ""),
          },
        },
      },
    });

    for await (const delta of fullStream) {
      const { type } = delta;

      if (type === "text-delta") {
        const { text } = delta;

        draftContent += text;
        dataStream.write({
          type: "data-textDelta",
          data: text,
          transient: true,
        });
      }
    }

    return draftContent;
  },
});
