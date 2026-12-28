// ---------------------------------------------------------------------------
// SCRIPTA Voice Transforms — genuinely distinct writing voices.
//
// Every voice in the Editor ("Human", "Smooth", "Literary", "Technical",
// "Official", "Academic", "Journalistic", "Lyrical", "Concise", "Nigerian
// Acad.") must sound *different*, not the same rewrite with one or two word
// swaps. A voice therefore has three independent levers:
//
//   1. STRUCTURE  — how sentences are built and paced: split long sentences,
//                   join short ones with the voice's connective, reorder
//                   clauses, front a connective, or keep them as they are.
//   2. DICTION    — which words are chosen: a per-voice lexicon, register
//                   swaps, contractions/expansions, and per-voice phrase maps.
//   3. TEXTURE    — rhythm & punctuation: clause rhythm, asides, semicolons,
//                   em-dash pauses, fragments, alliteration-aware phrasing.
//
// The engine is deterministic (same input + voice + seed ⇒ same output) and
// preserves protected material (numbers, citations, quotations, acronyms) via
// the caller's masking. It never invents new facts: every change is a swap,
// a split, a join, a reorder, or a connective.
// ---------------------------------------------------------------------------

import { splitSentences, wordTokens } from "./analysis";
import { FILLERS, SYN_FORMAL, SYN_PLAIN, GB_TO_US, US_TO_GB, EXPANSIONS, CONTRACTIONS, MISSPELLINGS } from "./data";
import { collectSpelling } from "./spell";
import { PROPER_NOUNS } from "./dictionary";

// SYN_FORMAL minus entries that change meaning rather than register
// (problem→challenge, seem→prove, think→contend, about→approximately on
// quantities, way→approach in idioms). Register-only swaps are safe.
const SYN_FORMAL_UNSAFE = new Set([
  "problem", "problems", "seem", "seems", "think", "mean", "means",
  "about", "buy", "hard", "easy", "idea", "way", "ways",
  "change", "end", "start", "started", "so", "but", "also",
]);
const SYN_FORMAL_SAFE: Record<string, string[]> = Object.fromEntries(
  Object.entries(SYN_FORMAL).filter(([k]) => !SYN_FORMAL_UNSAFE.has(k)),
);

export type VoiceId =
  | "human" | "smooth" | "literary" | "technical" | "official"
  | "academic" | "journalistic" | "lyrical" | "concise" | "nigerian";

export interface VoiceSpec {
  id: VoiceId;
  label: string;
  /** One-line description of what the voice does to the prose. */
  hint: string;
  /** What the voice changes, shown in the voice bar tooltip. */
  transforms: string[];
  tone: string;
}

export const VOICE_SPECS: VoiceSpec[] = [
  { id: "human", label: "Human", hint: "Natural cadence: contractions, varied rhythm, plainer diction", tone: "#8a9a8f",
    transforms: ["Contractions", "Sentence-length variation", "Plain lexicon", "No stiff connectors"] },
  { id: "smooth", label: "Smooth", hint: "Flow: long flowing clauses joined with light connectors, filler trimmed", tone: "#7a8ba0",
    transforms: ["Join short sentences", "Light connectors", "Trim filler", "Balanced synonyms"] },
  { id: "literary", label: "Literary", hint: "Texture: stronger verbs, sensory imagery, longer breathing sentences", tone: "#9a7ab0",
    transforms: ["Stronger verbs", "Sensory diction", "Longer cadence", "Joined rhythm"] },
  { id: "technical", label: "Technical", hint: "Precision: active-voice, exact terms, short declarative steps", tone: "#5a9aae",
    transforms: ["Expand contractions", "Exact terminology", "Short declarative steps", "No flourishes"] },
  { id: "official", label: "Official", hint: "Institutional register: shall-forms, formal connectives, explicit subjects", tone: "#b08a4a",
    transforms: ["Shall / must forms", "Formal connectives", "Full forms", "Unambiguous phrasing"] },
  { id: "academic", label: "Academic", hint: "Scholarly register: hedged claims, formal lexicon, qualified statements", tone: "#4f9a7a",
    transforms: ["Formal lexicon", "Hedging", "Full forms", "Measured connectives"] },
  { id: "journalistic", label: "Journalistic", hint: "Newsroom pacing: punchy leads, active verbs, tight sentences", tone: "#c07a4a",
    transforms: ["Short lead sentences", "Active voice", "Plain newsroom verbs", "No padding"] },
  { id: "lyrical", label: "Lyrical", hint: "Musical flow: soften diction, add imagery, let sounds breathe", tone: "#c05a5a",
    transforms: ["Softened verbs", "Imagery", "Breathing cadence", "Rhythmic variation"] },
  { id: "concise", label: "Concise", hint: "Tightest cut: strip filler, merge redundancy, no wasted words", tone: "#5a9a6a",
    transforms: ["Strip filler", "Cut redundancy", "Tighter sentences", "Contractions"] },
  { id: "nigerian", label: "Nigerian Acad.", hint: "West African academic register: British base, respectful connectors", tone: "#a08a5a",
    transforms: ["British spellings", "Respectful connectors", "Formal address", "Measured hedging"] },
];

export const VOICE_BY_ID: Record<VoiceId, VoiceSpec> = Object.fromEntries(
  VOICE_SPECS.map((v) => [v.id, v]),
) as Record<VoiceId, VoiceSpec>;

// ---------------------------------------------------------------------------
// Per-voice lexicon. Keys are lower-case words; values are replacement lists
// (the seed picks among options). A voice lexicon is applied in addition to
// the base register swaps, so each voice has its own vocabulary fingerprint.
// ---------------------------------------------------------------------------

const HUMAN: Record<string, string[]> = {
  utilize: ["use"], utilise: ["use"], commence: ["start"], terminate: ["end"],
  endeavour: ["try"], endeavor: ["try"], demonstrate: ["show"], subsequently: ["then"],
  additionally: ["also"], consequently: ["so"], nonetheless: ["still"], moreover: ["also"],
  furthermore: ["also"], prior: ["earlier"], numerous: ["many"], obtain: ["get"],
  purchase: ["buy"], sufficient: ["enough"], approximately: ["about"], nevertheless: ["still"],
  regarding: ["about"], concerning: ["about"], facilitate: ["help"], require: ["need"],
  assist: ["help"], attempt: ["try"], indicate: ["show"], inquire: ["ask"],
  however: ["but"], therefore: ["so"], thus: ["so"], hence: ["so"],
};
const SMOOTH: Record<string, string[]> = {
  nevertheless: ["even so", "that said"], meanwhile: ["at the same time"],
  subsequently: ["later", "after that"], nonetheless: ["all the same"],
  "on the other hand": ["by contrast", "on the flip side"], consequently: ["as a result"],
  additionally: ["on top of that"], thus: ["as a consequence"], hence: ["for that reason"],
  furthermore: ["moreover"], although: ["while"], because: ["since"],
};
const LITERARY: Record<string, string[]> = {
  walked: ["wandered", "drifted"], walk: ["wander", "drift"], looked: ["gazed", "considered"],
  look: ["gaze", "study"], said: ["murmured", "remarked"], big: ["vast", "towering"],
  small: ["slender", "faint"], old: ["weathered", "ancient"], good: ["fine", "remarkable"],
  bad: ["grim", "wretched"], saw: ["caught sight of"], see: ["behold"],
  quiet: ["hushed", "still"], light: ["glow", "gleam"], dark: ["shadowed", "dusk"],
  rain: ["the silver rain"], sky: ["the open sky"], house: ["the old house"],
  voice: ["murmur", "voice"], night: ["the dark hour"], morning: ["first light"],
  evening: ["dusk"], wind: ["a low wind"], water: ["the dark water"],
  beautiful: ["luminous", "striking"], think: ["reflect"], feel: ["sense"],
  very: ["deeply", "utterly"], really: ["truly"], start: ["begin"],
};
const TECHNICAL: Record<string, string[]> = {
  about: ["regarding"], roughly: ["approximately"], lots: ["many"], many: ["multiple"],
  "a lot of": ["numerous"], thing: ["component"], things: ["components"],
  use: ["employ", "use"], uses: ["employs", "uses"], using: ["employing"],
  helps: ["assists"], help: ["assist"], get: ["obtain"], gets: ["obtains"],
  fix: ["resolve", "correct"], fixes: ["resolves"], check: ["verify", "validate"],
  look: ["inspect", "examine"], find: ["identify"], found: ["identified"],
  need: ["require"], needs: ["requires"], show: ["demonstrate", "indicate"],
  shows: ["demonstrates"], "set up": ["configure", "establish"], "carry out": ["execute"],
  "make sure": ["ensure", "verify"], try: ["attempt", "test"], improve: ["optimise", "refine"],
  so: ["hence"], but: ["however"], also: ["additionally"], because: ["since"],
  start: ["initialise", "begin"], end: ["terminate"], change: ["modify"],
  "in order to": ["to"], "a number of": ["several"],
};
const OFFICIAL: Record<string, string[]> = {
  should: ["shall", "must"], must: ["shall"], agree: ["consent"], agreeing: ["consenting"],
  agreed: ["consented"], "want to": ["intend to"], "need to": ["shall"], think: ["consider"],
  maybe: ["should"], perhaps: ["where appropriate"], nowadays: ["currently"],
  "a lot of": ["a substantial number of"], "lots of": ["a substantial number of"],
  "due to the fact that": ["whereas"], "in order to": ["in order to"],
  "at this point in time": ["at the present time"], now: ["currently"],
  can: ["may"], but: ["however"], so: ["therefore"],
  "kind of": ["a form of"], get: ["obtain"], give: ["provide"], make: ["effect"],
  "talk about": ["address"], "find out": ["ascertain"], shows: ["demonstrates"],
};
const ACADEMIC: Record<string, string[]> = {
  shows: ["demonstrates", "indicates"], show: ["demonstrate", "indicate"],
  proves: ["suggests", "indicates"], prove: ["suggest"], clearly: ["notably"],
  obviously: ["evidently"], always: ["generally"], never: ["rarely"],
  big: ["substantial", "considerable"], huge: ["extensive"], small: ["limited"],
  think: ["contend", "argue"], believe: ["maintain", "posit"], say: ["state", "observe"],
  says: ["states", "observes"], said: ["stated", "observed"], get: ["obtain"],
  got: ["obtained"], "a lot": ["considerable"], lots: ["numerous"], thing: ["element"],
  things: ["elements"], stuff: ["material"], right: ["appropriate"], wrong: ["inaccurate"],
  "look at": ["examine"], look: ["examine"], check: ["assess"], "look into": ["investigate"],
  find: ["identify", "determine"], finds: ["identifies", "determines"], found: ["identified", "determined"],
  about: ["approximately", "regarding"], because: ["since", "as"], but: ["however", "yet"],
  so: ["therefore", "thus"], also: ["moreover", "furthermore"], now: ["currently"],
  use: ["employ", "utilise"], uses: ["employs"], used: ["employed"], using: ["employing"],
  "in order to": ["to"], "a number of": ["several"], "lots of": ["numerous"],
  "kind of": ["a type of"], "sort of": ["a form of"], maybe: ["perhaps"],
  makes: ["renders", "produces"], make: ["render", "produce"], helps: ["facilitates"],
  help: ["facilitate"], very: ["markedly", "notably"],
  argues: ["contends", "maintains"], argue: ["contend", "maintain"], argued: ["contended"],
  argues2: ["asserts"], thinks: ["considers", "holds"], think2: ["consider"],
  good: ["favourable", "salutary"], bad: ["detrimental", "adverse"],
  important: ["significant", "salient"], clear: ["evident", "apparent"],
  main: ["principal", "primary"], change: ["modification"], changes: ["modifications"],
  problem: ["issue", "difficulty"], problems: ["issues", "difficulties"],
  hard: ["difficult"], easy: ["straightforward"], many: ["numerous", "a considerable number of"],
  result: ["outcome"], results: ["outcomes", "findings"],
  study: ["investigation", "enquiry"], seems: ["appears"], seem: ["appear"],
  spend: ["expend"], spent: ["expended"], spent2: ["spent"],
  quickly: ["rapidly"], slow: ["gradual"], big2: ["substantial"],
  need: ["require"], needs: ["requires"], needed: ["required"],
};
const JOURNALISTIC: Record<string, string[]> = {
  said: ["said", "told"], stated: ["said"], "in order to": ["to"], "due to the fact that": ["because"],
  "at this point in time": ["now"], "in the event that": ["if"], "prior to": ["before"],
  "subsequent to": ["after"], "a number of": ["several"], "a lot of": ["many"],
  "in the wake of": ["after"], "at the end of the day": ["in the end"], "in terms of": ["on"],
  "it is important to note that": [""], "it should be noted that": [""], "in conclusion": ["finally"],
  demonstrate: ["show"], demonstrates: ["shows"], indicate: ["show"], indicates: ["shows"],
  approximately: ["about"], commence: ["start"], commenced: ["started"], obtain: ["get"],
  obtained: ["got"], assistance: ["help"], utilise: ["use"], utilised: ["used"],
  however: ["but"], therefore: ["so"], additionally: ["also"], furthermore: ["also"],
  nevertheless: ["still"], consequently: ["so"], regarding: ["on"], concerning: ["on"],
  sufficient: ["enough"], numerous: ["many"], purchase: ["buy"], attempt: ["try"],
  // Plain newsroom verbs — active, short, concrete.
  shows: ["shows"], argues: ["says"], argue: ["say"], argued: ["said"],
  contend: ["say"], contends: ["says"], maintains: ["says"],
  very: [""], really: [""], quite: [""], rather: [""], slightly: [""],
  extremely: [""], extraordinarily: [""], considerably: [""],
  big: ["huge"], large: ["big"], small: ["little"],
  quickly: ["fast"], rapidly: ["fast"], swiftly: ["fast"],
  important: ["key"], significant: ["key"], crucial: ["key"],
  start: ["begin"], started: ["began"], began: ["started"],
  change: ["shift"], changes: ["shifts"], changed: ["shifted"],
  problem: ["issue"], problems: ["issues"], idea: ["plan"], ideas: ["plans"],
  "in addition": ["also"],
  because: ["as"], since: ["as"], due: ["from"],
  understand: ["see"], understands: ["sees"],
  research: ["work"], researchers: ["scientists"],
  "with regard to": ["on"], "with respect to": ["on"],
};
const LYRICAL: Record<string, string[]> = {
  walked: ["wandered", "drifted"], walk: ["wander", "drift"], looked: ["lingered", "gazed"],
  look: ["linger", "gaze"], quiet: ["hushed"], light: ["glow", "soft light"],
  sky: ["heavens", "open sky"], morning: ["daybreak"], evening: ["dusk"],
  rain: ["silver rain"], voice: ["murmur"], wind: ["breath of wind"],
  water: ["still water"], night: ["dark hour"], tree: ["tree"],
  beautiful: ["luminous"], sad: ["wistful"], happy: ["radiant"], cold: ["crisp"],
  warm: ["amber"], slow: ["unhurried"], fast: ["swift"], old: ["timeworn"],
  silence: ["stillness"], sound: ["echo"], sun: ["sunlight"], moon: ["pale moon"],
  stars: ["stars"], sea: ["tidal water"], river: ["winding river"],
  very: ["so"], really: ["truly"], saw: ["caught sight of"], see: ["behold"],
  think: ["remember"], feel: ["sense"], said: ["whispered"], big: ["towering"],
};
const CONCISE: Record<string, string[]> = {
  "in order to": ["to"], "due to the fact that": ["because"], "in the event that": ["if"],
  "at this point in time": ["now"], "a large number of": ["many"], "a number of": ["several"],
  "in spite of the fact that": ["although"], "for the purpose of": ["to"], "with regard to": ["about"],
  "in terms of": ["on"], "it is important to note that": [""], "it should be noted that": [""],
  "the fact that": ["that"], "whether or not": ["whether"], "each and every": ["every"],
  "first and foremost": ["first"], "in the near future": ["soon"], "at the present time": ["now"],
  "a lot of": ["many"], "lots of": ["many"], "kind of": [""], "sort of": [""],
  "is able to": ["can"], "are able to": ["can"], "in conclusion": ["finally"],
  "as a matter of fact": ["in fact"], "on a daily basis": ["daily"], "at all times": ["always"],
  "in the majority of cases": ["usually"], "has the ability to": ["can"], "make use of": ["use"],
  "give consideration to": ["consider"], "come to an end": ["end"], "in the process of": [""],
  "make a decision": ["decide"], "take into consideration": ["consider"], "in addition": ["also"],
  "therefore": ["so"], "however": ["but"], "approximately": ["about"], "numerous": ["many"],
  "sufficient": ["enough"], "additional": ["more"], "commence": ["start"], "terminate": ["end"],
  "utilize": ["use"], "basic": ["plain"], "currently": ["now"], "presently": ["now"],
  "subsequently": ["then"], "prior to": ["before"], demonstrate: ["show"],
  obtain: ["get"], regarding: ["about"], concerning: ["about"], possess: ["have"],
  "perhaps": ["maybe"], "several": ["some"], "individuals": ["people"], "individual": ["person"],
};
const NIGERIAN: Record<string, string[]> = {
  color: ["colour"], behavior: ["behaviour"], labor: ["labour"], center: ["centre"],
  organize: ["organise"], realize: ["realise"], recognize: ["recognise"],
  analyze: ["analyse"], defense: ["defence"], offense: ["offence"],
  favor: ["favour"], neighbor: ["neighbour"], program: ["programme"], meter: ["metre"],
  // West African academic register: respectful address + formal framing
  "you": ["one"], "your": ["one's"], "we need to": ["we must"], "i think": ["one may argue"],
  "i believe": ["this study contends"], "obviously": ["clearly"], "a lot of": ["a considerable number of"],
  "people": ["individuals"], "nowadays": ["presently"], "get": ["obtain"],
  "show": ["demonstrate"], "shows": ["demonstrates"], "find out": ["ascertain"],
  "so": ["therefore"], "but": ["however"], "also": ["moreover"],
};

const VOICE_LEXICON: Record<VoiceId, Record<string, string[]>> = {
  human: HUMAN, smooth: SMOOTH, literary: LITERARY, technical: TECHNICAL,
  official: OFFICIAL, academic: ACADEMIC, journalistic: JOURNALISTIC,
  lyrical: LYRICAL, concise: CONCISE, nigerian: NIGERIAN,
};

// ---------------------------------------------------------------------------
// Structural transforms — each voice has its own pacing rules.
// ---------------------------------------------------------------------------

/** Connective bank for joining short sentences per voice. */
const JOIN_WORDS: Record<VoiceId, string[]> = {
  human: ["and", "but", "so"], smooth: ["and", "while", "as well as"],
  literary: [", and", ", while", ", as"], technical: ["and"], official: ["and", "whereas"],
  academic: ["and", "while"], journalistic: ["and", "but"], lyrical: [", and", ", while"],
  concise: ["and"], nigerian: ["and", "while"],
};

/** A long sentence can be split into shorter beat sentences for these voices.
 *  Thresholds differ per voice so the same paragraph yields different pacing:
 *  Journalistic chops early; Literary/Lyrical breathe longer. */
const SPLIT_AT_LONG: Partial<Record<VoiceId, number>> = {
  human: 18, journalistic: 12, concise: 15, technical: 18, official: 22,
  academic: 30, smooth: 34, literary: 20, lyrical: 20, nigerian: 22,
};

/** Voices that prefer to merge two short sentences into one flowing sentence. */
const JOIN_BELOW: Partial<Record<VoiceId, number>> = {
  smooth: 26, literary: 20, lyrical: 20, academic: 18, human: 16, nigerian: 18,
};

/** Voices that turn a comma+conjunction into a semicolon (more formal flow). */
const SEMICOLON_VOICES: VoiceId[] = ["smooth", "academic", "official", "nigerian"];

/** Sentence openers that count as connectives (used for opener-variety control). */
const CONNECTIVE_OPENERS = new Set([
  "however", "moreover", "furthermore", "therefore", "thus", "hence",
  "consequently", "nevertheless", "nonetheless", "additionally", "meanwhile",
  "accordingly", "likewise", "similarly", "conversely", "indeed", "notably",
  "significantly", "also", "still", "yet", "so", "but",
]);

/** Front a connective to open a sentence for these voices (with options). */
const FRONT_CONNECTIVE: Partial<Record<VoiceId, string[]>> = {
  academic: ["Furthermore,", "In addition,", "Notably,", "More broadly,"],
  official: ["Accordingly,", "In this respect,", "It follows that", "For this reason,"],
  smooth: ["That said,", "Even so,", "In practice,", "At the same time,"],
  nigerian: ["It is noteworthy that", "In this regard,", "Significantly,", "In this connection,"],
  literary: ["Quietly,", "In time,", "And yet,", "Somewhere between the lines,"],
  lyrical: ["Softly,", "In the hush,", "Slowly,", "In the space of it,"],
  journalistic: ["Still,", "Yet", "In short,", "By and large,"],
};

/** Words a voice tends to drop as padding. */
const VOICE_FILLERS: Partial<Record<VoiceId, string[]>> = {
  concise: ["very", "really", "just", "actually", "basically", "essentially", "quite", "in fact", "at all", "kind of", "sort of"],
  journalistic: ["very", "really", "actually", "basically", "literally", "obviously", "essentially"],
  technical: ["very", "really", "obviously", "basically", "essentially"],
  human: ["basically", "essentially", "actually", "literally", "obviously", "very"],
  smooth: ["basically", "essentially", "literally", "actually"],
  official: ["basically", "essentially", "pretty", "really", "basically"],
  academic: ["basically", "essentially", "obviously", "really"],
  nigerian: ["basically", "essentially", "obviously", "literally"],
};

/** Contractions or expansions per voice. */
const USE_CONTRACTIONS: Partial<Record<VoiceId, boolean>> = {
  human: true, concise: true, journalistic: true,
};
const USE_EXPANSIONS: Partial<Record<VoiceId, boolean>> = {
  technical: true, official: true, academic: true, nigerian: true, smooth: true,
};

/** Punctuation texture per voice. */
const VOICE_PUNCTUATION: Partial<Record<VoiceId, { emDash: boolean; semicolon: boolean; asides: boolean }>> = {
  smooth: { emDash: false, semicolon: true, asides: false },
  literary: { emDash: true, semicolon: true, asides: true },
  lyrical: { emDash: true, semicolon: false, asides: true },
  academic: { emDash: false, semicolon: true, asides: false },
  technical: { emDash: false, semicolon: false, asides: false },
  official: { emDash: false, semicolon: true, asides: false },
  nigerian: { emDash: false, semicolon: true, asides: false },
  human: { emDash: false, semicolon: false, asides: true },
  concise: { emDash: false, semicolon: false, asides: false },
  journalistic: { emDash: true, semicolon: false, asides: false },
};

/** Hedging insertions for academic / nigerian voices. */
const HEDGE_LEAD: Partial<Record<VoiceId, string[]>> = {
  academic: ["It is suggested that", "The evidence indicates that", "It appears that", "Notably,"],
  nigerian: ["It may be said that", "It is worth noting that", "One may observe that"],
};

// ---------------------------------------------------------------------------
// Low-level helpers
// ---------------------------------------------------------------------------

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const lower = (s: string) => (s ? s[0].toLowerCase() + s.slice(1) : s);
const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
const wordCount = (s: string) => (s.match(/[A-Za-z0-9À-ÿ'’-]+/g) ?? []).length;

/** Apply a voice lexicon: longest keys first, case-preserving. */
function swapVoiceLexicon(sentence: string, bank: Record<string, string[]>, seed: number): string {
  let out = sentence;
  const keys = Object.keys(bank).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    const opts = bank[k];
    const re = new RegExp("\\b" + k.replace(/ /g, "\\s+") + "\\b", "gi");
    out = out.replace(re, (match: string, offset: number) => {
      const pick = opts[(seed + Math.floor(offset / 11)) % opts.length];
      if (!pick) return match;
      // "find X confusing/difficult" is an object-complement construction, not
      // the verb "find" as "locate/identify": "students identify confusing" is
      // wrong. Skip the swap when the next word is an adjective/participle.
      if (/^(find|finds|found)$/i.test(k) && /^\s+[a-z]+ing\b|^\s+(difficult|hard|easy|useful|important|clear|confusing|helpful|true|false|appropriate|necessary|possible|impossible|surprising|interesting|essential)\b/i.test(out.slice(offset + match.length))) {
        return match;
      }
      // A "but" inside a "not X but Y" contrast is part of the construction, not
      // a discourse connective: swapping it to "however"/"yet" breaks the pair
      // ("…is not whether machines can write, however what writing is for…").
      if (/^(but|yet|however),?$/i.test(pick) && /\bnot\b[^.!?]*$/i.test(out.slice(Math.max(0, offset - 60), offset))) {
        return match;
      }
      // Never turn two different connectives into the same replacement
      // ("Furthermore, … Moreover, …" → "Also, … also, …"), and never
      // introduce a connective the sentence already contains.
      if (/^(also|moreover|furthermore|however|therefore|but|yet|so|then|still),?$/i.test(pick)) {
        // Discourse connectives only work at a clause/sentence head: swapping
        // "has also examined" → "has moreover examined" is not English.
        const beforeCtx = out.slice(0, offset).replace(/\s+$/, "");
        if (beforeCtx !== "" && !/[,;:]$/.test(beforeCtx) && !/\.$/.test(beforeCtx)) {
          // Mid-clause: allow only the light ones ("so", "but", "yet", "then", "still")
          // where they read naturally; block heavy connectors.
          if (/^(moreover|furthermore|however|therefore|also),?$/i.test(pick)) return match;
        }
        const head = pick.replace(/,/, "").toLowerCase();
        const rest = (out.slice(0, offset) + out.slice(offset + match.length)).toLowerCase();
        if (new RegExp("\\b" + head + "\\b").test(rest)) {
          // Try another option in the bank before giving up.
          const alt = opts.find((o) => {
            const h = o.replace(/,/, "").toLowerCase();
            return h !== head && !new RegExp("\\b" + h + "\\b").test(rest);
          });
          if (!alt) return match;
          return /^[A-Z]/.test(match) ? cap(alt) : alt;
        }
      }
      return /^[A-Z]/.test(match) ? cap(pick) : pick;
    });
  }
  return out;
}

/** Apply a word map (word→word) case-preserving. */
function applyWordMap(sentence: string, map: Record<string, string>): string {
  let out = sentence;
  for (const [k, v] of Object.entries(map).sort((a, b) => b[0].length - a[0].length)) {
    out = out.replace(new RegExp("\\b" + escRe(k) + "\\b", "gi"), (m) =>
      /^[A-Z]/.test(m) ? cap(v) : v);
  }
  return out;
}

function applyPairs(text: string, pairs: [RegExp, string][]): string {
  let out = text;
  for (const [re, rep] of pairs) out = out.replace(re, rep);
  return out;
}

/** Remove per-voice padding words (sentence-start capital preserved). */
function stripVoiceFillers(sentence: string, words: string[]): string {
  let out = sentence;
  for (const w of words) {
    const re = new RegExp("\\b" + escRe(w) + "\\b\\s*", "gi");
    out = out.replace(re, "");
  }
  out = out.replace(/\s{2,}/g, " ").replace(/\s+([,.;:!?])/g, "$1").replace(/^[\s,]+/, "").trim();
  return cap(out);
}

/** Remove generic AI-sounding filler phrases safely: only whole-phrase removals
 *  that leave a grammatical sentence, and never strip a phrase that is the
 *  subject of the sentence ("In order to understand why" → "To understand why",
 *  not "understand why"). */
function trimFillers(sentence: string): string {
  let out = sentence;
  // "In order to X" is a purpose clause, not padding — swap it for the concise
  // equivalent "To X" instead of deleting the clause head.
  out = out.replace(/\bin order to\b/gi, (m) => (/^I/.test(m) ? "To" : "to"));
  for (const f of FILLERS) {
    if (/^in order to$/i.test(f)) continue;
    out = out.replace(new RegExp("\\b" + escRe(f).replace(/ /g, "\\s+") + "\\b\\s*,?\\s*", "gi"), "");
  }
  return out.replace(/\s{2,}/g, " ").replace(/^[\s,]+/, "").replace(/\s+([,.;:!?])/g, "$1").trim();
}

/** Split a long sentence at the strongest internal boundary near the middle.
 *  Never splits inside a coordinate list ("ban, restrict, or tolerate") — that
 *  produces the fragment "Restrict, or tolerate…".
 *  `prefer` shifts the split point: journalistic cuts early (lead first),
 *  literary/lyrical cut late (keep the rhythm flowing). */
function splitSentence(sentence: string, maxWords: number, prefer: "early" | "mid" | "late" = "mid"): string[] {
  const words = sentence.split(/\s+/);
  if (words.length <= maxWords) return [sentence];
  const low = sentence.toLowerCase();
  const inList = (idx: number) => {
    const after = sentence.slice(idx + 1, idx + 40);
    return /^\s*(?:or|and|nor)\b/i.test(after);
  };
  const targets = [", and ", ", but ", ", which ", ", while ", "; ", " because ", " although ", ", so ", " and then "];
  let best = -1;
  for (const t of targets) {
    const idx = low.indexOf(t);
    if (idx > 18 && idx < sentence.length - 18) { best = idx; break; }
  }
  if (best === -1) {
    for (const m of low.matchAll(/[,;]\s+(?=(?:which|who|that|when|while|whereas|although|because|since|if|unless|after|before|once)\b)/g)) {
      const idx = m.index ?? -1;
      if (idx > 18 && idx < sentence.length - 18) { best = idx; break; }
    }
  }
  // No comma before a "that"-clause: split right before the relative clause. A
  // relative clause promoted to a sentence needs its object pronoun, so only
  // split when the object is already an explicit pronoun ("…that they had").
  if (best === -1) {
    for (const m of low.matchAll(/\s+that\s+(?=(?:they|we|he|she|it|there)\s+(?:had|have|were|was|are|is)\b)/g)) {
      const idx = m.index ?? -1;
      if (idx > 24 && idx < sentence.length - 24) { best = idx; break; }
    }
  }
  if (best === -1) {
    const commas = [...low.matchAll(/, /g)]
      .map((m) => m.index ?? -1)
      .filter((i) => i > 24 && i < sentence.length - 24 && !inList(i));
    if (commas.length) {
      const zone = prefer === "early" ? 0.32 : prefer === "late" ? 0.68 : 0.5;
      commas.sort((a, b) => Math.abs(a / sentence.length - zone) - Math.abs(b / sentence.length - zone));
      // Try candidates in order until one yields a grammatical split.
      for (const c of commas) {
        const before = sentence.slice(0, c).trim();
        const after = sentence.slice(c).replace(/^[\s,;]+/, "").replace(/^(and|but|which|while)\s+/i, "");
        const verbEnd = /\b(ban|restrict|tolerate|allow|adjust|analyse|analyze|define|identify|consider|include|remove|change|make|take|give|use|uses)$/i.test(before);
        if (verbEnd || !after || cap(after).length < 14) continue;
        if (/^[a-z]/.test(after) && !after.includes(" ")) continue;
        // Never promote a dependent clause to a sentence: a wh-clause
        // ("…, but what writing is for") or a subordinator ("…, whether …")
        // cannot stand alone.
        if (/^(what|whether|if|how|why|when|where|which|who|whom|whose|that|because|since|although|though|while|unless|until|as|than)\b/i.test(after)) continue;
        // A prepositional phrase is not a sentence ("…score, with no draft history").
        if (/^(with|without|for|from|by|in|on|at|to|into|upon|under|over|between|among|through|despite|including|such|like|as well as)\b/i.test(after)) continue;
        // A list comma inside a coordinated pair is not a clause boundary.
        if (/\b(not|rather|both|either|neither|between|from|whether)$/i.test(before)) continue;
        // Don't split after a participle that governs the following phrase
        // ("…consisted solely of a detector score, with no draft history").
        if (/\b(including|such as|like|namely|i\.e\.|e\.g\.)$/i.test(before)) continue;
        // The clause before the split must be able to stand alone: it needs a
        // finite verb. "The result, in most faculties" has none — splitting
        // there yields the fragment "The result, in most faculties."
        if (!hasFiniteVerb(before)) continue;
        // A subordinating opener ("When …, institutions moved") cannot stand alone as
        // a sentence. Detect it even after a fronted discourse marker
        // ("Put simply, when …").
        const head = before.replace(/^(?:put simply|honestly|in truth|the thing is|softly|slowly|in the hush|quietly|in time|and yet|all the while|even so|that said|even so|in practice|at the same time|still|yet|in short|by and large|it is instructive to note that|it is noteworthy that|significantly|in this regard|in this connection|in this respect|accordingly|for this reason|in addition|more broadly|notably),?\s+/i, "");
        if (/^(when|while|although|though|because|since|if|unless|until|after|before|whereas|as soon as|once|despite|in spite of)\b/i.test(head)) {
          continue;
        }
        return [before.replace(/[,;]$/, "") + ".", cap(after)];
      }
    }
  }
  if (best === -1) return [sentence];
  const before = sentence.slice(0, best).trim();
  const after = sentence.slice(best).replace(/^[\s,;]+/, "").replace(/^(and|but|which|while)\s+/i, "");
  if (/\b(ban|restrict|tolerate|allow|adjust|analyse|analyze|define|identify|consider|include|remove|change|make|take|give)$/i.test(before)) return [sentence];
  if (!after) return [sentence];
  // Same dependent-clause guard as the comma-candidate path: a wh-clause
  // ("…, but what writing is for") cannot stand as a sentence.
  if (/^(what|whether|if|how|why|when|where|which|who|whom|whose|that|because|since|although|though|while|unless|until|as|than)\b/i.test(after)) return [sentence];
  if (/^(with|without|for|from|by|in|on|at|to|into|upon|under|over|between|among|through|despite|including|such|like)\b/i.test(after)) return [sentence];
  if (/\b(not|rather|both|either|neither|between|from)$/i.test(before)) return [sentence];
  if (!hasFiniteVerb(before)) return [sentence];
  // The first sentence must not be a dependent clause ("When …, institutions moved").
  const head2 = before.replace(/^(?:put simply|honestly|in truth|the thing is|softly|slowly|in the hush|quietly|in time|and yet|all the while|even so|that said|in practice|at the same time|still|yet|in short|by and large|it is instructive to note that|it is noteworthy that|significantly|in this regard|in this connection|in this respect|accordingly|for this reason|in addition|more broadly|notably|across most contexts|taken together|on balance),?\s+/i, "");
  if (/^(when|while|although|though|because|since|if|unless|until|after|before|whereas|as soon as|once|despite|in spite of)\b/i.test(head2)) return [sentence];
  const first = before.replace(/[,;]$/, "") + ".";
  const second = cap(after);
  if (second.length < 14) return [sentence];
  return [first, second];
}

/** Does this clause contain a finite verb (so it can stand as a sentence)?
 *  Auxiliaries + a curated common-verb list + unambiguous -ed past tenses.
 *  Deliberately NOT a bare `-s` match: "faculties" ends in -es but is a noun. */
const FINITE_VERBS = new Set((
  "is are was were am be been being has have had do does did can could will would shall should may might must " +
  "become becomes became begin begins began show shows showed remain remains remained " +
  "argue argues argued find finds found give gives gave take takes took make makes made " +
  "seem seems seemed need needs needed want wants wanted consider considers considered " +
  "include includes included contain contains contained provide provides provided allow allows allowed require requires required " +
  "help helps helped suggest suggests suggested indicate indicates indicated report reports reported examine examines examined " +
  "develop develops developed produce produces produced create creates created offer offers offered increase increases increased " +
  "occur occurs occurred lead leads led follow follows followed move moves moved " +
  "hold holds held face faces faced affect affects affected reduce reduces reduced improve improves improved " +
  "mean means meant matter matters mattered depend depends depended rely relies relied tend tends tended " +
  "appear appears appeared exist exists existed lack lacks lacked fail fails failed pass passes passed " +
  "keep keeps kept know knows knew think thinks thought say says said tell tells told get gets got " +
  "go goes went come comes came see sees saw look looks looked feel feels felt put puts set sets " +
  "rise rises rose fall falls fell grow grows grew bring brings brought sit sits sat stand stands stood " +
  "lose loses lost pay pays paid meet meets met run runs ran write writes wrote read reads " +
  "allow allows allowed encourage encourages encouraged enable enables enabled support supports supported " +
  "recognise recognises recognised recognize recognizes recognized analyse analyses analysed analyze analyzes analyzed " +
  "reflect reflects reflected reveal reveals revealed highlight highlights highlighted emphasise emphasises emphasised " +
  "emphasize emphasizes emphasized address addresses addressed explore explores explored review reviews reviewed " +
  "assess assesses assessed evaluate evaluates evaluated compare compares compared describe describes described " +
  "define defines defined identify identifies identified determine determines determined establish establishes established"
).split(/\s+/));
function hasFiniteVerb(clause: string): boolean {
  const words = clause.toLowerCase().match(/[a-z']+/g) ?? [];
  for (const w of words) {
    if (FINITE_VERBS.has(w)) return true;
    // Unambiguous past-tense -ed (skip common adjectives/participles like "based",
    // "interested", "related", "limited").
    if (w.length > 4 && w.endsWith("ed") && !/^(based|interested|related|limited|located|situated|pleased|satisfied|involved|supposed|used|accustomed|exposed|dedicated|devoted|experienced|qualified|prepared|inclined|opposed|restricted|tired|excited|surprised|worried|concerned|married|ready)$/.test(w)) {
      return true;
    }
  }
  return false;
}

/** Join two short sentences with a connective, lower-casing the second's head. */
function joinSentences(a: string, b: string, connective: string): string {
  const aCore = a.replace(/[.!?]\s*$/, "");
  const bCore = lower(b.replace(/^[\s,]+/, ""));
  // Multi-word connectives that take a comma ("as well as", "and", "so") read
  // better after a comma; a single "and"/"but" may run on directly.
  const needsComma = /,(?:\s|$)/.test(connective) || /\bas well as\b/i.test(connective);
  const conn = connective.replace(/^,\s*/, "");
  return aCore + (needsComma ? ", " : " ") + conn + " " + bCore;
}

/** Reorder "X, but Y." → "Y, but X." for variety (meaning-preserving). */
function reorderClause(sentence: string, seed: number): string {
  const m = sentence.match(/^([^.!?]+?)\s*,\s+(and|but|so|while|although|because|yet)\s+(.+?)([.!?])\s*$/);
  if (!m) return sentence;
  if ((seed % 2) !== 0) return sentence; // alternate so rhythm stays natural
  const [, a, conj, b, end] = m;
  // Don't reorder when the first clause opens with a discourse marker — moving
  // "Honestly, …" into the middle produces "…, and honestly, a student…".
  if (/^(honestly|in truth|put simply|the thing is|however|moreover|furthermore|therefore|thus|hence|nevertheless|additionally|meanwhile|accordingly|notably|significantly|still|yet|so|but|and)\b/i.test(a.trim())) return sentence;
  // Don't reorder a "not X but Y" contrast: "is not whether …, but what …" would
  // become "What …, but this paper argues that … is not whether …" (garbled).
  if (/\bnot\s+(?:whether|that|only|just|merely)\b/i.test(a)) return sentence;
  // Don't reorder when the second clause is a dependent wh-clause ("but what …").
  if (/^(what|whether|if|how|why|when|where|which|who|whom|whose|that|because|since|although|though|while|unless|until)\b/i.test(b.trim())) return sentence;
  // Both clauses must be reasonably long; otherwise the reorder is just noise.
  if (wordCount(a) < 4 || wordCount(b) < 4) return sentence;
  return cap(b) + ", " + conj + " " + lower(a.trim()) + end;
}

/** Front a connective only when the sentence does not already open with one. */
const ALREADY_FRONTED = /^(however|moreover|furthermore|therefore|thus|hence|consequently|nevertheless|nonetheless|additionally|meanwhile|accordingly|likewise|similarly|conversely|indeed|notably|in (?:addition|contrast|conclusion|short|practice|this)|on the other hand|as a result|for (?:example|instance)|specifically|that said|still|yet|but|and|so|by and large|quietly|softly|slowly|it follows|it is|in time|at the same time|even so|in this respect|in this regard|in this connection|somewhere|significantly|accordingly|still)/i;

function frontConnective(sentence: string, options: string[], seed: number): string {
  if (ALREADY_FRONTED.test(sentence)) return sentence;
  if (wordCount(sentence) < 5) return sentence; // don't pad tiny clauses
  // Do not stack a connective in front of a subordinate-clause opener: it
  // produces "It follows that when large models…" or "Furthermore, although…".
  if (/^(when|while|although|though|because|since|if|unless|until|after|before|whereas|whether|as soon as|despite|in spite of)\b/i.test(sentence)) return sentence;
  const conn = options[(seed + sentence.length) % options.length];
  return conn + " " + lower(sentence);
}

/** Apply punctuation texture: em-dash pause, semicolon turns, aside. */
function texture(sentence: string, spec: { emDash: boolean; semicolon: boolean; asides: boolean }, seed: number): string {
  let out = sentence;
  if (spec.emDash) {
    // A parenthetical clause introduced by "which"/", and" can take a pair of dashes.
    out = out.replace(/,\s+(which|who)\s+/i, (m) => " — " + m.trim().split(/\s+/)[1] + " ");
  } else {
    // No em dashes: replace them with a comma or a colon.
    out = out.replace(/\s*—\s*/g, ", ");
  }
  if (spec.semicolon && seed % 3 === 0) {
    // Only convert a "however" that opens a NEW clause, not the "but" inside a
    // "not X but Y" contrast ("…not whether … but what …").
    if (!/\bnot\b[^.!?]*\bbut\b/i.test(out)) {
      out = out.replace(/,\s+(however|therefore|moreover|furthermore|consequently|nevertheless)\b/i, "; $1");
    }
  }
  return out;
}

/** Headline/short-sentence variants for journalistic pacing. */
function tightenLead(sentence: string): string {
  let out = sentence;
  // Cut "there is/are" openers: "There are many reasons" → "Many reasons exist".
  out = out.replace(/^There (?:is|are)\s+([^,.]+?),?\s+(?:that|which)\s+/i, "$1 that ");
  // Cut weak "it is ... that" clefts.
  out = out.replace(/^It is\s+([a-z]+)\s+that\s+/i, (_m, adj) => cap(adj) + "ly, ");
  return out;
}

// ---------------------------------------------------------------------------
// The main per-sentence voice transform
// ---------------------------------------------------------------------------

export interface VoiceContext {
  voice: VoiceId;
  seed: number;
  dialect: "british" | "american";
  /** Suppress sentence-opening adverbial beats (used when a sentence will be
   *  joined onto the previous one, where a leading "In the quiet of it," would
   *  land mid-sentence). */
  noBeat?: boolean;
}

export function transformSentence(sentence: string, ctx: VoiceContext): string {
  const { voice, dialect } = ctx;
  let s = sentence.trim();
  if (!s) return s;
  const seed = ctx.seed;

  // 1) Diction: register bank first (formal/plain), then the voice's own map.
  //    Technical is deliberately NOT fed the academic formal bank: its own
  //    lexicon is already exact, and feeding SYN_FORMAL would blur it into
  //    Academic ("demonstrate", "indicate").
  //    SYN_FORMAL is applied via a meaning-safe subset: it must not swap words
  //    like "problem"→"challenge" (a different claim) or "seem"→"prove"
  //    (a different stance).
  if (voice === "academic" || voice === "official" || voice === "nigerian") {
    s = swapVoiceLexicon(s, SYN_FORMAL_SAFE, seed);
  } else if (voice === "human" || voice === "concise" || voice === "journalistic") {
    s = swapVoiceLexicon(s, SYN_PLAIN, seed);
  }
  s = swapVoiceLexicon(s, VOICE_LEXICON[voice], seed);

  // 2) Voice-specific word/register maps.
  if (voice === "nigerian" || voice === "official") s = applyWordMap(s, US_TO_GB);
  if (dialect === "american") s = applyWordMap(s, GB_TO_US);
  else if (dialect === "british" && (voice === "official" || voice === "academic" || voice === "nigerian")) s = applyWordMap(s, US_TO_GB);

  // 3) Fillers / padding.
  if (VOICE_FILLERS[voice]) s = stripVoiceFillers(s, VOICE_FILLERS[voice]!);
  if (voice === "concise" || voice === "smooth" || voice === "journalistic" || voice === "human") s = trimFillers(s);

  // 4) Contractions / expansions.
  if (USE_CONTRACTIONS[voice]) s = applyPairs(s, CONTRACTIONS);
  if (USE_EXPANSIONS[voice]) s = applyPairs(s, EXPANSIONS);
  if (voice === "technical" || voice === "official" || voice === "academic" || voice === "nigerian") {
    // Hard formal voices never use contractions.
    s = applyPairs(s, EXPANSIONS);
  }

  // 5) Voice-specific structural moves.
  if (voice === "journalistic") s = tightenLead(s);
  if (voice === "official") s = s.replace(/\bshould\b/gi, "shall").replace(/\bmust\b/gi, "shall");
  if (voice === "academic" && wordCount(s) >= 8 && (seed % 3 === 0)) {
    s = applyPairs(s, [[/\bclearly\b/gi, "notably"], [/\bproves\b/gi, "suggests"], [/\bprove\b/gi, "suggest"]]);
  }
  // Technical strips narrative connectives and soft hedges: it reads like a spec.
  // Modals (may, might, could) are NOT dropped — they carry meaning.
  if (voice === "technical") {
    s = s.replace(/\b(furthermore|moreover|however|nevertheless|therefore|thus|hence|indeed|notably|consequently|additionally)\s*,?\s*/gi, "");
    s = s.replace(/\b(perhaps|possibly|arguably|relatively|fairly|quite|rather|somewhat)\s+/gi, "");
    // Technical prose prefers nominal actors: "a student who is flagged" → "flagged students" is riskier; instead it cuts the "there is/are" and "it is" openers.
    s = s.replace(/^It is (clear|evident|necessary|important) that\s+/i, "");
    s = s.replace(/^There (is|are)\s+/i, "");
    s = cap(s.replace(/^[\s,]+/, ""));
  }
  // Journalistic: drop the complementizer "that" after speech/thought verbs
  // ("shows that X" → "shows X"), and cut expletive openers.
  if (voice === "journalistic") {
    s = s.replace(/\b(said|says|showed|shows|found|finds|reported|reports|claimed|claims|argued|argues|noted|notes|believed|believes)\s+that\s+/gi, "$1 ");
    s = s.replace(/^(?:It is|There is|There are)\s+/i, "");
    s = cap(s);
  }
  // Official: impersonal, obligation-first constructions. "should"→"shall" was
  // applied above; also "people"→"persons" and "be able to"→"may".
  if (voice === "official") {
    s = s.replace(/\bpeople\b/gi, "persons").replace(/\bbe able to\b/gi, "may").replace(/\bneed to\b/gi, "shall").replace(/\bin order to\b/gi, (m) => (/^I/.test(m) ? "To" : "to"));
    s = s.replace(/\bwe\b/gi, "the institution").replace(/\bour\b/gi, "the institution's");
    // Impersonal institution-first framing (always-on).
    if (!ctx.noBeat && wordCount(s) >= 8 && seed % 2 === 0) {
      s = "It is provided that " + lower(s);
    }
    s = cap(s);
  }
  // Nigerian academic: respectful, forward-looking framing ("it is expected that",
  // "scholars have observed that"), and never contractions.
  if (voice === "nigerian") {
    s = s.replace(/\bwe\b/gi, "one").replace(/\bI think\b/gi, "One may contend").replace(/\bi think\b/gi, "one may contend");
    // West-African academic markers: "this paper" → "this study", "there is" →
    // "there exists", "shows" → "demonstrates". Always-on so the voice is distinct.
    s = s.replace(/\bthis paper\b/gi, "this study");
    s = s.replace(/\bthere is\b/gi, "there exists").replace(/\bthere are\b/gi, "there exist");
    s = s.replace(/\bshows\b/gi, "demonstrates");
    // A respectful framing lead where the sentence makes a claim.
    if (!ctx.noBeat && seed % 2 === 0 && wordCount(s) >= 8 && !/^(when|while|although|though|because|since|if|unless|until|after|before|whereas|as soon as|once|despite|in spite of)\b/i.test(s)) {
      s = (seed % 4 === 0 ? "It is instructive to note that " : "It is noteworthy that ") + lower(s);
    }
  }
  // Smooth: long, flowing, balanced clauses; softens and connects without
  // changing register. It eases in rather than starting abruptly.
  if (voice === "smooth") {
    // Prefer a connective at the start where the sentence begins with a bare
    // subject + verb. Smooth eases in on every other beat, not just on a lucky seed.
    if (wordCount(s) >= 8 && !ALREADY_FRONTED.test(s) && !/^(when|while|although|though|because|since|if|unless|until|after|before|whereas|as soon as|once|despite|in spite of)\b/i.test(s)) {
      const soft = ["Across most contexts, ", "Taken together, ", "On balance, ", "In practice, "];
      if ((seed + s.length) % 2 === 0) s = soft[(seed + s.length) % soft.length] + lower(s);
    }
  }
  // Human: conversational, personal, contractions, a little looser rhythm.
  // Human does NOT compress aggressively — it keeps the writer's texture.
  if (voice === "human") {
    s = s.replace(/\bone\b/gi, "you");
    s = s.replace(/\bIn order to\b/g, "To").replace(/\bin order to\b/g, "to");
    // Light conversational turns.
    if (seed % 3 === 0) s = s.replace(/\bHowever,?\s+/i, "But ").replace(/\bTherefore,?\s+/i, "So ").replace(/\bMoreover,?\s+/i, "And ");
    if (seed % 4 === 0 && wordCount(s) >= 9 && !/[.]/.test(s.slice(0, -1))) {
      const turn = ["Honestly, ", "In truth, ", "Put simply, ", "The thing is, "];
      if (!ALREADY_FRONTED.test(s) && !/^\w+[^,]*,\s+(and|but|so)\b/i.test(s)) s = turn[(seed + s.length) % turn.length] + lower(s);
    }
  }
  // Concise: tightest cut — no contractions (they add characters), no filler,
  // no hedge, collapse "that"-clauses, drop redundant leading prepositions.
  if (voice === "concise") {
    s = applyPairs(s, EXPANSIONS);
    s = s.replace(/\bthat\s+(?=(?:is|are|was|were|has|have|had|can|could|will|would|should|may|might)\b)/gi, "");
    s = s.replace(/\b(very|really|just|actually|basically|essentially|quite|rather|somewhat|fairly|literally|obviously|clearly)\s+/gi, "");
    s = s.replace(/\b(and|but)\s+so\s+/gi, "so ");
    s = s.replace(/\bat this point in time\b/gi, "now");
    // Trim redundant "the last": general, meaning-safe. Do NOT drop "in" before
    // a date/place ("in late 2022", "in most faculties") — that breaks grammar.
    s = s.replace(/\bthe last (\w+)\b/gi, "$1");
    s = s.replace(/\bof policies that\b/gi, "of policies");
    s = cap(s.replace(/^[\s,]+/, ""));
    s = s.replace(/\s{2,}/g, " ").replace(/\s+([,.;:!?])/g, "$1");
  }
  if (voice === "human" && (seed % 2 === 0)) s = reorderClause(s, seed);
  if (voice === "literary" || voice === "lyrical") {
    if (seed % 2 === 0) s = reorderClause(s, seed);
  }
  // Literary / lyrical add a sensory opening beat on longer sentences.
  if (!ctx.noBeat && (voice === "literary" || voice === "lyrical") && wordCount(s) >= 9 && seed % 3 === 0) {
    const beat = voice === "literary"
      ? ["By then, ", "In the quiet of it, ", "All the while, ", "Even so, "]
      : ["Softly, ", "In the hush, ", "Slowly, ", "Somewhere in that light, "];
    const picked = beat[(seed + s.length) % beat.length];
    if (!ALREADY_FRONTED.test(s)) s = picked + lower(s);
  }

  // 6) Texture (punctuation).
  const tex = VOICE_PUNCTUATION[voice];
  if (tex) s = texture(s, tex, seed);

  // 7) Rhythmic opening move for structured voices.
  const front = FRONT_CONNECTIVE[voice];
  if (!ctx.noBeat && front && seed % 4 === 0 && wordCount(s) >= 7) s = frontConnective(s, front, seed);

  // 8) Hedging lead for academic/nigerian on opinionated assertions.
  if (!ctx.noBeat && (voice === "academic" || voice === "nigerian") && seed % 5 === 0 && /^(proves|shows|clearly|it is clear)\b/i.test(s)) {
    const hedge = HEDGE_LEAD[voice]!;
    s = hedge[seed % hedge.length] + " " + lower(s);
  }

  // 9) Cleanup: repeated adjacent word ("the the") and discourse connectives a
  //    lexicon pass may have duplicated. These come from the source text, not
  //    the voice, but a voice rewrite should not leave them in.
  s = s.replace(/\b(the|a|an|of|to|in|is|was|and|or|for|with|that|this|it)\s+\1\b/gi, (m) => m.split(/\s+/)[0]);
  s = dedupeConnectives(s);
  // Article agreement after a lexicon swap: "a issue" → "an issue", "a outcome" → "an outcome".
  s = s.replace(/\ba\s+([aeiou]\w*)/gi, (m, w) => {
    if (/^(university|universities|union|unique|unit|united|useful|user|usual|europe|one|once)\b/i.test(w)) return m;
    return (/^A/.test(m) ? "An " : "an ") + w;
  });
  s = s.replace(/\ban\s+([bcdfghjklmnpqrstvwxyz]\w*)/gi, (m, w) => {
    if (/^(hour|honest|honou?r|heir)\b/i.test(w)) return m;
    return (/^A/.test(m) ? "A " : "a ") + w;
  });

  return s.replace(/\s{2,}/g, " ").replace(/\s+([,.;:!?])/g, "$1").trim();
}

/** Remove a repeated discourse connective within one sentence. */
const CONNECTIVE_WORDS = ["however", "moreover", "furthermore", "therefore", "thus", "hence", "consequently", "nevertheless", "nonetheless", "additionally", "meanwhile", "accordingly", "likewise", "similarly", "conversely", "indeed", "notably", "significantly"];
function dedupeConnectives(s: string): string {
  let out = s;
  const seen = new Set<string>();
  for (const c of CONNECTIVE_WORDS) {
    const re = new RegExp("\\b" + c + "\\b", "gi");
    const matches = [...out.matchAll(re)];
    if (matches.length < 2) continue;
    // Keep the first occurrence; remove later copies (and their comma).
    let n = 0;
    out = out.replace(new RegExp("(?:\\s*,\\s*)?\\b" + c + "\\b,?\\s*", "gi"), (m) => {
      n++;
      return n === 1 ? m : "";
    });
    void seen;
  }
  return cap(out.replace(/^[\s,]+/, "").replace(/\s{2,}/g, " ").replace(/\s+([,.;:!?])/g, "$1"));
}

// ---------------------------------------------------------------------------
// Document-level voice transform: runs sentence-level transforms and applies
// the voice's pacing rules across sentences (split / join / merge).
// ---------------------------------------------------------------------------

export interface VoicePreview {
  voice: VoiceId;
  changes: { index: number; before: string; after: string }[];
  stats: { sentences: number; changed: number; avgWords: number; avgWordsAfter: number };
}

/** Rewrite a block of text (one paragraph, or a whole document body) in a voice. */
export function rewriteInVoice(text: string, voice: VoiceId, seed = 1, dialect: "british" | "american" = "british"): string {
  // Repair known misspellings first so a voice rewrite never carries them.
  const sentences = splitSentences(repairTypos(text, dialect));
  if (!sentences.length) return text;

  const splitAt = SPLIT_AT_LONG[voice];
  const joinBelow = JOIN_BELOW[voice];
  const joinWords = JOIN_WORDS[voice];
  const out: string[] = [];
  // Track sentence openers so no voice repeats the same connective twice in a row
  // ("Also, … Also, …"), which is what made the voices read identically.
  const usedOpeners = new Set<string>();
  const openerOf = (s: string) => (s.match(/^([A-Za-z]+)/)?.[1] ?? "").toLowerCase();

  for (let i = 0; i < sentences.length; i++) {
    let current = transformSentence(sentences[i], { voice, seed: seed + i, dialect });

    // Openers carry the voice's rhythm, so vary them: if a sentence opens with a
    // connective already used, drop the connective rather than repeat it.
    const open = openerOf(current);
    if (CONNECTIVE_OPENERS.has(open) && usedOpeners.has(open)) {
      const stripped = current.replace(/^[A-Za-z]+,\s*/, "");
      if (stripped.split(/\s+/).length >= 3) {
        current = stripped;
        current = cap(current);
      }
    }
    usedOpeners.add(openerOf(current));

    let consumed = false;

    // Split overly long sentences for pacing-first voices.
    if (splitAt && wordCount(current) > splitAt) {
      const prefer = voice === "journalistic" ? "early" : (voice === "literary" || voice === "lyrical") ? "late" : "mid";
      const parts = splitSentence(current, splitAt, prefer);
      if (parts.length > 1) {
        for (const p of parts) out.push(p);
        continue;
      }
    }

    // Journalistic also breaks semicolon chains into separate beats — newsroom
    // style keeps one idea per sentence.
    if (voice === "journalistic" && /;/.test(current)) {
      const parts = current.split(/;\s+/).map((p) => cap(p.trim())).filter((p) => p.length > 8);
      if (parts.length > 1) {
        for (const p of parts) out.push(/[.!?]$/.test(p) ? p : p + ".");
        continue;
      }
    }

    // Join short sentences with the voice's connective for flowing voices.
    if (joinBelow && wordCount(current) < joinBelow && i + 1 < sentences.length) {
      // The next sentence is being absorbed mid-paragraph, so it must not carry a
      // sentence-opening adverbial beat ("…prediction, as in the quiet of it, …").
      const nextRaw = transformSentence(sentences[i + 1], { voice, seed: seed + i + 1, dialect, noBeat: true });
      if (wordCount(nextRaw) < 18 && !/[?!]$/.test(current)) {
        const conn = joinWords[(seed + i) % joinWords.length];
        // Don't join across a connective that already opens the next sentence.
        if (!/^(however|moreover|furthermore|therefore|thus|hence|but|and|so|also|still|yet|that said|even so|in (?:addition|practice|short|this)|notably|significantly|accordingly|on the other hand|by and large)\b/i.test(nextRaw)) {
          current = joinSentences(current, nextRaw, conn);
          consumed = true;
        }
      }
    }
    if (consumed) i++;

    // Formal-flow voices turn a comma + conjunction at a clause boundary into a
    // semicolon rather than starting a new sentence with "and".
    // Never rewrites a "not X but Y" contrast (a semicolon would break it).
    if (SEMICOLON_VOICES.includes(voice) && !/\bnot\b/i.test(current)) {
      current = current.replace(/,\s+(and|but)\s+/i, (m) => (m.includes("and") ? "; " : "; however, "));
    }

    out.push(current);
  }

  let textOut = out.join(" ");
  textOut = textOut.replace(/\s{2,}/g, " ").replace(/\s+([,.;:!?])/g, "$1");
  return textOut;
}

/** Rewrite a whole document, preserving the paragraph skeleton and references.
 *  Voices that read best in break-up paragraphs (journalistic, human) get a
 *  paragraph split when a block runs long; argumentative voices (academic,
 *  official, nigerian) keep the paragraph intact. */
export function rewriteDocumentInVoice(doc: string, voice: VoiceId, seed = 1, dialect: "british" | "american" = "british"): string {
  const refIdx = doc.search(/^References\s*$/m);
  const body = refIdx === -1 ? doc : doc.slice(0, refIdx).trimEnd();
  const refs = refIdx === -1 ? "" : doc.slice(refIdx);
  const paras = body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const BREAK_VOICES: VoiceId[] = ["journalistic", "human", "concise"];
  const rewritten = paras.map((p, i) => {
    const out = rewriteInVoice(p, voice, seed + i * 13, dialect);
    if (BREAK_VOICES.includes(voice) && wordCount(out) > 75) {
      const sents = splitSentences(out);
      if (sents.length >= 4) {
        const mid = Math.ceil(sents.length / 2);
        return sents.slice(0, mid).join(" ") + "\n\n" + sents.slice(mid).join(" ");
      }
    }
    return out;
  });
  const shaped = rewritten.join("\n\n");
  return refs ? shaped + "\n\n" + refs : shaped;
}

/** Build a per-sentence preview of what a voice does, for the UI diff. */
export function previewVoice(text: string, voice: VoiceId, seed = 1, dialect: "british" | "american" = "british"): VoicePreview {
  const sentences = splitSentences(text);
  const changes: VoicePreview["changes"] = [];
  let totalAfter = 0;
  for (let i = 0; i < sentences.length; i++) {
    const after = transformSentence(sentences[i], { voice, seed: seed + i, dialect });
    totalAfter += wordCount(after);
    if (norm(after) !== norm(sentences[i])) {
      changes.push({ index: i, before: sentences[i], after });
    }
  }
  const totalBefore = sentences.reduce((n, s) => n + wordCount(s), 0);
  return {
    voice,
    changes,
    stats: {
      sentences: sentences.length,
      changed: changes.length,
      avgWords: sentences.length ? Math.round((totalBefore / sentences.length) * 10) / 10 : 0,
      avgWordsAfter: sentences.length ? Math.round((totalAfter / sentences.length) * 10) / 10 : 0,
    },
  };
}

/** Fix spelling/typos the same way the editor does before a voice rewrite. */
export function repairTypos(text: string, dialect: "british" | "american" = "british"): string {
  const hits = collectSpelling(text, [], PROPER_NOUNS, (w) => MISSPELLINGS[w], new Set<number>(), dialect);
  let out = text;
  for (const h of hits) {
    if (h.category !== "typo" || !h.replacement || h.confidence < 0.7) continue;
    const re = new RegExp("\\b" + escRe(h.match) + "\\b", "i");
    out = out.replace(re, h.replacement);
  }
  return out;
}

// Convenience: measure how "different" two prose samples are (used by tests/UI).
export function voiceDistance(a: string, b: string): number {
  const ta = new Set(wordTokens(a));
  const tb = new Set(wordTokens(b));
  if (!ta.size && !tb.size) return 0;
  let inter = 0;
  for (const t of ta) if (tb.has(t)) inter++;
  return 1 - inter / (ta.size + tb.size - inter);
}
