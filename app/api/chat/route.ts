import { openai } from "@ai-sdk/openai";
import type { CoreMessage } from "ai";
import {
  convertToModelMessages,
  createUIMessageStream,
  generateId,
  JsonToSseTransformStream,
  stepCountIs,
  streamText,
} from "ai";
import { systemPrompt } from "@/lib/ai/prompts";
import { getTools } from "@/lib/ai/tools/tools";
import type { ChatMessage } from "@/lib/ai/types";
import { readChat, saveChat } from "@/util/chat-store";

// Resumable streams optional: disabled by default (no-op)

export const runtime = "nodejs";

function getFirstTextPart(message: ChatMessage): string | undefined {
  for (const part of message.parts ?? []) {
    if ("text" in part && typeof part.text === "string") {
      return part.text;
    }
    if ("data" in part && typeof part.data === "string") {
      return part.data;
    }
  }
  return undefined;
}

function ensureMessageParts(message: ChatMessage): ChatMessage {
  if (Array.isArray(message.parts) && message.parts.length > 0) {
    return message;
  }

  const textContent = getFirstTextPart(message) ?? "";
  return {
    ...message,
    parts: textContent
      ? [
          {
            type: "text",
            text: textContent,
          },
        ]
      : [],
  };
}

export async function POST(req: Request) {
  const body = await req.json();
  console.log("[Chat API] Received request:", {
    id: body.id,
    trigger: body.trigger,
    hasMessage: !!body.message,
    messageRole: body.message?.role,
    messageContent: `${getFirstTextPart(body.message)?.substring(0, 100) ?? ""}...`,
  });

  const {
    message: prevMessages,
    id,
    trigger,
    messageId: userMessageId,
  }: {
    message: ChatMessage | undefined;
    id: string;
    trigger: "submit-message" | "regenerate-message";
    messageId: string | undefined;
  } = body;

  const chat = await readChat(id);
  let currentMessages: ChatMessage[] = chat?.messages || [];

  if (trigger === "submit-message") {
    if (userMessageId != null) {
      const messageIndex = currentMessages.findIndex(
        (m) => m.id === userMessageId,
      );

      if (messageIndex === -1) {
        throw new Error(`message ${userMessageId} not found`);
      }

      currentMessages = currentMessages.slice(0, messageIndex);
      if (prevMessages) currentMessages.push(prevMessages);
    } else {
      if (prevMessages) {
        currentMessages = [...currentMessages, prevMessages];
      }
    }
  } else if (trigger === "regenerate-message") {
    const messageIndex =
      userMessageId == null
        ? currentMessages.length - 1
        : currentMessages.findIndex((message) => message.id === userMessageId);

    if (messageIndex === -1) {
      throw new Error(`message ${userMessageId} not found`);
    }

    // set the messages to the message before the assistant message
    currentMessages = currentMessages.slice(
      0,
      currentMessages[messageIndex].role === "assistant"
        ? messageIndex
        : messageIndex + 1,
    );
  }

  const messageId = generateId();

  // const streamId = generateId(); // reserved for optional resumable streams

  // save the user message
  saveChat({ id, messages: currentMessages, activeStreamId: null });

  // Ensure messages are properly formatted for conversion
  const validMessages = currentMessages.filter((msg) => msg?.role);
  let modelMessages: CoreMessage[] = [];
  try {
    if (validMessages.length > 0) {
      // Ensure all messages have the correct structure with parts
      const messagesWithParts = validMessages.map(ensureMessageParts);
      modelMessages = convertToModelMessages(messagesWithParts);
    }
  } catch (error) {
    console.error("Error converting messages:", error);
    // Fallback to simple format
    modelMessages = validMessages.map((msg) => ({
      role: msg.role,
      content: getFirstTextPart(msg) ?? "",
    }));
  }

  console.log("[Chat API] Model messages:", {
    count: modelMessages.length,
    messages: modelMessages.map((m) => ({
      role: m.role,
      contentPreview:
        typeof m.content === "string"
          ? m.content.substring(0, 50)
          : JSON.stringify(m.content).substring(0, 50),
    })),
  });

  const stream = createUIMessageStream<ChatMessage>({
    execute: async ({ writer: dataStream }) => {
      const tools = getTools({
        dataStream,
        messageId,
        contextForLLM: modelMessages,
      });
      console.log("[Chat API] Available tools:", Object.keys(tools));

      console.log("[Chat API] Starting stream execution");

      try {
        const result = await streamText({
          model: openai("gpt-4o-mini"),
          system: systemPrompt(),
          messages: modelMessages,
          tools,
          onChunk: (chunk) => {
            console.log("[Chat API] Chunk received:", chunk.chunk.type);
          },
          stopWhen: [
            stepCountIs(5),
            ({ steps }) => {
              return steps.some((step) => {
                const toolResults = step.content;
                return toolResults.some((toolResult) => {
                  if (
                    toolResult.type === "tool-result" &&
                    toolResult.toolName === "prospectResearch" &&
                    typeof toolResult.output === "object" &&
                    toolResult.output !== null &&
                    (toolResult.output as { format?: string }).format ===
                      "prospect_report"
                  ) {
                    return true;
                  }
                  return false;
                });
              });
            },
          ],
        });

        // Don't consume the stream, merge it with the dataStream
        const uiStream = result.toUIMessageStream<ChatMessage>({
          sendReasoning: true,
        });

        console.log("[Chat API] Merging UI stream");
        return dataStream.merge(uiStream);
      } catch (error) {
        console.error("[Chat API] Stream error:", error);
        throw error;
      }
    },
    onFinish: async ({ messages }) => {
      // Filter out empty messages before saving
      const validMessages = messages.filter((msg) => msg?.role);
      console.log("[Chat API] onFinish - Saving messages:", {
        chatId: id,
        previousCount: currentMessages.length,
        newCount: validMessages.length,
        totalCount: currentMessages.length + validMessages.length,
      });

      if (validMessages.length > 0) {
        try {
          await saveChat({
            id,
            messages: [...currentMessages, ...validMessages],
            activeStreamId: null,
          });
          console.log("[Chat API] Messages saved successfully to Redis");
        } catch (error) {
          console.error("[Chat API] Failed to save messages:", error);
        }
      }
    },
    generateId: () => messageId,
  });
  return new Response(stream.pipeThrough(new JsonToSseTransformStream()));
}
