import { getCompanyStack } from "@/app/actions/prospect/get-stack";
import type { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const target = searchParams.get("target") || "";
  const results = await getCompanyStack(target);
  return Response.json(results, {
    headers: {
      "Cache-Control": "public, max-age=600",
    },
  });
}
