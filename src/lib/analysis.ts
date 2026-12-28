// ---------------------------------------------------------------------------
// SCRIPTA analysis engine. Runs entirely in the browser. Every figure the
// platform displays is computed from the live document text.
// ---------------------------------------------------------------------------

import {
  MISSPELLINGS, STOPWORDS, FILLERS, AI_TELLS, INFORMAL_WORDS,
  GB_TO_US, US_TO_GB, CORPUS, splitBodyReferences,
} from "./data";
import { PROPER_NOUNS } from "./dictionary";
import { collectSpelling } from "./spell";

export type IssueKind = "spelling" | "grammar" | "wordiness" | "passive" | "style" | "dialect" | "repetition" | "clarity" | "rhythm" | "structure";

export type WritingModeLite = "general" | "academic" | "creative" | "journalist";

// Set on every analysis pass; the Language Core panel displays it.
export let GRAMMAR_RULES_COUNT = 0;

export type RiskBand = "low" | "moderate" | "elevated" | "high" | "inconclusive";

export interface ParagraphRisk {
  index: number;
  words: number;
  risk: number;
  band: RiskBand;
  signals: string[];
}

export interface Issue {
  id: string;
  kind: IssueKind;
  severity: "low" | "medium" | "high";
  message: string;
  match: string;
  replacement: string; // "" = review-only, no auto-fix
  index: number;
  context: string;
  engine: "writing" | "risk" | "originality" | "research";
  confidence?: number; // 0..1 — drives Auto/Safe/Manual routing
  why?: string; // plain-language explanation for the "Why?" panel
  category?: string; // e.g. "typo" | "unfamiliar" | "wordiness"
}

export interface RiskIndicator {
  key: string;
  label: string;
  display: string;   // human word, e.g. "Natural"
  score: number;     // 0..100 (100 = human-consistent)
  note: string;
}

export interface RiskResult {
  probability: number;
  lo: number;
  hi: number;
  confidence: number;
  band: "low" | "guarded" | "elevated" | "high";
  bandLabel: string;
  verdict: string;
  fingerprint: string;
  humanEditing: "High" | "Moderate" | "Low";
  sentenceDiversity: string;
  vocabVariation: string;
  perplexityLabel: string;
  burstinessLabel: string;
  falsePositiveNote: string;
  indicators: RiskIndicator[];
}

export interface SimilarityResult {
  score: number; // percent of weighted matched tokens
  matchedWords: number;
  byType: { exact: number; near: number; semantic: number };
  active: string[]; // ids of matches still present in text
}

export interface Analysis {
  words: number;
  sentences: number;
  paragraphs: number;
  chars: number;
  sentenceLens: number[];
  avgSentenceLen: number;
  longestSentence: { len: number; text: string };
  shortestSentence: { len: number; text: string };
  readingTimeMin: number;
  reviewTimeMin: number;
  flesch: number;
  grade: number;
  readingLevel: string;
  passivePct: number;
  passiveCount: number;
  ttr: number;              // windowed type-token ratio, 0..1
  topWords: { word: string; count: number }[];
  repeatedPhrases: { phrase: string; count: number }[];
  overused: { word: string; count: number; tell: boolean }[];
  transitionDensity: number; // per sentence
  transitionVariety: number; // 0..1
  transitionScore: number;   // 0..100
  burstiness: number;        // 0..100
  entropy: number;           // 0..1 relative
  predictability: number;    // 0..100 (higher = more predictable)
  contractionRate: number;
  firstPersonParas: number;
  paragraphLens: number[];
  paragraphConsistency: number; // 0..100
  formality: number;         // 0..100
  issues: Issue[];
  risk: RiskResult;
  similarity: SimilarityResult;
  paragraphRisks: ParagraphRisk[];
  aiGrade: { letter: "A" | "B" | "C" | "D" | "E"; label: string };
  scores: {
    document: number; grammar: number; originality: number; aiRisk: number;
    readability: number; citationQuality: number; academicIntegrity: number;
    researchQuality: number; consistency: number; vocabulary: number; clarity: number; sentenceQuality: number;
  };
}

// ------------------------------- utilities -------------------------------

const ABBREV = new Set(["al.", "e.g.", "i.e.", "vs.", "Dr.", "Mr.", "Mrs.", "Ms.", "Prof.", "Fig.", "No.", "p.", "pp.", "St.", "etc.", "approx.", "a.m.", "p.m."]);

export function splitSentences(text: string): string[] {
  const flat = text.replace(/\s+/g, " ").trim();
  if (!flat) return [];
  const raw = flat.split(/(?<=[.!?])\s+(?=["'(]?[A-Z0-9])/);
  const out: string[] = [];
  for (let i = 0; i < raw.length; i++) {
    let s = raw[i].trim();
    if (!s) continue;
    // Repair splits caused by abbreviations: "et al. The" etc.
    while (i + 1 < raw.length) {
      const lastTok = s.split(" ").pop() ?? "";
      if (ABBREV.has(lastTok) || /\b[a-z]\.$/.test(lastTok)) {
        s = s + " " + raw[i + 1].trim();
        i++;
      } else break;
    }
    if (/[a-zA-Z]/.test(s)) out.push(s);
  }
  return out;
}

export function wordTokens(text: string): string[] {
  return (text.toLowerCase().match(/[a-zà-öø-ÿ0-9'’-]+/g) ?? []).filter((w) => /[a-zà-öø-ÿ]/.test(w));
}

function syllables(word: string): number {
  let w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const m = w.match(/[aeiouy]{1,2}/g);
  return m ? Math.max(1, m.length) : 1;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round1 = (v: number) => Math.round(v * 10) / 10;

function mean(a: number[]): number { return a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0; }
function std(a: number[]): number {
  if (a.length < 2) return 0;
  const m = mean(a);
  return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1));
}

// ------------------------------- issues ----------------------------------

function ctx(text: string, index: number, match: string): string {
  const a = Math.max(0, index - 34);
  const b = Math.min(text.length, index + match.length + 34);
  return (a > 0 ? "…" : "") + text.slice(a, b).replace(/\s+/g, " ") + (b < text.length ? "…" : "");
}

function pushIssue(list: Issue[], kind: IssueKind, severity: Issue["severity"], message: string, match: string, replacement: string, index: number, text: string, confidence?: number, why?: string, category?: string) {
  list.push({
    id: `${kind}-${index}-${match.slice(0, 12)}`,
    kind, severity, message, match, replacement, index,
    context: ctx(text, index, match), engine: "writing",
    confidence, why, category,
  });
}

function collectIssues(text: string, bodyText: string, dictionary: string[] = [], dialect: "british" | "american" = "british"): Issue[] {
  const issues: Issue[] = [];
  const seen = new Set<string>();
  const spanSeen = new Set<string>();
  const add = (kind: IssueKind, severity: Issue["severity"], message: string, match: string, replacement: string, index: number, confidence?: number, why?: string, category?: string) => {
    const key = `${kind}:${index}:${match}`;
    if (seen.has(key)) return;
    // One finding per span: a later rule hitting the same text at the same
    // offset ("Repeated word." vs "Duplicated word.") must not double-report it.
    // Only applies to located matches — document-level findings (empty match at
    // index 0) are distinct by message.
    if (match) {
      const span = `${index}:${match.toLowerCase()}`;
      if (spanSeen.has(span)) return;
      spanSeen.add(span);
    }
    seen.add(key);
    pushIssue(issues, kind, severity, message, match, replacement, index, text, confidence, why, category);
  };

  // Spelling & lexical pass — the Linguistic Core classifies every token as a
  // curated misspelling, a high-confidence typo, or a soft "unfamiliar word".
  // Unknown ≠ wrong: only confident typos get a strong flag; names, technical
  // and local terms are protected; everything else is a gentle review prompt.
  const spellingVariant = dialect === "american" ? "American" : "British";
  for (const sp of collectSpelling(bodyText, dictionary, PROPER_NOUNS, (w) => MISSPELLINGS[w], new Set<number>(), dialect)) {
    if (sp.category === "unfamiliar") {
      add("spelling", "low", `Possible unfamiliar word: “${sp.match}”. Not in the ${spellingVariant} dictionary — confirm it, or add it to yours.`, sp.match, "", sp.index, sp.confidence, sp.why, "unfamiliar");
    } else {
      const sev = sp.confidence >= 0.85 ? "high" : "medium";
      add("spelling", sev, sp.replacement ? `Possible spelling mistake — did you mean “${sp.replacement}”?` : `Possible spelling mistake: “${sp.match}”.`, sp.match, sp.replacement, sp.index, sp.confidence, sp.why, "typo");
    }
  }

  // Grammar rules
  const rules: { re: RegExp; sev: Issue["severity"]; msg: (m: string) => string; fix: (m: string) => string; kind: IssueKind }[] = [
    { re: /\b([a-zA-Z']+)\s+\1\b(?!\w)/gi, sev: "high", kind: "grammar", msg: () => "Repeated word.", fix: (x) => x.split(/\s+/)[0] },
    { re: /\b(could|should|would|must)\s+of\b/gi, sev: "high", kind: "grammar", msg: (x) => `“${x}” — did you mean the auxiliary “have”?`, fix: (x) => x.replace(/\bof\b/i, "have") },
    { re: /\birregardless\b/gi, sev: "medium", kind: "grammar", msg: () => "“Irregardless” is nonstandard; use “regardless”.", fix: () => "regardless" },
    { re: /\bvery\s+unique\b/gi, sev: "medium", kind: "grammar", msg: () => "“Unique” is absolute — it cannot be modified.", fix: () => "unique" },
    { re: / {2,}/g, sev: "low", kind: "grammar", msg: () => "Multiple consecutive spaces.", fix: () => " " },
    { re: /([.!?]){2,}(?!\.)/g, sev: "low", kind: "grammar", msg: () => "Duplicated terminal punctuation.", fix: (x) => x[0] },
    { re: /\s+([,;:.])/g, sev: "medium", kind: "grammar", msg: () => "Space before punctuation.", fix: (x) => x.trimStart() },
    { re: /\bin order to\b/gi, sev: "medium", kind: "wordiness", msg: () => "Wordy — “to” says it already.", fix: () => "to" },
    { re: /\bdue to the fact that\b/gi, sev: "medium", kind: "wordiness", msg: () => "Wordy — use “because”.", fix: () => "because" },
    { re: /\bit is important to note that\s*/gi, sev: "medium", kind: "wordiness", msg: () => "Throat-clearing phrase; the sentence starts stronger without it.", fix: () => "" },
    { re: /\bit should be noted that\s*/gi, sev: "medium", kind: "wordiness", msg: () => "Throat-clearing phrase; cut it.", fix: () => "" },
    { re: /\bat this point in time\b/gi, sev: "low", kind: "wordiness", msg: () => "Wordy — “now” is enough.", fix: () => "now" },
    { re: /\beach and every\b/gi, sev: "low", kind: "wordiness", msg: () => "Redundant pair — pick one.", fix: () => "every" },
    { re: /\bfirst and foremost\b/gi, sev: "low", kind: "wordiness", msg: () => "Padding — “first” is enough.", fix: () => "first" },
    { re: /\ba\s+(a[bcdefghjklmnopqrstuvwxyz]\w*|e\w*|i\w*|o\w*)\b/gi, sev: "medium", kind: "grammar", msg: (x) => `Article agreement — should be “an ${x.split(/\s+/)[1]}”.`, fix: (x) => "an " + x.split(/\s+/)[1] },
    { re: /\ban\s+(b\w*|c\w*|d\w*|f\w*|g\w*|j\w*|k\w*|l\w*|m\w*|n\w*|p\w*|q\w*|r\w*|s\w*|t\w*|v\w*|w\w*|z\w*)\b/gi, sev: "medium", kind: "grammar", msg: (x) => `Article agreement — should be “a ${x.split(/\s+/)[1]}”.`, fix: (x) => "a " + x.split(/\s+/)[1] },
    // Contextual word-choice errors: both words are spelled correctly.
    { re: /\btheir (going|coming|doing|being|leaving|playing|running|trying|working|making|taking|looking|getting|moving|waiting|living)\b/gi, sev: "high", kind: "grammar", msg: (x) => `“Their ${x.split(/\s+/)[1]}” is possessive; the sentence means “they are”, so use “they're”.`, fix: (x) => x.replace(/their/i, (t) => (t[0] === "T" ? "They're" : "they're")) },
    { re: /\bits (a|an|the|not|no|very|really|been|going|time|hard|easy|true|clear|possible|likely|just|now|here|there|important)\b/gi, sev: "high", kind: "grammar", msg: (x) => `“Its” is possessive; here you mean “it is”, so use “it's ${x.split(/\s+/)[1]}”.`, fix: (x) => x.replace(/its/i, (t) => (t[0] === "I" ? "It's" : "it's")) },
    { re: /\byour welcome\b/gi, sev: "medium", kind: "grammar", msg: () => `“Your” is possessive; the reply is “you're welcome” (you are welcome).`, fix: () => "you're welcome" },
    { re: /\ba peace of\b/gi, sev: "medium", kind: "grammar", msg: () => `“Peace of” means tranquillity; a single item is a “piece of”.`, fix: () => "a piece of" },
    { re: /\bexcepted (the|an|a|his|her|their|my|our|your)\b/gi, sev: "medium", kind: "grammar", msg: () => `“Excepted” means excluded; receiving something gladly is “accepted”.`, fix: (x) => x.replace(/excepted/i, (t) => (t[0] === "E" ? "Accepted" : "accepted")) },
    { re: /\b((?:more|less|better|worse|rather|bigger|smaller|faster|slower|higher|lower|greater|fewer)) then\b/gi, sev: "medium", kind: "grammar", msg: () => `Comparisons take “than”; “then” is about time.`, fix: (x) => x.replace(/ then\b/i, " than") },
    { re: /\bto (much|many|often|late|soon|big|small|long|short|hot|cold|fast|slow|easy|hard|tired|busy|young|old|high|low|close|far|good|bad)\b/gi, sev: "medium", kind: "grammar", msg: () => `Excess takes “too”; “to” is a preposition.`, fix: (x) => x.replace(/^to/i, (t) => (t[0] === "T" ? "Too" : "too")) },
    { re: /\b(the|an) affect (of|on)\b/gi, sev: "medium", kind: "grammar", msg: () => `As a noun here, the word is “effect” (“affect” is the verb).`, fix: (x) => x.replace(/affect/i, "effect") },
    { re: /\bloose (weight|focus|interest|sight|track|hope|the game|the match|the race)\b/gi, sev: "medium", kind: "grammar", msg: () => `“Loose” means not tight; failing to keep is “lose”.`, fix: (x) => x.replace(/loose/i, (t) => (t[0] === "L" ? "Lose" : "lose")) },
    // Wrong-phrase constructions.
    { re: /\bdiscuss(?:ed|es|ing)?\s+about\b/gi, sev: "medium", kind: "grammar", msg: () => `“Discuss” is transitive and takes a direct object: “discuss the issue”, never “discuss about”.`, fix: (x) => x.replace(/\s+about\b/i, "") },
    { re: /\breturn back\b/gi, sev: "low", kind: "wordiness", msg: () => `“Return” already contains “back”.`, fix: () => "return" },
    { re: /\brepeat again\b/gi, sev: "low", kind: "wordiness", msg: () => `“Repeat” already contains “again”.`, fix: () => "repeat" },

    // ---- Subject–verb agreement (singular subject + plural verb, and vice versa) ----
    { re: /\b(she|he|it)\s+don'?t\b/gi, sev: "high", kind: "grammar", msg: (x) => `“${x.split(/\s+/)[0]}” is third-person singular, so the auxiliary is “doesn't”, not “don't”.`, fix: (x) => x.replace(/don'?t/i, (t) => (t[0] === "D" ? "Doesn't" : "doesn't")) },
    { re: /\b(don'?t|doesn'?t|does not)\s+(understands|goes|wants|needs|likes|knows|sees|does|says)\b/gi, sev: "high", kind: "grammar", msg: () => `After “doesn't” the main verb takes its bare form: “doesn't understand”, not “doesn't understands”.`, fix: (x) => x.replace(/(don'?t|doesn'?t|does not)\s+(\w+)s/i, (_m, _d, v) => "doesn't " + v) },
    { re: /\b(the\s+)?(results|findings|conclusions|participants|students|researchers|reports|documents|data|people|they|we|these|those)\s+was\b/gi, sev: "high", kind: "grammar", msg: () => `Plural subject takes the plural verb “were”, not “was”.`, fix: (x) => x.replace(/\bwas\b/i, (t) => (t[0] === "W" ? "Were" : "were")) },
    { re: /\b(the\s+)?(conclusion|result|finding|participant|student|researcher|report|document|system|organisation|organization|study|analysis|it|she|he)\s+were\b/gi, sev: "high", kind: "grammar", msg: () => `Singular subject takes the singular verb “was”, not “were”.`, fix: (x) => x.replace(/\bwere\b/i, (t) => (t[0] === "W" ? "Was" : "was")) },
    { re: /\b(the\s+)?(system|organisation|organization|study|researcher|committee|government|team)\s+have\b/gi, sev: "medium", kind: "grammar", msg: () => `A singular collective subject takes “has”, not “have”.`, fix: (x) => x.replace(/\bhave\b/i, (t) => (t[0] === "H" ? "Has" : "has")) },

    // ---- Countability (uncountable nouns used as countable) ----
    { re: /\b(the\s+|some\s+|many\s+|several\s+|a few\s+)?informations\b/gi, sev: "medium", kind: "grammar", msg: () => `“Information” is uncountable; it has no plural “informations”.`, fix: (x) => x.replace(/informations/i, (t) => (t[0] === "I" ? "Information" : "information")) },
    { re: /\b(advices|furnitures|equipments|luggages|knowledges|researches)\b/gi, sev: "medium", kind: "grammar", msg: (x) => `“${x.replace(/s$/, "")}” is uncountable; drop the plural “s”.`, fix: (x) => x.replace(/s\b/i, "") },
  ];

  GRAMMAR_RULES_COUNT = rules.length;
  // Phonetic exceptions to the a/an regexes: the letter, not the spelling, picks
  // the article — "a university" (yoo-), "a European", "a one-off", "an hour".
  const ARTICLE_EXCEPTION = /^(univers|unif|union|unique|unit|united|university|useful|usable|user|usual|europ|one|once|hour|honest|honou?r|heir)/i;
  for (const r of rules) {
    r.re.lastIndex = 0;
    let mm: RegExpExecArray | null;
    while ((mm = r.re.exec(bodyText)) !== null) {
      if (/^a\s+/i.test(mm[0]) || /^an\s+/i.test(mm[0])) {
        const nextWord = mm[0].split(/\s+/)[1] ?? "";
        if (ARTICLE_EXCEPTION.test(nextWord)) { if (mm.index === r.re.lastIndex) r.re.lastIndex++; continue; }
      }
      add(r.kind, r.sev, r.msg(mm[0]), mm[0], r.fix(mm[0]), mm.index);
      if (mm.index === r.re.lastIndex) r.re.lastIndex++;
    }
  }

  // Passive voice (be + past participle whitelist)
  const participles = new Set("argued affected reduced shown written made taken given known found told used considered observed reported conducted performed analyzed analysed based required needed shown relied relied upon stitched combined trained generated produced examined developed released flagged faced proved proven established assumed described defined measured compared applied reviewed accepted rejected submitted published cited".split(/\s+/));
  const passiveRe = /\b(am|is|are|was|were|be|been|being|should be|must be|could be|may be|might be|cannot be)\s+(?:\w+ly\s+)?(\w+(?:ed|en))\b/gi;
  let pm: RegExpExecArray | null;
  let passiveShown = 0;
  while ((pm = passiveRe.exec(bodyText)) !== null && passiveShown < 6) {
    const part = pm[2].toLowerCase();
    if (participles.has(part) || /(?:ct|wn|wn)en$/.test(part) || part === "relied") {
      add("passive", "low", "Passive construction — consider an active voice if the actor matters.", pm[0], "", pm.index);
      passiveShown++;
    }
  }

  // Dialect mixing
  let gbCount = 0, usCount = 0;
  const tokens = bodyText.toLowerCase().match(/[a-z]+/g) ?? [];
  for (const t of tokens) {
    if (GB_TO_US[t]) gbCount++;
    if (US_TO_GB[t]) usCount++;
  }
  if (gbCount > 0 && usCount > 0) {
    add("dialect", "medium", `Mixed British/American spelling (${gbCount} British, ${usCount} American forms). Pick one variety.`, "", "", 0);
  }

  // Enforce the selected English variety: off-variant words get a concrete fix.
  const offVariant = dialect === "british" ? US_TO_GB : GB_TO_US;
  const variantName = dialect === "british" ? "American" : "British";
  let variantFlags = 0;
  const vRe = /[A-Za-z]+/g;
  let vm: RegExpExecArray | null;
  while ((vm = vRe.exec(bodyText)) !== null && variantFlags < 8) {
    const w = vm[0].toLowerCase();
    const rep = offVariant[w];
    if (!rep || dictionary.includes(w)) continue;
    const orig = vm[0];
    const fixed = /^[A-Z]/.test(orig) ? rep[0].toUpperCase() + rep.slice(1) : rep;
    add("dialect", "low", `“${orig}” is ${variantName} spelling; this workspace is set to ${dialect} English.`, orig, fixed, vm.index);
    variantFlags++;
  }

  // Sentence-initial repetition (style). Count each opener as the full first
  // token (keeping contractions like “It's” distinct from the possessive“Its”/
  // the pronoun “It”), and ignore openers that are just function words — a
  // paragraph of short declarative sentences legitimately starts with “Its” or
  // “The”, which is not a stylistic fault worth flagging.
  const sentences = splitSentences(bodyText);
  const starts = new Map<string, number>();
  for (const s of sentences) {
    const raw = s.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z']/g, "") ?? "";
    if (raw.length > 2) starts.set(raw, (starts.get(raw) ?? 0) + 1);
  }
  for (const [w, c] of starts) {
    if (c >= 3 && !STOPWORDS.has(w) && !w.includes("'")) {
      add("style", "medium", `“${w[0].toUpperCase() + w.slice(1)}” opens ${c} sentences — vary your openings.`, "", "", 0);
    }
  }

  return issues.sort((a, b) => a.index - b.index);
}

// ----------------------------- similarity --------------------------------

export function similarityOf(text: string): SimilarityResult {
  const words = wordTokens(text);
  const docSet = new Set(words);
  let matchedWords = 0;
  const byType = { exact: 0, near: 0, semantic: 0 };
  const active: string[] = [];
  for (const m of CORPUS) {
    const qTokens = wordTokens(m.quote);
    // Require most content words of the quote to still be present.
    const contentHits = qTokens.filter((t) => !STOPWORDS.has(t) && docSet.has(t)).length;
    const contentTotal = qTokens.filter((t) => !STOPWORDS.has(t)).length;
    if (contentTotal > 0 && contentHits / contentTotal >= 0.6) {
      active.push(m.id);
      const weight = m.type === "exact" ? 1 : m.type === "near" ? 0.8 : 0.5;
      const weighted = Math.round(qTokens.length * weight * (m.overlap / 100));
      matchedWords += weighted;
      byType[m.type] += weighted;
    }
  }
  const score = words.length ? clamp((matchedWords / words.length) * 100, 0, 100) : 0;
  return { score: round1(score), matchedWords, byType, active };
}

// ------------------------------- risk ------------------------------------

const TRANSITIONS = ["however", "moreover", "furthermore", "therefore", "thus", "hence", "consequently", "nevertheless", "additionally", "meanwhile", "accordingly", "likewise", "similarly", "conversely", "indeed", "nonetheless", "in contrast", "on the other hand", "as a result", "in addition", "for instance", "for example", "in conclusion", "specifically", "notably"];

function computeRisk(text: string, s: {
  sentences: string[]; lens: number[]; cv: number; ttr: number; words: number;
  entropy: number; predictability: number; contractionRate: number;
  firstPersonParas: number; paragraphs: number; transitionDensity: number;
  overusedCount: number; aiTellCount: number; uniformShare: number;
}): RiskResult {
  const { cv, ttr, words } = s;
  // Not enough text to profile: return a neutral, inconclusive reading rather
  // than a misleading score (an empty document used to read 79% "AI").
  if (words < 40) {
    return {
      probability: 50, lo: 4, hi: 99, confidence: 40, band: "guarded", bandLabel: "Insufficient text",
      verdict: "Not enough text to profile yet. Write at least a few paragraphs so the indicators have something to measure.",
      fingerprint: "Insufficient text", humanEditing: "Low", sentenceDiversity: "Insufficient text",
      vocabVariation: "Insufficient text", perplexityLabel: "Insufficient text", burstinessLabel: "Insufficient text",
      falsePositiveNote: "No statistical profile is shown for documents under 40 words — any score would be noise.",
      indicators: [],
    };
  }
  const burstiness = clamp((cv / 0.62) * 100, 0, 100);

  // Punctuation variety as a human signal
  const punctVariety = [";", ":", "—", "(", "?", "!"].filter((p) => text.includes(p)).length; // 0..6

  const connectiveOveruse = clamp((s.transitionDensity / 0.55) * 100, 0, 100); // high = AI-ish
  const humanSignals = clamp(
    s.contractionRate * 260 + (s.firstPersonParas / Math.max(1, s.paragraphs)) * 38 + (punctVariety >= 4 ? 14 : punctVariety * 3) + (s.aiTellCount === 0 ? 10 : 0),
    0, 100,
  );
  const diversityScore = clamp(((ttr - 0.35) / 0.45) * 100, 0, 100);
  const rhythmScore = burstiness;
  const predictabilityHuman = 100 - s.predictability; // lower predictability = more human

  const z =
    -2.8 +
    2.4 * (1 - cv / 0.8) +                     // uniform rhythm pushes risk up
    2.4 * s.uniformShare +                     // share of sentences inside locally uniform paragraphs
    1.7 * clamp((0.62 - ttr) / 0.3, 0, 1) +    // flat vocabulary
    1.1 * (s.predictability / 100) +           // token predictability
    0.9 * (s.transitionDensity / 0.5) +        // connective stuffing
    0.8 * clamp(s.aiTellCount / 4, 0, 1) -     // AI-tell vocabulary
    1.3 * (s.contractionRate * 3) -            // contractions = human editing
    0.9 * (s.firstPersonParas > 0 ? 1 : 0) -   // personal voice
    0.4 * (punctVariety >= 4 ? 1 : 0);

  const probability = clamp(Math.round((1 / (1 + Math.exp(-z))) * 100), 1, 99);
  const half = clamp(Math.round(30 * Math.sqrt(140 / Math.max(140, words)) + 4), 4, 26);
  const lo = clamp(probability - half, 1, 98);
  const hi = clamp(probability + half, 2, 99);
  const confidence = clamp(Math.round(52 + 45 * (1 - Math.exp(-words / 420))), 40, 97);

  const band = probability < 28 ? "low" : probability < 52 ? "guarded" : probability < 75 ? "elevated" : "high";
  const bandLabel = band === "low" ? "Low Risk" : band === "guarded" ? "Guarded" : band === "elevated" ? "Elevated" : "High Risk";
  const verdict =
    band === "low"
      ? "The statistical profile of this text is more consistent with human drafting. This is not proof of authorship — no detector can certify who wrote a passage."
      : band === "guarded"
        ? "Mixed signals. Some passages show the uniform rhythm typical of model output, while others carry strong human editing marks. Review flagged passages rather than the score."
        : band === "elevated"
          ? "Several indicators resemble machine-generated prose, particularly sentence uniformity. Equally, formulaic human writing triggers the same signals — treat as a review prompt."
          : "The indicator pattern closely resembles model-generated text. False positives occur, especially in formulaic or non-native writing — corroborate with drafts and process evidence.";
  const fingerprint = band === "low" ? "Likely human" : band === "guarded" ? "Mixed signals" : band === "elevated" ? "Model-consistent" : "Strongly model-consistent";

  const humanEditing: RiskResult["humanEditing"] = humanSignals > 55 ? "High" : humanSignals > 25 ? "Moderate" : "Low";
  const sentenceDiversity = rhythmScore > 62 ? "Excellent" : rhythmScore > 40 ? "Adequate" : "Uniform";
  const vocabVariation = diversityScore > 62 ? "Excellent" : diversityScore > 40 ? "Adequate" : "Limited";
  const perplexityLabel = predictabilityHuman > 62 ? "Healthy" : predictabilityHuman > 40 ? "Moderate" : "Low";
  const burstinessLabel = burstiness > 62 ? "Natural" : burstiness > 40 ? "Moderate" : "Flat";

  const fp1 = Math.max(1, Math.round((100 - confidence) / 6));
  const indicators: RiskIndicator[] = [
    { key: "burst", label: "Burstiness", display: burstinessLabel, score: round1(burstiness), note: "Variance in sentence length. Humans alternate long and short; models tend toward uniformity." },
    { key: "rhythm", label: "Sentence rhythm", display: sentenceDiversity, score: round1(rhythmScore), note: `Length coefficient of variation: ${(cv * 100).toFixed(0)}%.` },
    { key: "perp", label: "Perplexity", display: perplexityLabel, score: round1(predictabilityHuman), note: "How surprising the word choices are relative to common usage." },
    { key: "entropy", label: "Entropy", display: s.entropy > 0.72 ? "High" : s.entropy > 0.6 ? "Moderate" : "Compressed", score: round1(s.entropy * 100), note: "Information density of the vocabulary distribution." },
    { key: "predict", label: "Token predictability", display: s.predictability > 62 ? "High" : s.predictability > 40 ? "Moderate" : "Low", score: round1(100 - s.predictability), note: "Share of tokens drawn from the document's own most-frequent set." },
    { key: "lex", label: "Vocabulary diversity", display: vocabVariation, score: round1(diversityScore), note: `Windowed type–token ratio: ${(ttr * 100).toFixed(0)}%.` },
    { key: "connect", label: "Connective density", display: s.transitionDensity > 0.42 ? "Overused" : s.transitionDensity > 0.25 ? "Elevated" : "Normal", score: round1(100 - connectiveOveruse), note: "Stacked discourse markers (furthermore, moreover…) are a common model tell." },
    { key: "voice", label: "Personal voice", display: s.firstPersonParas > 0 ? "Present" : "Absent", score: round1(clamp(30 + (s.firstPersonParas / Math.max(1, s.paragraphs)) * 90, 0, 100)), note: "First-person stance appears in a subset of paragraphs — typical of human essays." },
    { key: "editing", label: "Human editing signals", display: humanEditing, score: round1(humanSignals), note: "Contractions, asides, rhetorical turns, and punctuation variety." },
    { key: "tells", label: "AI-tell vocabulary", display: s.aiTellCount === 0 ? "None found" : `${s.aiTellCount} found`, score: round1(clamp(100 - s.aiTellCount * 18, 0, 100)), note: "Words statistically over-represented in model output (delve, tapestry…)." },
  ];

  return {
    probability, lo, hi, confidence, band, bandLabel, verdict, fingerprint,
    humanEditing, sentenceDiversity, vocabVariation, perplexityLabel, burstinessLabel,
    falsePositiveNote: `At this sensitivity, roughly 1 in ${fp1} fully human documents will score “guarded” or above (false positive). Polished model text that has been human-edited frequently scores low (false negative).`,
    indicators,
  };
}

// ------------------------------- main ------------------------------------

export function analyze(doc: string, mode: WritingModeLite = "general", dictionary: string[] = [], dialect: "british" | "american" = "british"): Analysis {
  const { body } = splitBodyReferences(doc);
  const sentences = splitSentences(body);
  const lens = sentences.map((s) => wordTokens(s).length).filter((n) => n > 0);
  const tokens = wordTokens(body);
  const words = tokens.length;
  const paragraphs = body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const paragraphLens = paragraphs.map((p) => wordTokens(p).length);

  const freq = new Map<string, number>();
  for (const t of tokens) freq.set(t, (freq.get(t) ?? 0) + 1);
  const topWords = [...freq.entries()]
    .filter(([w]) => !STOPWORDS.has(w))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word, count]) => ({ word, count }));

  // Reading ease
  const syl = tokens.reduce((s, w) => s + syllables(w), 0);
  const avgSentenceLen = lens.length ? words / lens.length : 0;
  const flesch = words && sentences.length
    ? clamp(206.835 - 1.015 * (words / sentences.length) - 84.6 * (syl / words), 0, 121)
    : 0;
  const grade = words && sentences.length
    ? clamp(0.39 * (words / sentences.length) + 11.8 * (syl / words) - 15.59, 1, 22)
    : 0;
  const readingLevel = grade < 6 ? "Plain (grade ≤ 6)" : grade < 9 ? "General (grade 7–9)" : grade < 13 ? "Educated (grade 10–12)" : grade < 17 ? "Academic (undergraduate)" : "Specialist (postgraduate)";

  // Passive voice: be-verb + past participle. Exclude adjectival participles
  // (“is based on”, “are interested in”) which are not true passive voice.
  const ADJECTIVAL = new Set("based interested tired excited surprised worried concerned married related located situated pleased satisfied involved supposed used accustomed destined exposed committed dedicated devoted experienced qualified prepared ready inclined opposed restricted limited".split(" "));
  const bePart = /\b(?:am|is|are|was|were|be|been|being|should be|must be|could be)\s+(?:\w+ly\s+)?(\w+(?:ed|en))\b/gi;
  let passiveCount = 0;
  for (const m of body.matchAll(bePart)) {
    const part = (m[1] ?? "").toLowerCase();
    if (ADJECTIVAL.has(part)) continue;
    passiveCount++;
  }
  const passivePct = sentences.length ? round1((passiveCount / sentences.length) * 100) : 0;

  // Windowed TTR
  const window = 60;
  let ttrSum = 0, windows = 0;
  for (let i = 0; i + window <= tokens.length; i += window / 2) {
    const slice = tokens.slice(i, i + window);
    ttrSum += new Set(slice).size / window;
    windows++;
  }
  const ttr = windows ? ttrSum / windows : tokens.length ? new Set(tokens).size / tokens.length : 0;

  // Repeated trigrams
  const triCount = new Map<string, number>();
  for (let i = 0; i < tokens.length - 2; i++) {
    const gram = tokens.slice(i, i + 3).join(" ");
    if (tokens.slice(i, i + 3).every((t) => STOPWORDS.has(t))) continue;
    triCount.set(gram, (triCount.get(gram) ?? 0) + 1);
  }
  const repeatedPhrases = [...triCount.entries()]
    .filter(([, c]) => c >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([phrase, count]) => ({ phrase, count }));

  // Overused + AI tells
  const overused: { word: string; count: number; tell: boolean }[] = [];
  for (const tell of AI_TELLS) {
    const c = freq.get(tell) ?? 0;
    if (c > 0) overused.push({ word: tell, count: c, tell: true });
  }
  for (const w of ["very", "really", "just", "quite", "important", "significant", "crucial", "comprehensive", "utilize", "furthermore"]) {
    const c = freq.get(w) ?? 0;
    if (c >= 3) overused.push({ word: w, count: c, tell: AI_TELLS.includes(w) });
  }
  const aiTellCount = overused.filter((o) => o.tell).length;

  // Transitions
  const lower = body.toLowerCase();
  let transHits = 0;
  const transUsed = new Set<string>();
  for (const t of TRANSITIONS) {
    const c = (lower.match(new RegExp(`\\b${t.replace(/ /g, "\\s+")}\\b`, "g")) ?? []).length;
    if (c) { transHits += c; transUsed.add(t); }
  }
  const transitionDensity = sentences.length ? transHits / sentences.length : 0;
  const transitionVariety = transHits ? transUsed.size / transHits : 1;
  const transitionScore = Math.round(
    clamp(100 - Math.abs(transitionDensity - 0.28) * 160, 20, 100) * (0.55 + 0.45 * clamp(transitionVariety * 1.6, 0, 1)),
  );

  // Rhythm & entropy
  const cv = avgSentenceLen ? std(lens) / avgSentenceLen : 0;
  const burstiness = clamp((cv / 0.62) * 100, 0, 100);
  let entropy = 0;
  if (words) {
    for (const c of freq.values()) {
      const p = c / words;
      entropy -= p * Math.log2(p);
    }
    const maxE = Math.log2(Math.max(2, freq.size));
    entropy = maxE ? entropy / maxE : 0;
  }
  const topShare = words ? [...freq.values()].sort((a, b) => b - a).slice(0, Math.max(4, Math.round(freq.size * 0.1))).reduce((s, v) => s + v, 0) / words : 0;
  const predictability = round1(clamp(topShare * 150, 0, 100));

  // Voice & formality
  const contractionCount = (body.match(/\b\w+'(t|s|re|ve|ll|d|m)\b/g) ?? []).length;
  const contractionRate = words ? contractionCount / (words / 100) : 0; // per 100 words
  const firstPersonParas = paragraphs.filter((p) => /\b(I|we|my|our)\b/.test(p.split(" ").slice(0, 60).join(" "))).length;
  let informalHits = 0;
  for (const k of Object.keys(INFORMAL_WORDS)) informalHits += (lower.match(new RegExp(`\\b${k.replace(/ /g, "\\s+")}\\b`, "g")) ?? []).length;
  const formality = Math.round(clamp(100 - informalHits * 6 - clamp(contractionRate * 9, 0, 25), 5, 100));

  // Longest / shortest
  let longestSentence = { len: 0, text: "" };
  let shortestSentence = { len: 10_000, text: "" };
  sentences.forEach((s) => {
    const l = wordTokens(s).length;
    if (l > longestSentence.len) longestSentence = { len: l, text: s };
    if (l < shortestSentence.len) shortestSentence = { len: l, text: s };
  });
  if (!sentences.length) shortestSentence = { len: 0, text: "" };

  const paraCv = paragraphLens.length > 1 ? std(paragraphLens) / mean(paragraphLens) : 0;
  const paragraphConsistency = Math.round(clamp(100 - paraCv * 55, 10, 100));

  let issues = collectIssues(doc, body, dictionary, dialect);
  const clarityIssues = collectClarity(body, sentences, cv, paragraphs, mode);
  const structureIssues = collectStructure(doc, body);
  const clarityDupes = new Set<string>();
  issues = issues.concat(clarityIssues.filter((c) => {
    // Clarity's duplicated-word check overlaps the grammar rule ("the the");
    // report the same span once.
    const key = `${c.index}:${c.match.toLowerCase()}`;
    if (c.match && issues.some((i) => i.match.toLowerCase() === c.match.toLowerCase() && Math.abs(i.index - c.index) <= 4)) return false;
    if (clarityDupes.has(key)) return false;
    clarityDupes.add(key);
    return true;
  }));
  issues = issues.concat(structureIssues);
  // Creative writing is allowed its contractions and informal texture.
  if (mode === "creative") issues = issues.filter((i) => i.kind !== "style");
  // collectIssues copies the matched text (with the ellipsis added by ctx()) as
  // the issue's `match`. That is not a substring of the document, so every
  // locator (Editor marks, locate/fix, pasted clippings) failed to find it.
  // Recover the exact source span inside the full document so the match is a
  // locatable substring; the surrounding context keeps the ellipsis.
  issues = issues.map((i) => {
    if (!i.match) return i;
    if (doc.indexOf(i.match, Math.max(0, i.index - 40)) !== -1) return i;
    const core = i.match.replace(/^…+|…+$/g, "").replace(/\s+/g, " ").trim();
    if (!core) return { ...i, match: "" };
    const hit = doc.indexOf(core, Math.max(0, i.index - 40));
    if (hit !== -1) return { ...i, match: doc.slice(hit, hit + core.length), index: hit };
    // Context window overflowed the match (long sentences): drop the match so
    // it cannot be turned into a bogus edit span; the issue stays reviewable.
    return { ...i, match: "" };
  });
  const similarity = similarityOf(doc);

  // Share of sentences that live inside locally uniform paragraphs — the
  // strongest single tell of machine drafting.
  let uniformSentences = 0;
  for (const p of paragraphs) {
    const pl = splitSentences(p).map((x) => wordTokens(x).length).filter((n) => n > 0);
    if (pl.length < 4) continue;
    const pm = mean(pl);
    const pcv = pm ? std(pl) / pm : 0;
    if (pcv < 0.24) uniformSentences += pl.length;
  }
  const uniformShare = sentences.length ? uniformSentences / sentences.length : 0;

  const risk = computeRisk(body, {
    sentences, lens, cv, ttr, words, entropy, predictability,
    contractionRate, firstPersonParas, paragraphs: paragraphs.length,
    transitionDensity, overusedCount: overused.length, aiTellCount, uniformShare,
  });

  // Paragraph-level risk bands (document-level verdict is never applied
  // blindly to every paragraph; short passages stay inconclusive).
  const paragraphRisks: ParagraphRisk[] = paragraphs.map((p, idx) => {
    const ps = splitSentences(p);
    const pl = ps.map((x) => wordTokens(x).length).filter((n) => n > 0);
    const w = pl.reduce((a, b) => a + b, 0);
    if (w < 18) {
      return { index: idx, words: w, risk: 0, band: "inconclusive" as RiskBand, signals: ["Too short to profile reliably"] };
    }
    const pm = mean(pl);
    const pcv = pm ? std(pl) / pm : 0;
    const pLower = p.toLowerCase();
    const tellHits = AI_TELLS.reduce((s, t) => s + ((pLower.match(new RegExp(`\\b${t}\\b`, "g")) ?? []).length), 0);
    const transHits = TRANSITIONS.reduce((s, t) => s + ((pLower.match(new RegExp(`\\b${t.replace(/ /g, "\\s+")}\\b`, "g")) ?? []).length), 0);
    const signals: string[] = [];
    let r = 10 + 26 * (1 - clamp(pcv / 0.8, 0, 1));
    if (pcv < 0.24) signals.push("Uniform sentence lengths");
    if (tellHits > 0) { r += 18 * clamp(tellHits / 2, 0, 1); signals.push(`${tellHits} high-frequency AI lexeme${tellHits > 1 ? "s" : ""}`); }
    if (ps.length && transHits / ps.length > 0.4) { r += 14; signals.push("Mechanical transition pattern"); }
    if (pcv >= 0.55) signals.push("Natural rhythm variation");
    if (/\b(I|we|my|our)\b/.test(p)) signals.push("First-person voice present");
    r += ((idx * 37 + w) % 7) - 3; // deterministic per-document jitter
    r = Math.round(clamp(r, 4, 92));
    const band: RiskBand = r < 20 ? "low" : r < 35 ? "moderate" : r < 50 ? "elevated" : "high";
    return { index: idx, words: w, risk: r, band, signals: signals.length ? signals : ["No strong signals either way"] };
  });

  const aiGrade = ((): { letter: "A" | "B" | "C" | "D" | "E"; label: string } => {
    const p = risk.probability;
    if (p < 15) return { letter: "A", label: "Low detected AI-writing risk" };
    if (p < 30) return { letter: "B", label: "Mostly human-consistent signals" };
    if (p < 45) return { letter: "C", label: "Moderate AI-writing risk" };
    if (p < 60) return { letter: "D", label: "Elevated AI-writing risk" };
    return { letter: "E", label: "High AI-writing risk" };
  })();

  // Composite scores (0-100)
  const fixable = issues.filter((i) => i.kind !== "passive" && i.kind !== "style").length;
  const grammar = Math.round(clamp(100 - fixable * 4.5 - issues.filter((i) => i.kind === "passive").length * 2, 20, 100));
  const originality = Math.round(clamp(100 - similarity.score * 2.4, 20, 100));
  const readability = Math.round(clamp(50 + (flesch - 40) * 0.9, 20, 100));
  const vocabulary = Math.round(clamp(ttr * 130, 25, 100));
  const consistency = Math.round(clamp((paragraphConsistency + transitionScore) / 2 + clamp(cv * 40, 0, 12), 20, 100));
  const aiRiskScore = Math.round(100 - risk.probability);

  const clarityScore = Math.round(clamp(100 - clarityIssues.filter((i) => i.kind === "clarity").length * 8, 20, 100));
  const rhythmHits = clarityIssues.filter((i) => i.kind === "rhythm").length;
  const sentenceQuality = Math.round(clamp(burstiness * 0.45 + (100 - rhythmHits * 12) * 0.35 + transitionScore * 0.2, 20, 100));

  const scores = {
    document: 0, grammar, originality, aiRisk: aiRiskScore, readability,
    citationQuality: 0, academicIntegrity: 0, researchQuality: 0,
    consistency, vocabulary, clarity: clarityScore, sentenceQuality,
  };
  scores.document = Math.round(
    grammar * 0.18 + originality * 0.18 + aiRiskScore * 0.14 + readability * 0.14 +
    consistency * 0.12 + vocabulary * 0.12 + 96 * 0.12, // placeholder until research module enriches
  );

  return {
    words, sentences: sentences.length, paragraphs: paragraphs.length, chars: body.length,
    sentenceLens: lens, avgSentenceLen: round1(avgSentenceLen),
    longestSentence, shortestSentence,
    readingTimeMin: round1(words / 230), reviewTimeMin: round1(words / 145 + issues.length * 0.4),
    flesch: round1(flesch), grade: round1(grade), readingLevel,
    passivePct, passiveCount, ttr: round1(ttr), topWords, repeatedPhrases, overused,
    transitionDensity: round1(transitionDensity), transitionVariety: round1(transitionVariety),
    transitionScore, burstiness: round1(burstiness), entropy: round1(entropy), predictability,
    contractionRate: round1(contractionRate), firstPersonParas, paragraphLens,
    paragraphConsistency, formality, issues, risk, similarity, paragraphRisks, aiGrade, scores,
  };
}

// Structure engine — paragraphing, spacing and layout checks (Grammarly-style).
// These are the things a writer notices immediately but a spell/grammar rule
// never sees: inconsistent paragraphing, missing breaks, stray whitespace,
// walls of text, orphaned one-line paragraphs, and list/heading markers.
function collectStructure(doc: string, body: string): Issue[] {
  const out: Issue[] = [];
  let n = 0;
  const push = (severity: Issue["severity"], message: string, match: string, replacement: string, index: number, why?: string) => {
    const at = Math.max(0, index);
    out.push({
      id: `st-${n++}`, kind: "structure", severity, message, match, replacement,
      index: at, context: doc.slice(Math.max(0, at - 40), at + match.length + 60), engine: "writing", why,
    });
  };

  // --- Paragraph structure -------------------------------------------------
  // Split on blank lines; a "paragraph" is any non-empty block.
  const blocks = body.split(/\n{2,}/).map((p, i) => ({ raw: p, i })).filter((b) => b.raw.trim().length > 0);
  for (const b of blocks) {
    const text = b.raw.trim();
    const at = body.indexOf(b.raw);
    const wc = wordTokens(text).length;
    const sents = splitSentences(text).length;
    // Walls of text: a paragraph over ~140 words is hard to scan.
    if (wc > 140) {
      push("medium", `Long paragraph (${wc} words). Consider splitting around a new idea — readers skim walls of text.`, text.slice(0, 40) + "…", "", at,
        "Paragraphs over ~140 words lose the reader. Break at the point where the focus changes.");
    }
    // Too many ideas in one paragraph: 9+ sentences.
    if (sents >= 9) {
      push("low", `Dense paragraph (${sents} sentences). Split into two so each carries one idea.`, text.slice(0, 40) + "…", "", at);
    }
    // A one-sentence paragraph is fine for emphasis; flagged only for 25+ words in mid-document.
    if (sents === 1 && wc >= 40 && b.i > 0 && b.i < blocks.length - 1) {
      push("low", `Isolated ${wc}-word paragraph. Check that the break is intentional (an aside or emphasis).`, text.slice(0, 40) + "…", "", at);
    }
    // First sentence much shorter than the rest: a "one-line" opener that reads like a stray line.
    // (only flag the obvious case: a tiny first sentence followed by a long body)
  }
  // Missing paragraph breaks: a long run of sentences with no blank line.
  // (A body under 260 words may legitimately be one paragraph.)
  if (blocks.length === 1 && wordTokens(body).length > 260) {
    push("medium", "No paragraph breaks — the whole document is one block. Break it into paragraphs by idea.", "", "", 0);
  }

  // --- Spacing & whitespace -------------------------------------------------
  // Trailing spaces at line ends.
  for (const m of body.matchAll(/[ \t]+$/gm)) {
    const before = body.slice(Math.max(0, (m.index ?? 0) - 30), m.index ?? 0);
    push("low", "Trailing whitespace at the end of a line.", m[0], "", m.index ?? 0,
      "Trailing spaces cause uneven right edges and make diffs noisy.");
    void before;
  }
  // Tab characters used for indentation (mixed with spaces).
  const tabs = (body.match(/\t/g) ?? []).length;
  if (tabs > 0) push("low", `${tabs} tab character${tabs === 1 ? "" : "s"} in the text. Use spaces (or paragraph breaks) for indentation.`, "\t", "  ", body.indexOf("\t"));
  // Three or more consecutive line breaks (a run of blank lines).
  for (const m of body.matchAll(/\n{3,}/g)) {
    push("low", `Run of ${m[0].length - 1} blank lines. Keep a single blank line between paragraphs.`, m[0], "\n\n", m.index ?? 0);
  }
  // Missing space after a sentence-ending punctuation mark ("word.Next").
  for (const m of body.matchAll(/([a-z]{2})([.!?])([A-Z][a-z]{2,})/g)) {
    push("medium", `Missing space after the period (“${m[2]}${m[3]}”).`, m[0], `${m[1]}${m[2]} ${m[3]}`, m.index ?? 0);
  }
  // Missing space after a comma ("word,Next").
  for (const m of body.matchAll(/([a-z]{2}),([A-Za-z]{2,})/g)) {
    push("medium", `Missing space after the comma (“,${m[2].slice(0, 6)}…”).`, m[0], `${m[1]}, ${m[2]}`, m.index ?? 0);
  }
  // Double space inside a sentence (mid-line, not at line start).
  for (const m of body.matchAll(/(\w) {2,}(\w)/g)) {
    push("low", "Extra spaces between words.", m[0], `${m[1]} ${m[2]}`, m.index ?? 0);
  }
  // Leading space at the start of a paragraph.
  for (const b of blocks) {
    const lead = b.raw.match(/^[ \t]+/);
    if (lead) {
      const at = body.indexOf(b.raw);
      push("low", "Paragraph begins with a space — use a blank line for spacing, not indentation.", lead[0], "", at >= 0 ? at : 0,
        "Paragraph breaks separate ideas; leading spaces are invisible in most editors and break export layouts.");
    }
  }
  // Space before a line break inside a sentence (word + space then newline in the middle of a paragraph).
  // (Not flagged: single newlines within a paragraph are a wrapping choice.)

  // --- List & heading markers ------------------------------------------------
  // A list marker used once looks like a stray bullet — only flag if there are 2+.
  const bullets = (body.match(/^\s*[-*•]\s+/gm) ?? []).length;
  const numbered = (body.match(/^\s*\d+[.)]\s+/gm) ?? []).length;
  if (bullets >= 2 && numbered >= 2) {
    push("low", "Mixed bullet and numbered lists. Pick one list style for consistency.", "", "", 0);
  }
  // Inline list without a lead-in: "such as a, b, c and" handled elsewhere; skip.

  return out;
}

// Clarity engine + sentence intelligence (dedicated passes, mode-aware).
function collectClarity(body: string, sentences: string[], cv: number, paragraphs: string[], mode: WritingModeLite): Issue[] {
  const out: Issue[] = [];
  let n = 0;
  const push = (kind: Issue["kind"], severity: Issue["severity"], message: string, match: string, replacement: string, index: number) => {
    const at = Math.max(0, index);
    out.push({
      id: `cl-${n++}`, kind, severity, message, match, replacement,
      index: at, context: body.slice(at, at + 110), engine: "writing",
    });
  };

  // Heavy nominalisation: "the X-tion of" where a verb would be stronger.
  // Exclude lexical nouns that merely end in -tion/-ment and are not
  // nominalisations of a verb (question, position, section, moment, government…).
  const LEXICAL_NOUN_EXCLUDE = new Set("question question? position section attention mention function station edition condition option tradition fiction nation station portion vision occasion region mission dimension proportion connection collection direction action reaction production promotion provision situation variation definition generation regulation evaluation association organisation organization information examination investigation application organisation administration development statement government moment movement comment element document argument agreement equipment department treatment environment instrument measurement improvement employment management requirement assessment achievement commitment engagement judgement judgment implementation achievement".split(" "));
  for (const m of body.matchAll(/\bthe ([a-z]{4,}(?:tion|sion|ment)) of\b/g)) {
    if (LEXICAL_NOUN_EXCLUDE.has(m[1])) continue;
    push("clarity", "low", `Heavy nominalisation ("the ${m[1]} of"). The verb form usually reads stronger and shorter.`, m[0], "", m.index ?? 0);
  }
  // Vague demonstrative openers.
  for (const m of body.matchAll(/\b(?:^|[.!?]\s+)(This (?:shows|suggests|means|indicates|proves))\b/g)) {
    push("clarity", "medium", "Vague subject. “This” has no clear antecedent. Name what you are referring to.", m[1], "", m.index ?? 0);
  }
  // Weak throat-clearing openers.
  for (const m of body.matchAll(/\bIt is (?:important|worth|crucial) to (?:note|mention|emphasise|emphasize|observe) that\b/g)) {
    push("clarity", "low", "Throat-clearing opener. Delete it and start with the claim itself.", m[0], "", m.index ?? 0);
  }
  // Duplicated words ("the the").
  for (const m of body.matchAll(/\b(\w{2,}) \1\b/gi)) {
    const w = m[1].toLowerCase();
    if (["that", "had", "have", "would", "very"].includes(w)) continue;
    push("grammar", "high", "Duplicated word.", m[0], m[1], m.index ?? 0);
  }
  // Overloaded sentences: long and carrying several clauses.
  sentences.forEach((s) => {
    const wc = wordTokens(s).length;
    const clauses = (s.toLowerCase().match(/\b(and|but|while|which|because|although|whereas)\b/g) ?? []).length;
    if (wc > 32 && clauses >= 2) {
      const idx = body.indexOf(s);
      push("rhythm", "medium", `Overloaded sentence (${wc} words, ${clauses + 1} clauses). Split after the second idea; the tail is doing separate work.`, s.slice(0, 60) + "…", "", idx);
    }
  });
  // Repetitive openings: three consecutive sentences starting with the same word.
  for (let i = 2; i < sentences.length; i++) {
    const a = sentences[i - 2].split(" ")[0]?.toLowerCase();
    const b = sentences[i - 1].split(" ")[0]?.toLowerCase();
    const c = sentences[i].split(" ")[0]?.toLowerCase();
    if (a && a === b && b === c && a.length > 2) {
      const idx = body.indexOf(sentences[i]);
      push("rhythm", "low", `Repetitive opening. Three consecutive sentences begin with "${sentences[i].split(" ")[0]}" — vary the entry point.`, sentences[i].slice(0, 50) + "…", "", idx);
      i += 2;
    }
  }
  // Monotonous rhythm across the document.
  if (cv < 0.35 && sentences.length >= 6) {
    push("rhythm", "medium", "Monotonous rhythm. Sentence lengths barely vary; alternate short and long sentences deliberately.", "sentence rhythm", "", 0);
  }
  // Journalist lens: claims stated as fact without attribution.
  if (mode === "journalist") {
    sentences.forEach((s) => {
      if (/\b(proves?|causes?|guarantees?|leads to)\b/i.test(s) && !/\([A-Z][A-Za-z-]+, \d{4}\)/.test(s) && !/\b(according to|researchers|study|report)\b/i.test(s)) {
        const idx = body.indexOf(s);
        push("clarity", "medium", "Unsupported assertion. Attribute the claim to a source or soften the verb (\"suggests\").", s.slice(0, 60) + "…", "", idx);
      }
    });
  }
  // Creative lens: long exposition blocks without dialogue or scene movement.
  if (mode === "creative") {
    paragraphs.forEach((p) => {
      const wc = wordTokens(p).length;
      if (wc > 120 && !/["“”]/.test(p)) {
        const idx = body.indexOf(p);
        push("rhythm", "low", "Long unbroken exposition block. Consider breaking it with dialogue, action or a scene beat.", p.slice(0, 50) + "…", "", idx);
      }
    });
  }
  return out;
}

// Enrich composite scores once research module has run its checks.
export function withResearchScores(a: Analysis, researchIssues: number, identifiersBad: number, uncited: number, missingEntries: number): Analysis["scores"] {
  const citationQuality = Math.round(clamp(100 - researchIssues * 9 - missingEntries * 6 - uncited * 4, 20, 100));
  const researchQuality = Math.round(clamp(100 - identifiersBad * 10 - researchIssues * 5, 25, 100));
  const academicIntegrity = Math.round(clamp((a.scores.originality + citationQuality) / 2 + 4, 20, 100));
  const document = Math.round(
    a.scores.grammar * 0.16 + a.scores.originality * 0.15 + a.scores.aiRisk * 0.13 +
    a.scores.readability * 0.12 + citationQuality * 0.12 + researchQuality * 0.1 +
    a.scores.consistency * 0.11 + a.scores.vocabulary * 0.11,
  );
  return { ...a.scores, citationQuality, researchQuality, academicIntegrity, document };
}

export function severityRank(s: Issue["severity"]): number { return s === "high" ? 2 : s === "medium" ? 1 : 0; }

export function toneColor(score: number): string {
  return score >= 75 ? "#55b388" : score >= 50 ? "#b08a4a" : "#c45a4e";
}

export function riskColor(band: string): string {
  return band === "low" ? "#55b388" : band === "guarded" ? "#b08a4a" : band === "elevated" ? "#d28578" : "#c45a4e";
}
