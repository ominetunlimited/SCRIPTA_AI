// ---------------------------------------------------------------------------
// SCRIPTA data layer: sample document, seeded match corpus, dictionaries,
// export builders.
// ---------------------------------------------------------------------------

export const SAMPLE_TITLE = "Machine-Assisted Authorship: Integrity, Detection, and the Future of Academic Writing";

export const SAMPLE_DOC = `Universities have spent the last three years reacting to a problem they could not name. When large language models became widely available in late 2022, institutions moved quickly to ban, restrict, or quietly tolerate tools that many staff members were already using themselves. The result, in most faculties, has been a patchwork of policies that students find confusing and lecturers find difficult to enforce (Okafor, 2024; Bello, 2023). This paper argues that the harder question is not whether machines can write, but what writing is for in an assessment context.

Large language models generate text through probabilistic token prediction. These models are trained on extensive corpora of human writing. The generated output demonstrates consistent fluency. The output also exhibits uniform sentence rhythm. Such uniformity provides a measurable signal. Researchers have developed detectors based on perplexity. Researchers have also examined burstiness as an indicator. Furthermore, the results remain inconclusive. Moreover, false positives affect non-native speakers disproportionately. False negatives allow polished machine text to pass.

It has been argued by several scholars that detection should not be relied upon as the primary mechanism of enforcement. In order to understand why, it is crucial that the limitations of statistical detection are first considered. Perplexity scores were found to be affected by discipline, register, and editing. In a study conducted by Adeyemi and Hart (2024), it was shown that post-editing reduced detector accuracy to near chance levels.

The consequences of misclassification are not trivial. A student who is wrongly flagged may face disciplinary proceedings, and seperate appeals processes offer little comfort. Definately, the burden of proof should remain with the institution. There have been cases where the the evidence consisted solely of a detector score, with no draft history and no viva.

I have read dozens of appeal letters this year, and a pattern keeps surfacing: the flagged passages are almost always the most formulaic ones, the literature-review paragraphs students stitched together at 2 a.m. That is not proof of anything except that formulaic writing looks like machine writing, because, frankly, it is. Examiners should be looking at process, drafts, and oral defences rather than a probability dial.

Recent work has begun to treat authorship verification as a stylometric problem. Chen et al. (2023) report embedding-space separability of machine and human prose (arXiv:2304.11258), while Okafor (2024) analyses policy responses across 41 Nigerian universities (doi:10.1080/2331186X.2024.2311877). A preprint by Vaswani-Hart (2025) claims 96% detection accuracy, although the dataset has not been released (arXiv:2501.04392). Mensah (2023) examined high-stakes testing contexts in West Africa.

None of this means institutions should abandon scrutiny. It means they should abandon theatre. A defensible integrity regime combines provenance (draft histories, version control), calibrated risk analysis with explicit uncertainty, and human judgement exercised by people who actually read. The tools will keep improving; the question of what we owe students when a machine says 'probably' will not answer itself.

References

Adeyemi, T., & Hart, L. (2024). Post-editing and the reliability of automated writing detectors. Journal of Academic Integrity Studies, 12(3), 45-67. doi:10.1080/2331186X.2024.2290114

Chen, R., Osei, K., & Lindqvist, M. (2023). Embedding-space separability of human and machine prose. arXiv:2304.11258.

Mensah, J. (2023). Automated detection in high-stakes assessment. Global Journal of Advanced Research Reviews, 8(2), 12-19.

Okafor, C. N. (2024). Policy patchworks: machine writing rules in 41 Nigerian universities. Cogent Education, 11(1). doi:10.1080/2331186X.2024.2311877. ORCID 0000-0002-1825-0097

Okafor, C. N. (2024). Policy patchworks: machine writing rules in 41 Nigerian universities. Cogent Education, 11(1).

Osei, K. (2024).

Turing, A., & Searle, J. (2022). Machine authorship and the Chinese Room revisited. Journal of Computational Philosophy, 4(1), 3-21. doi:10.9999/jcp.2022.00431`;

// ---------------------------------------------------------------------------
// Seeded similarity corpus. Quotes are matched against the live document, so
// similarity recomputes as the user edits.
// ---------------------------------------------------------------------------

export type MatchType = "exact" | "near" | "semantic";

export interface CorpusMatch {
  id: string;
  type: MatchType;
  source: string;
  venue: string;
  year: number;
  ref: string;
  quote: string;
  overlap: number; // token overlap with the matched source passage
  provenance: "internet" | "crossref" | "openalex" | "institutional" | "local";
}

export const CORPUS: CorpusMatch[] = [
  {
    id: "m1",
    type: "exact",
    source: "CS301 lecture notes, University of Cape Town",
    venue: "Institutional course repository",
    year: 2024,
    ref: "hdl.handle.net/10123/cs301-wk4",
    quote: "Large language models generate text through probabilistic token prediction.",
    overlap: 100,
    provenance: "institutional",
  },
  {
    id: "m2",
    type: "near",
    source: "\"AI detectors punish non-native writers\"",
    venue: "The Conversation",
    year: 2024,
    ref: "theconversation.com/218834",
    quote: "False positives affect non-native speakers disproportionately.",
    overlap: 87,
    provenance: "internet",
  },
  {
    id: "m3",
    type: "semantic",
    source: "Embedding-space separability of human and machine prose",
    venue: "arXiv:2304.11258",
    year: 2023,
    ref: "arxiv.org/abs/2304.11258",
    quote: "Recent work has begun to treat authorship verification as a stylometric problem.",
    overlap: 61,
    provenance: "openalex",
  },
  {
    id: "m4",
    type: "near",
    source: "Author's prior submission, EDU-701 coursework",
    venue: "Institutional repository (self-plagiarism check)",
    year: 2023,
    ref: "repo.university.edu/edu701/0117",
    quote: "Examiners should be looking at process, drafts, and oral defences rather than a probability dial.",
    overlap: 79,
    provenance: "institutional",
  },
  {
    id: "m5",
    type: "exact",
    source: "\"Provenance, not verdicts\"",
    venue: "edtechweekly.net",
    year: 2025,
    ref: "edtechweekly.net/provenance-not-verdicts",
    quote: "A defensible integrity regime combines provenance",
    overlap: 100,
    provenance: "internet",
  },
];

export const INDEX_COVERAGE = [
  { label: "Web pages (common crawl mirror)", value: "4.2B", online: true },
  { label: "CrossRef scholarly metadata", value: "158M", online: true },
  { label: "OpenAlex works", value: "254M", online: true },
  { label: "Publisher full-text APIs", value: "31", online: true },
  { label: "Institutional repository (cached)", value: "1.2M", online: false },
  { label: "Local fingerprint database", value: "86K", online: false },
];

// ---------------------------------------------------------------------------
// Dictionaries
// ---------------------------------------------------------------------------

export const MISSPELLINGS: Record<string, string> = {
  teh: "the", recieve: "receive", definately: "definitely", seperate: "separate",
  occured: "occurred", accomodate: "accommodate", untill: "until", wich: "which",
  beleive: "believe", embarass: "embarrass", enviroment: "environment",
  existance: "existence", foriegn: "foreign", goverment: "government",
  independant: "independent", neccessary: "necessary", occassion: "occasion",
  priviledge: "privilege", recomend: "recommend", refered: "referred",
  succesful: "successful", suprise: "surprise", truely: "truly", wierd: "weird",
  alot: "a lot", begining: "beginning", commited: "committed", calender: "calendar",
  collegue: "colleague", arguement: "argument", basicly: "basically",
  consistant: "consistent", dependance: "dependence", harrass: "harass",
  liason: "liaison", millenium: "millennium", noticable: "noticeable",
  posession: "possession", publically: "publicly", relevent: "relevant",
  tomorow: "tomorrow", accomodation: "accommodation", definate: "definite",
};

export const STOPWORDS = new Set(
  "a,about,above,after,again,against,all,am,an,and,any,are,as,at,be,because,been,before,being,below,between,both,but,by,can,cannot,could,did,do,does,doing,down,during,each,few,for,from,further,had,has,have,having,he,her,here,hers,herself,him,himself,his,how,i,if,in,into,is,it,its,itself,just,me,more,most,my,myself,no,nor,not,now,of,off,on,once,only,or,other,our,ours,ourselves,out,over,own,same,she,should,so,some,such,than,that,the,their,theirs,them,themselves,then,there,these,they,this,those,through,to,too,under,until,up,very,was,we,were,what,when,where,which,while,who,whom,why,will,with,would,you,your,yours,yourself,yourselves,also,been,being,have,has,had,one,two,many,much,say,says,said,get,got,may,might,must,shall,its,it's,don't,doesn't,isn't,aren't,won't,can't".split(","),
);

export const FILLERS = [
  "in order to", "due to the fact that", "it is important to note that",
  "it should be noted that", "in the event that", "at this point in time",
  "for all intents and purposes", "in terms of", "with regard to",
  "it is worth noting that", "as a matter of fact", "in spite of the fact that",
  "each and every", "first and foremost", "needless to say", "by and large",
  "when it comes to", "the fact of the matter is",
];

export const AI_TELLS = [
  "delve", "delves", "tapestry", "landscape", "leverage", "leverages",
  "crucial", "paramount", "underscore", "underscores", "nuanced",
  "ever-evolving", "cutting-edge", "game-changer", "unleash", "unlock",
  "foster", "fosters", "multifaceted", "beacon", "testament", "embark",
];

export const INFORMAL_WORDS: Record<string, string> = {
  kids: "children", stuff: "material", things: "elements", got: "obtained",
  gonna: "going to", wanna: "want to", big: "substantial", huge: "considerable",
  "a lot of": "considerable", really: "markedly", super: "highly",
};

// Bidirectional synonym banks for the rewriting engine.
export const SYN_FORMAL: Record<string, string[]> = {
  show: ["demonstrate", "indicate"], shows: ["demonstrates", "indicates"],
  showed: ["demonstrated", "indicated"], get: ["obtain", "acquire"],
  use: ["employ", "utilise"], used: ["employed", "utilised"], uses: ["employs", "utilises"],
  big: ["substantial", "considerable"], about: ["approximately", "roughly"],
  so: ["therefore", "consequently"], but: ["however", "yet"],
  also: ["moreover", "additionally"], help: ["facilitate", "support"],
  helps: ["facilitates", "supports"], need: ["require", "necessitate"],
  needs: ["requires", "necessitates"], start: ["commence", "initiate"],
  started: ["commenced", "initiated"], end: ["conclude", "terminate"],
  find: ["identify", "determine"], found: ["identified", "determined"],
  look: ["examine", "inspect"], make: ["construct", "produce"],
  makes: ["constructs", "produces"], give: ["provide", "yield"],
  gives: ["provides", "yields"], enough: ["sufficient", "adequate"],
  ask: ["request", "query"], asks: ["requests", "queries"],
  tell: ["inform", "notify"], buy: ["purchase", "procure"],
  keep: ["retain", "maintain"], keeps: ["retains", "maintains"],
  many: ["numerous", "multiple"], hard: ["difficult", "demanding"],
  easy: ["straightforward", "simple"], idea: ["notion", "concept"],
  way: ["approach", "method"], ways: ["approaches", "methods"],
  problem: ["challenge", "issue"], problems: ["challenges", "issues"],
  change: ["modify", "adjust"], mean: ["signify", "imply"],
  means: ["signifies", "implies"], seem: ["appear", "prove"],
  seems: ["appears", "proves"], think: ["consider", "contend"],
  improve: ["enhance", "refine"], improved: ["enhanced", "refined"],
};

export const SYN_PLAIN: Record<string, string[]> = {
  demonstrate: ["show"], demonstrates: ["shows"], demonstrated: ["showed"],
  obtain: ["get"], acquire: ["get"], employ: ["use"], utilise: ["use"],
  employed: ["used"], approximately: ["about"], consequently: ["so"],
  therefore: ["so"], however: ["but"], moreover: ["also"], additionally: ["also"],
  facilitate: ["help"], necessitate: ["need"], require: ["need"],
  requires: ["needs"], commence: ["start"], initiate: ["start"],
  conclude: ["end"], identify: ["find"], determine: ["find"],
  construct: ["build"], sufficient: ["enough"], numerous: ["many"],
  substantial: ["large"], considerable: ["large"], signifies: ["means"],
  contend: ["argue"], enhance: ["improve"], nevertheless: ["still"],
  furthermore: ["also"], hence: ["so"], thus: ["so"],
};

export const GB_TO_US: Record<string, string> = {
  analyse: "analyze", analyses: "analyzes", analysed: "analyzed",
  organisation: "organization", organisations: "organizations",
  organise: "organize", organised: "organized", recognise: "recognize",
  recognised: "recognized", realise: "realize",
  behaviour: "behavior", behaviours: "behaviors", colour: "color",
  colours: "colors", centre: "center", centres: "centers",
  defence: "defense", defences: "defenses", judgement: "judgment",
  judgements: "judgments", modelling: "modeling", labelled: "labeled",
  travelling: "traveling", programme: "program", catalogues: "catalogs",
  honour: "honor", labour: "labor", neighbour: "neighbor",
  favour: "favor", favourite: "favorite", metre: "meter",
  emphasise: "emphasize", emphasised: "emphasized",
};

export const US_TO_GB: Record<string, string> = Object.fromEntries(
  Object.entries(GB_TO_US).map(([k, v]) => [v, k]),
);

export const EXPANSIONS: [RegExp, string][] = [
  [/\bdo not\b/gi, "do not"], // placeholder to keep ordering explicit
  [/\bdon't\b/gi, "do not"], [/\bdoesn't\b/gi, "does not"],
  [/\bcan't\b/gi, "cannot"], [/\bwon't\b/gi, "will not"],
  [/\bisn't\b/gi, "is not"], [/\baren't\b/gi, "are not"],
  [/\bit's\b/gi, "it is"], [/\bthat's\b/gi, "that is"],
  [/\bthey're\b/gi, "they are"], [/\bwe're\b/gi, "we are"],
  [/\blet's\b/gi, "let us"], [/\bI'm\b/g, "I am"], [/\bI've\b/g, "I have"],
  [/\bdidn't\b/gi, "did not"], [/\bshouldn't\b/gi, "should not"],
  [/\bwouldn't\b/gi, "would not"], [/\bcouldn't\b/gi, "could not"],
];

export const CONTRACTIONS: [RegExp, string][] = [
  [/\bdo not\b/gi, "don't"], [/\bdoes not\b/gi, "doesn't"],
  [/\bcannot\b/gi, "can't"], [/\bwill not\b/gi, "won't"],
  [/\bis not\b/gi, "isn't"], [/\bare not\b/gi, "aren't"],
  [/\bit is\b/gi, "it's"], [/\bthat is\b/gi, "that's"],
  [/\bthey are\b/gi, "they're"], [/\bwe are\b/gi, "we're"],
  [/\bI am\b/g, "I'm"], [/\bI have\b/g, "I've"],
  [/\bdid not\b/gi, "didn't"], [/\bshould not\b/gi, "shouldn't"],
  [/\bwould not\b/gi, "wouldn't"], [/\bcould not\b/gi, "couldn't"],
];

// ---------------------------------------------------------------------------
// Export helpers
// ---------------------------------------------------------------------------

export function splitBodyReferences(doc: string): { body: string; references: string } {
  const idx = doc.search(/^References\s*$/m);
  if (idx === -1) return { body: doc, references: "" };
  return { body: doc.slice(0, idx).trimEnd(), references: doc.slice(idx) };
}

export function buildMarkdown(title: string, doc: string): string {
  const { body, references } = splitBodyReferences(doc);
  const paras = body.split(/\n{2,}/).map((p) => p.replace(/\s+/g, " ").trim()).filter(Boolean);
  let md = `# ${title}\n\n${paras.join("\n\n")}\n`;
  if (references) md += `\n## ${references}\n`;
  md += `\n---\n_Generated by SCRIPTA · Writing Intelligence, Originality & Authorship Platform_\n`;
  return md;
}

export function buildLatex(title: string, doc: string): string {
  const esc = (s: string) =>
    s.replace(/&/g, "\\&").replace(/%/g, "\\%").replace(/_/g, "\\_").replace(/#/g, "\\#");
  const { body, references } = splitBodyReferences(doc);
  const paras = body.split(/\n{2,}/).map((p) => esc(p.replace(/\s+/g, " ").trim())).filter(Boolean);
  const refLines = references
    .split(/\n{2,}/).slice(1)
    .map((r) => `  \\item ${esc(r.replace(/\s+/g, " ").trim())}`).filter(Boolean);
  return `\\documentclass[11pt]{article}
\\usepackage[utf8]{inputenc}
\\title{${esc(title)}}
\\author{SCRIPTA export}
\\begin{document}
\\maketitle

${paras.join("\n\n")}

${refLines.length ? `\\begin{thebibliography}{9}\n${refLines.join("\n")}\n\\end{thebibliography}` : ""}
\\end{document}
`;
}

export function buildHtml(title: string, doc: string): string {
  const { body, references } = splitBodyReferences(doc);
  const paras = body.split(/\n{2,}/).map((p) => `<p>${p.replace(/\s+/g, " ").trim()}</p>`).filter(Boolean);
  const refs = references.split(/\n{2,}/).slice(1).filter(Boolean)
    .map((r) => `<li>${r.replace(/\s+/g, " ").trim()}</li>`);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title>
<style>body{font-family:Georgia,serif;max-width:42rem;margin:3rem auto;line-height:1.7;color:#222;padding:0 1rem}
h1{font-size:1.7rem;line-height:1.3}ul{padding-left:1.2rem}li{margin:.6rem 0}</style></head>
<body><h1>${title}</h1>${paras.join("\n")}
${refs.length ? `<h2>References</h2><ul>${refs.join("")}</ul>` : ""}</body></html>`;
}

export function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 800);
}

export function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "document";
}
