// SCRIPTA lexical & linguistic resource inventory (mirrors /data/licenses/).
// Every bundled dataset records source, licence, and redistribution terms so no
// incompatible-licensed resource is ever silently shipped (§5).

export interface ResourceRecord {
  id: string;
  layer: string;
  source: string;
  licence: string;
  url: string;
  obtained: string;
  transformation: string;
  redistribution: string;
}

export const LEXICAL_RESOURCES: ResourceRecord[] = [
  {
    id: "scripta-core-en",
    layer: "CORE_ENGLISH + COMMON_BASE",
    source: "Original SCRIPTA curation of high-frequency English lemmas",
    licence: "Original work — SCRIPTA",
    url: "",
    obtained: "2026",
    transformation: "Frequency-ranked common lemmas; word lists of common words carry no copyright",
    redistribution: "Unrestricted",
  },
  {
    id: "scripta-en-gb",
    layer: "EN_GB",
    source: "British spelling/usage forms (colour, organisation, analyse, centre, licence…)",
    licence: "Original curation — fact/spelling data, not copyrightable",
    url: "",
    obtained: "2026",
    transformation: "Lemma list only, no proprietary rule text",
    redistribution: "Unrestricted",
  },
  {
    id: "scripta-en-us",
    layer: "EN_US",
    source: "American spelling/usage forms (color, organization, analyze, center, license…)",
    licence: "Original curation — fact/spelling data, not copyrightable",
    url: "",
    obtained: "2026",
    transformation: "Lemma list only, no proprietary rule text",
    redistribution: "Unrestricted",
  },
  {
    id: "scripta-domain",
    layer: "DOMAIN + NAMES",
    source: "Technical, legal, academic + Nigerian/African local vocabulary & place names",
    licence: "Original curation — factual terms and proper nouns",
    url: "",
    obtained: "2026",
    transformation: "Term list; proper nouns are facts, not copyrightable",
    redistribution: "Unrestricted",
  },
];

// Extension points for reputable open datasets (§4). These are NOT bundled in
// this build; each records the licence that would govern it if integrated.
export const INTEGRATION_CANDIDATES: ResourceRecord[] = [
  { id: "scowl", layer: "CORE (expansion)", source: "SCOWL word lists (Kevin Atkinson)", licence: "MIT-style, permissive", url: "http://wordlist.aspell.net/", obtained: "—", transformation: "Would expand CORE_ENGLISH with frequency-banded inflections", redistribution: "Permitted with attribution" },
  { id: "hunspell-en-gb", layer: "EN_GB morphology", source: "Hunspell en_GB (Marco A.G.Pinto)", licence: "LGPL/MPL", url: "https://github.com/en-wl/wordlist", obtained: "—", transformation: "Affix-based morphology for British inflections", redistribution: "Allowed under LGPL/MPL terms" },
  { id: "hunspell-en-us", layer: "EN_US morphology", source: "Hunspell en_US", licence: "LGPL/GPL/MPL tri-licence", url: "https://hunspell.github.io/", obtained: "—", transformation: "Affix-based morphology for American inflections", redistribution: "Allowed under chosen licence" },
  { id: "wordnet", layer: "SEMANTICS (synonym/antonym ranking)", source: "Princeton WordNet 3.0", licence: "WordNet License (permissive)", url: "https://wordnet.princeton.edu/", obtained: "—", transformation: "Sense-keyed synonym/antonym graphs for contextual ranking", redistribution: "Permitted with attribution" },
  { id: "languagetool", layer: "GRAMMAR rules (inspiration only)", source: "LanguageTool open rules", licence: "LGPL — studied, not copied", url: "https://languagetool.org/", obtained: "—", transformation: "SCRIPTA rules are an independent implementation; no proprietary (e.g. Grammarly) rules are used", redistribution: "N/A — independent implementation" },
];
