"use server";

import { BrandfetchSearchResponseSchema } from "@/lib/schemas";

// Normalize Brandfetch v2 search results to a small, consistent shape
export type CompanyBrand = {
  name?: string;
  domain?: string;
  icon?: string;
};

// Uses BRANDFETCH_API_KEY if present. Works unauthenticated if Brandfetch allows it.
// naive server-side in-memory cache for results by query
const brandCache = new Map<string, { at: number; data: CompanyBrand[] }>();
const BRAND_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

export async function getCompanyBrand(query: string): Promise<CompanyBrand[]> {
  if (!query || !query.trim()) return [];

  const headers: Record<string, string> = { Accept: "application/json" };
  const apiKey = process.env.BRANDFETCH_API_KEY;
  if (apiKey) headers["Authorization"] = `Bearer ${apiKey}`;

  const key = query.trim().toLowerCase();
  const cached = brandCache.get(key);
  if (cached && Date.now() - cached.at < BRAND_CACHE_TTL_MS) {
    return cached.data;
  }

  const url = `https://api.brandfetch.io/v2/search/${encodeURIComponent(key)}`;

  try {
    const res = await fetch(url, { headers });
    if (!res.ok) return [];

    const json = await res.json();
    const parsed = BrandfetchSearchResponseSchema.safeParse(json);
    if (!parsed.success) {
      return [];
    }

    const items = parsed.data.map((it) => ({
      name: it.name ?? it.domain ?? undefined,
      domain: it.domain ?? undefined,
      // Prefer Brandfetch icon when present; fallback to Logo Link by domain if available
      icon:
        it.icon ??
        (it.domain
          ? `https://cdn.brandfetch.io/${encodeURIComponent(
              it.domain,
            )}?c=${encodeURIComponent(process.env.BRANDFETCH_CLIENT_ID || "")}`
          : undefined),
    }));
    brandCache.set(key, { at: Date.now(), data: items });
    return items;
  } catch {
    return [];
  }
}
