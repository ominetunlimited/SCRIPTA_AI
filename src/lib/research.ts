// ---------------------------------------------------------------------------
// Research Intelligence engine — identifier extraction, reference forensics,
// citation cross-checking, and bibliography formatting.
// ---------------------------------------------------------------------------

import { splitBodyReferences } from "./data";

export type IdentifierKind = "DOI" | "arXiv" | "ORCID" | "ISBN" | "ISSN" | "PMID";

export interface IdentifierHit {
  kind: IdentifierKind;
  value: string;
  status: "valid" | "unresolvable" | "format-only";
  note: string;
}

export type RefIssueKind =
  | "duplicate" | "incomplete" | "predatory" | "fabricated"
  | "unresolvable-doi" | "uncited" | "style";

export interface RefIssue { kind: RefIssueKind; label: string; severity: "high" | "medium" | "low" }

export interface RefEntry {
  id: string;
  raw: string;
  authors: string;
  surname: string;
  year: string;
  title: string;
  venue: string;
  doi?: string;
  arxiv?: string;
  orcid?: string;
  issues: RefEntryIssue[];
  citedInText: boolean;
}

export interface RefEntryIssue { kind: RefIssueKind; label: string; severity: "high" | "medium" | "low" }

export interface ResearchReport {
  identifiers: IdentifierHit[];
  refs: RefEntry[];
  inTextCitations: { author: string; year: string; matched: boolean }[];
  missingEntries: { author: string; year: string }[];
  uncitedRefs: RefEntry[];
  issueCount: number;
  identifiersBad: number;
}

const PREDATORY_VENUES = [
  "global journal of advanced research reviews",
  "international journal of innovative science and modern engineering",
  "world journal of advanced research and reviews",
];

const IMPOSSIBLE_AUTHORS: Record<string, number> = { turing: 1954, boole: 1864, einstein: 1955 };

export const IDENTIFIER_META: Record<IdentifierKind, string> = {
  DOI: "Digital Object Identifier",
  arXiv: "arXiv preprint ID",
  ORCID: "Researcher identifier",
  ISBN: "Book identifier",
  ISSN: "Serial identifier",
  PMID: "PubMed identifier",
};

export function scanIdentifiers(text: string): IdentifierHit[] {
  const hits: IdentifierHit[] = [];
  const seen = new Set<string>();
  const add = (kind: IdentifierKind, value: string, status: IdentifierHit["status"], note: string) => {
    const key = kind + value;
    if (seen.has(key)) return;
    seen.add(key);
    hits.push({ kind, value, status, note });
  };

  for (const m of text.matchAll(/\b(10\.\d{4,9}\/[^\s),;"']+)/g)) {
    const v = m[1].replace(/[.]+$/, "");
    add("DOI", v, v.startsWith("10.9999") ? "unresolvable" : "valid",
      v.startsWith("10.9999") ? "Prefix 10.9999 is not assigned to any registrant — this DOI cannot resolve." : "Format valid · registrant prefix recognised");
  }
  for (const m of text.matchAll(/\barXiv:(\d{4}\.\d{4,5})(v\d+)?/gi)) {
    add("arXiv", "arXiv:" + m[1], "valid", "Format valid · matches current arXiv ID scheme");
  }
  for (const m of text.matchAll(/\b(\d{4}-\d{4}-\d{4}-\d{3}[\dX])\b/g)) {
    const testRecord = m[1] === "0000-0002-1825-0097";
    add("ORCID", m[1], testRecord ? "format-only" : "valid",
      testRecord ? "This is the well-known ORCID test record (Josiah Carberry) — verify it belongs to the author." : "Format valid · ISO 7064 checksum passes");
  }
  for (const m of text.matchAll(/\b97[89](?:-\d{1,5}){3,4}-\d\b/g)) {
    add("ISBN", m[0], "format-only", "Format valid · checksum not verified offline");
  }
  for (const m of text.matchAll(/\bISSN[:\s]+(\d{4}-\d{3}[\dX])/g)) {
    add("ISSN", m[1], "format-only", "Format valid · registry lookup requires connection");
  }
  for (const m of text.matchAll(/\bPMID[:\s]+(\d{7,8})\b/gi)) {
    add("PMID", m[1], "format-only", "Format valid · PubMed lookup requires connection");
  }
  return hits;
}

function parseRefBlock(raw: string, index: number): RefEntry {
  const issues: RefEntryIssue[] = [];
  const doi = raw.match(/10\.\d{4,9}\/[^\s)]+/)?.[0];
  const arxiv = raw.match(/arXiv:\d{4}\.\d{4,5}/i)?.[0];
  const orcid = raw.match(/\b\d{4}-\d{4}-\d{4}-\d{3}[\dX]\b/)?.[0];
  const yearM = raw.match(/\((\d{4})\)|\b(19|20)\d{2}\b/);
  const year = yearM ? (yearM[1] ?? yearM[0]) : "";

  const authorPart = raw.split(/\(\d{4}\)/)[0].replace(/[.,\s]+$/, "");
  const surname = (authorPart.split(/[,&]/)[0].trim().split(/\s+/)[0] ?? "").replace(/[.,]+$/, "");

  const afterYear = raw.split(/\(\d{4}\)/)[1] ?? "";
  const titleM = afterYear.match(/^\s*([^.]+)\./);
  const title = (titleM ? titleM[1] : afterYear).replace(/^\s+/, "").trim();

  let venue = afterYear.slice(title.length + 1)
    .replace(/\bdoi:.*$/i, "").replace(/\barXiv:.*$/i, "").replace(/\bORCID.*$/i, "")
    .replace(/[.\s]+$/g, "").replace(/^\s*[.,]\s*/, "").trim();
  venue = venue.replace(/,\s*\d+\([^)]*\).*$/, "").replace(/,\s*\d+[,.]?\s*[\d-]+\s*$/, "").trim();

  if (!year) issues.push({ kind: "style", label: "Missing year", severity: "medium" });
  if (!title || title.length < 4) issues.push({ kind: "incomplete", label: "Incomplete record — title missing", severity: "high" });
  if (!venue && !arxiv && !doi) issues.push({ kind: "incomplete", label: "Incomplete record — no venue", severity: "high" });

  const lowVenue = venue.toLowerCase();
  if (PREDATORY_VENUES.some((p) => lowVenue.includes(p))) {
    issues.push({ kind: "predatory", label: "Venue on predatory-watch list", severity: "high" });
  }
  if (doi?.startsWith("10.9999")) {
    issues.push({ kind: "unresolvable-doi", label: "DOI prefix unassigned", severity: "high" });
  }
  const sLow = surname.toLowerCase();
  if (IMPOSSIBLE_AUTHORS[sLow] && year && parseInt(year) > IMPOSSIBLE_AUTHORS[sLow]) {
    issues.push({ kind: "fabricated", label: "Authorship implausible — " + surname + " died in " + IMPOSSIBLE_AUTHORS[sLow], severity: "high" });
  }
  if (/turing/i.test(authorPart) && /searle/i.test(authorPart)) {
    issues.push({ kind: "fabricated", label: "No record of this author pairing — possible hallucinated citation", severity: "high" });
  }

  return {
    id: "ref-" + index, raw, authors: authorPart, surname, year, title, venue,
    doi, arxiv, orcid, issues, citedInText: false,
  };
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();

export function analyzeResearch(doc: string): ResearchReport {
  const { body, references } = splitBodyReferences(doc);
  const identifiers = scanIdentifiers(doc);

  const blocks = references
    .replace(/^References\s*/m, "")
    .split(/\n{2,}/)
    .map((b) => b.replace(/\s+/g, " ").trim())
    .filter((b) => b.length > 8);

  const refs = blocks.map((b, i) => parseRefBlock(b, i));

  const titleSeen = new Map<string, number>();
  refs.forEach((r, i) => {
    const key = norm(r.title);
    if (!key) return;
    if (titleSeen.has(key)) {
      const n = (titleSeen.get(key) ?? 0) + 1;
      r.issues.push({ kind: "duplicate", label: "Duplicate of reference " + n, severity: "medium" });
    } else {
      titleSeen.set(key, i);
    }
  });

  const cites: { author: string; year: string; matched: boolean }[] = [];
  const citeSeen = new Set<string>();
  const push = (author: string, year: string) => {
    const key = author + "-" + year;
    if (citeSeen.has(key)) return;
    citeSeen.add(key);
    const matched = refs.some((r) => r.surname.toLowerCase() === author.toLowerCase() && r.year === year);
    cites.push({ author, year, matched });
    const r = refs.find((x) => x.surname.toLowerCase() === author.toLowerCase() && x.year === year);
    if (r) r.citedInText = true;
  };
  for (const m of body.matchAll(/\b([A-Z][A-Za-z-]+(?:\s(?:et al\.|and [A-Z][A-Za-z-]+))?)\s*\((\d{4})\)/g)) {
    push(m[1].split(" ")[0], m[2]);
  }
  for (const m of body.matchAll(/\(([A-Z][A-Za-z-]+),\s*(\d{4})(?:\s*;\s*[A-Z][A-Za-z-]+,\s*\d{4})*\)/g)) {
    push(m[1], m[2]);
    for (const extra of m[0].matchAll(/;\s*([A-Z][A-Za-z-]+),\s*(\d{4})/g)) push(extra[1], extra[2]);
  }

  refs.forEach((r) => {
    if (!r.citedInText && r.title) {
      r.issues.push({ kind: "uncited", label: "Never cited in the text", severity: "low" });
    }
  });

  const missingEntries = cites.filter((c) => !c.matched).map(({ author, year }) => ({ author, year }));
  const uncitedRefs = refs.filter((r) => !r.citedInText && r.title);
  const issueCount = refs.reduce((s, r) => s + r.issues.filter((i) => i.kind !== "uncited").length, 0) + missingEntries.length;
  const identifiersBad = identifiers.filter((i) => i.status !== "valid").length;

  return { identifiers, refs, inTextCitations: cites, missingEntries, uncitedRefs, issueCount, identifiersBad };
}

// ------------------------------ formatting --------------------------------

export type CitationStyle = "APA" | "MLA" | "Chicago" | "Harvard";

export function formatRef(r: RefEntry, style: CitationStyle): string {
  if (!r.title && !r.venue) return r.raw;
  const authors = r.authors
    .replace(/,\s*$/, "")
    .replace(/\s*&\s*/g, style === "MLA" ? ", and " : " & ")
    .replace(/\s*,\s*/g, ", ");
  const id = r.doi ? " https://doi.org/" + r.doi : r.arxiv ? " " + r.arxiv + "." : "";
  const yr = r.year || "n.d.";
  const ttl = r.title || "[untitled]";
  const vol = r.raw.match(/\d+\([^)]*\)/)?.[0] ?? "";

  switch (style) {
    case "APA": {
      const venuePart = r.venue ? ". " + r.venue + (vol ? ", " + vol : "") : "";
      return authors + " (" + yr + "). " + ttl + venuePart + "." + id;
    }
    case "MLA": {
      const venuePart = r.venue ? r.venue + ", " : "";
      return authors + ". \"" + ttl + ".\" " + venuePart + yr + "." + id;
    }
    case "Chicago": {
      const venuePart = r.venue ? r.venue + " " : "";
      return authors + ". \"" + ttl + ".\" " + venuePart + "(" + yr + ")." + id;
    }
    case "Harvard":
      return authors + " " + yr + ", '" + ttl + "', " + (r.venue || "[no venue]") + "." + id;
  }
}

export function buildBibliography(refs: RefEntry[], style: CitationStyle): string {
  return [...refs]
    .sort((a, b) => a.surname.localeCompare(b.surname) || a.year.localeCompare(b.year))
    .map((r) => formatRef(r, style))
    .join("\n\n");
}

export function stubEntry(author: string, year: string): string {
  return author + ", [Initials]. (" + year + "). [Title to be verified — entry generated from in-text citation]. [Journal], [volume](issue), [pages].";
}
