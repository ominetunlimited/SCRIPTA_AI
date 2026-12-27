// Live scholarly search (OpenAlex & CrossRef) + live dictionary/thesaurus
// enrichment (Free Dictionary API & Datamuse), with graceful offline fallback.

import type { SourceCandidate } from "./research";

export interface LivePaper extends SourceCandidate {
  citedBy?: number;
  openAccess?: boolean;
  url?: string;
  source: "openalex" | "crossref";
}

export async function searchLivePapers(
  query: string,
  limit = 6,
): Promise<{ papers: LivePaper[]; error?: string }> {
  const q = query.trim();
  if (!q) return { papers: [] };

  try {
    const oaUrl = `https://api.openalex.org/works?search=${encodeURIComponent(q)}&per-page=${limit}&sort=relevance_score:desc`;
    const res = await fetch(oaUrl, { signal: AbortSignal.timeout(7000) });
    if (res.ok) {
      const json = await res.json();
      const results = Array.isArray(json?.results) ? json.results : [];
      const papers: LivePaper[] = results.map((w: any, i: number) => {
        const authors = Array.isArray(w.authorships)
          ? w.authorships
              .slice(0, 4)
              .map((a: any) => a?.author?.display_name || "")
              .filter(Boolean)
              .join(", ")
          : "Unknown author";
        const rawDoi: string | undefined = w.doi ? String(w.doi).replace(/^https?:\/\/doi\.org\//i, "") : undefined;
        return {
          id: "oa-" + (w.id || i),
          authors: authors + (w.authorships?.length > 4 ? " et al." : ""),
          title: String(w.title || "Untitled work"),
          venue: String(w.primary_location?.source?.display_name || w.host_venue?.display_name || "Scholarly work"),
          year: String(w.publication_year || "n.d."),
          doi: rawDoi,
          kind: w.type === "book" ? "book" : w.type === "preprint" ? "preprint" : "journal",
          publisher: w.primary_location?.source?.host_organization_name || "",
          keywords: [],
          citedBy: typeof w.cited_by_count === "number" ? w.cited_by_count : undefined,
          openAccess: Boolean(w.open_access?.is_oa),
          url: w.open_access?.oa_url || w.doi || w.id,
          source: "openalex",
        };
      });
      if (papers.length) return { papers };
    }
  } catch {
    /* fall through to CrossRef */
  }

  try {
    const crUrl = `https://api.crossref.org/works?query=${encodeURIComponent(q)}&rows=${limit}`;
    const res = await fetch(crUrl, { signal: AbortSignal.timeout(7000) });
    if (!res.ok) throw new Error("CrossRef HTTP " + res.status);
    const json = await res.json();
    const items = Array.isArray(json?.message?.items) ? json.message.items : [];
    const papers: LivePaper[] = items.map((it: any, i: number) => {
      const authors = Array.isArray(it.author)
        ? it.author
            .slice(0, 4)
            .map((a: any) => [a.family, a.given?.[0] ? a.given[0] + "." : ""].filter(Boolean).join(", "))
            .filter(Boolean)
            .join(", ")
        : "Unknown author";
      const yr =
        it.published?.["date-parts"]?.[0]?.[0] ??
        it.created?.["date-parts"]?.[0]?.[0] ??
        "n.d.";
      return {
        id: "cr-" + (it.DOI || i),
        authors: authors + (it.author?.length > 4 ? " et al." : ""),
        title: Array.isArray(it.title) ? String(it.title[0] || "Untitled work") : "Untitled work",
        venue: Array.isArray(it["container-title"]) ? String(it["container-title"][0] || "Crossref record") : "Crossref record",
        year: String(yr),
        doi: it.DOI,
        kind: it.type === "book" ? "book" : "journal",
        publisher: String(it.publisher || ""),
        keywords: [],
        citedBy: typeof it["is-referenced-by-count"] === "number" ? it["is-referenced-by-count"] : undefined,
        url: it.URL || (it.DOI ? "https://doi.org/" + it.DOI : undefined),
        source: "crossref",
      };
    });
    return { papers };
  } catch (err) {
    return {
      papers: [],
      error: err instanceof Error ? err.message : "Could not reach scholarly indexes.",
    };
  }
}

// Scite-style citation claim posture classification (heuristic on surrounding sentence)
export type ClaimPosture = "supporting" | "contrasting" | "mentioning";

export function classifyCitationPosture(sentence: string): ClaimPosture {
  const s = sentence.toLowerCase();
  if (/\b(however|although|contrary|disput|challeng|refut|fail|reduced|contradict|inconclusive|unlike|whereas|critiqu|limited)\b/.test(s)) {
    return "contrasting";
  }
  if (/\b(confirm|demonstrat|support|show|found|report|establish|consist|corroborat|validat|evidence)\b/.test(s)) {
    return "supporting";
  }
  return "mentioning";
}

export interface LiveLexiconResult {
  word: string;
  phonetic?: string;
  meanings: { partOfSpeech: string; definitions: { definition: string; example?: string }[]; synonyms: string[]; antonyms: string[] }[];
  datamuseSynonyms: string[];
  datamuseAntonyms: string[];
  rhymes: string[];
  source: "live" | "partial";
}

export async function lookupLiveDictionary(word: string): Promise<LiveLexiconResult | null> {
  const clean = word.trim().toLowerCase().replace(/[^a-z'-]/g, "");
  if (!clean) return null;

  const [dictRes, synRes, antRes] = await Promise.allSettled([
    fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean)}`, { signal: AbortSignal.timeout(5000) }),
    fetch(`https://api.datamuse.com/words?rel_syn=${encodeURIComponent(clean)}&max=14`, { signal: AbortSignal.timeout(5000) }),
    fetch(`https://api.datamuse.com/words?rel_ant=${encodeURIComponent(clean)}&max=10`, { signal: AbortSignal.timeout(5000) }),
  ]);

  let phonetic: string | undefined;
  let meanings: LiveLexiconResult["meanings"] = [];
  if (dictRes.status === "fulfilled" && dictRes.value.ok) {
    const data = await dictRes.value.json();
    const entry = Array.isArray(data) ? data[0] : null;
    if (entry) {
      phonetic = entry.phonetic || entry.phonetics?.find((p: any) => p.text)?.text;
      meanings = (entry.meanings ?? []).slice(0, 4).map((m: any) => ({
        partOfSpeech: String(m.partOfSpeech || ""),
        definitions: (m.definitions ?? []).slice(0, 3).map((d: any) => ({
          definition: String(d.definition || ""),
          example: d.example ? String(d.example) : undefined,
        })),
        synonyms: Array.isArray(m.synonyms) ? m.synonyms.slice(0, 8) : [],
        antonyms: Array.isArray(m.antonyms) ? m.antonyms.slice(0, 6) : [],
      }));
    }
  }

  let datamuseSynonyms: string[] = [];
  if (synRes.status === "fulfilled" && synRes.value.ok) {
    const data = await synRes.value.json();
    if (Array.isArray(data)) datamuseSynonyms = data.map((d: any) => String(d.word)).slice(0, 14);
  }

  let datamuseAntonyms: string[] = [];
  if (antRes.status === "fulfilled" && antRes.value.ok) {
    const data = await antRes.value.json();
    if (Array.isArray(data)) datamuseAntonyms = data.map((d: any) => String(d.word)).slice(0, 10);
  }

  if (!meanings.length && !datamuseSynonyms.length && !datamuseAntonyms.length) return null;

  return {
    word: clean,
    phonetic,
    meanings,
    datamuseSynonyms,
    datamuseAntonyms,
    rhymes: [],
    source: meanings.length ? "live" : "partial",
  };
}
