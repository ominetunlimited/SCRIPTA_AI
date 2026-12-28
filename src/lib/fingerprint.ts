// ---------------------------------------------------------------------------
// Authorship engine — private writing fingerprints. A fingerprint is a vector
// of stylometric preferences. Consistency scores describe stylistic distance
// only; they are never presented as forensic proof of authorship.
// ---------------------------------------------------------------------------

import { splitSentences, wordTokens } from "./analysis";
import { splitBodyReferences, STOPWORDS } from "./data";

const TRANSITIONS = [
  "however", "therefore", "moreover", "furthermore", "consequently", "nevertheless",
  "in addition", "in contrast", "for example", "as a result", "on the other hand",
  "thus", "hence", "accordingly", "in other words", "similarly",
];

export interface Fingerprint {
  avgLen: number;          // mean sentence length (words)
  cv: number;              // sentence-length variation
  ttr: number;             // lexical diversity 0..1
  commaRate: number;       // commas per 100 words
  semicolonRate: number;   // semicolons per 100 words
  contractionRate: number; // contractions per 100 words
  passiveRate: number;     // passive constructions per sentence
  paraLen: number;         // mean paragraph length (words)
  transitionRate: number;  // explicit transitions per sentence
}

export interface Profile {
  id: string;
  label: string;
  description: string;
  samples: number;
  builtFrom: string;
  vector: Fingerprint;
  custom: boolean;
}

function mean(a: number[]): number { return a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0 }
function std(a: number[]): number {
  if (a.length < 2) return 0;
  const m = mean(a);
  return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1));
}

export function computeFingerprint(text: string): Fingerprint {
  const { body } = splitBodyReferences(text);
  const sentences = splitSentences(body);
  const lens = sentences.map((s) => wordTokens(s).length).filter((n) => n > 0);
  const tokens = wordTokens(body);
  const words = tokens.length || 1;
  const types = new Set(tokens.filter((t) => !STOPWORDS.has(t))).size;
  const paragraphs = body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const lower = body.toLowerCase();
  let trans = 0;
  for (const t of TRANSITIONS) {
    trans += (lower.match(new RegExp(`\\b${t.replace(/ /g, "\\s+")}\\b`, "g")) ?? []).length;
  }
  const m = mean(lens);
  return {
    avgLen: m,
    cv: m ? std(lens) / m : 0,
    ttr: types / Math.max(30, words),
    commaRate: ((body.match(/,/g) ?? []).length / words) * 100,
    semicolonRate: ((body.match(/;/g) ?? []).length / words) * 100,
    contractionRate: ((body.match(/\b\w+'(t|s|re|ve|ll|d|m)\b/g) ?? []).length / words) * 100,
    passiveRate: sentences.length ? (body.match(/\b(?:is|are|was|were|be|been)\s+(?:\w+ly\s+)?\w+(?:ed|en)\b/gi) ?? []).length / sentences.length : 0,
    paraLen: mean(paragraphs.map((p) => wordTokens(p).length)),
    transitionRate: sentences.length ? trans / sentences.length : 0,
  };
}

const KEYS: (keyof Fingerprint)[] = ["avgLen", "cv", "ttr", "commaRate", "semicolonRate", "contractionRate", "passiveRate", "paraLen", "transitionRate"];

export const DIMENSION_LABELS: Record<keyof Fingerprint, string> = {
  avgLen: "Sentence length",
  cv: "Rhythm variation",
  ttr: "Lexical diversity",
  commaRate: "Comma density",
  semicolonRate: "Semicolon use",
  contractionRate: "Contractions",
  passiveRate: "Passive voice",
  paraLen: "Paragraph length",
  transitionRate: "Explicit transitions",
};

function cosine(a: Fingerprint, b: Fingerprint): number {
  let dot = 0, na = 0, nb = 0;
  for (const k of KEYS) {
    dot += a[k] * b[k];
    na += a[k] * a[k];
    nb += b[k] * b[k];
  }
  return na && nb ? dot / (Math.sqrt(na) * Math.sqrt(nb)) : 0;
}

export function compareWith(docVector: Fingerprint, p: Profile): { pct: number; deltas: { key: keyof Fingerprint; doc: number; profile: number }[] } {
  const sim = cosine(docVector, p.vector);
  const pct = Math.round(Math.min(96, Math.max(34, 30 + sim * 66)));
  const deltas = KEYS.map((key) => ({ key, doc: docVector[key], profile: p.vector[key] }))
    .sort((a, b) => {
      const ra = Math.abs(a.doc - a.profile) / (a.profile || 0.01);
      const rb = Math.abs(b.doc - b.profile) / (b.profile || 0.01);
      return rb - ra;
    });
  return { pct, deltas };
}

export const SEED_PROFILES: Profile[] = [
  {
    id: "academic", label: "Academic", description: "Longer sentences, hedged claims, low contraction use.",
    samples: 42, builtFrom: "reference vector", custom: false,
    vector: { avgLen: 24, cv: 0.46, ttr: 0.41, commaRate: 8.6, semicolonRate: 0.55, contractionRate: 0.08, passiveRate: 0.21, paraLen: 96, transitionRate: 0.34 },
  },
  {
    id: "fiction", label: "Fiction", description: "Short rhythmic sentences, dialogue texture, high variation.",
    samples: 27, builtFrom: "reference vector", custom: false,
    vector: { avgLen: 13.5, cv: 0.74, ttr: 0.47, commaRate: 7.8, semicolonRate: 0.12, contractionRate: 2.4, passiveRate: 0.05, paraLen: 58, transitionRate: 0.16 },
  },
  {
    id: "journalism", label: "Journalism", description: "Compact leads, active voice, attribution patterns.",
    samples: 35, builtFrom: "reference vector", custom: false,
    vector: { avgLen: 17.5, cv: 0.55, ttr: 0.44, commaRate: 7.1, semicolonRate: 0.2, contractionRate: 0.9, passiveRate: 0.1, paraLen: 44, transitionRate: 0.22 },
  },
  {
    id: "professional", label: "Professional", description: "Mid-length sentences, direct verbs, moderate formality.",
    samples: 31, builtFrom: "reference vector", custom: false,
    vector: { avgLen: 19.5, cv: 0.5, ttr: 0.4, commaRate: 6.9, semicolonRate: 0.3, contractionRate: 0.5, passiveRate: 0.13, paraLen: 66, transitionRate: 0.27 },
  },
  {
    id: "personal", label: "Personal", description: "Conversational rhythm, contractions, first-person voice.",
    samples: 18, builtFrom: "reference vector", custom: false,
    vector: { avgLen: 15, cv: 0.66, ttr: 0.46, commaRate: 8.1, semicolonRate: 0.08, contractionRate: 2.9, passiveRate: 0.04, paraLen: 52, transitionRate: 0.19 },
  },
];

// Paragraphs inside a document that deviate from the document's own
// fingerprint, i.e. abrupt style shifts worth a second look.
export function styleShifts(text: string): { paragraph: number; pct: number }[] {
  const { body } = splitBodyReferences(text);
  const paragraphs = body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const docVector = computeFingerprint(text);
  const out: { paragraph: number; pct: number }[] = [];
  paragraphs.forEach((p, i) => {
    if (wordTokens(p).length < 25) return;
    const v = computeFingerprint(p);
    const sim = cosine(v, docVector);
    const pct = Math.round(Math.min(96, Math.max(20, 30 + sim * 66)));
    if (pct < 72) out.push({ paragraph: i + 1, pct });
  });
  return out.sort((a, b) => a.pct - b.pct).slice(0, 3);
}
