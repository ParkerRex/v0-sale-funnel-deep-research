import Link from "next/link";
import { AppSidebar } from "@/components/sales-sidebar";

import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

export default function SalesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <Link href="/">Back home</Link>
          <SidebarTrigger className="-mr-1 ml-auto rotate-180" />
        </header>
        {children}
      </SidebarInset>
      <AppSidebar side="right" />
    </SidebarProvider>
  );
}
