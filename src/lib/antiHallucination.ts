// Anti-Hallucination & Fact-Integrity Engine
// Audits claims, statistics, dates, author lifespans, and performs real live
// DOI resolution checks against CrossRef directly from the browser.

import { splitSentences } from "./analysis";
import { splitBodyReferences } from "./data";
import { scanIdentifiers } from "./research";

export type ClaimStatus = "verified" | "suspect" | "unverified" | "consistent";

export interface ClaimAudit {
  id: string;
  kind: "doi" | "stat" | "date" | "absolute" | "conflict";
  status: ClaimStatus;
  excerpt: string;
  reason: string;
  fixHint: string;
}

export interface HallucinationReport {
  riskScore: number; // 0..100
  band: "low" | "moderate" | "high";
  audits: ClaimAudit[];
  doisChecked: number;
  doisVerified: number;
  doisFailed: number;
  checkedAt: number;
}

export function auditHallucinationsLocal(doc: string): HallucinationReport {
  const { body } = splitBodyReferences(doc);
  const sents = splitSentences(body);
  const audits: ClaimAudit[] = [];
  const currentYear = new Date().getFullYear();

  // 1. Uncited statistics & percentages
  sents.forEach((s, i) => {
    const pctMatch = s.match(/\b(\d+(?:\.\d+)?)\s*%/g);
    if (!pctMatch) return;
    const hasSource = /\([A-Z][A-Za-z-]+.*?\d{4}\)|doi:|arXiv:|http|according to|report|survey|study/i.test(s);
    if (!hasSource) {
      audits.push({
        id: `stat-${i}`,
        kind: "stat",
        status: "unverified",
        excerpt: s.slice(0, 140),
        reason: `Contains figure (${pctMatch.join(", ")}) with no inline source, sample size, or dataset named.`,
        fixHint: "Attach the primary source citation and sample size (n), or soften the claim.",
      });
    }
    for (const pm of pctMatch) {
      const val = parseFloat(pm);
      if (val > 100 && !/\b(increase|growth|rise|jump|gain|surge|more than)\b/i.test(s)) {
        audits.push({
          id: `stat-hi-${i}-${val}`,
          kind: "conflict",
          status: "suspect",
          excerpt: s.slice(0, 140),
          reason: `${val}% exceeds 100% without indicating a relative growth rate.`,
          fixHint: "Clarify whether this is a percentage-point increase or a typographical error.",
        });
      }
    }
  });

  // 2. Temporal / future-year checks (ignore years embedded inside DOIs/URLs)
  const docNoIds = doc.replace(/10\.\d{4,9}\/[^\s),;"']+/g, "");
  const years = [...docNoIds.matchAll(/\b(19\d{2}|20\d{2})\b/g)].map((m) => parseInt(m[1], 10));
  const futureYears = [...new Set(years.filter((y) => y > currentYear))];
  for (const fy of futureYears) {
    audits.push({
      id: `yr-${fy}`,
      kind: "date",
      status: "suspect",
      excerpt: `Year ${fy} referenced in manuscript`,
      reason: `Date ${fy} is later than the current year (${currentYear}).`,
      fixHint: "Verify this is a projected target date and not a hallucinated publication year.",
    });
  }

  // 3. Impossible / suspicious DOIs found offline
  const ids = scanIdentifiers(doc);
  for (const id of ids) {
    if (id.kind === "DOI" && id.status === "unresolvable") {
      audits.push({
        id: `doi-bad-${id.value}`,
        kind: "doi",
        status: "suspect",
        excerpt: `doi:${id.value}`,
        reason: id.note,
        fixHint: "Remove or replace with a verified DOI from CrossRef / OpenAlex.",
      });
    }
  }

  // 4. Uncited absolute / sweeping factual assertions
  sents.forEach((s, i) => {
    if (/\b(proves?|first ever|no study has|everyone agrees|undeniably|guarantees?|100% accurate)\b/i.test(s)) {
      const hasSource = /\([A-Z][A-Za-z-]+.*?\d{4}\)|doi:|arXiv:/i.test(s);
      if (!hasSource) {
        audits.push({
          id: `abs-${i}`,
          kind: "absolute",
          status: "unverified",
          excerpt: s.slice(0, 140),
          reason: "Sweeping or absolute factual claim without supporting citation.",
          fixHint: "Hedge the language (“suggests”, “is consistent with”) or cite supporting evidence.",
        });
      }
    }
  });

  // 5. Conflicting percentage values for the same keyword nearby
  const seenKeyPct = new Map<string, number>();
  for (const s of sents) {
    const m = s.match(/\b(accuracy|error|rate|increase|score)\b[^.]{0,30}\b(\d+(?:\.\d+)?)\s*%/i);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const val = parseFloat(m[2]);
    if (seenKeyPct.has(key) && Math.abs((seenKeyPct.get(key) ?? val) - val) >= 12) {
      audits.push({
        id: `conflict-${key}`,
        kind: "conflict",
        status: "suspect",
        excerpt: `${key}: ${seenKeyPct.get(key)}% vs ${val}%`,
        reason: `Two different percentages reported for “${key}” across the document.`,
        fixHint: "Verify both figures refer to different studies or scopes and label them explicitly.",
      });
    } else {
      seenKeyPct.set(key, val);
    }
  }

  const suspectCount = audits.filter((a) => a.status === "suspect").length;
  const unverifiedCount = audits.filter((a) => a.status === "unverified").length;
  const riskScore = Math.min(100, suspectCount * 22 + unverifiedCount * 9);
  const band = riskScore >= 50 ? "high" : riskScore >= 22 ? "moderate" : "low";

  return {
    riskScore,
    band,
    audits,
    doisChecked: 0,
    doisVerified: 0,
    doisFailed: suspectCount,
    checkedAt: Date.now(),
  };
}

export async function runLiveAntiHallucinationCheck(doc: string): Promise<HallucinationReport> {
  const base = auditHallucinationsLocal(doc);
  const dois = scanIdentifiers(doc).filter((i) => i.kind === "DOI");
  if (!dois.length) return base;

  const liveAudits: ClaimAudit[] = [...base.audits.filter((a) => a.kind !== "doi")];
  let verified = 0;
  let failed = 0;

  for (const d of dois.slice(0, 6)) {
    if (d.value.startsWith("10.9999")) {
      failed++;
      liveAudits.unshift({
        id: `live-doi-${d.value}`,
        kind: "doi",
        status: "suspect",
        excerpt: `doi:${d.value}`,
        reason: "Unassigned registrant prefix (10.9999) — definitely not a real registered DOI.",
        fixHint: "Delete or replace with the true DOI.",
      });
      continue;
    }

    try {
      const res = await fetch(`https://api.crossref.org/works/${encodeURIComponent(d.value)}`, {
        signal: AbortSignal.timeout(6000),
      });
      if (res.status === 404) {
        failed++;
        liveAudits.unshift({
          id: `live-doi-${d.value}`,
          kind: "doi",
          status: "suspect",
          excerpt: `doi:${d.value}`,
          reason: "CrossRef returned HTTP 404 — this DOI does not resolve to any registered work (possible hallucinated citation).",
          fixHint: "Verify the paper title and DOI in CrossRef or OpenAlex.",
        });
      } else if (res.ok) {
        const json = await res.json();
        const item = json?.message;
        const realTitle = Array.isArray(item?.title) ? String(item.title[0] || "") : "Registered work";
        const realYr = item?.published?.["date-parts"]?.[0]?.[0] ?? item?.created?.["date-parts"]?.[0]?.[0] ?? "";
        verified++;
        liveAudits.push({
          id: `live-doi-${d.value}`,
          kind: "doi",
          status: "verified",
          excerpt: `doi:${d.value}`,
          reason: `Confirmed in CrossRef: “${realTitle.slice(0, 88)}”${realYr ? " (" + realYr + ")" : ""}.`,
          fixHint: "Ensure your manuscript title/year matches the registered metadata above.",
        });
      } else {
        liveAudits.push({
          id: `live-doi-${d.value}`,
          kind: "doi",
          status: "unverified",
          excerpt: `doi:${d.value}`,
          reason: `CrossRef returned HTTP ${res.status}; could not confirm resolution.`,
          fixHint: "Open https://doi.org/" + d.value + " directly to confirm.",
        });
      }
    } catch {
      liveAudits.push({
        id: `live-doi-${d.value}`,
        kind: "doi",
        status: "unverified",
        excerpt: `doi:${d.value}`,
        reason: "Network/CORS prevented live DOI lookup.",
        fixHint: "Retry when online or visit https://doi.org/" + d.value,
      });
    }
  }

  const suspectCount = liveAudits.filter((a) => a.status === "suspect").length;
  const unverifiedCount = liveAudits.filter((a) => a.status === "unverified").length;
  const riskScore = Math.min(100, suspectCount * 22 + unverifiedCount * 7);
  const band = riskScore >= 50 ? "high" : riskScore >= 22 ? "moderate" : "low";

  return {
    riskScore,
    band,
    audits: liveAudits,
    doisChecked: dois.length,
    doisVerified: verified,
    doisFailed: failed,
    checkedAt: Date.now(),
  };
}
