"use server";

import { BrandfetchSearchResponseSchema } from "@/lib/schemas";

// Normalize Brandfetch v2 search results to a small, consistent shape
export type CompanyBrand = {
	name?: string;
	domain?: string;
	icon?: string;
};

// Uses BRANDFETCH_API_KEY if present. Works unauthenticated if Brandfetch allows it.
export async function getCompanyBrand(query: string): Promise<CompanyBrand[]> {
	if (!query || !query.trim()) return [];

	const headers: Record<string, string> = { Accept: "application/json" };
	const apiKey = process.env.BRANDFETCH_API_KEY;
	if (apiKey) headers["Authorization"] = `Bearer ${apiKey}`;

	const url = `https://api.brandfetch.io/v2/search/${encodeURIComponent(
		query.trim(),
	)}`;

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
			icon: it.icon ?? undefined,
		}));

		return items;
	} catch {
		return [];
	}
}
