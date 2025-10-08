import { NextResponse } from "next/server";
import { listDeletedProspects } from "@/lib/db/queries";

export const runtime = "nodejs";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const limit = Math.min(
      parseInt(url.searchParams.get("limit") || "50", 10),
      100,
    );
    const offset = Math.max(
      parseInt(url.searchParams.get("offset") || "0", 10),
      0,
    );

    const deletedProspects = await listDeletedProspects({ limit, offset });

    return NextResponse.json(
      {
        prospects: deletedProspects,
        count: deletedProspects.length,
        limit,
        offset,
      },
      { status: 200 },
    );
  } catch (err: unknown) {
    console.error("Failed to list deleted prospects:", err);
    return NextResponse.json(
      { error: "Failed to retrieve deleted prospects" },
      { status: 500 },
    );
  }
}
