import { type NextRequest, NextResponse } from "next/server";
import { BrandfetchSearchResponseSchema } from "@/app/actions/get-company-brand";
import type { CompanyBrand } from "@/app/types";

export async function GET(request: NextRequest) {
	const url = "https://api.brandfetch.io/v1/search"; // Example URL
	const headers = {
		Authorization: "Bearer YOUR_API_KEY", // Example API key
	};

	try {
		const res = await fetch(url, { headers });
		if (!res.ok) return NextResponse.json([]);

		const json = await res.json();
		const parsed = BrandfetchSearchResponseSchema.safeParse(json);
		if (!parsed.success) {
			return NextResponse.json([]);
		}

		// Rank: verified first, then by qualityScore, then by _score
		const ranked = [...parsed.data].sort((a, b) => {
			const v = Number(!!b.verified) - Number(!!a.verified);
			if (v !== 0) return v;
			const q = (b.qualityScore ?? 0) - (a.qualityScore ?? 0);
			if (q !== 0) return q;
			return (b._score ?? 0) - (a._score ?? 0);
		});

		const items: CompanyBrand[] = ranked.map((it) => ({
			name: it.name ?? it.domain ?? undefined,
			domain: it.domain ?? undefined,
			icon: it.icon ?? undefined,
		}));

		const data = items[0]; // Assuming we want to return the first item
		const email =
			data?.email && typeof data.email === "string" ? data.email : null;
		const score = typeof data?.score === "number" ? data.score : null;
		const verificationStatus = data?.verification?.status ?? null;

		return NextResponse.json({
			email,
			score,
			verificationStatus,
			raw: undefined,
		});
	} catch {
		return NextResponse.json([]);
	}
}
