import { notFound } from "next/navigation";
import { AppRightSidebar } from "@/app/sales/components/sales-chat";
import { Artifact } from "@/components/artifact";
import { DataStreamHandler } from "@/components/data-stream-handler";
import { SidebarInset } from "@/components/ui/sidebar";

type PageProps = { params: Promise<{ researchId: string }> };

export default async function ResearchSessionPage({ params }: PageProps) {
  const { researchId } = await params;
  if (!researchId) return notFound();

  return (
    <SidebarInset>
      {/* Right sidebar chat, bound to the research session id for streaming and persistence */}
      <AppRightSidebar chatId={researchId} />
      {/* Global stream consumers (artifact, etc.) are handled in layout via providers */}
      <DataStreamHandler id={researchId} />
      {/* Place an Artifact dock here in case we want to surface artifacts in-page */}
      <div className="hidden">
        <Artifact parts={[]} />
      </div>
    </SidebarInset>
  );
}
