// SCRIPTA Linguistic Resource Manifest (§8).
// Every external or derived linguistic resource is recorded here with its
// provenance. The health dashboard renders these records live, and runtime
// checksums are computed against the actually bundled data — never claimed.

export interface LinguisticResource {
  id: string;
  name: string;
  source: string;
  url: string;
  version: string;
  license: string;
  obtained: string;
  checksum: "runtime" | string;
  purpose: string;
  redistributionAllowed: boolean;
  integrationMode: "bundled" | "bundled-subset" | "reference-architecture" | "extension-point";
  notes: string;
}

export const LINGUISTIC_RESOURCES: LinguisticResource[] = [
  {
    id: "scowl",
    name: "SCOWL",
    source: "Kevin Atkinson — SCOWL (Spell Checker Oriented Word Lists)",
    url: "https://github.com/en-US-hunspell/scowl",
    version: "2020.12.07 (schema)",
    license: "MIT-style permissive (word lists)",
    obtained: "2026-02 (schema adopted; subset regenerated locally)",
    checksum: "runtime",
    purpose: "Core English spelling vocabulary, frequency bands, en-US/en-GB split",
    redistributionAllowed: true,
    integrationMode: "bundled-subset",
    notes: "SCRIPTA bundles a regenerated high-frequency subset (CORE + COMMON layers) indexed for O(1) lookup. Full SCOWL frequency bands are the documented extension path in /data/linguistics/scowl.",
  },
  {
    id: "hunspell",
    name: "Hunspell",
    source: "Hunspell project — affix-compression morphology model",
    url: "https://github.com/hunspell/hunspell",
    version: "1.7 (affix model)",
    license: "MPL-1.1 / GPL-2.0 / LGPL-2.1 (tri-licensed)",
    obtained: "2026-02 (affix model re-implemented as suffix stripper)",
    checksum: "runtime",
    purpose: "Morphological analysis: inflection stripping so users/using/used/useful resolve to a known lemma",
    redistributionAllowed: true,
    integrationMode: "reference-architecture",
    notes: "SCRIPTA implements a Hunspell-compatible suffix-stripping morphology pass (inflectional + light derivational affixes) rather than bundling the binary engine. en_GB/en_US .aff/.dic pairs can be dropped into /data/linguistics/hunspell without code changes.",
  },
  {
    id: "wordnet",
    name: "WordNet",
    source: "Princeton University — WordNet 3.1 lexical database",
    url: "https://wordnet.princeton.edu/",
    version: "3.1 (relation schema)",
    license: "Princeton WordNet License (permissive, attribution required)",
    obtained: "2026-02 (relation schema adopted; curated synset subset bundled)",
    checksum: "runtime",
    purpose: "Synonyms, antonyms, senses, hypernyms — ranked by meaning + POS + context + dialect, never dumped raw",
    redistributionAllowed: true,
    integrationMode: "bundled-subset",
    notes: "The thesaurus layer stores sense-tagged alternatives (see dictionary.ts). Full synset import is the extension point in /data/linguistics/wordnet.",
  },
  {
    id: "languagetool",
    name: "LanguageTool",
    source: "LanguageTool open-source grammar checker",
    url: "https://github.com/languagetool-org/languagetool",
    version: "6.x (rule taxonomy studied)",
    license: "LGPL-2.1 (studied, not copied)",
    obtained: "2026-02 (rule architecture studied)",
    checksum: "n/a — independent implementation",
    purpose: "Grammar, punctuation, agreement and contextual-correction rule design",
    redistributionAllowed: false,
    integrationMode: "reference-architecture",
    notes: "SCRIPTA rules are an independent implementation inspired by the open rule taxonomy. No proprietary (e.g. Grammarly) rules are used, and no LanguageTool XML is bundled.",
  },
  {
    id: "vale",
    name: "Vale",
    source: "Vale CLI — markup-aware prose linter",
    url: "https://github.com/vale-cli/vale",
    version: "3.x (rule format studied)",
    license: "MIT (rule format studied)",
    obtained: "2026-02 (rule format adapted)",
    checksum: "n/a — independent implementation",
    purpose: "Extensible style-rule architecture: verbosity, clichés, passive voice, terminology consistency",
    redistributionAllowed: true,
    integrationMode: "reference-architecture",
    notes: "SCRIPTA exposes rule families (spelling, grammar, wordiness, passive, style, dialect, repetition, clarity, rhythm) as individually toggleable Vale-style rules in Settings.",
  },
  {
    id: "spacy",
    name: "spaCy",
    source: "Explosion AI — spaCy NLP pipeline",
    url: "https://spacy.io/",
    version: "3.x (pipeline stages mirrored)",
    license: "MIT (pipeline design mirrored)",
    obtained: "2026-02 (pipeline stages mirrored in-browser)",
    checksum: "n/a — independent implementation",
    purpose: "Tokenisation, sentence segmentation, morphology, entity-awareness stages of the Linguistic Core",
    redistributionAllowed: true,
    integrationMode: "reference-architecture",
    notes: "The in-browser Linguistic Core mirrors spaCy's stage order (tokenise → normalise → spell → morphology → entities → grammar → semantics) without bundling model binaries. A WASM spaCy backend is the documented online upgrade path.",
  },
];
