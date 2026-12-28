// ---------------------------------------------------------------------------
// SCRIPTA Language Intelligence Engine — structured layer.
//
// Every visible feature consumes one progressive analysis:
//   Character → Token → Word → Phrase → Clause → Sentence → Paragraph → Document
//
// This module turns the flat rule output of analysis.ts into a located,
// taxonomised issue stream: every finding carries an exact character range,
// its paragraph and sentence, a category from the SCRIPTA taxonomy, and a
// severity class (error / warning / suggestion / style / information) so the
// interface can grade findings instead of shouting "error" at everything.
// ---------------------------------------------------------------------------

import type { Analysis, Issue } from "./analysis";

export type IssueCategory =
  | "spelling" | "word-usage" | "grammar" | "syntax" | "punctuation"
  | "wordiness" | "redundancy" | "clarity" | "ambiguity" | "repetition"
  | "sentence-structure" | "paragraph-structure" | "transition" | "style"
  | "voice" | "citation" | "originality" | "ai-pattern";

export type SeverityClass = "error" | "warning" | "suggestion" | "style" | "information";

export interface LocatedIssue {
  id: string;
  category: IssueCategory;
  severityClass: SeverityClass;
  severity: "high" | "medium" | "low";
  message: string;
  why: string;
  match: string;
  replacement: string;
  confidence?: number;
  // exact location
  charStart: number;
  charEnd: number;
  paragraphIndex: number;
  sentenceIndex: number; // sentence ordinal within paragraph
  context: string;
}

export interface ParagraphNode {
  index: number;
  charStart: number;
  text: string;
  sentenceCount: number;
  wordCount: number;
  issueCount: number;
}

export interface LanguageAnalysis {
  paragraphs: ParagraphNode[];
  issues: LocatedIssue[];
  counts: Record<IssueCategory, number>;
  classCounts: Record<SeverityClass, number>;
  total: number;
  errors: number;
  words: number;
  sentences: number;
}

export const CATEGORY_META: Record<IssueCategory, { label: string; tone: string; hint: string }> = {
  spelling:             { label: "Spelling",             tone: "#c45a4e", hint: "Malformed or unrecognised words" },
  "word-usage":         { label: "Word usage",           tone: "#c98f5a", hint: "Correctly spelled, wrongly used" },
  grammar:              { label: "Grammar",              tone: "#d28578", hint: "Agreement, tense, articles, verbs" },
  syntax:               { label: "Syntax",               tone: "#7ab8c8", hint: "Sentence construction problems" },
  punctuation:          { label: "Punctuation",          tone: "#a9d3de", hint: "Marks, boundaries, spacing" },
  wordiness:            { label: "Wordiness",            tone: "#c7ae5e", hint: "Unnecessary language" },
  redundancy:           { label: "Redundancy",           tone: "#c7ae5e", hint: "Repeated meaning" },
  clarity:              { label: "Clarity",              tone: "#7ab8c8", hint: "Hard to follow" },
  ambiguity:            { label: "Ambiguity",            tone: "#a58fc4", hint: "More than one reading" },
  repetition:           { label: "Repetition",           tone: "#c7ae5e", hint: "Repeated words or structures" },
  "sentence-structure": { label: "Sentence structure",   tone: "#7ab8c8", hint: "Overloaded or weak sentences" },
  "paragraph-structure":{ label: "Paragraph structure",  tone: "#a58fc4", hint: "Organisation of ideas" },
  transition:           { label: "Transitions",          tone: "#a58fc4", hint: "Relationships between ideas" },
  style:                { label: "Style",                tone: "#79c9a1", hint: "Deliberately subjective" },
  voice:                { label: "Voice",                tone: "#79c9a1", hint: "Distance from chosen voice" },
  citation:             { label: "Citations",            tone: "#7ab8c8", hint: "Reference integrity" },
  originality:          { label: "Originality",          tone: "#7ab8c8", hint: "Potential similarity" },
  "ai-pattern":         { label: "AI patterns",          tone: "#a58fc4", hint: "Formulaic or machine-like rhythm" },
};

export const CLASS_META: Record<SeverityClass, { label: string; tone: string }> = {
  error:       { label: "Errors",       tone: "#c45a4e" },
  warning:     { label: "Warnings",     tone: "#b08a4a" },
  suggestion:  { label: "Suggestions",  tone: "#7ab8c8" },
  style:       { label: "Style notes",  tone: "#79c9a1" },
  information: { label: "Information",  tone: "#847d6f" },
};

// Flat engine kind → taxonomy category. Contextual word-choice grammar rules
// (their/they're, peace/piece, affect/effect…) are re-bucketed as word-usage,
// because the word is spelled correctly but used incorrectly.
const WORD_USAGE_SIGNS = [
  "is possessive", "means excluded", "means tranquillity", "Comparisons take",
  "Excess takes", "As a noun here", "means not tight", "you mean",
];
const PUNCT_SIGNS = ["punctuation", "Space before"];
const SYNTAX_SIGNS = ["Overloaded sentence", "Monotonous rhythm"];

function categorise(issue: Issue): IssueCategory {
  const m = issue.message;
  switch (issue.kind) {
    case "spelling": return "spelling";
    case "wordiness": return m.includes("already contains") || m.includes("Redundant") ? "redundancy" : "wordiness";
    case "passive": return "style";
    case "style": return "style";
    case "dialect": return "style";
    case "repetition": return "repetition";
    case "clarity":
      if (m.includes("Vague subject") || m.includes("ambiguous")) return "ambiguity";
      return "clarity";
    case "rhythm":
      if (m.includes("Repetitive opening")) return "repetition";
      if (m.includes("unbroken exposition")) return "paragraph-structure";
      return "sentence-structure";
    case "structure": {
      // Paragraphing, spacing and layout findings live under the structure
      // buckets the taxonomy already has.
      if (m.includes("paragraph") || m.includes("blank line") || m.includes("one block")) return "paragraph-structure";
      if (m.includes("space") || m.includes("tab") || m.includes("whitespace")) return "punctuation";
      return "paragraph-structure";
    }
    case "grammar": {
      if (PUNCT_SIGNS.some((s) => m.includes(s))) return "punctuation";
      if (WORD_USAGE_SIGNS.some((s) => m.includes(s))) return "word-usage";
      if (SYNTAX_SIGNS.some((s) => m.includes(s))) return "syntax";
      if (m.includes("Repeated word") || m.includes("Duplicated")) return m.includes("word") ? "repetition" : "grammar";
      return "grammar";
    }
    default: return "grammar";
  }
}

// Severity class: objective faults are errors; probable faults warnings;
// improvements suggestions; deliberate matters style; soft flags information.
function classify(issue: Issue, category: IssueCategory): SeverityClass {
  if (issue.kind === "spelling" && issue.category === "unfamiliar") return "information";
  if (category === "style" || category === "voice") return "style";
  if (category === "wordiness" || category === "redundancy") return "suggestion";
  if (category === "clarity" || category === "sentence-structure" || category === "paragraph-structure" || category === "transition") return "suggestion";
  if (issue.kind === "structure") return issue.severity === "low" ? "suggestion" : issue.severity === "high" ? "error" : "warning";
  if (issue.severity === "high") return "error";
  if (issue.severity === "medium") return "warning";
  return "suggestion";
}

const WORD_RE = /\S+/g;

export function analyseLanguage(doc: string, a: Analysis): LanguageAnalysis {
  // ---- structural parse: paragraphs with character offsets -----------------
  const paragraphs: ParagraphNode[] = [];
  let cursor = 0;
  for (const raw of doc.split(/\n{2,}/)) {
    const text = raw.trim();
    const charStart = doc.indexOf(raw, cursor);
    cursor = charStart + raw.length;
    if (!text) continue;
    paragraphs.push({
      index: paragraphs.length,
      charStart: charStart === -1 ? cursor : charStart,
      text,
      sentenceCount: (text.match(/[.!?]+["')\]]?(\s|$)/g) ?? [text]).length,
      wordCount: (text.match(WORD_RE) ?? []).length,
      issueCount: 0,
    });
  }

  const paraOf = (pos: number) => {
    for (let i = paragraphs.length - 1; i >= 0; i--) {
      if (pos >= paragraphs[i].charStart) return i;
    }
    return 0;
  };
  const sentenceOf = (paraIdx: number, pos: number) => {
    const p = paragraphs[paraIdx];
    if (!p) return 0;
    const rel = doc.slice(p.charStart, pos);
    return (rel.match(/[.!?]+["')\]]?\s/g) ?? []).length;
  };

  // ---- locate + classify every flat finding --------------------------------
  const issues: LocatedIssue[] = [];
  const counts = Object.fromEntries(Object.keys(CATEGORY_META).map((k) => [k, 0])) as Record<IssueCategory, number>;
  const classCounts: Record<SeverityClass, number> = { error: 0, warning: 0, suggestion: 0, style: 0, information: 0 };

  const located = a.issues
    .filter((i) => i.match && i.match.length > 0)
    .map((i) => {
      const at = doc.indexOf(i.match, Math.max(0, i.index - 60));
      return at === -1 ? null : { issue: i, at };
    })
    .filter((x): x is { issue: Issue; at: number } => x !== null)
    .sort((x, y) => x.at - y.at);

  const used = new Set<string>();
  for (const { issue, at } of located) {
    const key = issue.id + ":" + at;
    if (used.has(key)) continue;
    used.add(key);
    const category = categorise(issue);
    const severityClass = classify(issue, category);
    const pi = paraOf(at);
    const li: LocatedIssue = {
      id: issue.id,
      category,
      severityClass,
      severity: issue.severity,
      message: issue.message,
      why: issue.why ?? "",
      match: issue.match,
      replacement: issue.replacement,
      confidence: issue.confidence,
      charStart: at,
      charEnd: at + issue.match.length,
      paragraphIndex: pi,
      sentenceIndex: sentenceOf(pi, at),
      context: issue.context,
    };
    issues.push(li);
    counts[category]++;
    classCounts[severityClass]++;
    if (paragraphs[pi]) paragraphs[pi].issueCount++;
  }

  // AI-pattern findings ride on the paragraph risk model, not flat issues.
  for (const pr of a.paragraphRisks) {
    if (pr.band === "elevated" || pr.band === "high") {
      const p = paragraphs[pr.index];
      if (!p) continue;
      counts["ai-pattern"]++;
      classCounts.warning++;
      issues.push({
        id: "ai-" + pr.index,
        category: "ai-pattern",
        severityClass: "warning",
        severity: "medium",
        message: "Paragraph " + (pr.index + 1) + " reads " + pr.risk + "% machine-consistent: " + pr.signals.join(", ") + ".",
        why: "Uniform rhythm, low burstiness and repeated openings are the statistical signals risk models key on. This is a pattern flag, not an authorship verdict.",
        match: p.text.slice(0, 40),
        replacement: "",
        confidence: pr.risk / 100,
        charStart: p.charStart,
        charEnd: p.charStart + p.text.length,
        paragraphIndex: pr.index,
        sentenceIndex: 0,
        context: p.text.slice(0, 110),
      });
    }
  }

  return {
    paragraphs,
    issues,
    counts,
    classCounts,
    total: issues.length,
    errors: classCounts.error,
    words: a.words,
    sentences: a.sentences,
  };
}
