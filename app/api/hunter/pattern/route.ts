import { HunterDomainSearchResponseSchema } from "@/lib/schemas";
import type { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const domain = searchParams.get("domain") || "";
  if (!domain) {
    return new Response(JSON.stringify({ error: "Missing domain" }), {
      status: 400,
    });
  }

  const apiKey = process.env.HUNTER_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: "HUNTER_API_KEY not configured" }),
      { status: 500 },
    );
  }

  const url = `https://api.hunter.io/v2/domain-search?domain=${encodeURIComponent(
    domain,
  )}&only_main_domain=true&api_key=${encodeURIComponent(apiKey)}`;

  try {
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) {
      return new Response(JSON.stringify({ error: "hunter request failed" }), {
        status: 502,
      });
    }
    const json = await res.json();
    const parsed = HunterDomainSearchResponseSchema.safeParse(json);
    if (!parsed.success) {
      return new Response(
        JSON.stringify({ error: "unexpected hunter shape" }),
        { status: 502 },
      );
    }
    const pattern = parsed.data?.data?.pattern ?? null;
    // Common examples: "first_last", "first.last", "first", "flast", "firstl", "f.last"
    return Response.json({ pattern });
  } catch {
    return new Response(JSON.stringify({ error: "hunter request failed" }), {
      status: 500,
    });
  }
}
