import { anthropic } from "@ai-sdk/anthropic";
import { convertToModelMessages, streamText, type UIMessage } from "ai";

// streaming responses up to 30s
export const MaxDuration = 30;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();
  const result = streamText({
    model: anthropic("claude-3-5-haiku-20241022"),
    messages: convertToModelMessages(messages),
  });
  return result.toUIMessageStreamResponse();
}
