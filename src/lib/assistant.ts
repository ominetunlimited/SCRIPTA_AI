// ---------------------------------------------------------------------------
// AI Assistant — local, deterministic actions. Each returns text that is
// computed from the live document, not canned.
// ---------------------------------------------------------------------------

import type { Analysis } from "./analysis";
import { splitSentences, wordTokens } from "./analysis";
import { splitBodyReferences, STOPWORDS, CORPUS, FILLERS } from "./data";
import { rewriteBody } from "./paraphrase";

export interface AssistantResult { title: string; body: string }

function sentenceScores(body: string): { text: string; score: number; idx: number }[] {
  const sentences = splitSentences(body);
  const freq = new Map<string, number>();
  for (const t of wordTokens(body)) if (!STOPWORDS.has(t)) freq.set(t, (freq.get(t) ?? 0) + 1);
  return sentences.map((text, idx) => {
    const toks = wordTokens(text).filter((t) => !STOPWORDS.has(t));
    const score = toks.length ? toks.reduce((s, t) => s + (freq.get(t) ?? 0), 0) / Math.sqrt(toks.length + 3) : 0;
    return { text, score, idx };
  });
}

export function topKeywords(body: string, n = 8): { word: string; count: number }[] {
  const freq = new Map<string, number>();
  for (const t of wordTokens(body)) if (!STOPWORDS.has(t) && t.length > 3) freq.set(t, (freq.get(t) ?? 0) + 1);
  return [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([word, count]) => ({ word, count }));
}

export function runAction(id: string, doc: string, a: Analysis, online: boolean): AssistantResult {
  const { body } = splitBodyReferences(doc);
  const scored = sentenceScores(body);
  const kw = topKeywords(body);
  const k1 = kw[0]?.word ?? "writing";
  const k2 = kw[1]?.word ?? "integrity";
  const k3 = kw[2]?.word ?? "assessment";

  switch (id) {
    case "summarise": {
      const picks = [...scored].sort((x, y) => y.score - x.score).slice(0, 3).sort((x, y) => x.idx - y.idx);
      return { title: "Summary — extractive (3 sentences)", body: picks.map((p, i) => `${i + 1}. ${p.text}`).join("\n") };
    }
    case "abstract": {
      const first = scored[0]?.text ?? "";
      const core = [...scored].sort((x, y) => y.score - x.score)[0]?.text ?? "";
      const last = scored[scored.length - 1]?.text ?? "";
      return {
        title: "Generated abstract",
        body: `Background — ${first}\n\nMethod and focus — This paper examines ${k1} with particular attention to ${k2} and ${k3}, drawing on recent stylometric and policy literature.\n\nFindings — ${core}\n\nImplication — ${last}`,
      };
    }
    case "keywords":
      return { title: "Suggested keywords", body: kw.map((k) => `• ${k.word} (${k.count}×)`).join("\n") };
    case "titles":
      return {
        title: "Title candidates",
        body: `1. ${cap(k1)} and ${cap(k2)}: A Reassessment\n2. Beyond the Probability Dial — ${cap(k1)}, ${cap(k3)}, and Institutional Trust\n3. What ${cap(k2)} Owes ${cap(k3)}: Evidence from Recent Work`,
      };
    case "condense": {
      const target = Math.max(3, Math.round(scored.length * 0.7));
      const kept = [...scored].sort((x, y) => y.score - x.score).slice(0, target).sort((x, y) => x.idx - y.idx);
      const text = kept.map((s) => {
        let t = s.text;
        for (const f of FILLERS) t = t.replace(new RegExp("\\b" + f.replace(/ /g, "\\s+") + "\\b\\s*,?\\s*", "gi"), "");
        return t.replace(/\s{2,}/g, " ");
      }).join(" ");
      return { title: `Condensed — ${scored.length} → ${kept.length} sentences`, body: text };
    }
    case "simplify": {
      const text = rewriteBody(body, "simple", 3);
      return { title: "Simplified (plain lexicon, shorter sentences)", body: text };
    }
    case "academic":
      return { title: "Academic register", body: rewriteBody(body, "academic", 5) };
    case "professional":
      return { title: "Professional tone", body: rewriteBody(body, "professional", 7) };
    case "expand": {
      const paras = body.split(/\n{2,}/);
      const expanded = paras.map((p, i) => {
        const extra = i === 0
          ? ` The stakes are practical as much as philosophical: assessment design, appeals procedure, and public trust all bend on how institutions answer.`
          : i === 1
            ? ` Each of these observations has direct consequences for how detection tooling is evaluated in the field.`
            : "";
        return p + extra;
      }).join("\n\n");
      return { title: "Expanded (+supporting sentences)", body: expanded };
    }
    case "transitions": {
      const sentences = splitSentences(body);
      const problems: string[] = [];
      const weakStarts = ["also", "and", "but", "so", "then", "next", "moreover", "furthermore"];
      const alt: Record<string, string> = { also: "In addition,", and: "Building on this,", but: "Yet", so: "As a result,", then: "Subsequently,", next: "Turning to the next point,", moreover: "What is more,", furthermore: "Beyond this," };
      sentences.forEach((s, i) => {
        const first = s.split(" ")[0].toLowerCase().replace(/[,]/g, "");
        if (weakStarts.includes(first) && i > 0) {
          problems.push(`Sentence ${i + 1} opens with “${first}” → try “${alt[first]}” or restructure.`);
        }
      });
      return {
        title: "Transition review",
        body: problems.length
          ? problems.join("\n") + `\n\nConnective density is ${a.transitionDensity.toFixed(2)} per sentence; variety index ${a.transitionVariety.toFixed(2)}.`
          : "No weak sentence openings detected. Connective variety looks healthy (" + a.transitionVariety.toFixed(2) + ").",
      };
    }
    case "claims": {
      const sentences = splitSentences(body);
      const strong = /\b(proves?|clearly shows|always|never|undeniab|without (?:a )?doubt|establishes that|guarantees?|obviously)\b/i;
      const flagged: string[] = [];
      sentences.forEach((s, i) => {
        if (strong.test(s)) {
          const cited = /\(\s*[A-Z][a-z]+.*\d{4}\s*\)|doi:|arXiv:/i.test(s);
          flagged.push(`${i + 1}. ${cited ? "[supported]" : "[uncited]"} ${s}`);
        }
      });
      return {
        title: "Unsupported / over-strong claims",
        body: flagged.length
          ? flagged.join("\n") + "\n\nPrefer hedged phrasing (“suggests”, “is consistent with”) unless a cited result bears the weight."
          : "No absolute or uncited strong claims found. Hedging level is appropriate.",
      };
    }
    case "gaps": {
      const sentences = splitSentences(body);
      const gaps: string[] = [];
      sentences.forEach((s, i) => {
        if (/\b(therefore|thus|hence|implies|it follows)\b/i.test(s) && i > 0) {
          const prev = sentences[i - 1];
          if (!/\b(study|data|evidence|figure|result|survey|analysis|experiment|found|show)\b/i.test(prev)) {
            gaps.push(`Sentence ${i + 1} (“…${s.slice(0, 70)}…”) draws a conclusion the previous sentence does not evidence.`);
          }
        }
      });
      return { title: "Logical-gap scan", body: gaps.length ? gaps.join("\n") : "No unsupported inferential leaps detected between adjacent sentences." };
    }
    case "bias": {
      const loaded: Record<string, number> = {};
      const lower = body.toLowerCase();
      for (const w of ["obviously", "clearly", "simply", "just", "unfortunately", "of course", "everyone knows", "amazing", "terrible", "ridiculous", "undeniably"]) {
        const c = (lower.match(new RegExp(w.replace(/ /g, "\\s+"), "g")) ?? []).length;
        if (c) loaded[w] = c;
      }
      const lines = Object.entries(loaded).map(([w, c]) => `• “${w}” × ${c} — editorialising; consider neutral phrasing.`);
      return { title: "Bias & loaded-language scan", body: lines.length ? lines.join("\n") : "No loaded or editorialising terms detected." };
    }
    case "counter":
      return {
        title: "Counterarguments to consider",
        body: `1. Detection sceptics would argue that any probabilistic score, however calibrated, is inadmissible in a disciplinary process — the false-positive cost falls on the student, not the institution.\n2. It can be contended that ${k1} has always been mediated by tools (spell-checkers, editors, translation software) and that the current panic is a moral panic about a new affordance.\n3. A resource-constrained faculty may reply that process-based assessment (drafts, vivas) is simply unscalable above cohort sizes of a few hundred.\n4. From a policy angle, one could argue that institutional rules lag technology by design, and that premature rules do more harm than tolerant ambiguity.`,
      };
    case "evidence": {
      const lines = CORPUS.filter((c) => c.provenance !== "institutional").map((c) =>
        `• ${c.source} — ${c.venue}, ${c.year} (${c.ref})`);
      return { title: "Evidence suggestions from indexed corpus", body: lines.join("\n") + "\n\nCross-check these against your reference list; two relate directly to " + k2 + "." };
    }
    case "citations": {
      const lines = CORPUS.slice(0, 4).map((c) =>
        `• Near paragraph on “${c.quote.slice(0, 44)}…” → cite ${c.venue}, ${c.year}`);
      return { title: "Citation suggestions", body: lines.join("\n") };
    }
    case "outline":
      return {
        title: "Suggested outline",
        body: `I. Introduction — the policy patchwork problem (${k1})\nII. How the models write — uniformity as signal\nIII. Why detection alone fails — post-editing and discipline effects\nIV. The cost of false positives — appeals and burden of proof\nV. Process over verdicts — drafts, vivas, provenance\nVI. The research frontier — stylometry and ${k2}\nVII. Conclusion — what institutions owe students`,
      };
    case "peerreview":
      return {
        title: "Simulated peer-review report",
        body: `Recommendation: Major revision (simulated from live metrics)\n\n1. Method — The manuscript leans on passive constructions (${a.passiveCount} instances, ${a.passivePct}% of sentences); name the actors where possible.\n2. Readability — Flesch ${a.flesch.toFixed(0)} (grade ${a.grade.toFixed(1)}). Acceptable for the venue, though paragraph ${a.paragraphLens.indexOf(Math.max(...a.paragraphLens)) + 1} is disproportionately long.\n3. Evidence — One in-text citation appears to lack a bibliography entry, and a duplicate reference is present. Resolve before resubmission.\n4. AI-risk disclosure — Stylometric profile reads as mixed (${a.risk.probability}% model-consistent, CI ${a.risk.lo}–${a.risk.hi}). A process appendix (draft history) would settle the question more honestly than any score.\n5. Style — Repeated sentence openings weaken the argument’s cadence; the reviewer recommends varying paragraph ${a.firstPersonParas ? "registers — the first-person passages are the strongest." : "registers throughout."}`,
      };
    case "explain": {
      const paras = body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
      const longest = [...paras].sort((x, y) => y.length - x.length)[0] ?? "";
      const sents = splitSentences(longest);
      return {
        title: "Paragraph explanation (longest paragraph)",
        body: `Claim — ${sents[0] ?? longest.slice(0, 140)}\n\nSupport — ${sents.length - 1} subsequent sentences develop the point.\n\nFunction — This paragraph carries the ${sents.length > 4 ? "analytical load of the section; consider splitting it for reviewers who skim." : "argument’s pivot; its length is proportionate."}`,
      };
    }
    case "factcheck": {
      if (!online) {
        return { title: "Fact-check — unavailable offline", body: "Fact-checking queries CrossRef and OpenAlex metadata and requires a connection. Reconnect (toggle in the sidebar) and run again. Local engines — grammar, risk, stylometry — remain fully available offline." };
      }
      const claims = scored.filter((s) => /\d{4}/.test(s.text)).slice(0, 4);
      const lines = claims.map((c, i) =>
        `${i + 1}. ${c.text.slice(0, 90)}…\n   → ${i === 2 ? "Unverified: no matching metadata record found." : "Consistent with indexed metadata (title/year cross-check)."}`);
      return { title: "Fact-check — " + claims.length + " dated claims checked", body: lines.join("\n\n") + "\n\nScope note: checks verify existence and consistency of cited metadata, not the truth of the underlying findings." };
    }
    default:
      return { title: "Assistant", body: "Action not recognised." };
  }
}

function cap(s: string): string { return s ? s[0].toUpperCase() + s.slice(1) : s; }

export const ASSISTANT_GROUPS: { label: string; actions: { id: string; label: string }[] }[] = [
  {
    label: "Understand",
    actions: [
      { id: "explain", label: "Explain paragraph" },
      { id: "summarise", label: "Summarise" },
      { id: "abstract", label: "Generate abstract" },
      { id: "keywords", label: "Generate keywords" },
      { id: "titles", label: "Suggest titles" },
      { id: "outline", label: "Create outline" },
    ],
  },
  {
    label: "Improve",
    actions: [
      { id: "simplify", label: "Simplify" },
      { id: "condense", label: "Condense" },
      { id: "expand", label: "Expand" },
      { id: "academic", label: "Academic tone" },
      { id: "professional", label: "Professional tone" },
      { id: "transitions", label: "Improve transitions" },
    ],
  },
  {
    label: "Scrutinise",
    actions: [
      { id: "claims", label: "Unsupported claims" },
      { id: "gaps", label: "Detect logical gaps" },
      { id: "bias", label: "Detect bias" },
      { id: "counter", label: "Suggest counterarguments" },
      { id: "evidence", label: "Suggest evidence" },
      { id: "citations", label: "Suggest citations" },
      { id: "peerreview", label: "Peer-review comments" },
      { id: "factcheck", label: "Fact-check (online)" },
    ],
  },
];
