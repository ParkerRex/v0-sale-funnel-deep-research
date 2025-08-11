import { kv } from "@vercel/kv";
import { generateId } from "ai";
import type { ChatMessage } from "@/lib/ai/types";

type ChatData = {
  id: string;
  messages: ChatMessage[];
  activeStreamId?: string | null;
  createdAt: number;
};

const CHAT_KEY = (id: string) => `chat:${id}`;
const CHAT_INDEX = "chat:index"; // sorted set by updatedAt

export async function createChat(): Promise<string> {
  const id = generateId();
  const now = Date.now();
  const data: ChatData = { id, messages: [], createdAt: now };
  await kv.set(CHAT_KEY(id), data);
  await kv.zadd(CHAT_INDEX, { score: now, member: id });
  return id;
}

export async function saveChat({
  id,
  activeStreamId,
  messages,
}: {
  id: string;
  activeStreamId?: string | null;
  messages?: ChatMessage[];
}): Promise<void> {
  const existing = await kv.get<ChatData>(CHAT_KEY(id));
  const base: ChatData = existing ?? {
    id,
    messages: [],
    createdAt: Date.now(),
  };
  const next: ChatData = {
    ...base,
    messages: messages ?? base.messages,
    activeStreamId: activeStreamId ?? base.activeStreamId,
  };
  await kv.set(CHAT_KEY(id), next);
  await kv.zadd(CHAT_INDEX, { score: Date.now(), member: id });
}

export async function appendMessageToChat({
  id,
  message,
}: {
  id: string;
  message: ChatMessage;
}): Promise<void> {
  const chat = await readChat(id);
  chat.messages.push(message);
  await kv.set(CHAT_KEY(id), chat);
  await kv.zadd(CHAT_INDEX, { score: Date.now(), member: id });
}

export async function readChat(id: string): Promise<ChatData> {
  const existing = await kv.get<ChatData>(CHAT_KEY(id));
  if (existing) return existing;
  // Auto-create if missing
  const now = Date.now();
  const data: ChatData = { id, messages: [], createdAt: now };
  await kv.set(CHAT_KEY(id), data);
  await kv.zadd(CHAT_INDEX, { score: now, member: id });
  return data;
}

export async function readAllChats(): Promise<ChatData[]> {
  // Read latest 50 chats by updated time
  const ids = (await kv.zrange(CHAT_INDEX, -50, -1)) as string[];
  if (ids.length === 0) return [];
  const results = await Promise.all(
    ids.map(
      async (id: string) => (await kv.get<ChatData>(CHAT_KEY(id))) ?? null,
    ),
  );
  return results.filter((x: ChatData | null): x is ChatData => x != null);
}
