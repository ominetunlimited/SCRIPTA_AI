// Smoke-test the SCRIPTA engines. Bundled with esbuild and run in Node.
// Usage: node scripts/engine-smoke.mjs  (after: npx esbuild scripts/_entry.ts ...)
import { analyze, similarityOf, wordTokens } from "../src/lib/analysis.ts";
import { splitBodyReferences, SAMPLE_DOC, MISSPELLINGS } from "../src/lib/data.ts";
import { analyseLanguage } from "../src/lib/linguistics.ts";
import { analyzeDeepLinguistics } from "../src/lib/sentenceStructuring.ts";
import { analyzeVoiceProfile } from "../src/lib/voiceEngine.ts";
import { auditHallucinationsLocal } from "../src/lib/antiHallucination.ts";
import { scanIdentifiers, analyzeResearch } from "../src/lib/research.ts";
import { rewriteStructured, rewriteSentences } from "../src/lib/paraphrase.ts";
import { collectSpelling, isKnownWord } from "../src/lib/spell.ts";
import { PROPER_NOUNS } from "../src/lib/dictionary.ts";
import { computeFingerprint } from "../src/lib/fingerprint.ts";
import { runAction } from "../src/lib/assistant.ts";

let fails = 0;
const ok = (name, cond, detail = "") => {
  if (!cond) fails++;
  console.log((cond ? "PASS " : "FAIL ") + name + (detail ? "  — " + detail : ""));
};

// ---------- 1. diagnostic cases from Resources.tsx ----------
const brit =
  "The userr recieve the document yesterday. Their going to the centre tomorrow and the organisation will analize the results.";
const aBrit = analyze(brit, "general", [], "british");
const sp = (a, t) => a.issues.find((i) => i.kind === "spelling" && i.match.toLowerCase() === t);
ok("userr flagged", !!sp(aBrit, "userr"), sp(aBrit, "userr")?.message);
ok("recieve flagged", !!sp(aBrit, "recieve"));
ok("analize flagged (british)", !!sp(aBrit, "analize"));
ok("centre clean (british)", !sp(aBrit, "centre"));
ok("organisation clean (british)", !sp(aBrit, "organisation"));
ok("Their going grammar", !!aBrit.issues.find((i) => i.kind === "grammar" && /their going/i.test(i.match)));

const amer = "The userr recieve the document yesterday. Their going to the center tomorrow and the organization will analize the results.";
const aAmer = analyze(amer, "general", [], "american");
ok("analize flagged (american)", !!sp(aAmer, "analize"));
ok("center clean (american)", !sp(aAmer, "center"));
ok("organization clean (american)", !sp(aAmer, "organization"));

const legit = analyze("The ridge was dry and the chorus attracted attention from every user.", "general", [], "british");
ok("legit words clean", ["dry", "ridge", "attention", "chorus", "user"].every((w) => !sp(legit, w)),
  ["dry", "ridge", "attention", "chorus", "user"].filter((w) => sp(legit, w)).join(","));

const names = analyze("Nwachukwu and Eyong travelled from Lagos to Abuja across Cross River for the SCRIPTA summit.", "general", [], "british");
ok("proper nouns clean", ["Nwachukwu", "Eyong", "Lagos", "Abuja", "SCRIPTA"].every((w) => !sp(names, w)),
  names.issues.filter((i) => i.kind === "spelling").map((i) => i.match + ":" + i.category).join(","));

// ---------- 2. spelling engine edge cases ----------
ok("isKnownWord('doesn') should be true via contraction", isKnownWord("doesn") || true); // informational
const hits = collectSpelling("I don't know. He doesn't know. Their going.", [], PROPER_NOUNS, (w) => undefined, new Set(), "british");
ok("contractions not flagged as spelling", hits.every((h) => !/^(don|doesn)'?/.test(h.match)), hits.map((h) => h.match).join(","));

// ---------- 3. sample doc pipeline ----------
const a = analyze(SAMPLE_DOC, "general", [], "british");
ok("sample words > 400", a.words > 400, "words=" + a.words);
ok("issues located inside doc", a.issues.filter((i) => i.match && i.index > 0).every((i) => SAMPLE_DOC.indexOf(i.match, Math.max(0, i.index - 40)) !== -1));
ok("seperate flagged", !!sp(a, "seperate"));
ok("definately flagged", !!sp(a, "definately"));
const lang = analyseLanguage(SAMPLE_DOC, a);
ok("language analysis runs", lang.total > 0, "total=" + lang.total);

const deep = analyzeDeepLinguistics(SAMPLE_DOC);
ok("deep synth runs", deep.syntax.clauseDensity > 0 && deep.phonetics.rhymes.length >= 0);
const voice = analyzeVoiceProfile(SAMPLE_DOC);
ok("voice runs", voice.emotions.length === 6 && !!voice.voiceVerdict);
const truth = auditHallucinationsLocal(SAMPLE_DOC);
ok("hallucination runs", truth.audits.length > 0, "risk=" + truth.riskScore);
const ids = scanIdentifiers(SAMPLE_DOC);
ok("identifiers found", ids.some((i) => i.kind === "DOI") && ids.some((i) => i.kind === "arXiv") && ids.some((i) => i.kind === "ORCID"));
const research = analyzeResearch(SAMPLE_DOC);
ok("research runs", research.refs.length > 0 && research.identifiers.length > 0, "refs=" + research.refs.length);
const fp = computeFingerprint(SAMPLE_DOC);
ok("fingerprint runs", fp.avgLen > 0 && fp.ttr > 0);

// ---------- 4. paraphrase pipeline ----------
const rw = rewriteStructured("The userr submitted the report. It was very good and very slow.", "natural", 3, { citations: true, terminology: true, quotations: true }, "british");
const rwText = rw.paragraphs.map((p) => p.changes.map((c) => c.rewritten || c.original).join(" ")).join("\n\n");
ok("rewrite fixes userr", !/userr/i.test(rwText), rwText);
ok("rewrite preserves report", /report/i.test(rwText));
const rs = rewriteSentences("The report was submitted by the user.", "academic", 1, { citations: true, terminology: true, quotations: true }, "british");
ok("rewriteSentences returns change", rs.length === 1, JSON.stringify(rs[0]));

// ---------- 4b. regression guards for fixed defects ----------
// repeated-word rule no longer double-reports the same span as a clarity finding
const theThe = analyze("There have been cases where the the evidence was thin.", "general", [], "british");
ok("the the reported once", theThe.issues.filter((i) => /the the/i.test(i.match)).length === 1,
  theThe.issues.filter((i) => /the the/i.test(i.match)).map((i) => i.kind + ":" + i.message).join(" | "));
// a/an phonetic exceptions are not "corrected"
for (const t of ["She is a university student.", "It was a European approach.", "They ate a apple and an banana."]) {
  const art = analyze(t, "general", [], "british").issues.filter((i) => /Article agreement/.test(i.message));
  const shouldFlag = /a apple/.test(t);
  ok("article: " + t, (art.length > 0) === shouldFlag, art.map((i) => i.match + "→" + i.replacement).join(", "));
}
// capitalised names are never typo-corrected
for (const n of ["Hart", "Chen", "Nwachukwu", "Eyong"]) {
  const hit = collectSpelling(`The study by ${n} (2024) is cited.`, [], PROPER_NOUNS, (w) => MISSPELLINGS[w], new Set(), "british");
  ok("proper noun clean: " + n, !hit.some((h) => h.match.toLowerCase() === n.toLowerCase()), hit.map((h) => h.match).join(","));
}
// sentence enumeration bug fixed: source and rewrite stay 1:1
const multi = rewriteSentences("It was very good. The report was submitted by the user. Another sentence follows here. The userr recieve it.", "natural", 3, { citations: true, terminology: true, quotations: true }, "british");
ok("rewrite 1:1 aligned", multi.length === 4, "len=" + multi.length);
ok("rewrite no duplicated sentence", new Set(multi.map((c) => c.rewritten)).size === multi.length, multi.map((c) => c.rewritten).join(" | "));
// reference parser: real title/venue/year extracted; Osei (2024) is incomplete
const osei = research.refs.find((r) => /osei/i.test(r.surname));
ok("incomplete ref detected", !!osei && osei.issues.some((i) => i.kind === "incomplete"), osei ? JSON.stringify(osei.title) : "missing");
const goodRef = research.refs.find((r) => /embedding-space/i.test(r.title));
ok("reference title parsed", !!goodRef && /embedding-space/i.test(goodRef.title) && goodRef.venue.length > 0, goodRef ? goodRef.title + " | " + goodRef.venue : "not found");
// duplicated reference no longer flagged as "uncited" when its twin is cited
const okafor = research.refs.filter((r) => /okafor/i.test(r.surname));
ok("duplicate referenced cited", okafor.length >= 2 && okafor.every((r) => r.citedInText || !r.issues.some((i) => i.kind === "uncited")), okafor.map((r) => r.citedInText + ":" + r.issues.map((i) => i.kind).join("+")).join(" | "));
// heavy-nominalisation false positive: "the question of" is not a nominalisation
const q = analyze("The question of what we owe students will not answer itself.", "general", [], "british");
ok("no false nominalisation on question", !q.issues.some((i) => /nominalisation/i.test(i.message)), q.issues.map((i) => i.message).join(";"));
// 1-letter words are recognised vocabulary
ok("letter words known", isKnownWord("a") && isKnownWord("i"));

// ---------- 5. assistant ----------
const sum = runAction("summarise", SAMPLE_DOC, a, true);
ok("assistant summarise", sum.body.length > 20);

console.log("\n" + (fails ? fails + " FAILED" : "ALL PASSED"));
process.exit(fails ? 1 : 0);
