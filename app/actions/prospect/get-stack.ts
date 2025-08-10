"use server";

// NOTE: This functionality would be better suited in a deep research agent using AI SDK
// The agent could intelligently gather tech stack information from multiple sources,
// validate the data, and provide richer insights about the company's technology choices

export type StackTech = {
  name: string;
  slug?: string;
  icon?: string;
};

/**
 * Fetch a company's stack using the BuiltWith API.
 * Pass a domain if possible (ex: vercel.com). Falls back gracefully if the API key is not set or data is missing.
 * 
 * CURRENTLY DISABLED - Returns empty array
 */
export async function getCompanyStack(target: string): Promise<StackTech[]> {
  return [];
}

/* COMMENTED OUT - To be replaced with AI SDK agent implementation

import { BuiltWithResponseSchema } from "@/lib/schemas";

export async function getCompanyStack(target: string): Promise<StackTech[]> {
  if (!target || !target.trim()) return [];

  // Try common env var names
  const key =
    process.env.BUILTWITH_API_KEY ||
    process.env.BUILT_WITH_API_KEY ||
    process.env.BUILTWITH_KEY;

  // Normalize the lookup value for BuiltWith
  const lookup = target.includes(".")
    ? target.replace(/^https?:\/\//i, "")
    : target;

  // If no key, return empty array (component will show defaults)
  if (!key) return [];

  // BuiltWith v20 API format: https://api.builtwith.com/v20/api.json?KEY=...&LOOKUP=domain.com
  const url = `https://api.builtwith.com/v20/api.json?KEY=${encodeURIComponent(
    key,
  )}&LOOKUP=${encodeURIComponent(lookup)}`;

  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return [];

    const json = await res.json();
    const parsed = BuiltWithResponseSchema.safeParse(json);
    if (!parsed.success) return [];

    // Robust parsing across potential shapes
    const technologies =
      parsed.data?.Results?.[0]?.Result?.Technologies ??
      parsed.data?.results?.[0]?.technologies ??
      parsed.data?.Technologies ??
      parsed.data?.technologies ??
      [];

    const normalizeSlug = (s?: string) =>
      (s || "")
        .toLowerCase()
        .replace(/[+]/g, "plus")
        .replace(/[^a-z0-9]+/g, "");

    const items: StackTech[] = technologies.map((t: any) => {
      const name: string = String(t?.Name ?? t?.name ?? "Unknown");
      const slug = normalizeSlug(t?.Slug ?? t?.slug ?? name);
      const icon =
        (typeof t?.Icon === "string" && t.Icon) ||
        (typeof t?.icon === "string" && t.icon) ||
        (slug ? `https://cdn.simpleicons.org/${slug}/ffffff` : undefined);

      return { name, slug, icon };
    });

    // Deduplicate by slug/name
    const seen = new Set<string>();
    const unique = items.filter((it) => {
      const k = (it.slug || it.name).toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });

    return unique.slice(0, 32);
  } catch {
    return [];
  }
}
*/
