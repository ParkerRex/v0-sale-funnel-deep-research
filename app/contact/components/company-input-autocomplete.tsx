"use client";

/* eslint-disable @next/next/no-img-element */

import { CheckCircle2, CircleX, Search, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Company = {
  name?: string;
  domain?: string;
  icon?: string;
};

export type CompanyInputAutocompleteProps = {
  value?: string;
  onChange?: (text: string) => void;
  onSelect?: (company: Company) => void;
  placeholder?: string;
  valid?: boolean;
  showError?: boolean;
  className?: string;
  inputRef?: React.RefObject<HTMLInputElement>;
};

export default function CompanyInputAutocomplete({
  value = "",
  onChange,
  onSelect,
  placeholder = "e.g., Under Armour",
  valid = false,
  showError = false,
  className,
  inputRef,
}: CompanyInputAutocompleteProps) {
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const [active, setActive] = useState(false);
  const suppressNextQuery = useRef(false);
  const internalInputRef = useRef<HTMLInputElement | null>(null);
  const cacheRef = useRef<Map<string, Company[]>>(new Map());

  useEffect(() => {
    const q = value?.trim();
    if (!q || q.length < 2 || !active || suppressNextQuery.current) {
      if (suppressNextQuery.current) suppressNextQuery.current = false;
      setResults([]);
      setOpen(false);
      abortRef.current?.abort();
      return;
    }
    setOpen(true);
    const controller = new AbortController();
    abortRef.current = controller;
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const key = q.toLowerCase();
        // Serve instantly from client cache if present
        const cached = cacheRef.current.get(key);
        if (cached) {
          setResults(cached);
          return;
        }

        const res = await fetch(`/api/brandsearch?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (res.ok) {
          const data = (await res.json()) as Company[];
          const out = data ?? [];
          setResults(out);
          // Populate client cache
          cacheRef.current.set(key, out);
        } else {
          setResults([]);
        }
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [value, active]);

  const borderClass = useMemo(() => {
    if (!value) return "border-neutral-700 focus-visible:ring-neutral-600/40";
    if (valid) return "border-emerald-600/80 focus-visible:ring-emerald-600/40";
    if (showError) return "border-yellow-600/70 focus-visible:ring-yellow-600/40";
    return "border-neutral-700 focus-visible:ring-neutral-600/40";
  }, [value, valid, showError]);

  return (
    <div className={cn("relative max-w-md", className)}>
      <div className="relative">
        <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-neutral-500">
          <Search className="h-4 w-4" aria-hidden />
        </span>
        <Input
          ref={inputRef || internalInputRef}
          value={value}
          onChange={(e) => {
            onChange?.(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setActive(true);
            if (value?.trim()) setOpen(true);
          }}
          onBlur={() => {
            setTimeout(() => {
              setActive(false);
              setOpen(false);
            }, 100);
          }}
          placeholder={placeholder}
          className={cn(
            "h-11 bg-neutral-900/60 text-neutral-100 placeholder:text-neutral-500",
            "border-2 pl-8 pr-10",
            borderClass,
          )}
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls="company-autocomplete-listbox"
        />
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2">
          {value ? (
            valid ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            ) : showError ? (
              <CircleX className="h-5 w-5 text-yellow-500" />
            ) : null
          ) : null}
        </span>
        {value ? (
          <button
            type="button"
            aria-label="Clear company"
            onClick={() => {
              onChange?.("");
              setResults([]);
              setOpen(false);
              setActive(false);
            }}
            className="absolute right-8 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {open && (
        <div
          id="company-autocomplete-listbox"
          className="absolute z-50 mt-2 w-full overflow-hidden rounded-lg border border-neutral-800 bg-neutral-950/95 shadow-[0_20px_60px_rgba(0,0,0,0.55)] backdrop-blur"
        >
          <div className="max-h-72 overflow-auto p-1">
            {loading && (
              <div className="px-3 py-2 text-sm text-neutral-400">
                Searching…
              </div>
            )}
            {!loading && results.length === 0 && (
              <div className="px-3 py-4 text-sm text-neutral-400">
                Nothing found. Try the company’s website domain.
              </div>
            )}
            {!loading &&
              results.map((item, idx) => {
                const label = item.name || item.domain || "Unknown";
                return (
                  <button
                    key={`${item.domain}-${idx}`}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      suppressNextQuery.current = true;
                      onSelect?.(item);
                      onChange?.(item.name || item.domain || "");
                      setOpen(false);
                      setActive(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left hover:bg-neutral-900 focus:outline-none focus-visible:ring-1 focus-visible:ring-neutral-600"
                  >
                    <div className="flex h-6 w-6 items-center justify-center overflow-hidden rounded bg-neutral-800 ring-1 ring-white/10">
                      {item.icon ? (
                        <Image
                          src={item.icon || "/placeholder.svg"}
                          alt={`${label} logo`}
                          width={24}
                          height={24}
                          className="h-6 w-6 object-cover"
                        />
                      ) : (
                        <div className="h-6 w-6" />
                      )}
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-sm text-neutral-100">
                        {label}
                      </span>
                      {item.domain && (
                        <span className="truncate text-xs text-neutral-400">
                          {item.domain}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
          </div>
          <div className="border-t border-neutral-800 px-3 py-2 text-[10px] uppercase tracking-wide text-neutral-500">
            Results by{" "}
            <a
              href="https://brandfetch.com/"
              target="_blank"
              rel="noreferrer"
              className="text-neutral-300 underline"
            >
              Brandfetch
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
