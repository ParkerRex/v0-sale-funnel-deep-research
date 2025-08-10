"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, CircleX } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { normalizeToken } from "@/lib/text-utils";
import { cn } from "@/lib/utils";
import CompanyInputAutocomplete from "./company-input-autocomplete";
import TestimonialTV, { type TestimonialItem } from "./testimonial-tv";
import VCard from "./v-card";

type StepKey = "company" | "fullName" | "email";

type Step = {
  key: StepKey;
  title: string;
  description: string;
  placeholder: string;
  type: "text" | "email";
  validate: (v: string) => boolean;
};

const steps: Step[] = [
  {
    key: "company",
    title: "First things first.",
    description: "What company do you work for?",
    placeholder: "e.g., Under Armour",
    type: "text",
    validate: (v) => v.trim().length >= 2,
  },
  {
    key: "fullName",
    title: "What’s your name?",
    description: "This helps us speed up onboarding!",
    placeholder: "e.g., Jack Johnson",
    type: "text",
    validate: (v) =>
      v.trim().split(" ").filter(Boolean).length >= 2 && v.trim().length >= 4,
  },
  {
    key: "email",
    title: "What’s your email?",
    description: "We’ll send confirmations here.",
    placeholder: "you@example.com",
    type: "email",
    validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
  },
];

const testimonials: TestimonialItem[] = [
  {
    customerVideo:
      "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    customerName: "Charlton",
    customerLogo: "https://cdn.simpleicons.org/adobe/FF0000",
  },
  {
    customerVideo:
      "https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    customerName: "Sam",
    customerLogo: "https://cdn.simpleicons.org/stripe/635BFF",
  },
  {
    customerVideo:
      "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
    customerName: "Brian",
    customerLogo: "https://cdn.simpleicons.org/notion/000000",
  },
];

function applyHunterPattern(
  first: string,
  last: string,
  domain: string,
  pattern: string | null | undefined,
) {
  if (!pattern) return null;
  const fi = first.slice(0, 1);
  const li = last.slice(0, 1);

  let local = pattern
    .replace(/first/g, first)
    .replace(/last/g, last)
    .replace(/\bf\b/g, fi)
    .replace(/\bl\b/g, li);

  if (/[{}]/.test(local)) return null;
  local = local.replace(/[^a-z._-]/g, "");
  if (!local) return null;
  return `${local}@${domain}`;
}

export default function SalesDemo() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [values, setValues] = useState<Record<StepKey, string>>({
    company: "",
    fullName: "",
    email: "",
  });
  const [attemptedNext, setAttemptedNext] = useState(false);

  const [emailSuggestions, setEmailSuggestions] = useState<string[]>([]);
  const [emailLoading, setEmailLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const companyInputRef = useRef<HTMLInputElement>(null);

  const allValid = useMemo(
    () => steps.every((s) => s.validate(values[s.key])),
    [values],
  );

  const current = steps[index];
  const value = values[current.key];
  const isValid = current.validate(value);

  const onNext = useCallback(() => {
    if (!isValid) {
      setAttemptedNext(true);
      return;
    }
    setAttemptedNext(false);
    if (index < steps.length - 1) {
      setIndex((i) => i + 1);
    } else {
      // Navigate to lobby page with user data as query params
      const params = new URLSearchParams({
        name: values.fullName,
        email: values.email,
        company: values.company,
      });
      toast.success("Thanks! We've saved your details.");
      router.push(`/lobby?${params.toString()}`);
    }
  }, [index, isValid, values, router]);

  const onBack = useCallback(() => {
    setAttemptedNext(false);
    setIndex((i) => Math.max(0, i - 1));
  }, []);

  const nextLabel = useMemo(
    () => (index === steps.length - 1 ? "Finish" : "Next"),
    [index],
  );

  // Auto-focus input when step changes
  useEffect(() => {
    setAttemptedNext(false);
    // Small delay to ensure DOM is updated
    const timer = setTimeout(() => {
      if (current.key === "company") {
        companyInputRef.current?.focus();
      } else {
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [index, current.key]);

  useEffect(() => {
    if (index !== 2) {
      abortRef.current?.abort();
      setEmailLoading(false);
      return;
    }

    const name = values.fullName?.trim();
    const company = values.company?.trim();
    if (!name || !company) return;

    const [firstRaw, ...rest] = name.split(/\s+/).filter(Boolean);
    const lastRaw = rest.length ? rest[rest.length - 1] : "";
    const first = normalizeToken(firstRaw || "");
    const last = normalizeToken(lastRaw || "");
    if (!first || !last) return;

    const controller = new AbortController();
    abortRef.current = controller;
    setEmailSuggestions([]);
    setEmailLoading(true);

    const addSuggestion = (email: string | null | undefined) => {
      const e = (email || "").trim();
      if (!e) return;
      setEmailSuggestions((prev) => {
        if (prev.some((x) => x.toLowerCase() === e.toLowerCase())) return prev;
        return [...prev, e];
      });
      setValues((prev) => {
        if (prev.email?.trim()) return prev;
        return { ...prev, email: e };
      });
    };

    (async () => {
      try {
        const domRes = await fetch(
          `/api/resolve-domain?company=${encodeURIComponent(company)}`,
          {
            signal: controller.signal,
            headers: { Accept: "application/json" },
          },
        );
        const domData = await domRes.json();
        const domain: string | null = domData?.domain || null;
        if (!domain) {
          setEmailLoading(false);
          return;
        }

        const finderPromise = (async () => {
          try {
            const r = await fetch(
              `/api/hunter/email-finder?domain=${encodeURIComponent(domain)}&first=${encodeURIComponent(
                first,
              )}&last=${encodeURIComponent(last)}`,
              {
                signal: controller.signal,
                headers: { Accept: "application/json" },
              },
            );
            if (r.ok) {
              const j = await r.json();
              addSuggestion(j?.email);
            }
          } catch {}
        })();

        const patternPromise = (async () => {
          try {
            const r = await fetch(
              `/api/hunter/pattern?domain=${encodeURIComponent(domain)}`,
              {
                signal: controller.signal,
                headers: { Accept: "application/json" },
              },
            );
            if (r.ok) {
              const j = await r.json();
              const candidate = applyHunterPattern(
                first,
                last,
                domain,
                j?.pattern,
              );
              addSuggestion(candidate);
            }
          } catch {}
        })();

        await Promise.allSettled([finderPromise, patternPromise]);
      } finally {
        if (!controller.signal.aborted) {
          setEmailLoading(false);
        }
      }
    })();

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, values.fullName, values.company]);

  return (
    <main className="relative flex min-h-screen w-full items-center bg-neutral-950 text-neutral-100">
      <div className="mx-auto flex w-full max-w-6xl flex-col md:flex-row">
        {/* Left panel (form) */}
        <section className="relative flex w-full flex-col justify-center p-6 sm:p-10 md:w-[46%]">
          <div className="mb-8 flex items-center">
            <div className="flex items-center gap-2">
              {steps.map((_, i) => (
                <span
                  key={i.toString()}
                  aria-hidden
                  className={cn(
                    "h-1.5 w-8 rounded-full transition-colors",
                    i <= index ? "bg-neutral-200" : "bg-neutral-700",
                  )}
                />
              ))}
            </div>
          </div>

          <div className="max-w-md space-y-2">
            <h1 className="font-semibold text-3xl tracking-[-0.02em] sm:text-4xl">
              {current.title}
            </h1>
            <p className="text-neutral-400 text-sm">{current.description}</p>
          </div>

          <div className="relative mt-6 max-w-md">
            <Label htmlFor="onboarding-input" className="sr-only">
              {current.title}
            </Label>

            {current.key === "company" ? (
              <CompanyInputAutocomplete
                inputRef={companyInputRef}
                value={value}
                onChange={(v) => {
                  setAttemptedNext(false);
                  setValues((prev) => ({ ...prev, company: v }));
                }}
                onSelect={(company) => {
                  const text = company.name || company.domain || "";
                  setValues((prev) => ({ ...prev, company: text }));
                }}
                placeholder={current.placeholder}
                valid={isValid}
                showError={attemptedNext && !isValid}
              />
            ) : (
              <>
                <Input
                  ref={inputRef}
                  id="onboarding-input"
                  type={current.type}
                  placeholder={current.placeholder}
                  value={value}
                  onChange={(e) => {
                    setAttemptedNext(false);
                    setValues((prev) => ({
                      ...prev,
                      [current.key]: e.target.value,
                    }));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") onNext();
                  }}
                  aria-invalid={attemptedNext && !isValid}
                  className={cn(
                    "h-11 bg-neutral-900/60 text-neutral-100 placeholder:text-neutral-500",
                    "border-2 pr-10",
                    isValid && value
                      ? "border-emerald-600/80 focus-visible:ring-emerald-600/40"
                      : attemptedNext && !isValid
                        ? "border-yellow-600/70 focus-visible:ring-yellow-600/40"
                        : "border-neutral-700 focus-visible:ring-neutral-600/40",
                  )}
                />
                <span className="-translate-y-1/2 pointer-events-none absolute top-1/2 right-2">
                  {value ? (
                    isValid ? (
                      <CheckCircle2
                        className="h-5 w-5 text-emerald-500"
                        aria-hidden
                      />
                    ) : attemptedNext ? (
                      <CircleX
                        className="h-5 w-5 text-yellow-500"
                        aria-hidden
                      />
                    ) : null
                  ) : null}
                </span>

                {current.key === "email" && (
                  <div className="mt-3">
                    {emailLoading && emailSuggestions.length === 0 && (
                      <div className="text-neutral-500 text-xs">
                        Finding possible emails…
                      </div>
                    )}
                    {emailSuggestions.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {emailSuggestions.map((s) => (
                          <button
                            key={s.toLowerCase()}
                            type="button"
                            onClick={() =>
                              setValues((prev) => ({
                                ...prev,
                                email: s,
                              }))
                            }
                            className="group"
                            aria-label={`Use suggestion ${s}`}
                          >
                            <Badge
                              variant="secondary"
                              className="cursor-pointer bg-neutral-900/60 text-neutral-200 hover:bg-neutral-800"
                            >
                              {s}
                            </Badge>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="mt-8 flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onBack}
              disabled={index === 0}
              className="border-neutral-700 bg-neutral-900/50 text-neutral-200 hover:bg-neutral-800 hover:text-neutral-100"
            >
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              Back
            </Button>
            <Button
              type="button"
              onClick={onNext}
              disabled={!isValid}
              className={cn(
                "bg-neutral-100 text-neutral-900 hover:bg-white",
                !isValid && "opacity-60",
              )}
            >
              {nextLabel}
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
          </div>

          <div
            aria-hidden
            className="pointer-events-none absolute right-6 bottom-6 hidden h-4 w-6 rounded-sm border-2 border-emerald-500/80 md:block"
          />
        </section>

        {/* Divider */}
        <div className="hidden w-px bg-neutral-800 md:block" />

        {/* Right panel: wide TV */}
        <aside className="relative flex w-full items-center overflow-visible p-6 sm:p-10 md:w-[54%]">
          <div className="mx-auto flex w-full max-w-[980px] flex-col items-center gap-4">
            <TestimonialTV
              items={testimonials}
              height={360}
              glowColor="rgb(16,185,129)"
              defaultPrimaryIndex={0}
              orientation="landscape"
            />
            <div className="text-center text-[11px] text-neutral-500 uppercase tracking-wider">
              Vercel ID
            </div>
            <div
              className={cn(
                "flex w-full justify-center transition-opacity duration-300",
                !allValid && "opacity-60",
              )}
            >
              <VCard
                fullName={values.fullName}
                company={values.company}
                email={values.email}
                size="lg"
              />
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
