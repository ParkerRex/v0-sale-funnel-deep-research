import { NextResponse } from "next/server";
import { z } from "zod";
import { createProspectResearchConfig } from "@/lib/ai/tools/configuration";
import { runProspectResearcher } from "@/lib/ai/tools/prospect-researcher";
import type { StreamWriter } from "@/lib/ai/types";
import { updateProspect } from "@/lib/db/queries";
import { broadcastResearchUpdate } from "@/lib/research-stream";
import { generateUUID } from "@/lib/utils";

export const runtime = "nodejs";

const ResearchRequestSchema = z.object({
  prospectId: z.string().min(1),
  fullName: z.string().min(1),
  companyName: z.string().min(1),
  workEmail: z.string().email(),
});

// In-memory store for research results (in production, use Redis or database)
const researchResults = new Map<string, unknown>();

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const body = ResearchRequestSchema.parse(json);

    const requestId = generateUUID();
    const config = createProspectResearchConfig();

    // Create a data stream writer that broadcasts to connected clients
    const dataStream: StreamWriter = {
      write: (data: unknown) => {
        // Broadcast research updates to all connected sales users
        const typedData = data as Record<string, unknown>;
        broadcastResearchUpdate(body.prospectId, typedData);
        console.log("[Background Research]", typedData.type, typedData);
      },
      merge: () => {},
      onError: () => {},
    };

    // Start research in the background (fire-and-forget)
    void (async () => {
      try {
        console.log(
          `[Background Research] Starting research for prospect: ${body.fullName}`,
        );

        // Update prospect status to in_progress
        await updateProspect({
          id: body.prospectId,
          researchStatus: "in_progress",
          lastResearchedAt: new Date().toISOString(),
        });

        const result = await runProspectResearcher(
          {
            requestId,
            messages: [], // No chat context for background research
            prospect: {
              fullName: body.fullName,
              companyName: body.companyName,
              workEmail: body.workEmail,
            },
          },
          config,
          dataStream,
        );

        // Store the result for later retrieval
        researchResults.set(body.prospectId, {
          ...result,
          completedAt: new Date().toISOString(),
          requestId,
        });

        // Update prospect status to completed
        await updateProspect({
          id: body.prospectId,
          researchStatus: "completed",
        });

        console.log(
          `[Background Research] Completed research for prospect: ${body.fullName}`,
        );
      } catch (error) {
        console.error(
          `[Background Research] Failed for prospect ${body.fullName}:`,
          error,
        );

        // Update prospect status to failed
        await updateProspect({
          id: body.prospectId,
          researchStatus: "failed",
        }).catch(console.error); // Don't fail if status update fails

        researchResults.set(body.prospectId, {
          error: error instanceof Error ? error.message : String(error),
          completedAt: new Date().toISOString(),
          requestId,
        });
      }
    })();

    return NextResponse.json({
      message: "Research started",
      requestId,
      prospectId: body.prospectId,
    });
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.flatten() }, { status: 400 });
    }
    console.error("Research trigger error:", err);
    return NextResponse.json(
      { error: "Failed to start research" },
      { status: 500 },
    );
  }
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const prospectId = url.searchParams.get("prospectId");

    if (!prospectId) {
      return NextResponse.json(
        { error: "prospectId is required" },
        { status: 400 },
      );
    }

    const result = researchResults.get(prospectId);
    if (!result) {
      return NextResponse.json({ status: "pending" });
    }

    const hasError =
      result && typeof result === "object" && "error" in result && result.error;
    return NextResponse.json({
      status: hasError ? "error" : "completed",
      result,
    });
  } catch (err) {
    console.error("Research status check error:", err);
    return NextResponse.json(
      { error: "Failed to check research status" },
      { status: 500 },
    );
  }
}
