import { NextResponse } from "next/server";
import { z } from "zod";
import { findOrCreateProspect, listProspects } from "@/lib/db/queries";

export const runtime = "nodejs";

const ProspectBodySchema = z.object({
  fullName: z.string().min(1),
  companyName: z.string().min(1),
  workEmail: z.string().email(),
  // Optional fields for enhanced prospect creation
  jobTitle: z.string().optional(),
  phoneNumber: z.string().optional(),
  linkedInUrl: z.string().url().optional().or(z.literal("")),
  companySize: z.string().optional(),
  industry: z.string().optional(),
  location: z.string().optional(),
  leadSource: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const body = ProspectBodySchema.parse(json);
    const result = await findOrCreateProspect({
      fullName: body.fullName,
      companyName: body.companyName,
      workEmail: body.workEmail.toLowerCase().trim(),
      jobTitle: body.jobTitle,
      phoneNumber: body.phoneNumber,
      linkedInUrl: body.linkedInUrl,
      companySize: body.companySize,
      industry: body.industry,
      location: body.location,
      leadSource: body.leadSource,
    });
    if (!result) {
      return NextResponse.json({ error: "Insert failed" }, { status: 500 });
    }

    // Automatically trigger research for new prospects
    // Fire-and-forget call to start background research
    const baseUrl = new URL(req.url).origin;
    void fetch(`${baseUrl}/api/prospects/research`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prospectId: result.id,
        fullName: body.fullName,
        companyName: body.companyName,
        workEmail: body.workEmail.toLowerCase().trim(),
      }),
    }).catch((error) => {
      console.error("Failed to trigger automatic research:", error);
      // Don't fail the prospect creation if research fails
    });

    return NextResponse.json({ id: result.id }, { status: 200 });
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.flatten() }, { status: 400 });
    }
    // Unique violation handling
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code?: string }).code === "23505"
    ) {
      return NextResponse.json(
        { error: "workEmail already exists" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "Unexpected server error" },
      { status: 500 },
    );
  }
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const search = url.searchParams.get("search") ?? undefined;
    const limitParam = url.searchParams.get("limit");
    const offsetParam = url.searchParams.get("offset");
    const limit = limitParam
      ? Math.min(Math.max(parseInt(limitParam, 10), 1), 200)
      : 50;
    const offset = offsetParam ? Math.max(parseInt(offsetParam, 10), 0) : 0;

    const rows = await listProspects({
      search: search || undefined,
      limit,
      offset,
    });
    return NextResponse.json({ prospects: rows }, { status: 200 });
  } catch (_err) {
    return NextResponse.json(
      { error: "Unexpected server error" },
      { status: 500 },
    );
  }
}
