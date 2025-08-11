import { NextResponse } from "next/server";
import { z } from "zod";
import { findOrCreateProspect } from "@/lib/db/queries";

export const runtime = "nodejs";

const ProspectBodySchema = z.object({
  fullName: z.string().min(1),
  companyName: z.string().min(1),
  workEmail: z.string().email(),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const body = ProspectBodySchema.parse(json);
    const result = await findOrCreateProspect({
      fullName: body.fullName,
      companyName: body.companyName,
      workEmail: body.workEmail.toLowerCase().trim(),
    });
    if (!result) {
      return NextResponse.json({ error: "Insert failed" }, { status: 500 });
    }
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
      // @ts-expect-error runtime property access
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
