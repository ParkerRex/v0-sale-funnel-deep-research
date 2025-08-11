"use client";

import { Mail, Phone } from "lucide-react";
import Image from "next/image";
import React from "react";
import { useProspect } from "@/app/sales/components/prospect-context";
import type { Prospect } from "@/app/sales/data/prospects";
import { relativeTimeFromNow } from "@/app/sales/data/relative-time";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
    useProspect();
  const [view, setView] = React.useState<"people" | "companies">("people");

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

  return (
    <Sidebar side="left" collapsible="none" className="border-r">
      <SidebarHeader className="p-3">
        <Tabs
          value={view}
          onValueChange={(v) => setView(v as "people" | "companies")}
          className="w-full"
        >
          <TabsList className="h-8 w-full justify-start bg-muted p-1">
            <TabsTrigger value="people" className="px-3 text-xs">
              People
            </TabsTrigger>
            <TabsTrigger value="companies" className="px-3 text-xs">
              Companies
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <Input
          value={globalQuery}
          onChange={(e) => setGlobalQuery(e.target.value)}
          placeholder="Search people and companies..."
          className="mt-2 h-8"
        />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <ScrollArea className="h-[calc(100svh-192px)] px-2">
              {view === "people" ? (
                <ul className="flex flex-col pb-2">
                  {filteredPeople.map((p) => {
                    const active = selectedId === p.id;
                    return (
                      <li key={p.id}>
                        <button
                          type="button"
                          tabIndex={0}
                          aria-pressed={active}
                          onClick={() => setSelectedId(p.id)}
                          onKeyDown={(e) => handleKeyActivate(e, p.id)}
                          className={cn(
                            "group flex w-full items-center gap-3 rounded-[var(--radius-md)] px-2 py-2",
                            "hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            active ? "bg-muted/70 ring-1 ring-ring" : "",
                          )}
                        >
                          {/* Avatar */}
                          <div className="relative size-8 shrink-0 overflow-hidden rounded-[50%]">
                            <Image
                              src={
                                p.avatarUrl ||
                                "/placeholder.svg?height=64&width=64&query=avatar"
                              }
                              alt={`${p.name} avatar`}
                              fill
                              sizes="32px"
                            />
                          </div>

                          {/* Main text */}
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-medium text-foreground">
                              {p.name}
                            </div>
                            <div className="truncate text-xs text-muted-foreground">
                              {p.title} • {p.company}
                            </div>
                          </div>

                          {/* Right meta */}
                          <div className="ml-2 flex flex-col items-end gap-1">
                            <span className="whitespace-nowrap text-[10px] text-muted-foreground">
                              {relativeTimeFromNow(p.lastContacted)}
                            </span>
                            <div className="hidden items-center gap-1 group-hover:flex">
                              <a
                                href={`mailto:${p.email}`}
                                aria-label={`Email ${p.name}`}
                                className="rounded-[var(--radius-sm)] p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Mail className="size-3.5" />
                              </a>
                              <a
                                href={`tel:${p.phone}`}
                                aria-label={`Call ${p.name}`}
                                className="rounded-[var(--radius-sm)] p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Phone className="size-3.5" />
                              </a>
                            </div>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <ul className="flex flex-col pb-2">
                  {companyRows.map((row) => {
                    const isCompanyActive = row.people.some(
                      (p) => p.id === selectedId,
                    );
                    return (
                      <li key={row.company}>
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
                            "group flex w-full items-center gap-3 rounded-[var(--radius-md)] px-2 py-2",
                            "hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            isCompanyActive
                              ? "bg-muted/70 ring-1 ring-ring"
                              : "",
                          )}
                        >
                          {/* Company avatar (initial) */}
                          <div className="flex size-8 shrink-0 items-center justify-center rounded-[50%] bg-muted text-[11px] font-semibold">
                            {row.company.slice(0, 2).toUpperCase()}
                          </div>

                          {/* Main text */}
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-medium text-foreground">
                              {row.company}
                            </div>
                            <div className="truncate text-xs text-muted-foreground">
                              {row.people.length} contacts •{" "}
                              {row.topTitles.join(", ")}
                            </div>
                          </div>

                          {/* Right meta */}
                          <div className="ml-2 flex flex-col items-end">
                            <span className="whitespace-nowrap text-[10px] text-muted-foreground">
                              {relativeTimeFromNow(row.lastContacted)}
                            </span>
                          </div>
                        </button>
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
            <AvatarImage src="/sales-person-avatar.png" alt="Alex Rivera" />
            <AvatarFallback>AR</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="truncate text-sm font-medium text-foreground">
              Alex Rivera
            </div>
            <div className="truncate text-xs text-muted-foreground">
              Account Executive
            </div>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
