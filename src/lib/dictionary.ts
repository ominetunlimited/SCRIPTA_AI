// Dictionary, proper-noun awareness and contextual synonym resources.
// Works fully offline; online mode is labelled as such in the UI.

export const PROPER_NOUNS = new Set([
  // Nigerian and African personal names
  "achebe", "soyinka", "emecheta", "adichie", "chimamanda", "ngozi", "okonkwo",
  "adeyemi", "okoro", "chukwu", "eze", "obi", "emeka", "funke", "tayo", "yetunde",
  "zainab", "bello", "abubakar", "danladi", "ibrahim", "amina", "chioma", "ade",
  "falana", "kuti", "azikiwe", "awolowo", "balewa", "gowon", "anikulapo",
  "mandela", "nkrumah", "lumumba", "sankara", "kenyatta", "nyerere", "tutu",
  "achebe's", "wole", "ben", "okri", "nozi",
  // Places
  "lagos", "abuja", "kano", "ibadan", "enugu", "jos", "benin", "accra", "nairobi",
  "addis", "ababa", "sahara", "sahel", "niger", "volta", "zambezi", "kilimanjaro",
  // Peoples, languages, cultural terms
  "igbo", "yoruba", "hausa", "fulani", "ewe", "twi", "swahili", "amharic", "zulu",
  "xhosa", "ubuntu", "naira", "cedi", "shilling", "oriki", "griot", "juju",
  // Institutions
  "unesco", "unicef", "who", "oecd", "imf", "ecowas", "oau", "au", "nhis", "nuc",
]);

export interface WordSense { sense: string; alts: string[] }

const SENSES: Record<string, WordSense[]> = {
  bank: [
    { sense: "financial institution", alts: ["lending institution", "financial house", "deposit bank"] },
    { sense: "river edge", alts: ["riverbank", "shore", "bankside"] },
    { sense: "reserve or repository", alts: ["reserve", "repository", "store"] },
  ],
  run: [
    { sense: "operate or manage", alts: ["operate", "manage", "direct"] },
    { sense: "move quickly", alts: ["sprint", "dash", "race"] },
    { sense: "a sequence or stretch", alts: ["stretch", "spell", "streak"] },
  ],
  table: [
    { sense: "data arrangement", alts: ["matrix", "grid", "tabulation"] },
    { sense: "furniture", alts: ["desk", "counter", "worktop"] },
  ],
  court: [
    { sense: "tribunal", alts: ["tribunal", "bench", "judiciary"] },
    { sense: "playing area", alts: ["pitch", "arena", "court"] },
  ],
  light: [
    { sense: "illumination", alts: ["illumination", "radiance", "glow"] },
    { sense: "not heavy", alts: ["weightless", "airy", "featherweight"] },
  ],
  sharp: [
    { sense: "keen-edged", alts: ["keen", "edged", "pointed"] },
    { sense: "abrupt or sudden", alts: ["abrupt", "sudden", "steep"] },
  ],
};

const BASE: Record<string, { def: string; example: string }> = {
  paradigm: { def: "A typical pattern or model of something; a framework of assumptions.", example: "The study challenges the prevailing paradigm of detection." },
  heuristic: { def: "A practical method that is not guaranteed to be optimal but is sufficient for reaching a goal.", example: "A simple heuristic flags sentences over forty words." },
  stylometry: { def: "The statistical analysis of writing style, often used to compare authorship.", example: "Stylometry measures sentence rhythm and vocabulary habits." },
  corpus: { def: "A structured collection of texts used for analysis.", example: "The phrase appears across the reference corpus." },
  salient: { def: "Most noticeable or important.", example: "The salient point is that scores are estimates." },
  mitigate: { def: "To make less severe or painful.", example: "Version history mitigates the risk of silent edits." },
  exacerbate: { def: "To make a problem worse.", example: "Heavy-handed autocorrect can exacerbate writer anxiety." },
  nuance: { def: "A subtle difference in meaning or expression.", example: "The engine preserves nuance rather than flattening it." },
  pragmatic: { def: "Dealing with things sensibly and realistically.", example: "A pragmatic policy treats scores as one input among several." },
  empirical: { def: "Based on observation or experience rather than theory.", example: "Empirical tests compare detector output against known authorship." },
  ambiguous: { def: "Open to more than one interpretation.", example: "An ambiguous pronoun forces the reader to guess." },
  concise: { def: "Giving information clearly in few words.", example: "Concise prose respects the reader's time." },
  coherent: { def: "Logical and consistent.", example: "Each paragraph should advance one coherent idea." },
  tentative: { def: "Not certain or fixed; provisional.", example: "The conclusion remains tentative pending replication." },
  robust: { def: "Strong and healthy; able to withstand adverse conditions.", example: "A robust argument anticipates counterexamples." },
  leverage: { def: "To use something to maximum advantage (often flagged as corporate filler).", example: "The platform uses local models rather than cloud calls." },
};

export function lookupLocal(word: string): { def: string; example: string } | null {
  return BASE[word.toLowerCase()] ?? null;
}

export function sensesOf(word: string): WordSense[] | null {
  return SENSES[word.toLowerCase()] ?? null;
}

export const PHRASE_ALTS: Record<string, string[]> = {
  "due to the fact that": ["because", "since", "as"],
  "in order to": ["to"],
  "at this point in time": ["now", "currently", "today"],
  "in the event that": ["if"],
  "with regard to": ["about", "concerning", "on"],
  "in spite of": ["despite"],
  "prior to": ["before"],
  "subsequent to": ["after"],
  "in the near future": ["soon"],
  "has the ability to": ["can"],
  "have the ability to": ["can"],
  "make a decision": ["decide"],
  "take into consideration": ["consider"],
  "a large number of": ["many", "numerous"],
  "a majority of": ["most"],
  "in conclusion": ["overall", "in sum"],
  "it is worth noting that": ["notably,", "in particular,"],
};

export const ANTONYMS: Record<string, string[]> = {
  clear: ["unclear", "obscure"], strong: ["weak", "feeble"], rise: ["fall", "drop"],
  accept: ["reject", "decline"], simple: ["complex", "intricate"], fast: ["slow"],
  human: ["machine"], written: ["spoken"], formal: ["informal"], expand: ["condense"],
  preserve: ["alter"], certain: ["uncertain", "doubtful"], natural: ["artificial"],
  accurate: ["inaccurate"], careful: ["careless"], open: ["closed"], allow: ["forbid"],
};

export function wordForms(word: string): string[] {
  const w = word.toLowerCase();
  const out: string[] = [];
  if (/(tion|sion)$/.test(w)) out.push(w.replace(/(tion|sion)$/, "se"), w.replace(/(tion|sion)$/, "tive"));
  if (/ly$/.test(w) && w.length > 4) out.push(w.slice(0, -2));
  if (/ness$/.test(w)) out.push(w.slice(0, -4), w.slice(0, -4) + "ly");
  if (/ing$/.test(w) && w.length > 5) out.push(w.slice(0, -3), w.slice(0, -3) + "ed");
  if (/ive$/.test(w)) out.push(w.slice(0, -3) + "ion");
  if (/ment$/.test(w)) out.push(w.slice(0, -4));
  if (/able$/.test(w)) out.push(w.slice(0, -4) + "e", w.slice(0, -4) + "ation");
  if (/ise$/.test(w) && !out.length) out.push(w.slice(0, -3) + "isation");
  if (/ize$/.test(w) && !out.length) out.push(w.slice(0, -3) + "ization");
  return [...new Set(out.filter((x) => x.length > 2 && /^[a-z]+$/.test(x)))].slice(0, 4);
}

// Contextual ranking: prefer senses whose example co-occurs with document keywords.
export function contextualAlts(word: string, contextText: string): WordSense[] {
  const senses = sensesOf(word);
  if (!senses) return [];
  const ctx = contextText.toLowerCase();
  return [...senses].sort((a, b) => score(b) - score(a));
  function score(s: WordSense): number {
    return s.alts.reduce((n, alt) => n + (ctx.includes(alt.split(" ")[0]) ? 1 : 0), 0)
      + s.sense.split(" ").reduce((n, w) => n + (ctx.includes(w) && w.length > 4 ? 1 : 0), 0);
  }
}
