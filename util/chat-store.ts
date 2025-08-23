import { generateId } from "ai";
import { createClient } from "redis";
import type { ChatMessage } from "@/lib/ai/types";

type ChatData = {
  id: string;
  messages: ChatMessage[];
  activeStreamId?: string | null;
  createdAt: number;
};

const CHAT_KEY = (id: string) => `chat:${id}`;
const CHAT_INDEX = "chat:index"; // sorted set by updatedAt

// Create Redis client singleton
let redis: ReturnType<typeof createClient> | null = null;

async function getRedisClient() {
  if (!redis) {
    redis = createClient({ url: process.env.REDIS_URL });
    await redis.connect();
  }
  return redis;
}

export async function createChat(): Promise<string> {
  const client = await getRedisClient();
  const id = generateId();
  const now = Date.now();
  const data: ChatData = { id, messages: [], createdAt: now };
  await client.set(CHAT_KEY(id), JSON.stringify(data));
  await client.zAdd(CHAT_INDEX, { score: now, value: id });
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
  const client = await getRedisClient();
  const existingStr = await client.get(CHAT_KEY(id));
  const existing = existingStr ? (JSON.parse(existingStr) as ChatData) : null;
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
  await client.set(CHAT_KEY(id), JSON.stringify(next));
  await client.zAdd(CHAT_INDEX, { score: Date.now(), value: id });
}

export async function appendMessageToChat({
  id,
  message,
}: {
  id: string;
  message: ChatMessage;
}): Promise<void> {
  const client = await getRedisClient();
  const chat = await readChat(id);
  chat.messages.push(message);
  await client.set(CHAT_KEY(id), JSON.stringify(chat));
  await client.zAdd(CHAT_INDEX, { score: Date.now(), value: id });
}

export async function readChat(id: string): Promise<ChatData> {
  const client = await getRedisClient();
  const existingStr = await client.get(CHAT_KEY(id));
  if (existingStr) {
    const parsed = JSON.parse(existingStr) as ChatData;
    // Ensure messages array exists
    if (!parsed.messages) {
      parsed.messages = [];
    }
    return parsed;
  }
  // Auto-create if missing
  const now = Date.now();
  const data: ChatData = { id, messages: [], createdAt: now };
  await client.set(CHAT_KEY(id), JSON.stringify(data));
  await client.zAdd(CHAT_INDEX, { score: now, value: id });
  return data;
}

export async function readAllChats(): Promise<ChatData[]> {
  const client = await getRedisClient();
  // Read latest 50 chats by updated time
  const ids = await client.zRange(CHAT_INDEX, -50, -1);
  if (ids.length === 0) return [];
  const results = await Promise.all(
    ids.map(async (id: string) => {
      const dataStr = await client.get(CHAT_KEY(id));
      return dataStr ? (JSON.parse(dataStr) as ChatData) : null;
    }),
  );
  return results.filter((x: ChatData | null): x is ChatData => x != null);
}

export async function deleteChat(id: string): Promise<void> {
  const client = await getRedisClient();
  await client.del(CHAT_KEY(id));
  await client.zRem(CHAT_INDEX, id);
}
