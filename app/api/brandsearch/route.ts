import type { NextRequest } from "next/server";
import { getCompanyBrand } from "@/app/actions/prospect/get-brand";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const results = await getCompanyBrand(q);
  return Response.json(results, {
    headers: {
      // Allow CDN/browser caching, enable stale-while-revalidate for snappy UX
      "Cache-Control":
        "public, s-maxage=300, max-age=120, stale-while-revalidate=600",
    },
  });
}
