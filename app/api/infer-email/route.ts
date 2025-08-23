import type { NextRequest } from "next/server";
import { inferEmail } from "@/app/actions/prospect/get-email-enrichment";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const name = searchParams.get("name") || "";
  const company = searchParams.get("company") || "";
  const result = await inferEmail(name, company);
  return Response.json(result);
}
