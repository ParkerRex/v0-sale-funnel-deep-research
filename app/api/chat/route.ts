import { openai } from "@ai-sdk/openai";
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

export async function POST(req: Request) {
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
  } = await req.json();

  const chat = await readChat(id);
  let currentMessages: ChatMessage[] = chat.messages;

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
  const stream = createUIMessageStream<ChatMessage>({
    execute: ({ writer: dataStream }) => {
      const result = streamText({
        model: openai("gpt-5-mini"),
        system: systemPrompt(),
        messages: convertToModelMessages(currentMessages),
        tools: getTools({
          dataStream,
          messageId,
          contextForLLM: convertToModelMessages(currentMessages),
        }),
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

      result.consumeStream();

      dataStream.merge(
        result.toUIMessageStream({
          sendReasoning: true,
        }),
      );
    },
    onFinish: ({ messages }) => {
      console.log("onFinish assistant messages");
      console.dir(messages, { depth: null });
      saveChat({
        id,
        messages: [...currentMessages, ...messages],
        activeStreamId: null,
      });
    },
    generateId: () => messageId,
  });
  return new Response(stream.pipeThrough(new JsonToSseTransformStream()));
}
