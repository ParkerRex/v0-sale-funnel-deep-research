"use client";

import {
  Building2,
  BadgeIcon as IdCard,
  ScanFace,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

export type VCardProps = {
  fullName?: string;
  company?: string;
  email?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  // If you already know the company domain, pass it to improve logo accuracy
  companyDomain?: string;
};

type CompanyBrand = {
  name?: string;
  domain?: string;
  icon?: string;
};

function useCompanyLogo(query: string | undefined, domain?: string) {
  const [logo, setLogo] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const q = (domain || query || "").trim();
    if (!q) {
      setLogo(null);
      return;
    }
    (async () => {
      try {
        // Prefer direct domain queries for better precision
        const res = await fetch(`/api/brandsearch?q=${encodeURIComponent(q)}`, {
          headers: { Accept: "application/json" },
        });
        if (!res.ok) {
          if (!cancelled) setLogo(null);
          return;
        }
        const items = (await res.json()) as CompanyBrand[];
        const best = items?.find((i) => i.icon) || items?.[0];
        if (!cancelled) setLogo(best?.icon ?? null);
      } catch {
        if (!cancelled) setLogo(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [query, domain]);

  return logo;
}

function useUserPhoto(email?: string) {
  const [src, setSrc] = useState<string>("");
  useEffect(() => {
    if (email?.trim()) {
      const s = `https://unavatar.io/${encodeURIComponent(email.trim())}?fallback=false`;
      setSrc(s);
    } else {
      setSrc(""); // show zebra pattern placeholder until we have an email
    }
  }, [email]);

  return { src, setSrc };
}

export default function VCard({
  fullName = "",
  company = "",
  email = "",
  className,
  size = "md",
  companyDomain,
}: VCardProps) {
  const displayName = fullName?.trim() || "Your Name";
  const displayCompany = company?.trim() || "Your Company";
  const initials = useMemo(() => {
    const parts = (fullName || "").trim().split(/\s+/).filter(Boolean);
    return (parts[0]?.[0] || "Y").toUpperCase() + (parts[1]?.[0] || "");
  }, [fullName]);

  const companyLogo = useCompanyLogo(company, companyDomain);
  const { src: photoSrc, setSrc: setPhotoSrc } = useUserPhoto(email);

  const completion = useMemo(() => {
    let c = 0;
    if (company?.trim()) c++;
    if (fullName?.trim()) c++;
    if (email?.trim()) c++;
    return c / 3;
  }, [company, fullName, email]);

  const dimField = (filled: boolean) =>
    cn("transition-opacity", filled ? "opacity-100" : "opacity-50");

  const sizes = {
    sm: { w: 320, h: 200, photo: 56, logo: 28 },
    md: { w: 380, h: 220, photo: 64, logo: 32 },
    lg: { w: 460, h: 260, photo: 80, logo: 36 },
  }[size];

  return (
    <section
      className={cn("relative select-none", className)}
      style={{ width: sizes.w }}
      aria-labelledby="card-title"
    >
      <fieldset
        className={cn(
          "relative overflow-hidden rounded-2xl border",
          "border-neutral-800 bg-[radial-gradient(120%_150%_at_10%_-30%,rgba(255,255,255,0.07),rgba(0,0,0,0)_60%),linear-gradient(135deg,rgb(16,16,16),rgb(5,5,5))]",
          "shadow-[0_30px_80px_rgba(0,0,0,0.55)] ring-1 ring-black/40",
        )}
        style={{ height: sizes.h }}
      >
        <legend className="sr-only" id="card-title">
          Prospect identity card for {displayName}
        </legend>

        {/* Holographic overlay */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "conic-gradient(from 120deg at 30% 10%, rgba(0,255,200,0.08), rgba(255,0,200,0.07), rgba(255,255,255,0.05), rgba(0,200,255,0.08))",
            mixBlendMode: "screen",
          }}
        />

        {/* Top bar with Vercel emblem */}
        <div className="relative z-10 flex items-center justify-between px-4 pt-3">
          <div className="flex items-center gap-2">
            <Image
              src="https://cdn.simpleicons.org/vercel/ffffff"
              alt="Vercel logo"
              width={16}
              height={16}
              className="h-4 w-4"
            />
            <span className="text-[11px] font-medium tracking-wider text-neutral-200">
              Vercel ID
            </span>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-neutral-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden />
            Verified
          </div>
        </div>

        {/* Divider / microprint line */}
        <div
          aria-hidden
          className="mx-3 mt-2 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
        />

        {/* Main body */}
        <div className="relative z-10 grid grid-cols-[auto_1fr] gap-3 px-4 pt-3">
          {/* Photo */}
          <div className="relative">
            <div
              className={cn(
                "overflow-hidden rounded-lg ring-1 ring-white/10",
                "bg-neutral-900/50",
                "shadow-[0_8px_24px_rgba(0,0,0,0.45)]",
              )}
              style={{ width: sizes.photo, height: sizes.photo }}
            >
              {photoSrc ? (
                <Image
                  src={photoSrc || "/placeholder.svg"}
                  alt={email ? `Photo of ${displayName}` : "Profile photo"}
                  width={sizes.photo * 2}
                  height={sizes.photo * 2}
                  className="h-full w-full object-cover"
                  onError={() =>
                    setPhotoSrc(
                      `https://i.pravatar.cc/${Math.max(120, sizes.photo * 2)}?u=${encodeURIComponent(
                        email || displayName,
                      )}`,
                    )
                  }
                />
              ) : (
                <div className="relative h-full w-full">
                  <div
                    aria-hidden
                    className="absolute inset-0 rounded-lg"
                    style={{
                      backgroundColor: "rgb(23,23,23)",
                      backgroundImage:
                        "repeating-linear-gradient(135deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 10px, rgba(255,255,255,0.02) 10px, rgba(255,255,255,0.02) 20px)",
                    }}
                  />
                  <div
                    className="absolute inset-0 rounded-lg ring-1 ring-white/10"
                    aria-hidden
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <ScanFace
                      className="h-5 w-5 text-neutral-500"
                      aria-hidden
                    />
                  </div>
                </div>
              )}
            </div>
            {/* Corner chip accent */}
            <div
              aria-hidden
              className="pointer-events-none absolute -left-1.5 -top-1.5 h-4 w-4 rotate-45 bg-emerald-400/70"
              style={{ filter: "blur(6px)" }}
            />
          </div>

          {/* Textual identity */}
          <div className="min-w-0">
            <div
              className={cn(
                "truncate text-lg font-semibold text-neutral-100",
                dimField(!!fullName),
              )}
            >
              {displayName}
            </div>
            <div
              className={cn(
                "mt-0.5 flex items-center gap-1 truncate text-sm text-neutral-300",
                dimField(!!company),
              )}
            >
              <Building2 className="h-3.5 w-3.5 text-neutral-400" aria-hidden />
              {displayCompany}
            </div>
            <div
              className={cn(
                "mt-1 truncate text-[12px] text-neutral-400",
                dimField(!!email),
              )}
            >
              {email?.trim() || "you@company.com"}
            </div>
          </div>
        </div>

        {/* Bottom row: company logo and meta */}
        <div className="relative z-10 mt-3 flex items-center justify-between px-4">
          <div className="flex items-center gap-2 text-[11px] text-neutral-400">
            <IdCard className="h-3.5 w-3.5 text-neutral-500" aria-hidden />
            <span className="tracking-wide">
              {initials || "ID"} • {"Level "}
              {Math.max(1, Math.round(completion * 3))}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-[10px] uppercase tracking-wider text-neutral-500">
              Company
            </div>
            <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded bg-neutral-900 ring-1 ring-white/10">
              {companyLogo ? (
                <Image
                  src={companyLogo || "/placeholder.svg"}
                  alt={`${displayCompany} logo`}
                  width={28}
                  height={28}
                  className="h-7 w-7 object-cover"
                />
              ) : (
                <div className="h-4 w-4 rounded bg-neutral-800" />
              )}
            </div>
          </div>
        </div>

        {/* Progress strip */}
        <div className="relative z-10 mx-4 mt-2 mb-3 h-1 rounded-full bg-neutral-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-[width] duration-500"
            style={{ width: `${Math.max(6, Math.round(completion * 100))}%` }}
            aria-label="Profile completion"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(completion * 100)}
            role="progressbar"
          />
        </div>

        {/* Inner border + glare */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05),inset_0_40px_80px_rgba(0,0,0,0.55)]"
        />
      </fieldset>
      {/* Soft base shadow */}
      <div
        aria-hidden
        className="mx-auto mt-2 h-1.5 w-24 rounded-full bg-neutral-900/80 ring-1 ring-black/40"
      />
    </section>
  );
}
