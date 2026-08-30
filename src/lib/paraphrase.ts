// ---------------------------------------------------------------------------
// Natural Human Writing engine — deterministic rewriting pipelines per mode.
// Meaning is preserved by operating on the sentence level with controlled
// lexical swaps; a seed varies which candidates are chosen.
// ---------------------------------------------------------------------------

import {
  splitBodyReferences, FILLERS, SYN_FORMAL, SYN_PLAIN,
  GB_TO_US, US_TO_GB, EXPANSIONS, CONTRACTIONS,
} from "./data";
import { splitSentences } from "./analysis";

export type RewriteMode =
  | "standard" | "academic" | "professional" | "natural" | "concise" | "expanded" | "creative"
  | "journalistic" | "legal" | "technical" | "british" | "american"
  | "simple" | "publication" | "nigerian"
  | "literary" | "gothic" | "modernist" | "noir" | "lyrical";

export interface ModeInfo { id: RewriteMode; label: string; hint: string }

export const REWRITE_MODES: ModeInfo[] = [
  { id: "standard", label: "Standard", hint: "Balanced rewrite: light synonymy, trimmed filler, meaning first" },
  { id: "academic", label: "Academic", hint: "Formal lexicon, no contractions, hedged claims" },
  { id: "professional", label: "Professional", hint: "Clear, direct, workplace register" },
  { id: "natural", label: "Natural Human", hint: "Varied rhythm, contractions, no em dashes" },
  { id: "concise", label: "Concise", hint: "Strip filler and redundancy" },
  { id: "expanded", label: "Expanded", hint: "Elaborate connectives and qualifiers without inventing claims" },
  { id: "creative", label: "Creative", hint: "Stronger verbs, textured phrasing" },
  { id: "journalistic", label: "Journalistic", hint: "Short leads, active voice bias" },
  { id: "legal", label: "Legal", hint: "Shall-forms, expansions, precision" },
  { id: "technical", label: "Technical", hint: "Precise terms, expanded forms" },
  { id: "british", label: "British English", hint: "-ise spellings, colour vocabulary" },
  { id: "american", label: "American English", hint: "-ize spellings, US vocabulary" },
  { id: "simple", label: "Simple English", hint: "Plain words, shorter sentences" },
  { id: "publication", label: "Publication Ready", hint: "House style: formal + trimmed filler" },
  { id: "nigerian", label: "Nigerian Academic", hint: "British base, formal connectors, respectful register" },
  { id: "literary", label: "Literary Fiction", hint: "Cadence and precision; stronger verbs, joined rhythm" },
  { id: "gothic", label: "Gothic", hint: "Shadowed vocabulary, weightier nouns, slower movement" },
  { id: "modernist", label: "Modernist", hint: "Semicolon currents; clauses fold into one another" },
  { id: "noir", label: "Noir", hint: "Clipped sentences, hard consonants, nothing wasted" },
  { id: "lyrical", label: "Lyrical", hint: "Sensuous vocabulary, softer verbs, glowing detail" },
];

const GOTHIC: Record<string, string> = {
  house: "mansion", room: "chamber", walked: "drifted", walk: "drift", looked: "gazed",
  look: "gaze", sound: "whisper", night: "midnight", dark: "shadowed", wind: "gale",
  old: "ancient", sad: "mournful", fear: "dread", eyes: "hollows",
};
const LYRICAL: Record<string, string> = {
  walked: "wandered", walk: "wander", looked: "lingered", beautiful: "luminous",
  quiet: "hushed", light: "glow", sky: "heavens", morning: "daybreak", evening: "dusk",
  rain: "silver rain", voice: "murmur",
};

const STRONGER: Record<string, string> = {
  "very tired": "exhausted", "very good": "excellent", "very bad": "poor",
  "very important": "critical", "very large": "vast", "very small": "slight",
  "very quickly": "rapidly", "very slowly": "gradually", "a lot": "a great deal",
  "big problem": "serious problem", "hard question": "difficult question",
};

function swapLexicon(sentence: string, bank: Record<string, string[]>, seed: number): string {
  let out = sentence;
  const keys = Object.keys(bank).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    const re = new RegExp("\\b" + k.replace(/ /g, "\\s+") + "\\b", "gi");
    out = out.replace(re, (match, offset: number) => {
      const opts = bank[k];
      const pick = opts[(seed + Math.floor(offset / 7)) % opts.length];
      return match[0] === match[0].toUpperCase() && /[A-Z]/.test(match[0])
        ? pick[0].toUpperCase() + pick.slice(1)
        : pick;
    });
  }
  return out;
}

function applyPairs(text: string, pairs: [RegExp, string][]): string {
  let out = text;
  for (const [re, rep] of pairs) out = out.replace(re, rep);
  return out;
}

function stripFillers(sentence: string): string {
  let out = sentence;
  for (const f of FILLERS) {
    out = out.replace(new RegExp("\\b" + f.replace(/ /g, "\\s+") + "\\b\\s*,?\\s*", "gi"), "");
  }
  out = out.replace(/\b(basically|essentially|clearly|obviously|simply|just|really|very|actually|literally)\s+/gi, "");
  return out.replace(/\s{2,}/g, " ").replace(/^[\s,]+/, "").replace(/^\w/, (c) => c.toUpperCase());
}

export function splitLong(sentence: string, maxLen: number): string[] {
  const words = sentence.split(" ");
  if (words.length <= maxLen) return [sentence];
  // Split at the strongest internal conjunction near the middle.
  const targets = [", and ", ", but ", ", which ", ", while ", " because ", " although ", "; "];
  let best = -1;
  for (const t of targets) {
    const idx = sentence.toLowerCase().indexOf(t);
    if (idx > 20 && idx < sentence.length - 20) { best = idx; break; }
  }
  if (best === -1) return [sentence];
  const first = sentence.slice(0, best).replace(/[,;]$/, "") + ".";
  let second = sentence.slice(best).replace(/^[\s,;]+/, "").replace(/^(and|but|which|while)\s+/i, "");
  second = second.replace(/^\w/, (c) => c.toUpperCase());
  if (second.length < 12) return [sentence];
  return [first, second];
}

export function rewriteBody(body: string, mode: RewriteMode, seed: number): string {
  const sentences = splitSentences(body);
  if (!sentences.length) return body;

  let out: string[] = [];
  for (let i = 0; i < sentences.length; i++) {
    let s = sentences[i];
    switch (mode) {
      case "standard":
        s = stripFillers(s);
        s = swapLexicon(s, i % 2 ? SYN_FORMAL : SYN_PLAIN, seed + i);
        break;
      case "expanded": {
        s = applyPairs(s, EXPANSIONS);
        s = swapLexicon(s, SYN_FORMAL, seed + i);
        // Elaborate the connective, never the claim.
        s = s.replace(/^([A-Z][a-z]+), /, (m) => m);
        if (i > 0 && !/^(however|moreover|therefore|consequently|furthermore|in addition)/i.test(s) && s.split(" ").length < 24 && (seed + i) % 3 === 0) {
          s = "In other words, " + s.replace(/^(\w)/, (c) => c.toLowerCase());
        }
        break;
      }
      case "academic":
        s = applyPairs(s, EXPANSIONS);
        s = swapLexicon(s, SYN_FORMAL, seed + i);
        break;
      case "professional":
        s = stripFillers(s);
        s = swapLexicon(s, SYN_FORMAL, seed + i + 1);
        break;
      case "natural": {
        s = s.replace(/\s—\s/g, ", ").replace(/—/g, ", ");
        s = applyPairs(s, CONTRACTIONS);
        s = swapLexicon(s, SYN_PLAIN, seed + i);
        const parts = splitLong(s, 26);
        // Re-join some short sentences to vary rhythm deliberately.
        if (parts.length === 1 && i + 1 < sentences.length && s.split(" ").length < 9) {
          s = s.replace(/\.$/, ", and") + " " + sentences[i + 1].replace(/^\w/, (c) => c.toLowerCase());
          i++;
        } else {
          out.push(...parts.slice(0, -1));
          s = parts[parts.length - 1];
        }
        break;
      }
      case "concise":
        s = stripFillers(s);
        s = s.replace(/\bthat is\b/gi, "that's");
        s = applyPairs(s, CONTRACTIONS);
        break;
      case "creative":
        for (const [k, v] of Object.entries(STRONGER)) {
          s = s.replace(new RegExp("\\b" + k.replace(/ /g, "\\s+") + "\\b", "gi"), v);
        }
        if (i === 0) s = s.replace(/^(\w+)/, (m) => m); // keep lead intact
        break;
      case "journalistic": {
        const parts = splitLong(s, 20);
        s = parts.join(" ");
        s = s.replace(/\bHowever, /g, "But ").replace(/\bTherefore, /g, "So ").replace(/\bAdditionally, /g, "Also, ");
        break;
      }
      case "legal":
        s = applyPairs(s, EXPANSIONS);
        s = s.replace(/\bshould\b/gi, "shall").replace(/\bmust\b/gi, "shall");
        s = s.replace(/\bagree\b/gi, "consent");
        break;
      case "technical":
        s = applyPairs(s, EXPANSIONS);
        s = s.replace(/\ba lot of\b/gi, "numerous").replace(/\bget\b/gi, "obtain");
        break;
      case "british":
        s = applyWordMap(s, US_TO_GB);
        break;
      case "american":
        s = applyWordMap(s, GB_TO_US);
        break;
      case "simple": {
        s = swapLexicon(s, SYN_PLAIN, seed + i);
        const parts = splitLong(s, 18);
        out.push(...parts.slice(0, -1));
        s = parts[parts.length - 1];
        break;
      }
      case "publication":
        s = applyPairs(s, EXPANSIONS);
        s = stripFillers(s);
        break;
      case "nigerian":
        s = applyPairs(s, EXPANSIONS);
        s = applyWordMap(s, US_TO_GB);
        s = s.replace(/\bBut\b/g, "However,").replace(/\bSo\b/g, "Consequently");
        break;
      case "literary": {
        for (const [k, v] of Object.entries(STRONGER)) {
          s = s.replace(new RegExp("\\b" + k.replace(/ /g, "\\s+") + "\\b", "gi"), v);
        }
        s = applyPairs(s, EXPANSIONS);
        // Let short sentences lean into each other for cadence.
        if (s.split(" ").length < 9 && i + 1 < sentences.length && sentences[i + 1].split(" ").length < 11) {
          s = s.replace(/\.$/, ", and") + " " + sentences[i + 1].replace(/^\w/, (c) => c.toLowerCase());
          i++;
        }
        break;
      }
      case "gothic":
        s = applyWordMap(s, GOTHIC);
        s = applyPairs(s, EXPANSIONS);
        break;
      case "modernist": {
        s = s.replace(/,\s+and\s+/g, "; ").replace(/,\s+but\s+/g, "; and yet ");
        if (s.split(" ").length < 10 && i + 1 < sentences.length && sentences[i + 1].split(" ").length < 12) {
          s = s.replace(/\.$/, ";") + " " + sentences[i + 1].replace(/^\w/, (c) => c.toLowerCase());
          i++;
        }
        break;
      }
      case "noir": {
        s = stripFillers(s);
        s = applyPairs(s, CONTRACTIONS);
        s = splitLong(s, 13).join(" ");
        break;
      }
      case "lyrical":
        s = applyWordMap(s, LYRICAL);
        break;
    }
    out.push(s);
  }

  let text = out.join(" ");
  text = text.replace(/\s{2,}/g, " ").replace(/\s+([,.])/g, "$1");
  return text;
}

function applyWordMap(sentence: string, map: Record<string, string>): string {
  let out = sentence;
  for (const [k, v] of Object.entries(map).sort((a, b) => b[0].length - a[0].length)) {
    out = out.replace(new RegExp("\\b" + k + "\\b", "gi"), (m) =>
      m[0] === m[0].toUpperCase() ? v[0].toUpperCase() + v.slice(1) : v);
  }
  return out;
}

export function rebuildParagraphs(originalBody: string, rewritten: string): string {
  // Redistribute the rewritten stream into the original paragraph skeleton.
  const paras = originalBody.split(/\n{2,}/).filter((p) => p.trim());
  const sentences = splitSentences(rewritten);
  if (!paras.length || !sentences.length) return rewritten;
  const totalWords = paras.map((p) => p.split(/\s+/).length);
  const grand = totalWords.reduce((s, v) => s + v, 0) || 1;
  const out: string[] = [];
  let cursor = 0;
  for (let i = 0; i < paras.length; i++) {
    const share = i === paras.length - 1
      ? sentences.length - cursor
      : Math.max(1, Math.round((totalWords[i] / grand) * sentences.length));
    const chunk = sentences.slice(cursor, cursor + share);
    cursor += share;
    if (chunk.length) out.push(chunk.join(" "));
  }
  return out.join("\n\n");
}

export function rewriteDocument(doc: string, mode: RewriteMode, seed: number): string {
  const { body, references } = splitBodyReferences(doc);
  const rewritten = rewriteBody(body, mode, seed);
  const shaped = rebuildParagraphs(body, rewritten);
  return references ? shaped + "\n\n" + references : shaped;
}

// ---------------------------------------------------------------------------
// Structured rewrite engine. Produces paragraph-aligned sentence changes with
// typed, colour-mappable classifications so the studio can show exactly what
// moved and let the writer accept, reject or edit each change.
// ---------------------------------------------------------------------------

export type ChangeType = "none" | "wording" | "vocabulary" | "structure" | "expansion" | "compression" | "risk";
export type MeaningLevel = "High" | "Medium" | "Low";

export interface SentenceChange {
  id: string;
  original: string;   // "" when inserted by the rewrite
  rewritten: string;  // "" when removed by the rewrite
  type: ChangeType;
  meaning: MeaningLevel;
  overlap: number;    // 0..100 token overlap estimate
}

export interface ParagraphPair {
  index: number;
  status: "aligned" | "restructured";
  source: string;
  changes: SentenceChange[];
}

export interface PreserveOpts { citations: boolean; terminology: boolean; quotations: boolean }

export interface StructuredRewrite {
  mode: RewriteMode;
  seed: number;
  paragraphs: ParagraphPair[];
  tail: string; // references or other preserved trailing blocks, untouched
}

export const CHANGE_META: Record<Exclude<ChangeType, "none">, { label: string; color: string; chip: string; desc: string }> = {
  wording: { label: "Minor wording", color: "#34c986", chip: "W", desc: "Small phrasing polish; meaning untouched." },
  vocabulary: { label: "Vocabulary replacement", color: "#e5c65c", chip: "V", desc: "Words swapped for near-synonyms; sense preserved." },
  structure: { label: "Sentence restructured", color: "#42b8d6", chip: "S", desc: "Same material, different order or construction." },
  expansion: { label: "Expansion", color: "#a78bda", chip: "E", desc: "Meaning-preserving elaboration added." },
  compression: { label: "Compression", color: "#e5934c", chip: "C", desc: "Meaning-preserving tightening; material removed." },
  risk: { label: "Semantic risk", color: "#e36250", chip: "R", desc: "Protected material may have moved. Review carefully." },
};

// --- masking: protected material is swapped for inert tokens before the ---
// --- rewrite pipeline runs, then restored, guaranteeing preservation.   ---

interface MaskState { pairs: { token: string; value: string }[] }

function maskText(text: string, preserve: PreserveOpts): { masked: string; state: MaskState } {
  const state: MaskState = { pairs: [] };
  let out = text;
  const stash = (re: RegExp) => {
    out = out.replace(re, (full) => {
      const token = `§${state.pairs.length}§`;
      state.pairs.push({ token, value: full });
      return token;
    });
  };
  stash(/\b\d[\d,.:%–-]*\b/g); // numbers, dates, percentages always preserved
  if (preserve.citations) {
    stash(/\([A-Z][^()]*\d{4}[a-z]?\)/g);
    stash(/\b[A-Z][A-Za-z-]+(?:\s(?:et al\.|and\s[A-Z][A-Za-z-]+))?\s\(\d{4}[a-z]?\)/g);
  }
  if (preserve.quotations) stash(/["“][^"”]+["”]/g);
  if (preserve.terminology) stash(/\b[A-Z]{2,6}\b/g);
  return { masked: out, state };
}

function unmask(text: string, state: MaskState): string {
  let out = text;
  for (let i = state.pairs.length - 1; i >= 0; i--) {
    out = out.split(state.pairs[i].token).join(state.pairs[i].value);
  }
  return out.replace(/\s+([,.])/g, "$1").replace(/ {2,}/g, " ");
}

// --- classification ---------------------------------------------------------

const rawTokens = (s: string) => (s.toLowerCase().match(/[a-z0-9'’]+/g) ?? []) as string[];

const protectedItems = (s: string): string[] => {
  const out: string[] = [];
  for (const m of s.matchAll(/\b\d[\d,.:%–-]*\b/g)) out.push("N:" + m[0]);
  for (const m of s.matchAll(/\([A-Z][^()]*\d{4}[a-z]?\)/g)) out.push("C:" + m[0].toLowerCase());
  for (const m of s.matchAll(/\b[A-Z][A-Za-z-]+(?:\s(?:et al\.|and\s[A-Z][A-Za-z-]+))?\s\(\d{4}[a-z]?\)/g)) out.push("c:" + m[0].toLowerCase());
  for (const m of s.matchAll(/["“][^"”]+["”]/g)) out.push("Q:" + m[0].toLowerCase());
  return out.sort();
};

export function classifyChange(original: string, rewritten: string): { type: ChangeType; meaning: MeaningLevel; overlap: number } {
  if (!original) return { type: "expansion", meaning: "Medium", overlap: 0 };
  if (!rewritten) return { type: "compression", meaning: "Medium", overlap: 0 };

  const a = rawTokens(original);
  const b = rawTokens(rewritten);
  const A = new Set(a);
  const B = new Set(b);
  const inter = [...A].filter((x) => B.has(x)).length;
  const union = A.size + B.size - inter || 1;
  const J = inter / union;
  const ratio = b.length / Math.max(1, a.length);
  const overlap = Math.round(J * 100);

  // Protected material must be identical, else flag for review.
  const pa = protectedItems(original).join("|");
  const pb = protectedItems(rewritten).join("|");
  if (pa !== pb) return { type: "risk", meaning: "Low", overlap };

  if (J < 0.32) return { type: "risk", meaning: "Low", overlap };
  if (ratio >= 1.2) return { type: "expansion", meaning: "Medium", overlap };
  if (ratio <= 0.83) return { type: "compression", meaning: "Medium", overlap };

  // Same words in a different order? That is restructuring.
  const multiOverlap = inter / Math.max(1, Math.max(A.size, B.size));
  const bigramsA = new Set(a.slice(0, -1).map((w, i) => w + "_" + a[i + 1]));
  const bigramsB = new Set(b.slice(0, -1).map((w, i) => w + "_" + b[i + 1]));
  const biInter = [...bigramsA].filter((x) => bigramsB.has(x)).length;
  const biJ = biInter / Math.max(1, bigramsA.size + bigramsB.size - biInter);
  if (multiOverlap > 0.75 && biJ < 0.4) return { type: "structure", meaning: "High", overlap };

  // Low content-word overlap with structure intact: vocabulary replacement.
  const contentA = a.filter((w) => w.length > 4);
  const contentB = new Set(b.filter((w) => w.length > 4));
  const cOverlap = contentA.length ? contentA.filter((w) => contentB.has(w)).length / contentA.length : 1;
  if (cOverlap < 0.55) return { type: "vocabulary", meaning: "Medium", overlap };

  return { type: "wording", meaning: "High", overlap };
}

// --- structured rewrite ------------------------------------------------------

let scId = 0;

export function rewriteSentences(text: string, mode: RewriteMode, seed: number, preserve: PreserveOpts): SentenceChange[] {
  const { masked, state } = maskText(text, preserve);
  const sources = splitSentences(masked);
  const outText = rewriteBody(masked, mode, seed);
  const rewrites = splitSentences(outText);
  const changes: SentenceChange[] = [];
  const n = Math.max(sources.length, rewrites.length);
  for (let i = 0; i < n; i++) {
    const original = unmask(sources[i] ?? "", state);
    const rewritten = unmask(rewrites[i] ?? "", state);
    const c = classifyChange(sources[i] ?? "", rewrites[i] ?? "");
    changes.push({ id: `sc-${++scId}`, original, rewritten, ...c });
  }
  return changes;
}

export function rewriteStructured(doc: string, mode: RewriteMode, seed: number, preserve: PreserveOpts): StructuredRewrite {
  const { body, references } = splitBodyReferences(doc);
  const paragraphs = body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const pairs: ParagraphPair[] = paragraphs.map((p, index) => {
    const changes = rewriteSentences(p, mode, seed + index * 7, preserve);
    const aligned = changes.every((c) => c.original && c.rewritten);
    return { index, status: aligned ? "aligned" : "restructured", source: p, changes };
  });
  return { mode, seed, paragraphs: pairs, tail: references };
}

// Assemble the final text from writer decisions.
export function assembleRewrite(
  rw: StructuredRewrite,
  decisions: Record<string, { state: "accepted" | "rejected" | "edited"; text?: string }>,
): string {
  const paras = rw.paragraphs.map((p) =>
    p.changes
      .map((c) => {
        const d = decisions[c.id];
        if (!d || d.state === "accepted") return c.rewritten || c.original;
        if (d.state === "rejected") return c.original || c.rewritten;
        return d.text ?? c.rewritten;
      })
      .filter(Boolean)
      .join(" "),
  );
  const joined = paras.join("\n\n");
  return rw.tail ? joined + "\n\n" + rw.tail : joined;
}

// Sentence-opener variation for the Sentence Intelligence panel.
export function varyOpener(sentence: string, seed: number): string {
  const opens = ["In practice, ", "Notably, ", "On this point, ", "Taken together, "];
  const pick = opens[seed % opens.length];
  const s = sentence.replace(/^(The|A|An|This|These|It)\s+/, (m) => m.toLowerCase());
  return pick + s.replace(/^\w/, (c) => c.toLowerCase()).replace(/^\w/, (c) => c.toUpperCase());
}
