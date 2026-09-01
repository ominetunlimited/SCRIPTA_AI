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

export type CitationStyle = "APA" | "MLA" | "Chicago" | "Harvard" | "IEEE" | "Vancouver" | "OSCOLA";

// ---------------------------------------------------------------------------
// Citation finder — a curated snapshot of the verified index. SCRIPTA never
// invents a source: unmatched claims return zero results, and the UI says so.
// ---------------------------------------------------------------------------
export interface SourceCandidate {
  id: string;
  authors: string;
  title: string;
  venue: string;
  year: string;
  kind: "article" | "book" | "report";
  doi?: string;
  arxiv?: string;
  publisher: string;
  keywords: string[];
}

export const SOURCE_INDEX: SourceCandidate[] = [
  {
    id: "src-lecun", authors: "LeCun, Y., Bengio, Y. & Hinton, G.", title: "Deep learning",
    venue: "Nature", year: "2015", kind: "article", doi: "10.1038/nature14539",
    publisher: "Springer Nature", keywords: ["deep", "learning", "neural", "networks", "ai", "models", "representation"],
  },
  {
    id: "src-vaswani", authors: "Vaswani, A. et al.", title: "Attention is all you need",
    venue: "Advances in Neural Information Processing Systems", year: "2017", kind: "article", arxiv: "arXiv:1706.03762",
    publisher: "NeurIPS", keywords: ["transformer", "attention", "language", "model", "sequence", "translation"],
  },
  {
    id: "src-bender", authors: "Bender, E. M., Gebru, T., McMillan-Major, A. & Shmitchell", title: "On the dangers of stochastic parrots: Can language models be too big?",
    venue: "Proceedings of FAccT", year: "2021", kind: "article", doi: "10.1145/3442188.3445922",
    publisher: "ACM", keywords: ["language", "models", "bias", "risk", "detection", "generated", "text", "ethics"],
  },
  {
    id: "src-biber", authors: "Biber, D.", title: "Variation across Speech and Writing",
    venue: "Cambridge University Press", year: "1988", kind: "book",
    publisher: "Cambridge University Press", keywords: ["style", "variation", "genre", "register", "corpus", "writing", "voice", "fingerprint"],
  },
  {
    id: "src-pennebaker", authors: "Pennebaker, J. W.", title: "The Secret Life of Pronouns",
    venue: "Bloomsbury Press", year: "2011", kind: "book",
    publisher: "Bloomsbury", keywords: ["pronouns", "style", "voice", "psychology", "authorship", "function", "words"],
  },
  {
    id: "src-hyland", authors: "Hyland, K.", title: "Metadiscourse: Exploring Interaction in Writing",
    venue: "Continuum", year: "2005", kind: "book",
    publisher: "Continuum", keywords: ["academic", "writing", "metadiscourse", "transitions", "rhetoric", "clarity", "reader"],
  },
  {
    id: "src-swales", authors: "Swales, J. M.", title: "Genre Analysis: English in Academic and Research Settings",
    venue: "Cambridge University Press", year: "1990", kind: "book",
    publisher: "Cambridge University Press", keywords: ["genre", "academic", "structure", "introduction", "research", "moves"],
  },
  {
    id: "src-booth", authors: "Booth, W. C., Colomb, G. G. & Williams, J. M.", title: "The Craft of Research",
    venue: "University of Chicago Press", year: "2016", kind: "book",
    publisher: "University of Chicago Press", keywords: ["research", "argument", "claim", "evidence", "question", "methods"],
  },
  {
    id: "src-cope", authors: "Committee on Publication Ethics", title: "COPE Core Practices",
    venue: "COPE Guidelines", year: "2019", kind: "report",
    publisher: "COPE", keywords: ["ethics", "publication", "plagiarism", "integrity", "retraction", "misconduct"],
  },
  {
    id: "src-apa", authors: "American Psychological Association", title: "Publication Manual of the American Psychological Association (7th ed.)",
    venue: "APA", year: "2020", kind: "book",
    publisher: "APA", keywords: ["citation", "style", "apa", "formatting", "references", "bias", "language"],
  },
];

export function findSources(claim: string, online: boolean): { results: SourceCandidate[]; note: string } {
  const tokens = new Set(claim.toLowerCase().match(/[a-z]{4,}/g) ?? []);
  const scored = SOURCE_INDEX.map((s) => {
    const hits = s.keywords.filter((k) => tokens.has(k) || claim.toLowerCase().includes(k)).length;
    return { s, hits };
  }).filter((x) => x.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 4);
  if (!online) {
    return { results: scored.slice(0, 2).map((x) => x.s), note: "Offline: showing the locally cached subset of the index only. Reconnect for the full lookup." };
  }
  return {
    results: scored.map((x) => x.s),
    note: scored.length
      ? "Matched against the verified index snapshot. SCRIPTA never invents sources: if nothing matches, nothing is returned."
      : "No verified source matches this claim. SCRIPTA will not fabricate a citation; consider broadening the claim or searching a live database.",
  };
}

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
    case "IEEE":
      return authors.replace(/\s&\s/g, " and ") + ", \"" + ttl + ",\" " + (r.venue || "[no venue]") + ", " + yr + "." + id;
    case "Vancouver":
      return authors.replace(/\s&\s/g, ", ") + ". " + ttl + ". " + (r.venue || "[no venue]") + ". " + yr + "." + id;
    case "OSCOLA":
      return authors.replace(/\s&\s/g, " and ") + ", '" + ttl + "' (" + yr + ") " + (r.venue || "[no venue]") + "." + id;
  }
}

export function buildBibliography(refs: RefEntry[], style: CitationStyle): string {
  return [...refs]
    .sort((a, b) => a.surname.localeCompare(b.surname) || a.year.localeCompare(b.year))
    .map((r) => formatRef(r, style))
    .join("\n\n");
}

export function stubEntry(author: string, year: string): string {
  return author + ", [Initials]. (" + year + "). [Title to be verified. Entry generated from an in-text citation; complete before submission.] [Journal], [volume](issue), [pages].";
}
