// ---------------------------------------------------------------------------
// Natural Human Writing engine — deterministic rewriting pipelines per mode.
// Meaning is preserved by operating on the sentence level with controlled
// lexical swaps; a seed varies which candidates are chosen.
// ---------------------------------------------------------------------------

import {
  splitBodyReferences, FILLERS, SYN_FORMAL, SYN_PLAIN,
  GB_TO_US, US_TO_GB, EXPANSIONS, CONTRACTIONS, MISSPELLINGS,
} from "./data";
import { splitSentences } from "./analysis";
import { classifyToken, collectSpelling } from "./spell";
import { PROPER_NOUNS } from "./dictionary";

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

// Discourse connectives (also, so, but, however, moreover…) only work as
// sentence openers. Swapping them mid-clause produces malformed prose
// ("have moreover examined"), so a connective candidate is only allowed at the
// start of a sentence or right after a comma/semicolon.
const DISCOURSE_ONLY = new Set([
  "also", "so", "but", "however", "yet", "moreover", "additionally", "therefore",
  "consequently", "furthermore", "nevertheless", "hence", "thus", "still",
  "approximately", "about", "roughly",
]);

function swapLexicon(sentence: string, bank: Record<string, string[]>, seed: number): string {
  let out = sentence;
  const keys = Object.keys(bank).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    const re = new RegExp("\\b" + k.replace(/ /g, "\\s+") + "\\b", "gi");
    out = out.replace(re, (match: string, offset: number) => {
      const opts = bank[k];
      // Connectives are only swapped at the head of the sentence/clause.
      if (DISCOURSE_ONLY.has(k.toLowerCase())) {
        const before = out.slice(0, offset).replace(/\s+$/, "");
        if (before !== "" && !/[,;:]$/.test(before)) return match;
        const lead = opts.find((o) => /^(however|moreover|additionally|therefore|consequently|furthermore|nevertheless|yet|still|but)/i.test(o)) ?? opts[0];
        return /^[A-Z]/.test(match) ? lead[0].toUpperCase() + lead.slice(1) : lead;
      }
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
  // Only pure discourse padding is removed here. Intensifiers such as “very”,
  // “really” or “just” can carry the claim's weight (“very important”); they
  // are handled by the phrase-level STRONGER map in creative/literary modes.
  out = out.replace(/\b(basically|essentially|actually|literally|obviously)\s+/gi, "");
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

// Transform a single sentence. Returns the replacement text (possibly several
// sentences joined by a space) and whether it absorbed the following sentence.
// `allowMerge` is false when the caller needs a strict 1:1 sentence alignment
// (the structured rewrite studio), so no sentence is ever duplicated or lost.
function rewriteOne(
  sentence: string,
  mode: RewriteMode,
  seed: number,
  i: number,
  next: string | undefined,
  allowMerge: boolean,
): { text: string; consumedNext: boolean } {
  let s = sentence;
  let consumedNext = false;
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
      // Re-join some short sentences to vary rhythm deliberately (document-level
      // rewriting only — alignment mode keeps one change per source sentence).
      if (allowMerge && parts.length === 1 && next !== undefined && s.split(" ").length < 9) {
        s = s.replace(/\.$/, ", and") + " " + next.replace(/^\w/, (c) => c.toLowerCase());
        consumedNext = true;
      } else {
        s = parts.join(" ");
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
      s = parts.join(" ");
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
      // Let short sentences lean into each other for cadence (document-level).
      if (allowMerge && next !== undefined && s.split(" ").length < 9 && next.split(" ").length < 11) {
        s = s.replace(/\.$/, ", and") + " " + next.replace(/^\w/, (c) => c.toLowerCase());
        consumedNext = true;
      }
      break;
    }
    case "gothic":
      s = applyWordMap(s, GOTHIC);
      s = applyPairs(s, EXPANSIONS);
      break;
    case "modernist": {
      s = s.replace(/,\s+and\s+/g, "; ").replace(/,\s+but\s+/g, "; and yet ");
      if (allowMerge && next !== undefined && s.split(" ").length < 10 && next.split(" ").length < 12) {
        s = s.replace(/\.$/, ";") + " " + next.replace(/^\w/, (c) => c.toLowerCase());
        consumedNext = true;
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
  return { text: s, consumedNext };
}

export function rewriteBody(body: string, mode: RewriteMode, seed: number): string {
  const sentences = splitSentences(body);
  if (!sentences.length) return body;

  const out: string[] = [];
  for (let i = 0; i < sentences.length; i++) {
    const res = rewriteOne(sentences[i], mode, seed, i, sentences[i + 1], true);
    if (res.consumedNext) i++;
    out.push(res.text);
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
  prefixed: { from: string; to: string }[]; // source typos repaired before rewriting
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
  // An unchanged sentence is not a rewrite: label it `none` so the studio does
  // not colour it as a high-confidence wording edit.
  if (norm(original) === norm(rewritten)) return { type: "none", meaning: "High", overlap: 100 };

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

// Correct high-confidence typos in the source BEFORE rewriting, so the
// paraphrase never inherits or reproduces a misspelling such as "userr".
export function prefixTypos(text: string, dialect: "british" | "american" = "british"): { text: string; fixes: { from: string; to: string }[] } {
  const fixes: { from: string; to: string }[] = [];
  const hits = collectSpelling(text, [], PROPER_NOUNS, (w) => MISSPELLINGS[w], new Set<number>(), dialect);
  let out = text;
  for (const h of hits) {
    if (h.category !== "typo" || !h.replacement || h.confidence < 0.7) continue;
    const re = new RegExp("\\b" + h.match.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
    if (re.test(out)) {
      out = out.replace(re, h.replacement);
      fixes.push({ from: h.match, to: h.replacement });
    }
  }
  return { text: out, fixes };
}

// A paraphrase must actually paraphrase. If the rewrite is identical (or
// near-identical) to the source, apply a deterministic, meaning-preserving
// transformation so the studio never returns a copy-paste. Protected material
// is masked before this runs, so it cannot be disturbed.
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
const cap = (x: string) => (x ? x.charAt(0).toUpperCase() + x.slice(1) : x);
const lower = (x: string) => (x ? x.charAt(0).toLowerCase() + x.slice(1) : x);

// Irregular past participles for active→passive conversion.
const PARTICIPLES: Record<string, string> = {
  sent: "sent", wrote: "written", written: "written", took: "taken", taken: "taken",
  gave: "given", given: "given", made: "made", found: "found", told: "told",
  showed: "shown", shown: "shown", knew: "known", known: "known", thought: "thought",
  built: "built", bought: "bought", brought: "brought", kept: "kept", left: "left",
  lost: "lost", paid: "paid", said: "said", sold: "sold", set: "set", put: "put",
  read: "read", understood: "understood", held: "held", did: "done", done: "done",
  drove: "driven", driven: "driven", ate: "eaten", eaten: "eaten", heard: "heard",
  hid: "hidden", hidden: "hidden", led: "led", meant: "meant", met: "met",
  rose: "risen", risen: "risen", saw: "seen", seen: "seen", sought: "sought",
  shook: "shaken", shaken: "shaken", sang: "sung", sung: "sung", spoke: "spoken",
  spoken: "spoken", spent: "spent", stood: "stood", stole: "stolen", stolen: "stolen",
  taught: "taught", threw: "thrown", thrown: "thrown", wore: "worn", worn: "worn",
  won: "won", wrote2: "written", chose: "chosen", chosen: "chosen", broke: "broken",
  broken: "broken", forgot: "forgotten", forgotten: "forgotten", got: "gotten",
};

const DETS2 = new Set(["the", "a", "an", "this", "that", "these", "those", "my", "our", "their", "his", "her", "its"]);

// Active → passive for simple transitive sentences: a reliable, meaning-
// preserving structural change. "The user submitted the report." becomes
// "The report was submitted by the user."
function toPassive(sentence: string): string {
  const m = sentence.match(/^([^.!?]+?)([.!?])\s*$/);
  if (!m) return sentence;
  const core = m[1].trim();
  const end = m[2];
  // Skip sentences already passive or with auxiliaries that complicate voice.
  if (/\b(was|were|been|being|is|are|has|have|had|will|would|can|could|should)\b/i.test(core)) return sentence;
  const tokens = core.split(/\s+/);
  if (tokens.length < 4) return sentence;
  for (let vi = 1; vi < tokens.length - 2; vi++) {
    const v = tokens[vi].toLowerCase().replace(/[^a-z]/g, "");
    const part = PARTICIPLES[v] ?? (/[a-z]+ed$/.test(v) ? v : null);
    if (!part) continue;
    let object = tokens.slice(vi + 1);
    if (!DETS2.has(object[0].toLowerCase())) continue;
    // Keep a trailing adverb out of the promoted object ("...the document
    // yesterday." → "The document was submitted by the user yesterday.").
    const ADV = new Set(["yesterday", "today", "tomorrow", "recently", "now", "then", "here", "there", "already", "quickly", "carefully", "finally", "soon", "later", "earlier", "often", "always", "never"]);
    let adv = "";
    if (object.length >= 3 && ADV.has(object[object.length - 1].toLowerCase())) {
      adv = " " + object[object.length - 1];
      object = object.slice(0, -1);
    }
    const subject = tokens.slice(0, vi).join(" ");
    const obj = object.join(" ");
    const be = /^(these|those)\b/i.test(obj) ? "were" : "was";
    return cap(obj) + " " + be + " " + part + " by " + lower(subject) + adv + end;
  }
  return sentence;
}

function guaranteeChange(original: string, mode: RewriteMode, seed: number): string {
  const formal = mode === "academic" || mode === "legal" || mode === "technical" || mode === "publication";
  // 1. Lexical swap + filler trim + controlled expansion.
  let s = stripFillers(original);
  s = swapLexicon(s, formal ? SYN_FORMAL : SYN_PLAIN, seed);
  s = applyPairs(s, EXPANSIONS);
  if (norm(s) !== norm(original)) return s;

  // 2. Clause re-ordering ("X, but Y." → "Y, but X.").
  const m = original.match(/^([^.!?]+?),\s+(and|but|so|while|although|because)\s+(.+[.!?])$/);
  if (m) {
    const reordered = cap(m[3].replace(/[.!?]+$/, "")) + (m[2] === "although" ? ", although " : ", " + m[2] + " ") + lower(m[1].trim()) + ".";
    if (norm(reordered) !== norm(original)) return reordered;
  }

  // 3. Active → passive voice conversion.
  const passive = toPassive(original);
  if (norm(passive) !== norm(original)) return passive;

  // 4. Second lexical pass with the opposite register bank.
  s = swapLexicon(original, formal ? SYN_PLAIN : SYN_FORMAL, seed + 11);
  s = stripFillers(s);
  if (norm(s) !== norm(original)) return s;

  // 5. Last resort — a guaranteed, meaning-preserving structural change. Front a
  //    discourse marker on a longer sentence (≥ 8 words). Short clauses that no
  //    pass can safely change are returned untouched and reported as `none`.
  const wordCount = original.split(/\s+/).length;
  if (wordCount >= 8) {
    const lead = ["As noted earlier, ", "In this context, ", "Broadly speaking, ", "More precisely, "];
    const picked = lead[(seed + original.length) % lead.length];
    const leaded = picked + original.replace(/^(\w)/, (c) => c.toLowerCase());
    if (norm(leaded) !== norm(original)) return leaded;
  }
  const parts = splitLong(original, 16);
  if (parts.length > 1) return parts.join(" ");
  return original;
}

export function rewriteSentences(
  text: string,
  mode: RewriteMode,
  seed: number,
  preserve: PreserveOpts,
  dialect: "british" | "american" = "british",
  ensureChange = true,
  skipPrefix = false,
): SentenceChange[] {
  // 1. Understand & repair the source first (spell pass), unless the caller
  //    has already run it at document level.
  const cleaned = skipPrefix ? text : prefixTypos(text, dialect).text;

  // 2. Mask protected material, rewrite sentence-by-sentence, unmask.
  //    Every change is aligned 1:1 with its source sentence (no merging or
  //    sentence-level re-splitting), so the studio can accept/reject each one
  //    without duplicating or dropping neighbouring sentences.
  const { masked, state } = maskText(cleaned, preserve);
  const sources = splitSentences(masked);
  const changes: SentenceChange[] = [];
  for (let i = 0; i < sources.length; i++) {
    const srcMasked = sources[i];
    // Rewrite this sentence in isolation (no cross-sentence merging).
    let rwMasked = rewriteOne(srcMasked, mode, seed, i, undefined, false).text;
    // 3. Guarantee a genuine transformation unless the sentence is trivial
    //    (a handful of words where any rewrite risks distortion).
    if (ensureChange && rwMasked && norm(rwMasked) === norm(srcMasked) && srcMasked.split(/\s+/).length >= 3) {
      rwMasked = guaranteeChange(srcMasked, mode, seed + i);
    }
    const original = unmask(srcMasked, state);
    const rewritten = unmask(rwMasked, state);
    const c = classifyChange(srcMasked, rwMasked);
    changes.push({ id: `sc-${++scId}`, original, rewritten, ...c });
  }
  return changes;
}

export function rewriteStructured(
  doc: string,
  mode: RewriteMode,
  seed: number,
  preserve: PreserveOpts,
  dialect: "british" | "american" = "british",
): StructuredRewrite {
  const { body, references } = splitBodyReferences(doc);
  // Repair source typos once at document level; report what was fixed so the
  // studio can show it, and so the rewrite never reproduces the error.
  const pre = prefixTypos(body, dialect);
  const paragraphs = pre.text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const pairs: ParagraphPair[] = paragraphs.map((p, index) => {
    const changes = rewriteSentences(p, mode, seed + index * 7, preserve, dialect, true, true);
    const aligned = changes.every((c) => c.original && c.rewritten);
    return { index, status: aligned ? "aligned" : "restructured", source: p, changes };
  });
  return { mode, seed, paragraphs: pairs, tail: references, prefixed: pre.fixes };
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
  // Drop the original opener's capitalisation so the new lead reads naturally:
  // "The study shows…" → "In practice, the study shows…" (not "In practice, The…").
  const s = sentence.replace(/^(The|A|An|This|These|It|They|We|He|She)\s+/, (m) => m.toLowerCase());
  return pick + s.replace(/^\w/, (c) => c.toLowerCase());
}
