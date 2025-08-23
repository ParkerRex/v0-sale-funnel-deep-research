import { DataStreamProvider } from "@/components/data-stream-provider";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { ArtifactProvider } from "@/components/use-artifact";
import { AddTestAccountPopover } from "./components/add-test-account-popover";
import { AppLeftSidebar } from "./components/app-left-sidebar";
import { ProspectProviderWithQuery } from "./components/prospect-context-with-query";
import { ResearchStatusProvider } from "./components/research-status-provider";
import { ResearchStreamManager } from "./components/research-stream-manager";
import { AppRightSidebar } from "./components/sales-chat";
import { ReactQueryProvider } from "./lib/query-client";

export default function SalesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ReactQueryProvider>
      {/* Outer provider for the left sidebar (non-collapsible). Uses default width. */}
      <SidebarProvider>
        <ProspectProviderWithQuery>
          <ResearchStatusProvider>
            {/* Left: fixed, non-collapsible */}
            <AppLeftSidebar />

            {/* Inner provider controls the RIGHT sidebar and the main content.
             We increase only the right sidebar width here. */}
            <SidebarProvider
              style={
                {
                  "--sidebar-width": "26rem",
                } as React.CSSProperties
              }
            >
              <DataStreamProvider>
                <ArtifactProvider>
                  {/* Research stream manager - handles automatic research updates */}
                  <ResearchStreamManager />
                  {/* Main content that pairs with the RIGHT sidebar (variant='inset') */}
                  <SidebarInset>
                    <header className="flex h-12 items-center gap-2 border-b px-3">
                      <div className="font-medium text-foreground text-sm">
                        Sales Dashboard
                      </div>
                      <AddTestAccountPopover />
                      <Separator orientation="vertical" className="mx-2 h-4" />
                      {/* Push toggle to the right */}
                      <div className="ml-auto">
                        {/* This trigger is bound to the INNER SidebarProvider (right sidebar). */}
                        <SidebarTrigger />
                      </div>
                    </header>
                    <main className="flex-1 p-4">{children}</main>
                  </SidebarInset>

                  {/* Right: collapsible */}
                  <AppRightSidebar />
                </ArtifactProvider>
              </DataStreamProvider>
            </SidebarProvider>
          </ResearchStatusProvider>
        </ProspectProviderWithQuery>
      </SidebarProvider>
    </ReactQueryProvider>
  );
}
