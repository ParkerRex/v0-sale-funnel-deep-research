import { NextResponse } from "next/server";
import { z } from "zod";
import { bulkSoftDeleteProspects } from "@/lib/db/queries";

export const runtime = "nodejs";

const BulkDeleteSchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(50), // Limit to 50 prospects at once
  deletedBy: z.string().min(1),
});

export async function DELETE(req: Request) {
  try {
    const json = await req.json();
    const body = BulkDeleteSchema.parse(json);

    if (body.ids.length === 0) {
      return NextResponse.json(
        { error: "No prospect IDs provided" },
        { status: 400 },
      );
    }

    if (body.ids.length > 50) {
      return NextResponse.json(
        {
          error: "Cannot delete more than 50 prospects at once",
        },
        { status: 400 },
      );
    }

    const deletedCount = await bulkSoftDeleteProspects({
      ids: body.ids,
      deletedBy: body.deletedBy,
    });

    return NextResponse.json(
      {
        message: `Successfully deleted ${deletedCount} prospects`,
        deletedCount,
        requestedCount: body.ids.length,
      },
      { status: 200 },
    );
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.flatten() }, { status: 400 });
    }

    console.error("Failed to bulk delete prospects:", err);
    return NextResponse.json(
      { error: "Failed to delete prospects" },
      { status: 500 },
    );
  }
}
