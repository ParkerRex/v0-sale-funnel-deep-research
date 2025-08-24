import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getProspectById,
  hardDeleteProspect,
  softDeleteProspect,
  updateProspect,
} from "@/lib/db/queries";

export const runtime = "nodejs";

const UpdateProspectSchema = z.object({
  fullName: z.string().min(1).optional(),
  companyName: z.string().min(1).optional(),
  workEmail: z.string().email().optional(),
  jobTitle: z.string().optional(),
  phoneNumber: z.string().optional(),
  linkedInUrl: z.string().url().optional().or(z.literal("")),
  companySize: z.string().optional(),
  industry: z.string().optional(),
  location: z.string().optional(),
  leadSource: z.string().optional(),
  leadScore: z.number().min(0).max(100).optional(),
  tags: z.array(z.string()).optional(),
  notes: z.string().optional(),
});

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(req: Request, { params }: RouteParams) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Prospect ID is required" },
        { status: 400 },
      );
    }

    const prospect = await getProspectById(id);

    if (!prospect) {
      return NextResponse.json(
        { error: "Prospect not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({ prospect }, { status: 200 });
  } catch (err: unknown) {
    console.error("Failed to get prospect:", err);
    return NextResponse.json(
      { error: "Failed to retrieve prospect" },
      { status: 500 },
    );
  }
}

export async function PATCH(req: Request, { params }: RouteParams) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Prospect ID is required" },
        { status: 400 },
      );
    }

    const json = await req.json();
    const body = UpdateProspectSchema.parse(json);

    // Check if prospect exists
    const existingProspect = await getProspectById(id);
    if (!existingProspect) {
      return NextResponse.json(
        { error: "Prospect not found" },
        { status: 404 },
      );
    }

    const result = await updateProspect({
      id,
      ...body,
    });

    if (!result) {
      return NextResponse.json({ error: "Update failed" }, { status: 500 });
    }

    // Return the updated prospect
    const updatedProspect = await getProspectById(id);
    return NextResponse.json({ prospect: updatedProspect }, { status: 200 });
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.flatten() }, { status: 400 });
    }

    // Handle unique constraint violations (e.g., duplicate email)
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code?: string }).code === "23505"
    ) {
      return NextResponse.json(
        { error: "Email address already exists" },
        { status: 409 },
      );
    }

    console.error("Failed to update prospect:", err);
    return NextResponse.json(
      { error: "Failed to update prospect" },
      { status: 500 },
    );
  }
}

export async function DELETE(req: Request, { params }: RouteParams) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Prospect ID is required" },
        { status: 400 },
      );
    }

    const url = new URL(req.url);
    const hard = url.searchParams.get("hard") === "true";
    const deletedBy = url.searchParams.get("deletedBy") || "system";

    // Check if prospect exists and is not already deleted
    const existingProspect = await getProspectById(id);
    if (!existingProspect) {
      return NextResponse.json(
        { error: "Prospect not found" },
        { status: 404 },
      );
    }

    if (existingProspect.deletedAt && !hard) {
      return NextResponse.json(
        { error: "Prospect is already deleted" },
        { status: 409 },
      );
    }

    let result;
    if (hard) {
      // Hard delete - permanently remove from database
      result = await hardDeleteProspect(id);
      if (!result) {
        return NextResponse.json(
          { error: "Failed to delete prospect" },
          { status: 500 },
        );
      }
      return NextResponse.json(
        { message: "Prospect permanently deleted" },
        { status: 200 },
      );
    } else {
      // Soft delete - mark as deleted but keep in database
      result = await softDeleteProspect({ id, deletedBy });
      if (!result) {
        return NextResponse.json(
          { error: "Failed to delete prospect" },
          { status: 500 },
        );
      }
      return NextResponse.json(
        { message: "Prospect deleted successfully", id: result.id },
        { status: 200 },
      );
    }
  } catch (err: unknown) {
    console.error("Failed to delete prospect:", err);
    return NextResponse.json(
      { error: "Failed to delete prospect" },
      { status: 500 },
    );
  }
}
