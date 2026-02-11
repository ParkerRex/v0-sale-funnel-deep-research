import { NextResponse } from "next/server";
import { getProspectById, restoreProspect } from "@/lib/db/queries";

export const runtime = "nodejs";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(_req: Request, { params }: RouteParams) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Prospect ID is required" },
        { status: 400 },
      );
    }

    // Check if prospect exists and is deleted
    const existingProspect = await getProspectById(id);
    if (!existingProspect) {
      return NextResponse.json(
        { error: "Prospect not found" },
        { status: 404 },
      );
    }

    if (!existingProspect.deletedAt) {
      return NextResponse.json(
        { error: "Prospect is not deleted" },
        { status: 409 },
      );
    }

    const result = await restoreProspect(id);
    if (!result) {
      return NextResponse.json(
        { error: "Failed to restore prospect" },
        { status: 500 },
      );
    }

    // Return the restored prospect
    const restoredProspect = await getProspectById(id);
    return NextResponse.json(
      {
        message: "Prospect restored successfully",
        prospect: restoredProspect,
      },
      { status: 200 },
    );
  } catch (err: unknown) {
    console.error("Failed to restore prospect:", err);
    return NextResponse.json(
      { error: "Failed to restore prospect" },
      { status: 500 },
    );
  }
}
