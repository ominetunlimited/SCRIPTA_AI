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

function splitLong(sentence: string, maxLen: number): string[] {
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
