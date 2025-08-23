import { type NextRequest, NextResponse } from "next/server";
import { listResearchSessionsByProspect } from "@/lib/db/queries";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const prospectId = searchParams.get("prospectId");

  if (!prospectId) {
    return NextResponse.json(
      { error: "prospectId is required" },
      { status: 400 },
    );
  }

  try {
    const sessions = await listResearchSessionsByProspect({
      prospectId,
      limit: 100,
    });

    return NextResponse.json({ sessions });
  } catch (error) {
    console.error("Failed to fetch research sessions:", error);
    return NextResponse.json(
      { error: "Failed to fetch research sessions" },
      { status: 500 },
    );
  }
}
