"use client";

import { Mail, Phone, Search, Share2, Trash2 } from "lucide-react";
import React from "react";
import { useProspectWithQuery } from "@/app/sales/components/prospect-context-with-query";
import type { Prospect } from "@/app/sales/data/prospects";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { ProspectDeleteModal } from "./prospect-delete-modal";
import { RecentlyDeletedView } from "./recently-deleted-view";
import { CompactResearchStatus } from "./research-status-components";
import { useResearchStatus } from "./research-status-provider";

type CompanyRow = {
  company: string;
  people: Prospect[];
  lastContacted: string; // latest
  topTitles: string[];
};

// Group people by company for the Companies view
function groupByCompany(list: Prospect[]): CompanyRow[] {
  const map = new Map<string, Prospect[]>();
  for (const p of list) {
    const arr = map.get(p.company) ?? [];
    arr.push(p);
    map.set(p.company, arr);
  }
  const rows: CompanyRow[] = [];
  for (const [company, people] of map) {
    const lastContacted = people
      .map((p) => new Date(p.lastContacted).getTime())
      .sort((a, b) => b - a)[0];
    const titles = Array.from(new Set(people.map((p) => p.title)));
    rows.push({
      company,
      people,
      lastContacted: new Date(lastContacted).toISOString(),
      topTitles: titles.slice(0, 3),
    });
  }
  // Sort by recency
  rows.sort(
    (a, b) =>
      new Date(b.lastContacted).getTime() - new Date(a.lastContacted).getTime(),
  );
  return rows;
}

export function AppLeftSidebar() {
  const { selectedId, setSelectedId, globalQuery, setGlobalQuery, prospects } =
    useProspectWithQuery();
  const { getResearchStatus } = useResearchStatus();
  const [view, setView] = React.useState<"people" | "companies" | "deleted">(
    "people",
  );
  const [deleteModalOpen, setDeleteModalOpen] = React.useState(false);
  const [prospectToDelete, setProspectToDelete] =
    React.useState<Prospect | null>(null);

  const q = globalQuery.trim().toLowerCase();
  const filteredPeople = React.useMemo(() => {
    if (!q) return prospects;
    return prospects.filter((p) =>
      [p.name, p.company, p.title, p.email, p.phone].some((v) =>
        v.toLowerCase().includes(q),
      ),
    );
  }, [q, prospects]);

  const companyRows = React.useMemo(() => {
    if (!q) return groupByCompany(prospects);
    // Global search applies to companies and people
    const byPeople = prospects.filter((p) =>
      [p.name, p.company, p.title, p.email, p.phone].some((v) =>
        v.toLowerCase().includes(q),
      ),
    );
    return groupByCompany(byPeople);
  }, [q, prospects]);

  function handleKeyActivate(
    e: React.KeyboardEvent<HTMLButtonElement>,
    id: string,
  ) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelectedId(id);
    }
  }

  function selectCompany(row: CompanyRow) {
    // Pick the most recently contacted person in that company
    const best = [...row.people].sort(
      (a, b) =>
        new Date(b.lastContacted).getTime() -
        new Date(a.lastContacted).getTime(),
    )[0];
    if (best) setSelectedId(best.id);
  }

  // Handle context menu actions
  function handleContextAction(action: string, targetId: string) {
    if (action === "delete") {
      const prospect = prospects.find((p) => p.id === targetId);
      if (prospect) {
        setProspectToDelete(prospect);
        setDeleteModalOpen(true);
      }
    } else {
      // For other actions, just select the record
      setSelectedId(targetId);
    }
  }

  // Handle prospect deletion
  function handleProspectDeleted(deletedProspectId: string) {
    // If the deleted prospect was selected, clear the selection
    if (selectedId === deletedProspectId) {
      setSelectedId(null);
    }
    // Close the modal
    setDeleteModalOpen(false);
    setProspectToDelete(null);
  }

  return (
    <Sidebar side="left" collapsible="none" className="border-r">
      <SidebarHeader className="p-3">
        <Tabs
          value={view}
          onValueChange={(v) =>
            setView(v as "people" | "companies" | "deleted")
          }
          className="w-full"
        >
          <TabsList className="h-8 w-full justify-start bg-muted p-1">
            <TabsTrigger value="people" className="px-2 text-xs">
              People
            </TabsTrigger>
            <TabsTrigger value="companies" className="px-2 text-xs">
              Companies
            </TabsTrigger>
            <TabsTrigger value="deleted" className="px-2 text-xs">
              Deleted
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative mt-2">
          <span className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-2 text-muted-foreground">
            <Search className="h-3.5 w-3.5" aria-hidden />
          </span>
          <Input
            value={globalQuery}
            onChange={(e) => setGlobalQuery(e.target.value)}
            placeholder="Search..."
            className="h-9 border-2 border-border bg-secondary/60 pr-2 pl-8 text-foreground placeholder:text-muted-foreground focus-visible:ring-ring/40"
          />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <ScrollArea className="h-[calc(100svh-192px)] px-1">
              {view === "deleted" ? (
                <div className="p-2">
                  <RecentlyDeletedView />
                </div>
              ) : view === "people" ? (
                <ul className="flex flex-col gap-0.5 pb-2">
                  {filteredPeople.map((p) => {
                    const active = selectedId === p.id;
                    return (
                      <li key={p.id}>
                        <ContextMenu>
                          <ContextMenuTrigger asChild>
                            <button
                              type="button"
                              tabIndex={0}
                              aria-pressed={active}
                              onClick={() => setSelectedId(p.id)}
                              onKeyDown={(e) => handleKeyActivate(e, p.id)}
                              className={cn(
                                "group flex w-full items-center justify-between rounded-lg px-3 py-2 transition-colors",
                                "hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-accent/5",
                                active ? "bg-accent/20 dark:bg-accent/10" : "",
                              )}
                            >
                              {/* Left side - name and research status */}
                              <div className="flex min-w-0 flex-1 items-center gap-2">
                                <div className="truncate font-medium text-foreground text-sm">
                                  {p.name}
                                </div>
                                {(() => {
                                  const researchStatus = getResearchStatus(
                                    p.id,
                                  );
                                  return researchStatus ? (
                                    <CompactResearchStatus
                                      status={researchStatus}
                                    />
                                  ) : null;
                                })()}
                              </div>

                              {/* Right meta */}
                              <div className="flex items-center gap-1">
                                <a
                                  href={`mailto:${p.email}`}
                                  aria-label={`Email ${p.name}`}
                                  className={cn(
                                    "rounded-[var(--radius-sm)] p-1 text-muted-foreground transition-all hover:bg-muted hover:text-foreground",
                                    "opacity-0 group-hover:opacity-100",
                                  )}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <Mail className="size-3.5" />
                                </a>
                                <a
                                  href={`tel:${p.phone}`}
                                  aria-label={`Call ${p.name}`}
                                  className={cn(
                                    "rounded-[var(--radius-sm)] p-1 text-muted-foreground transition-all hover:bg-muted hover:text-foreground",
                                    "opacity-0 group-hover:opacity-100",
                                  )}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <Phone className="size-3.5" />
                                </a>
                              </div>
                            </button>
                          </ContextMenuTrigger>
                          <ContextMenuContent className="w-48">
                            <ContextMenuItem
                              onClick={() => handleContextAction("call", p.id)}
                            >
                              <Phone className="mr-2 h-4 w-4" />
                              Call Customer
                            </ContextMenuItem>
                            <ContextMenuItem
                              onClick={() => handleContextAction("email", p.id)}
                            >
                              <Mail className="mr-2 h-4 w-4" />
                              Email Customer
                            </ContextMenuItem>
                            <ContextMenuSeparator />
                            <ContextMenuItem
                              onClick={() =>
                                handleContextAction("research", p.id)
                              }
                            >
                              <Search className="mr-2 h-4 w-4" />
                              New Research Session
                            </ContextMenuItem>
                            <ContextMenuItem
                              onClick={() => handleContextAction("share", p.id)}
                            >
                              <Share2 className="mr-2 h-4 w-4" />
                              Share Contact
                            </ContextMenuItem>
                            <ContextMenuSeparator />
                            <ContextMenuItem
                              onClick={() =>
                                handleContextAction("delete", p.id)
                              }
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete Customer
                            </ContextMenuItem>
                          </ContextMenuContent>
                        </ContextMenu>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <ul className="flex flex-col gap-0.5 pb-2">
                  {companyRows.map((row) => {
                    const isCompanyActive = row.people.some(
                      (p) => p.id === selectedId,
                    );
                    return (
                      <li key={row.company}>
                        <ContextMenu>
                          <ContextMenuTrigger asChild>
                            <button
                              type="button"
                              tabIndex={0}
                              aria-pressed={isCompanyActive}
                              onClick={() => selectCompany(row)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  selectCompany(row);
                                }
                              }}
                              className={cn(
                                "group flex w-full items-center justify-between rounded-lg px-3 py-2 transition-colors",
                                "hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-accent/5",
                                isCompanyActive
                                  ? "bg-accent/20 dark:bg-accent/10"
                                  : "",
                              )}
                            >
                              {/* Just the company name */}
                              <div className="truncate font-medium text-foreground text-sm">
                                {row.company}
                              </div>
                            </button>
                          </ContextMenuTrigger>
                          <ContextMenuContent className="w-48">
                            <ContextMenuItem
                              onClick={() => {
                                const best = [...row.people].sort(
                                  (a, b) =>
                                    new Date(b.lastContacted).getTime() -
                                    new Date(a.lastContacted).getTime(),
                                )[0];
                                if (best)
                                  handleContextAction("research", best.id);
                              }}
                            >
                              <Search className="mr-2 h-4 w-4" />
                              New Research Session
                            </ContextMenuItem>
                            <ContextMenuItem
                              onClick={() => {
                                const best = [...row.people].sort(
                                  (a, b) =>
                                    new Date(b.lastContacted).getTime() -
                                    new Date(a.lastContacted).getTime(),
                                )[0];
                                if (best) handleContextAction("share", best.id);
                              }}
                            >
                              <Share2 className="mr-2 h-4 w-4" />
                              Share Company
                            </ContextMenuItem>
                          </ContextMenuContent>
                        </ContextMenu>
                      </li>
                    );
                  })}
                </ul>
              )}
            </ScrollArea>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t">
        <div className="flex items-center gap-3 p-2">
          <Avatar className="size-8">
            <AvatarImage src="/mfdoom.png" alt="MF DOOM" />
            <AvatarFallback />
          </Avatar>
          <div className="min-w-0">
            <div className="truncate font-medium text-foreground text-sm">
              MF DOOM
            </div>
            <div className="truncate text-muted-foreground text-xs">
              Account Executive
            </div>
          </div>
        </div>
      </SidebarFooter>

      {/* Delete Modal */}
      {prospectToDelete && (
        <ProspectDeleteModal
          prospect={prospectToDelete}
          onProspectDeleted={handleProspectDeleted}
          open={deleteModalOpen}
          onOpenChange={setDeleteModalOpen}
        />
      )}
    </Sidebar>
  );
}
