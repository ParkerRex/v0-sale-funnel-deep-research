"use client";

import { useEffect, useMemo, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import TeamBar from "./team-bar";

type Tech = {
  name: string;
  icon?: string;
  slug?: string;
};

export type ProspectLobbyProps = {
  userName: string;
  userEmail?: string;
  userAvatarUrl?: string;
  company?: string;
};

const defaultStack: Tech[] = [
  {
    name: "Next.js",
    icon: "https://cdn.simpleicons.org/nextdotjs/ffffff",
    slug: "nextdotjs",
  },
  {
    name: "React",
    icon: "https://cdn.simpleicons.org/react/61DAFB",
    slug: "react",
  },
  {
    name: "Vercel",
    icon: "https://cdn.simpleicons.org/vercel/ffffff",
    slug: "vercel",
  },
  {
    name: "Tailwind CSS",
    icon: "https://cdn.simpleicons.org/tailwindcss/38BDF8",
    slug: "tailwindcss",
  },
  {
    name: "Node.js",
    icon: "https://cdn.simpleicons.org/nodedotjs/68A063",
    slug: "nodedotjs",
  },
  {
    name: "PostgreSQL",
    icon: "https://cdn.simpleicons.org/postgresql/316192",
    slug: "postgresql",
  },
];

// team members are now rendered via the `TeamBar` component

function slugifySimpleIcons(s: string) {
  return s
    .toLowerCase()
    .replace(/[+]/g, "plus")
    .replace(/[^a-z0-9]+/g, "");
}

export default function ProspectLobby({
  userName,
  userEmail,
  userAvatarUrl,
  company,
}: ProspectLobbyProps) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [stack, setStack] = useState<Tech[]>(defaultStack);
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const userAvatar = useMemo(() => {
    const seed = userEmail || userName || "you";
    return (
      userAvatarUrl || `https://i.pravatar.cc/120?u=${encodeURIComponent(seed)}`
    );
  }, [userAvatarUrl, userEmail, userName]);

  const messages = useMemo(() => {
    const firstName = userName?.split(" ")[0] || "Friend";
    return [
      `${firstName}. Great to have you.`,
      "This is your Vercel team.",
      "We're looking through your company profile (we've been waiting to hear from you) and will reach out soon.",
      "While you're here... Does this look right?",
    ];
  }, [userName]);

  useEffect(() => {
    let idx = 0;
    setMessageIndex(0);
    const t = setInterval(() => {
      idx = (idx + 1) % messages.length;
      setMessageIndex(idx);
    }, 2600);
    return () => clearInterval(t);
  }, [messages]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const q = company?.trim();
      if (!q) return;
      setLoading(true);
      try {
        const res = await fetch(
          `/api/company-stack?target=${encodeURIComponent(q)}`,
          {
            headers: { Accept: "application/json" },
          },
        );
        if (!res.ok) throw new Error("stack fetch error");
        const data = (await res.json()) as Tech[];
        if (!cancelled && Array.isArray(data) && data.length) {
          setStack(data.slice(0, 18));
        }
      } catch {
        // keep defaults
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [company]);

  const handleUpdateFromInput = () => {
    const tokens = inputValue
      .split(/[,\n]/g)
      .map((t) => t.trim())
      .filter(Boolean);
    if (!tokens.length) return;
    const next: Tech[] = tokens.map((n) => {
      const slug = slugifySimpleIcons(n);
      return {
        name: n,
        slug,
        icon: `https://cdn.simpleicons.org/${slug}/ffffff`,
      };
    });
    setStack(next);
  };

  return (
    <section className="w-full">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 p-6 sm:p-10 md:grid-cols-[320px_1fr_480px]">
        <div className="flex flex-col items-center gap-5">
          <div className="flex flex-col items-center">
            <Avatar className="h-20 w-20 ring-2 ring-white/10">
              <AvatarImage
                src={userAvatar || "/placeholder.svg"}
                alt={`${userName} photo`}
              />
              <AvatarFallback>{(userName || "Y")[0]}</AvatarFallback>
            </Avatar>
            <div className="mt-2 text-center">
              <p className="text-sm font-medium">{userName || "You"}</p>
              <p className="text-xs text-neutral-500">You</p>
            </div>
          </div>

          <TeamBar className="mt-1" />
        </div>

        <div className="flex flex-col items-center justify-start">
          <div className="min-h-[72px] px-4">
            <p
              key={messageIndex}
              className="text-center text-xl font-medium text-neutral-100 transition-opacity duration-400"
            >
              {messages[messageIndex]}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center">
          <SmallTechTV
            items={stack}
            loading={loading}
            height={300}
            bezelClass="w-full"
          />
          <div className="mt-3 text-center text-xs text-neutral-500">
            {loading ? "Detecting tech stack..." : "Detected tech stack"}
          </div>

          <div className="mt-4 w-full">
            <Input
              placeholder="Edit stack (comma separated): React, Next.js, Node.js ..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="bg-neutral-900/60"
            />
            <div className="mt-2 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setInputValue("")}
                className="border-neutral-700 bg-neutral-900/50 text-neutral-200 hover:bg-neutral-800 hover:text-neutral-100"
              >
                I don’t know
              </Button>
              <Button type="button" onClick={handleUpdateFromInput}>
                Update stack
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SmallTechTV({
  items,
  loading,
  height = 300,
  bezelClass,
}: {
  items: Tech[];
  loading?: boolean;
  height?: number;
  bezelClass?: string;
}) {
  return (
    <div className={cn(bezelClass)}>
      <div
        className={cn(
          "relative rounded-[20px] border border-neutral-800",
          "bg-[radial-gradient(120%_120%_at_50%_-20%,rgba(255,255,255,0.06),rgba(0,0,0,0)_60%),linear-gradient(to_bottom,rgb(24,24,27),rgb(10,10,10))]",
          "shadow-[0_20px_60px_rgba(0,0,0,0.6)] ring-1 ring-black/40 p-2",
        )}
      >
        <div
          className="relative overflow-hidden rounded-[14px] bg-black ring-1 ring-white/10"
          style={{ height }}
        >
          <div className="absolute inset-0 grid grid-cols-4 gap-8 p-8 sm:grid-cols-5 sm:gap-6 sm:p-6 md:grid-cols-6 md:gap-6">
            {(items?.length ? items : new Array(8).fill(null)).map((t, idx) => (
              <div
                key={t ? t.name + idx : idx}
                className={cn(
                  "flex items-center justify-center rounded-md",
                  "bg-neutral-900/40 ring-1 ring-white/10",
                )}
                title={t?.name}
              >
                {t?.icon ? (
                  <img
                    src={t.icon || "/placeholder.svg"}
                    alt={t.name}
                    className="h-8 w-8 object-contain"
                    crossOrigin="anonymous"
                    loading="lazy"
                  />
                ) : t?.name ? (
                  <span className="text-[10px] text-neutral-300">{t.name}</span>
                ) : (
                  <div className="h-8 w-8 animate-pulse rounded bg-neutral-800" />
                )}
              </div>
            ))}
          </div>

          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
              <div className="h-1 w-24 animate-pulse rounded-full bg-neutral-700" />
            </div>
          )}

          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05),inset_0_40px_80px_rgba(0,0,0,0.6)]"
          />
        </div>

        <div
          aria-hidden
          className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 h-2.5 w-3.5 bg-neutral-200 ring-1 ring-white/10"
          style={{ clipPath: "polygon(50% 0, 0 100%, 100% 100%)" }}
        />
      </div>
      <div
        aria-hidden
        className="mx-auto mt-1.5 h-1 w-16 rounded-full bg-neutral-900/80 ring-1 ring-black/40"
      />
    </div>
  );
}
