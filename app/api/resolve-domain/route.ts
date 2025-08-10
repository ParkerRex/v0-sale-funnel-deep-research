import { getCompanyBrand } from "@/app/actions/prospect/get-brand";
import type { NextRequest } from "next/server";

function looksLikeDomain(s: string) {
  const val = s
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "");
  return /\.[a-z]{2,}$/.test(val) && !/\s/.test(val);
}

function extractDomain(s: string): string | null {
  const raw = (s || "").trim().toLowerCase();
  if (!raw) return null;
  if (raw.includes("@")) {
    const dom = raw.split("@").pop() || "";
    const clean = dom.replace(/^https?:\/\//, "").replace(/^www\./, "");
    return looksLikeDomain(clean) ? clean : null;
  }
  const clean = raw.replace(/^https?:\/\//, "").replace(/^www\./, "");
  return looksLikeDomain(clean) ? clean : null;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const company = searchParams.get("company") || "";
  let domain = extractDomain(company);

  if (!domain && company) {
    try {
      const res = await getCompanyBrand(company);
      const best = res.find((r) => !!r.domain) || res[0];
      if (best?.domain) {
        domain = String(best.domain)
          .toLowerCase()
          .replace(/^www\./, "");
      }
    } catch {
      // ignore
    }
  }

  return Response.json({ domain: domain ?? null });
}
