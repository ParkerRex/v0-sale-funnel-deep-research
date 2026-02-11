import "server-only";
import { ConvexHttpClient } from "convex/browser";

let cachedClient: ConvexHttpClient | null = null;

function getConvexUrl() {
  const url = process.env.CONVEX_URL;
  if (!url) {
    throw new Error(
      "Missing CONVEX_URL environment variable. Set it to your Convex deployment URL.",
    );
  }
  return url;
}

export function getConvexClient(): ConvexHttpClient {
  if (!cachedClient) {
    cachedClient = new ConvexHttpClient(getConvexUrl());
  }
  return cachedClient;
}
