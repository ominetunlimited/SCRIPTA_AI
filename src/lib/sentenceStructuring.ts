// Deep Sentence Structuring & Linguistic Intelligence Engine
// Covers: Grammar & Syntax, Phonetics & Prosody, Rhyme & End-Cadence,
// Discourse Analysis, Semantics, Pragmatics, and English Spelling vs Local/Cultural Lexicon.

import { splitSentences, wordTokens } from "./analysis";
import { GB_TO_US, US_TO_GB, STOPWORDS } from "./data";

// ---------------------------------------------------------------------------
// Legitimate regional / local / cultural English lexicon (NOT errors!)
// ---------------------------------------------------------------------------
export const LOCAL_CULTURAL_LEXICON: Record<string, { region: string; meaning: string; formalAlt?: string }> = {
  // Nigerian & West African English
  okada: { region: "Nigerian / West African", meaning: "Commercial motorcycle taxi." },
  danfo: { region: "Nigerian (Lagos)", meaning: "Commercial yellow minibus." },
  keke: { region: "Nigerian / West African", meaning: "Motorised three-wheeler tricycle taxi." },
  gist: { region: "Nigerian / Commonwealth", meaning: "Informal news, gossip, or summary.", formalAlt: "account / summary" },
  severally: { region: "Nigerian English", meaning: "Repeatedly, on several occasions.", formalAlt: "repeatedly / several times" },
  opportune: { region: "Nigerian / Commonwealth", meaning: "Timely, or having the opportunity.", formalAlt: "given the opportunity" },
  prepone: { region: "Indian / Commonwealth", meaning: "Bring an event forward in time.", formalAlt: "move forward / reschedule earlier" },
  barbing: { region: "Nigerian / West African", meaning: "Hair-cutting service (barbering).", formalAlt: "barbering" },
  jollof: { region: "West African", meaning: "Spiced tomato rice dish." },
  suya: { region: "Nigerian / West African", meaning: "Spiced skewered grilled meat." },
  agbada: { region: "Yoruba / Nigerian", meaning: "Flowing traditional wide-sleeved robe." },
  ankara: { region: "West African", meaning: "Colourful wax-print cotton fabric." },
  naira: { region: "Nigerian", meaning: "Official currency of Nigeria (NGN)." },
  cedi: { region: "Ghanaian", meaning: "Official currency of Ghana (GHS)." },
  ubuntu: { region: "Southern African", meaning: "Humanity towards others; shared community ethos." },
  harambee: { region: "East African (Kenya)", meaning: "Community self-help / pulling together." },
  matatu: { region: "East African (Kenya)", meaning: "Privately owned minibus taxi." },
  indaba: { region: "Southern African", meaning: "Important conference or council meeting." },
  braai: { region: "South African", meaning: "Outdoor social barbecue." },
  bakkie: { region: "South African", meaning: "Pickup truck / utility vehicle." },
  griot: { region: "West African", meaning: "Traditional historian, storyteller, and praise-singer." },
  oriki: { region: "Yoruba / Nigerian", meaning: "Oral praise poetry." },
  harmattan: { region: "West African", meaning: "Dry, dusty trade wind blowing from the Sahara." },
  oga: { region: "Nigerian / West African", meaning: "Boss, superior, or person in authority.", formalAlt: "supervisor / director" },
  wahala: { region: "Nigerian Pidgin / Colloquial", meaning: "Trouble, difficulty, or complication.", formalAlt: "difficulty / issue" },
  // South Asian & Global Commonwealth
  lakh: { region: "South Asian", meaning: "One hundred thousand (100,000)." },
  crore: { region: "South Asian", meaning: "Ten million (10,000,000)." },
  needful: { region: "Indian / Commonwealth", meaning: "What is required or necessary.", formalAlt: "necessary action" },
  fortnight: { region: "British / Commonwealth", meaning: "A period of two weeks." },
  whilst: { region: "British / Commonwealth", meaning: "Formal variant of 'while'." },
  amongst: { region: "British / Commonwealth", meaning: "Formal variant of 'among'." },
  towards: { region: "British / Commonwealth", meaning: "Standard GB variant of 'toward'." },
};

// ---------------------------------------------------------------------------
// Phonetics & Syllable Engine
// ---------------------------------------------------------------------------
export function countSyllables(raw: string): number {
  const w = raw.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const trimmed = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

export function rhymeKey(raw: string): string {
  const w = raw.toLowerCase().replace(/[^a-z]/g, "");
  if (w.length < 3) return w;
  // Normalise common English spelling-to-sound rhyme endings (canonical phonetic keys)
  const rules: [RegExp, string][] = [
    [/ight(s)?$/, "ite$1"],
    [/igh$/, "igh"],
    [/eight(s)?$/, "ate$1"],
    [/ation(s)?$/, "ation$1"],
    [/ition(s)?$/, "ition$1"],
    [/tion(s)?$/, "shun$1"],
    [/sion(s)?$/, "zhun$1"],
    [/ness$/, "ness"],
    [/ment(s)?$/, "ment$1"],
    [/ous$/, "us"],
    [/eed$/, "eed"],
    [/ead$/, "ed"],
    [/ove$/, "ove"],
    [/are$/, "air"],
    [/air$/, "air"],
    [/ear$/, "eer"],
    [/ay$/, "ay"],
    [/ey$/, "ee"],
    [/ie$/, "ee"],
  ];
  for (const [re, key] of rules) {
    const hit = w.match(re);
    if (hit) {
      const suffix = hit[1] ?? "";
      return key.replace("$1", suffix);
    }
  }
  const m = w.match(/[aeiouy]+[^aeiouy]*$/);
  return m ? m[0].toLowerCase() : w.slice(-3);
}

export interface AlliterationHit { phrase: string; sound: string }
export interface RhymeHit { a: string; b: string; key: string; kind: "end-rhyme" | "internal" }
export interface DialectHit { word: string; kind: "british" | "american" | "local"; note: string; alt?: string }

export interface PhoneticsReport {
  totalSyllables: number;
  avgSyllablesPerWord: number;
  monosyllablePct: number;
  polysyllablePct: number;
  liquidSmoothness: number; // 0..100 ratio of smooth liquids/nasals vs hard plosives
  euphonyLabel: string;
  alliterations: AlliterationHit[];
  rhymes: RhymeHit[];
  tongueTwisters: string[];
  cadenceArc: number[]; // syllables per sentence
}

export interface DiscourseReport {
  cohesionScore: number; // 0..100
  connectors: { additive: string[]; adversative: string[]; causal: string[]; temporal: string[] };
  lexicalChains: { word: string; count: number; span: string }[];
  weakAnaphora: string[];
  arcDiagnosis: string;
}

export interface PragmaticsReport {
  speechActs: { assertive: number; interrogative: number; directive: number; hedging: number; boosting: number };
  politenessPosture: "Formal / Institutional" | "Collaborative" | "Direct / Assertive" | "Balanced / Editorial" | "Deferential";
  specificityScore: number; // 0..100 concrete vs vague abstract terms
  absoluteClaims: string[];
  vagueWords: string[];
}

export interface SyntaxReport {
  clauseDensity: number; // avg clauses per sentence
  fragments: string[];
  runOns: string[];
  commaSplices: string[];
  passiveCount: number;
  nominalizations: string[];
  sentenceTypeMix: { simple: number; compound: number; complex: number; compoundComplex: number };
}

export interface DeepLinguisticsReport {
  syntax: SyntaxReport;
  phonetics: PhoneticsReport;
  discourse: DiscourseReport;
  pragmatics: PragmaticsReport;
  dialectAndLocal: DialectHit[];
  dialectConsistency: { britishCount: number; americanCount: number; localCount: number; verdict: string };
}

const ADDITIVE = ["moreover", "furthermore", "additionally", "likewise", "similarly", "besides", "in addition", "also"];
const ADVERSATIVE = ["however", "although", "whereas", "nevertheless", "nonetheless", "yet", "conversely", "despite", "instead", "but"];
const CAUSAL = ["therefore", "thus", "hence", "consequently", "accordingly", "because", "since", "as a result"];
const TEMPORAL = ["meanwhile", "subsequently", "previously", "finally", "initially", "then", "soon", "afterward", "later"];
const VAGUE_TERMS = ["thing", "things", "stuff", "aspect", "aspects", "factor", "factors", "very", "really", "various", "several", "somewhat", "kind of", "sort of", "area", "issues"];
const HEDGE_RE = /\b(may|might|could|suggests?|appears?|seems?|likely|possibly|arguably|tend(?:s)? to|consistent with|relatively|roughly|approximately)\b/gi;
const BOOST_RE = /\b(clearly|obviously|undeniably|proves?|definitely|always|never|must|certainly|absolutely|establishes?|guarantees?)\b/gi;
const NOMINAL_RE = /\b[a-z]{4,}(?:tion|sion|ment|ness|ity|ance|ence)\b/gi;

export function analyzeDeepLinguistics(text: string): DeepLinguisticsReport {
  const sents = splitSentences(text).map((s) => s.trim()).filter(Boolean);
  const words = wordTokens(text);
  const lower = text.toLowerCase();

  // ---- SYNTAX ----
  const fragments: string[] = [];
  const runOns: string[] = [];
  const commaSplices: string[] = [];
  let totalClauses = 0;
  let passiveCount = 0;
  const mix = { simple: 0, compound: 0, complex: 0, compoundComplex: 0 };

  for (const s of sents) {
    const wc = wordTokens(s).length;
    const hasFiniteVerb = /\b(is|are|was|were|be|been|have|has|had|do|does|did|can|could|will|would|shall|should|may|might|must|[a-z]{3,}(?:ed|s|ing))\b/i.test(s);
    if (wc >= 3 && wc <= 7 && !hasFiniteVerb && !/[?!]$/.test(s)) fragments.push(s);

    const coord = (s.match(/,\s+(?:and|but|or|nor|for|so|yet)\s+/gi) ?? []).length + (s.match(/;\s+/g) ?? []).length;
    const sub = (s.match(/\b(because|although|though|while|whereas|since|unless|until|when|if|which|that|who)\b/gi) ?? []).length;
    totalClauses += 1 + coord + sub;

    if (coord > 0 && sub > 0) mix.compoundComplex++;
    else if (sub > 0) mix.complex++;
    else if (coord > 0) mix.compound++;
    else mix.simple++;

    if (wc > 38 && (coord + sub) >= 2) runOns.push(s);
    if (/,\s+(however|therefore|moreover|furthermore|consequently|nevertheless)\b/i.test(s)) {
      commaSplices.push(s);
    }
    if (/\b(is|are|was|were|been|being)\s+(?:\w+ly\s+)?[a-z]+(?:ed|en|wn|nt)\b/i.test(s)) {
      // Exclude adjectival participles used predicatively ("is interested", "was based on").
      const pm = s.match(/\b(is|are|was|were|been|being)\s+(?:\w+ly\s+)?([a-z]+(?:ed|en|wn|nt))\b/i);
      const part = (pm?.[2] ?? "").toLowerCase();
      if (!/^(based|interested|tired|excited|surprised|worried|concerned|married|related|located|situated|pleased|satisfied|involved|supposed|used|accustomed|destined|exposed|committed|dedicated|devoted|experienced|qualified|prepared|ready|inclined|opposed|restricted|limited|concerned)$/.test(part)) passiveCount++;
    }
  }

  const nominalizations = [...new Set((text.match(NOMINAL_RE) ?? []).map((w) => w.toLowerCase()))].slice(0, 14);

  // ---- PHONETICS & PROSODY ----
  let totalSyllables = 0;
  let mono = 0;
  let poly = 0;
  for (const w of words) {
    const sy = countSyllables(w);
    totalSyllables += sy;
    if (sy === 1) mono++;
    if (sy >= 3) poly++;
  }
  const letters = lower.replace(/[^a-z]/g, "");
  const liquids = (letters.match(/[lrmnwvy]/g) ?? []).length;
  const plosives = (letters.match(/[ptkbdg]/g) ?? []).length;
  const liquidSmoothness = liquids + plosives ? Math.round((liquids / (liquids + plosives)) * 100) : 50;
  const euphonyLabel =
    liquidSmoothness >= 58 ? "Fluid & resonant" : liquidSmoothness >= 46 ? "Balanced cadence" : "Crisp & percussive";

  const alliterations: AlliterationHit[] = [];
  for (let i = 0; i < words.length - 1; i++) {
    const a = words[i];
    const b = words[i + 1];
    if (a.length >= 4 && b.length >= 4 && !STOPWORDS.has(a) && !STOPWORDS.has(b) && a[0] === b[0] && /[bcdfghjklmnpqrstvwxz]/.test(a[0])) {
      alliterations.push({ phrase: `${a} ${b}`, sound: `/${a[0]}/` });
    }
  }

  const rhymes: RhymeHit[] = [];
  const endWords = sents.map((s) => {
    const t = wordTokens(s);
    return t[t.length - 1] ?? "";
  });
  for (let i = 0; i < endWords.length - 1; i++) {
    const a = endWords[i];
    const b = endWords[i + 1];
    if (a && b && a !== b && a.length >= 3 && b.length >= 3 && !STOPWORDS.has(a) && !STOPWORDS.has(b)) {
      const ka = rhymeKey(a);
      const kb = rhymeKey(b);
      if (ka && ka === kb && ka.length >= 2) {
        rhymes.push({ a, b, key: ka, kind: "end-rhyme" });
      }
    }
  }
  // Internal rhyme check within a sentence
  for (const s of sents.slice(0, 12)) {
    const t = wordTokens(s).filter((w) => w.length >= 4 && !STOPWORDS.has(w));
    const seen = new Map<string, string>();
    for (const w of t) {
      const k = rhymeKey(w);
      if (k.length < 3) continue;
      const prev = seen.get(k);
      if (prev && prev !== w && rhymes.length < 10) {
        rhymes.push({ a: prev, b: w, key: k, kind: "internal" });
      } else {
        seen.set(k, w);
      }
    }
  }

  const tongueTwisters: string[] = [];
  for (const s of sents) {
    if (/[a-z]{14,}/i.test(s) || /(tion\b.*){3,}/i.test(s)) tongueTwisters.push(s.slice(0, 90));
  }

  const cadenceArc = sents.map((s) => wordTokens(s).reduce((sum, w) => sum + countSyllables(w), 0));

  // ---- DISCOURSE ----
  const findConns = (bank: string[]) =>
    bank.filter((c) => new RegExp("\\b" + c.replace(/ /g, "\\s+") + "\\b", "i").test(lower));
  const connectors = {
    additive: findConns(ADDITIVE),
    adversative: findConns(ADVERSATIVE),
    causal: findConns(CAUSAL),
    temporal: findConns(TEMPORAL),
  };
  const totalConnTypes = Object.values(connectors).reduce((s, arr) => s + arr.length, 0);

  // Lexical chains across sentence positions
  const wordSents = new Map<string, number[]>();
  sents.forEach((s, idx) => {
    const uniq = new Set(wordTokens(s).filter((w) => !STOPWORDS.has(w) && w.length >= 5));
    for (const w of uniq) {
      const arr = wordSents.get(w) ?? [];
      arr.push(idx + 1);
      wordSents.set(w, arr);
    }
  });
  const lexicalChains = [...wordSents.entries()]
    .filter(([, arr]) => arr.length >= 2)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 8)
    .map(([word, arr]) => ({ word, count: arr.length, span: `S${arr[0]}–S${arr[arr.length - 1]}` }));

  const weakAnaphora: string[] = [];
  sents.forEach((s, i) => {
    if (i > 0 && /^(This|These|It|That)\s+(is|are|was|were|means|shows)\b/.test(s)) {
      weakAnaphora.push(`S${i + 1}: “${s.slice(0, 56)}…” — consider naming the noun after “${s.split(" ")[0]}”.`);
    }
  });

  const cohesionScore = Math.min(100, Math.round(35 + totalConnTypes * 7 + lexicalChains.length * 6 - weakAnaphora.length * 5));
  const arcDiagnosis =
    cohesionScore >= 75
      ? "Tight discourse thread: concepts carry forward cleanly with varied connectives."
      : cohesionScore >= 52
        ? "Moderate cohesion: add explicit causal or contrasting links between key claims."
        : "Loose discourse flow: sentences introduce new ideas without echoing prior anchor terms.";

  // ---- PRAGMATICS & SEMANTICS ----
  const interrogative = sents.filter((s) => s.trim().endsWith("?")).length;
  const directive = sents.filter((s) => /\b(should|must|need to|ought to|please|ensure|consider)\b/i.test(s)).length;
  const assertive = Math.max(0, sents.length - interrogative);
  const hedging = (text.match(HEDGE_RE) ?? []).length;
  const boosting = (text.match(BOOST_RE) ?? []).length;

  const vagueWords = VAGUE_TERMS.filter((v) => new RegExp("\\b" + v.replace(/ /g, "\\s+") + "\\b", "i").test(lower));
  const specificityScore = Math.max(15, Math.min(100, 92 - vagueWords.length * 6 + (text.match(/\b\d+(\.\d+)?%?\b/g) ?? []).length * 3));

  const absoluteClaims = sents.filter((s) =>
    /\b(proves?|always|never|undeniably|without (?:a )?doubt|guarantees?|impossible|everyone knows)\b/i.test(s),
  );

  let politenessPosture: PragmaticsReport["politenessPosture"] = "Balanced / Editorial";
  if (hedging > boosting + 2 && passiveCount >= 2) politenessPosture = "Formal / Institutional";
  else if (/\b(we|our|together|let us|collaborat)/i.test(lower)) politenessPosture = "Collaborative";
  else if (boosting >= hedging + 2 || directive >= 2) politenessPosture = "Direct / Assertive";
  else if (/\b(respectfully|humbly|kindly|may we|could perhaps)\b/i.test(lower)) politenessPosture = "Deferential";

  // ---- DIALECT VS LOCAL/CULTURAL LEXICON ----
  const dialectAndLocal: DialectHit[] = [];
  const seenLocal = new Set<string>();
  let britishCount = 0;
  let americanCount = 0;
  let localCount = 0;

  for (const w of words) {
    if (seenLocal.has(w)) continue;
    if (LOCAL_CULTURAL_LEXICON[w]) {
      seenLocal.add(w);
      localCount++;
      const entry = LOCAL_CULTURAL_LEXICON[w];
      dialectAndLocal.push({
        word: w,
        kind: "local",
        note: `${entry.region}: ${entry.meaning}`,
        alt: entry.formalAlt,
      });
    } else if (GB_TO_US[w]) {
      seenLocal.add(w);
      britishCount++;
      dialectAndLocal.push({ word: w, kind: "british", note: "Standard British spelling (en-GB)", alt: GB_TO_US[w] });
    } else if (US_TO_GB[w]) {
      seenLocal.add(w);
      americanCount++;
      dialectAndLocal.push({ word: w, kind: "american", note: "Standard American spelling (en-US)", alt: US_TO_GB[w] });
    }
  }

  let verdict = "Neutral international English";
  if (britishCount > 0 && americanCount > 0) verdict = `Mixed spelling (${britishCount} en-GB / ${americanCount} en-US) — standardise to one`;
  else if (britishCount > 0) verdict = `Consistent British English (${britishCount} marker${britishCount === 1 ? "" : "s"})`;
  else if (americanCount > 0) verdict = `Consistent American English (${americanCount} marker${americanCount === 1 ? "" : "s"})`;
  if (localCount > 0) verdict += ` · ${localCount} legitimate local/cultural term${localCount === 1 ? "" : "s"} preserved`;

  return {
    syntax: {
      clauseDensity: sents.length ? Math.round((totalClauses / sents.length) * 10) / 10 : 0,
      fragments,
      runOns,
      commaSplices,
      passiveCount,
      nominalizations,
      sentenceTypeMix: mix,
    },
    phonetics: {
      totalSyllables,
      avgSyllablesPerWord: words.length ? Math.round((totalSyllables / words.length) * 100) / 100 : 0,
      monosyllablePct: words.length ? Math.round((mono / words.length) * 100) : 0,
      polysyllablePct: words.length ? Math.round((poly / words.length) * 100) : 0,
      liquidSmoothness,
      euphonyLabel,
      alliterations: alliterations.slice(0, 8),
      rhymes: rhymes.slice(0, 8),
      tongueTwisters: tongueTwisters.slice(0, 4),
      cadenceArc,
    },
    discourse: {
      cohesionScore,
      connectors,
      lexicalChains,
      weakAnaphora: weakAnaphora.slice(0, 6),
      arcDiagnosis,
    },
    pragmatics: {
      speechActs: { assertive, interrogative, directive, hedging, boosting },
      politenessPosture,
      specificityScore,
      absoluteClaims: absoluteClaims.slice(0, 5),
      vagueWords,
    },
    dialectAndLocal,
    dialectConsistency: { britishCount, americanCount, localCount, verdict },
  };
}
