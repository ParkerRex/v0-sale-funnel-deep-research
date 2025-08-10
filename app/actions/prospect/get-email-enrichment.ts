"use server";

import { createHash } from "node:crypto";
import { getCompanyBrand } from "./get-brand";
import { normalizeToken, stripAccents } from "@/lib/text-utils";

export type InferEmailResult = {
  suggestion: string | null;
  domain: string | null;
  candidates: string[];
  confidence: number; // 0.9 if gravatar-verified, 0.5 heuristic
};

function looksLikeDomain(s: string) {
  const v = s
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "");
  return v.includes(".") && !/\s/.test(v);
}

function extractDomain(s: string): string | null {
  const val = s.trim().toLowerCase();
  if (!val) return null;
  if (val.includes("@")) {
    const dom = val.split("@").pop() || "";
    return dom && looksLikeDomain(dom) ? dom : null;
  }
  if (looksLikeDomain(val)) {
    const clean = val.replace(/^https?:\/\//, "").replace(/^www\./, "");
    return clean;
  }
  return null;
}

function guessCompanyDomain(company: string | undefined) {
  const base = normalizeToken(company || "");
  if (!base) return null;
  return `${base}.com`;
}

function generateCandidates(fullName: string, domain: string) {
  const parts = stripAccents(fullName).trim().split(/\s+/).filter(Boolean);
  const firstRaw = parts[0] || "";
  const lastRaw = parts.length > 1 ? parts[parts.length - 1] : "";
  const first = normalizeToken(firstRaw);
  const last = normalizeToken(lastRaw);
  const fi = first.slice(0, 1);
  const li = last.slice(0, 1);

  // Ensure at least a first token exists
  if (!first) return [];

  const base = [
    `${first}.${last}`,
    `${fi}.${last}`,
    `${first}${last}`,
    `${first}_${last}`,
    `${first}`,
    `${last}.${first}`,
    `${last}${fi}`,
    `${fi}${last}`,
    `${first}${li}`,
  ]
    .filter(Boolean)
    .map((local) => `${local}@${domain}`);

  // Deduplicate while preserving order
  const seen = new Set<string>();
  return base.filter((e) => {
    const k = e.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

async function gravatarExists(email: string): Promise<boolean> {
  try {
    const hash = createHash("md5")
      .update(email.trim().toLowerCase())
      .digest("hex");
    const url = `https://www.gravatar.com/avatar/${hash}?d=404&s=80`;
    const res = await fetch(url, { method: "GET" });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Infer an email suggestion from full name and company input.
 * - Uses Brandfetch to resolve the company's domain when needed.
 * - Generates common corporate email patterns and validates with Gravatar if possible.
 */
export async function inferEmail(
  fullName: string,
  companyInput: string,
): Promise<InferEmailResult> {
  const name = (fullName || "").trim();
  const company = (companyInput || "").trim();

  if (!name) {
    return { suggestion: null, domain: null, candidates: [], confidence: 0.0 };
  }

  // Try direct domain extraction first
  let domain = extractDomain(company);

  // Otherwise try Brandfetch
  if (!domain && company) {
    try {
      const results = await getCompanyBrand(company);
      const best = results.find((r) => !!r.domain) || results[0];
      if (best?.domain)
        domain = best.domain.toLowerCase().replace(/^www\./, "");
    } catch {
      // ignore
    }
  }

  // Last resort: guess a .com domain from company name
  if (!domain) {
    domain = guessCompanyDomain(company);
  }

  if (!domain) {
    return { suggestion: null, domain: null, candidates: [], confidence: 0.0 };
  }

  const candidates = generateCandidates(name, domain);
  if (!candidates.length) {
    // At least a simple first@domain if name only has one token
    const first = normalizeToken(name.split(/\s+/)[0] || "");
    const simple = first ? [`${first}@${domain}`] : [];
    return {
      suggestion: simple[0] ?? null,
      domain,
      candidates: simple,
      confidence: 0.5,
    };
  }

  // Try a quick gravatar-based validation on the first few patterns
  const toCheck = candidates.slice(0, 6);
  try {
    const results = await Promise.all(
      toCheck.map(async (email) => ({
        email,
        ok: await gravatarExists(email),
      })),
    );
    const hit = results.find((r) => r.ok);
    if (hit) {
      return {
        suggestion: hit.email,
        domain,
        candidates,
        confidence: 0.9,
      };
    }
  } catch {
    // ignore gravatar errors; fall back to heuristic
  }

  // Heuristic fallback (first candidate)
  return {
    suggestion: candidates[0] ?? null,
    domain,
    candidates,
    confidence: 0.5,
  };
}
