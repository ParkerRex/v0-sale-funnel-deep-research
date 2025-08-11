import { type NextRequest, NextResponse } from "next/server";
import {
  BrandfetchSearchResponseSchema,
  HunterEmailFinderResponseSchema,
} from "@/lib/schemas";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";

  const url = `https://api.brandfetch.io/v1/search?q=${encodeURIComponent(q)}`;
  const headers = {
    Authorization: `Bearer ${process.env.BRANDFETCH_API_KEY}`,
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

    // Use Hunter's email-finder for the top-ranked company
    const top = ranked[0];
    let email: string | null = null;
    let score: number | null = null;
    let verificationStatus: string | null = null;
    if (top?.domain) {
      try {
        const r = await fetch(
          `https://api.hunter.io/v2/email-finder?domain=${encodeURIComponent(top.domain)}&first_name=&last_name=&api_key=${encodeURIComponent(process.env.HUNTER_API_KEY || "")}`,
        );
        if (r.ok) {
          const j = await r.json();
          const hunter = HunterEmailFinderResponseSchema.safeParse(j);
          if (hunter.success) {
            email = hunter.data.data?.email ?? null;
            score = hunter.data.data?.score ?? null;
            verificationStatus = hunter.data.data?.verification?.status ?? null;
          }
        }
      } catch {}
    }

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
