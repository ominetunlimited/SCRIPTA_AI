import React, { useEffect, useMemo, useRef, useState } from "react";
import type { AppCtx } from "../state";
import { timeAgo } from "../state";
import type { Issue } from "../lib/analysis";
import { rewriteSentences, type RewriteMode } from "../lib/paraphrase";
import { VOICE_SPECS, VOICE_BY_ID, rewriteInVoice, rewriteDocumentInVoice, previewVoice, type VoiceId } from "../lib/voiceTransforms";
import LinguisticRail from "./LinguisticRail";
import { lookupLocal, rankSenses, wordForms, PHRASE_ALTS, ANTONYMS } from "../lib/dictionary";
import { suggestFor, slotAt, rankForSlot, type SlotCtx } from "../lib/spell";
import { SYN_FORMAL, SYN_PLAIN } from "../lib/data";
import { PanelHead, IcPen, IcCheck, IcRestore, IcClock, IcSearch, IcLayers, IcX, SevDot } from "./ui";

const KIND_LABEL: Record<Issue["kind"], string> = {
  spelling: "Spelling", grammar: "Grammar", wordiness: "Wordiness",
  passive: "Passive voice", style: "Style", dialect: "Dialect", repetition: "Repetition",
  clarity: "Clarity", rhythm: "Rhythm", structure: "Structure & spacing",
};

const KIND_WHY: Record<Issue["kind"], string> = {
  spelling: "Misspellings undermine credibility and distract the reader from the argument.",
  grammar: "Grammar faults interrupt reading and may change the intended meaning.",
  wordiness: "Extra words dilute the point; tight prose carries more authority.",
  passive: "Overused passive voice hides who is acting and slows the sentence down.",
  style: "Stylistic habits (repetition, uniform openings) flatten the author's voice.",
  dialect: "Mixing British and American forms reads as careless in formal work.",
  repetition: "Repeated phrasing tires the reader and weakens emphasis.",
  clarity: "If the reader must re-read, the sentence is doing avoidable work.",
  rhythm: "Uniform or overloaded rhythm is a strong machine-writing signal and is hard to read.",
  structure: "Paragraphing and spacing carry meaning. Consistent layout reads as authority.",
};

// High-confidence, meaning-safe fixes. A fix is "safe" only when it has a
// non-empty replacement AND high confidence — so unfamiliar words (which have
// no safe replacement) are never auto-edited or deleted (§48, §49).
const isSafe = (i: Issue) =>
  (i.kind === "spelling" && i.replacement !== "" && (i.confidence ?? 0) >= 0.9) ||
  (i.replacement !== "" && ["Repeated word.", "Duplicated article.", "Multiple consecutive spaces.", "Duplicated terminal punctuation.", "Space before punctuation."].includes(i.message));

interface Popover { word: string; sentence?: string; offset?: number }
interface CtxMenu { x: number; y: number; word: string; issue: Issue | null }

export default function Editor({ app }: { app: AppCtx }) {
  const [tab, setTab] = useState<"issues" | "linguistics" | "patterns" | "changes" | "versions">("issues");
  const [view, setView] = useState<"write" | "read">("write");
  const [voiceScope, setVoiceScope] = useState<"sentence" | "paragraph" | "doc">("paragraph");
  const [activeVoice, setActiveVoice] = useState<VoiceId | null>(null);
  const [activeParaIdx, setActiveParaIdx] = useState(0);
  const [find, setFind] = useState("");
  const [replaceWith, setReplaceWith] = useState("");
  const [findOpen, setFindOpen] = useState(false);
  const [confirmAuto, setConfirmAuto] = useState(false);
  const [pop, setPop] = useState<Popover | null>(null);
  const [ctx, setCtx] = useState<CtxMenu | null>(null);
  const [ignored, setIgnored] = useState<Set<string>>(new Set());
  const [activeIssue, setActiveIssue] = useState<string | null>(null);
  const [allNext, setAllNext] = useState(false);
  const [patternModal, setPatternModal] = useState<{
    index: number;
    before: string;
    after: string;
    fullBefore?: string;
    fullAfter?: string;
    title?: string;
    voiceId?: VoiceId;
  } | null>(null);

  const taRef = useRef<HTMLTextAreaElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const histRef = useRef<{ past: string[]; future: string[] }>({ past: [], future: [] });
  const lastEditRef = useRef(0);

  const a = app.analysis;
  const issues = a.issues;
  const visibleIssues = useMemo(
    () => issues.filter((i) => !ignored.has(i.kind + ":" + i.match)),
    [issues, ignored],
  );
  const autoFixable = visibleIssues.filter((i) => i.replacement !== "");
  const safeFixable = visibleIssues.filter(isSafe);

  const groups = useMemo(() => {
    const g = new Map<string, Issue[]>();
    for (const i of visibleIssues) {
      const arr = g.get(i.kind);
      if (arr) arr.push(i);
      else g.set(i.kind, [i]);
    }
    return [...g.entries()];
  }, [visibleIssues]);

  // ---- live in-text marks (red/amber/cyan squiggles under the caret) -------
  const marks = useMemo(() => {
    const located = visibleIssues
      .filter((i) => i.match && i.match.length > 0)
      .map((i) => {
        const at = app.doc.indexOf(i.match, Math.max(0, i.index - 40));
        return at === -1 ? null : { at, len: i.match.length, issue: i };
      })
      .filter((x): x is { at: number; len: number; issue: Issue } => x !== null)
      .sort((x, y) => x.at - y.at);
    const segs: { text: string; issue?: Issue; at: number }[] = [];
    let pos = 0;
    for (const s of located) {
      if (s.at < pos) continue; // never overlap marks
      if (s.at > pos) segs.push({ text: app.doc.slice(pos, s.at), at: pos });
      segs.push({ text: app.doc.slice(s.at, s.at + s.len), issue: s.issue, at: s.at });
      pos = s.at + s.len;
    }
    segs.push({ text: app.doc.slice(pos), at: pos });
    return segs;
  }, [app.doc, visibleIssues]);

  const issueAtPos = (p: number): Issue | null => {
    for (const s of marks) {
      if (s.issue && p >= s.at && p <= s.at + s.text.length) return s.issue;
    }
    return null;
  };

  // ---- single fix ----------------------------------------------------------
  const applyIssue = (issue: Issue, override?: string) => {
    const idx = app.doc.indexOf(issue.match, Math.max(0, issue.index - 30));
    if (idx === -1 || !issue.match) { app.toast("Text changed since analysis. Findings will refresh.", "warn"); return; }
    const replacement = override ?? issue.replacement;
    const before = app.doc;
    const after = before.slice(0, idx) + replacement + before.slice(idx + issue.match.length);
    app.recordChange({ engine: "writing", operation: "Fix: " + issue.message, reason: KIND_LABEL[issue.kind] + (override ? " (alternate: " + override + ")" : ""), before, after });
    commit(after, "Applied fix: " + issue.message);
    app.toast("Fixed: " + (override ?? issue.message));
  };

  // ---- batch auto fix -------------------------------------------------------
  // Resolve every span against the original document first, then apply the
  // edits back-to-front by offset so earlier replacements cannot shift the
  // positions of later ones (the old loop re-searched with stale indices).
  const applyBatch = (list: Issue[]): { after: string; applied: number } => {
    const before = app.doc;
    const spans = list
      .map((i) => {
        if (!i.match) return null;
        const idx = before.indexOf(i.match, Math.max(0, i.index - 30));
        return idx === -1 ? null : { start: idx, end: idx + i.match.length, replacement: i.replacement };
      })
      .filter((x): x is { start: number; end: number; replacement: string } => x !== null)
      .sort((a, b) => b.start - a.start);
    let doc = before;
    let applied = 0;
    let lastStart = Infinity;
    for (const sp of spans) {
      if (sp.end > lastStart) continue; // overlapping span already covered
      doc = doc.slice(0, sp.start) + sp.replacement + doc.slice(sp.end);
      lastStart = sp.start;
      applied++;
    }
    return { after: doc, applied };
  };
  const runAutoFix = () => {
    const { after: doc, applied } = applyBatch(autoFixable);
    if (!applied) { app.toast("Nothing auto-fixable found.", "warn"); return; }
    app.recordChange({ engine: "writing", operation: "Auto fix (" + applied + " corrections)", reason: "High-confidence batch repair", before: app.doc, after: doc });
    commit(doc, "Auto-fixed " + applied + " issues");
    app.toast(applied + " issues corrected.");
    setConfirmAuto(false);
  };
  const runSafeFix = () => {
    const { after: doc, applied } = applyBatch(safeFixable);
    if (!applied) { app.toast("No high-confidence fixes available.", "warn"); return; }
    app.recordChange({ engine: "writing", operation: "Safe fix (" + applied + " corrections)", reason: "Spelling and punctuation only", before: app.doc, after: doc });
    commit(doc, "Safe-fixed " + applied + " issues");
    app.toast(applied + " safe corrections applied.");
  };

  // ---- find / replace -------------------------------------------------------
  const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const wholeWord = (term: string) => /^\w+$/.test(term);
  const findOccurrences = (term: string): number => {
    if (!term) return 0;
    if (wholeWord(term)) return (app.doc.match(new RegExp("\\b" + escRe(term) + "\\b", "gi")) ?? []).length;
    return app.doc.split(term).length - 1;
  };
  const findCount = find ? findOccurrences(find) : 0;
  const doReplace = (all: boolean) => {
    if (!find) return;
    const before = app.doc;
    const after = wholeWord(find)
      ? before.replace(new RegExp("\\b" + escRe(find) + "\\b", all ? "gi" : "i"), () => replaceWith)
      : all ? before.split(find).join(replaceWith) : before.replace(find, replaceWith);
    if (after === before) { app.toast("No match for “" + find + "”.", "warn"); return; }
    const n = all ? Math.max(1, findCount) : 1;
    app.recordChange({ engine: "writing", operation: (all ? "Replace all" : "Replace") + " “" + find + "”", reason: n + " occurrence" + (n === 1 ? "" : "s") + (wholeWord(find) ? " · whole word" : ""), before, after });
    commit(after, "Replaced " + n + " occurrence" + (n === 1 ? "" : "s"));
    app.toast("Replaced " + n + " occurrence" + (n === 1 ? "" : "s") + ".");
  };

  // ---- word tools ------------------------------------------------------------
  const wordAtSelection = (): string => {
    const ta = taRef.current;
    if (!ta) return "";
    let word = app.doc.slice(ta.selectionStart, ta.selectionEnd);
    if (!word || /\s/.test(word)) {
      let a = ta.selectionStart, b = ta.selectionStart;
      while (a > 0 && /[\w'’]/.test(app.doc[a - 1])) a--;
      while (b < app.doc.length && /[\w'’]/.test(app.doc[b])) b++;
      word = app.doc.slice(a, b);
    }
    return word.replace(/[.,;:!?"'’]+/g, "");
  };

  const onDoubleClick = () => {
    const ta = taRef.current;
    const word = wordAtSelection();
    if (!word) { setPop(null); return; }
    const range = ta ? sentenceAt(ta.selectionStart) : undefined;
    setPop({ word, sentence: range?.text, offset: range ? ta!.selectionStart - range.start : undefined });
    setCtx(null);
  };

  const onTextClick = () => {
    const ta = taRef.current;
    if (!ta) return;
    if (ta.selectionStart !== ta.selectionEnd) return; // drag-selecting text
    const hit = issueAtPos(ta.selectionStart);
    if (hit) {
      setActiveIssue(hit.id);
      setTab("issues");
    } else {
      setActiveIssue(null);
    }
  };

  const onContextMenu = (e: React.MouseEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
    const word = wordAtSelection();
    if (!word) { setCtx(null); return; }
    const ta = taRef.current!;
    const issue = issueAtPos(ta.selectionStart);
    setCtx({
      x: Math.min(e.clientX, window.innerWidth - 240),
      y: Math.min(e.clientY, window.innerHeight - 300),
      word,
      issue,
    });
    setPop(null);
  };

  const ignoreIssue = (i: Issue) => {
    setIgnored((s) => new Set(s).add(i.kind + ":" + i.match));
    setCtx(null);
    app.toast("Ignored: " + i.message);
  };

  const synonymsFor = (w: string): string[] => {
    const low = w.toLowerCase();
    const out = new Set<string>();
    (SYN_FORMAL[low] ?? []).forEach((x) => out.add(x));
    (SYN_PLAIN[low] ?? []).forEach((x) => out.add(x));
    for (const [k, arr] of Object.entries(SYN_FORMAL)) if (arr.includes(low)) out.add(k);
    for (const [k, arr] of Object.entries(SYN_PLAIN)) if (arr.includes(low)) out.add(k);
    out.delete(low);
    return [...out].slice(0, 8);
  };

  const replaceWord = (all: boolean, to: string, word?: string) => {
    const target = word ?? pop?.word;
    if (!target) return;
    const re = new RegExp("\\b" + target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", all ? "gi" : "i");
    const before = app.doc;
    const after = before.replace(re, to);
    if (after === before) { app.toast("No match.", "warn"); return; }
    const n = all ? before.split(target).length - 1 : 1;
    app.recordChange({ engine: "voice", operation: "Replace word “" + target + "” → “" + to + "”", reason: all ? "Replace all (" + n + ")" : "Single replacement", before, after });
    commit(after, "Replaced “" + target + "” with “" + to + "”");
    app.toast(all ? "Replaced " + n + " occurrence" + (n === 1 ? "" : "s") + " with “" + to + "”." : "Replaced with “" + to + "”.");
    setAllNext(false);
    setPop(null);
    setCtx(null);
  };

  // ---- AI pattern & inline voice engine -------------------------------------
  const paragraphs = useMemo(() => app.doc.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean), [app.doc]);
  const safeParaIdx = Math.min(activeParaIdx, Math.max(0, paragraphs.length - 1));
  const activeParagraph = paragraphs[safeParaIdx] ?? app.doc;

  const trackCaretParagraph = (pos: number) => {
    const beforeCaret = app.doc.slice(0, pos);
    const idx = beforeCaret.split(/\n{2,}/).filter((x) => x.trim().length > 0).length - 1;
    if (idx >= 0) setActiveParaIdx(Math.min(idx, Math.max(0, paragraphs.length - 1)));
  };

  // ---- Voice engine: each preset rebuilds the prose's pacing, rhythm,
  // syntax and diction, not just a word or two. `voiceScope` decides what the
  // transform covers: the sentence under the caret, the active paragraph, or
  // the whole document (references preserved).
  const applyVoicePreset = (voiceId: VoiceId) => {
    const spec = VOICE_BY_ID[voiceId];
    if (voiceScope === "sentence") {
      const ta = taRef.current;
      const pos = ta ? ta.selectionStart : 0;
      const range = sentenceAt(pos);
      if (!range) { app.toast("Place the caret inside a sentence to rewrite it.", "warn"); return; }
      const after = rewriteInVoice(range.text, voiceId, 5, app.settings.dialect);
      if (after === range.text) { app.toast("That sentence is already in “" + spec.label + "” voice.", "warn"); return; }
      setPatternModal({
        index: -1,
        before: range.text,
        after,
        fullBefore: app.doc,
        fullAfter: app.doc.slice(0, range.start) + after + app.doc.slice(range.end),
        title: `Apply “${spec.label}” voice to sentence`,
        voiceId,
      });
      return;
    }
    if (voiceScope === "doc") {
      const after = rewriteDocumentInVoice(app.doc, voiceId, 5, app.settings.dialect);
      if (after === app.doc) { app.toast("Document already reads as “" + spec.label + "”.", "warn"); return; }
      setPatternModal({
        index: -1,
        before: app.doc.slice(0, 600) + (app.doc.length > 600 ? "…" : ""),
        after: after.slice(0, 600) + (after.length > 600 ? "…" : ""),
        fullBefore: app.doc,
        fullAfter: after,
        title: `Apply “${spec.label}” voice to entire document`,
        voiceId,
      });
      return;
    }
    const p = paragraphs[safeParaIdx];
    if (!p) return;
    const after = rewriteInVoice(p, voiceId, 5, app.settings.dialect);
    if (after === p) { app.toast("¶" + (safeParaIdx + 1) + " is already in “" + spec.label + "” voice.", "warn"); return; }
    setPatternModal({
      index: safeParaIdx,
      before: p,
      after,
      title: `Apply “${spec.label}” voice to ¶${safeParaIdx + 1}`,
      voiceId,
    });
  };

  const splitActiveParagraph = () => {
    const p = paragraphs[safeParaIdx];
    if (!p) return;
    const sents = p.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [];
    if (sents.length < 3) {
      app.toast("Paragraph is already compact (fewer than 3 sentences).", "warn");
      return;
    }
    const mid = Math.ceil(sents.length / 2);
    const nextParas = [...paragraphs];
    nextParas.splice(safeParaIdx, 1, sents.slice(0, mid).join(" "), sents.slice(mid).join(" "));
    const after = nextParas.join("\n\n");
    app.recordChange({ engine: "writing", operation: `Split long ¶${safeParaIdx + 1}`, reason: "Long-paragraph readability", before: app.doc, after });
    commit(after, `Split ¶${safeParaIdx + 1} into two paragraphs`);
    app.toast(`Split ¶${safeParaIdx + 1} into two balanced paragraphs.`);
  };

  const implementPattern = (index: number) => {
    const p = paragraphs[index];
    const after = rewriteInVoice(p, "human", 5, app.settings.dialect);
    setPatternModal({ index, before: p, after, title: `Rewrite ¶${index + 1} for variation`, voiceId: "human" });
  };
  const acceptPattern = () => {
    if (!patternModal) return;
    const before = patternModal.fullBefore ?? app.doc;
    let after: string;
    if (patternModal.fullAfter) {
      after = patternModal.fullAfter;
    } else {
      const paras = [...paragraphs];
      paras[patternModal.index] = patternModal.after;
      after = paras.join("\n\n");
    }
    const label = patternModal.title ?? ("Rewrote ¶" + (patternModal.index + 1));
    app.recordChange({ engine: "voice", operation: label, reason: patternModal.voiceId ? "Voice: " + VOICE_BY_ID[patternModal.voiceId].label : "Inline voice / variation transform", before, after });
    if (patternModal.voiceId) setActiveVoice(patternModal.voiceId);
    commit(after, label);
    app.toast("Applied: " + label);
    setPatternModal(null);
  };

  // scroll the active issue card into view
  useEffect(() => {
    if (!activeIssue) return;
    const t = setTimeout(() => document.getElementById("issue-" + activeIssue)?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 40);
    return () => clearTimeout(t);
  }, [activeIssue, tab]);

  // close the context menu on outside click / escape
  useEffect(() => {
    if (!ctx) return;
    const close = () => setCtx(null);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setCtx(null);
    window.addEventListener("scroll", close, true);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("scroll", close, true); window.removeEventListener("keydown", esc); };
  }, [ctx]);

  const def = pop ? lookupLocal(pop.word) : null;
  const senses = pop ? rankSenses(pop.word, pop.sentence ?? "", pop.offset) : null;
  const forms = pop ? wordForms(pop.word) : [];
  const phraseAlt = pop ? PHRASE_ALTS[pop.word.toLowerCase()] : null;
  const ants = pop ? ANTONYMS[pop.word.toLowerCase()] : null;

  // Contextual alternatives: rank candidates against the grammatical slot the
  // word occupies, so the environment (not raw edit distance) picks the fix.
  const spellingAlts = (i: Issue): string[] => {
    if (i.kind !== "spelling" || !i.match) return [];
    let sStart = i.index;
    while (sStart > 0 && !/[.!?¶\n]/.test(app.doc[sStart - 1])) sStart--;
    let sEnd = i.index + i.match.length;
    while (sEnd < app.doc.length && !/[.!?\n]/.test(app.doc[sEnd])) sEnd++;
    const ctx: SlotCtx = { sentence: app.doc.slice(sStart, sEnd), start: i.index - sStart };
    const { slot } = slotAt(ctx);
    const ranked = rankForSlot(suggestFor(i.match, 6, app.settings.dialect), i.match, slot);
    return ranked.filter((s) => s !== i.replacement?.toLowerCase()).slice(0, 3);
  };

  // ---- undo / redo / committed edits ------------------------------------------
  const pushHist = (prev: string) => {
    const h = histRef.current;
    if (h.past[h.past.length - 1] === prev) return;
    h.past.push(prev);
    if (h.past.length > 80) h.past.shift();
    h.future = [];
  };
  const commit = (next: string, auditMsg?: string) => {
    pushHist(app.doc);
    lastEditRef.current = Date.now();
    app.setDoc(next, auditMsg);
  };
  const undo = () => {
    const prev = histRef.current.past.pop();
    if (prev === undefined) return;
    histRef.current.future.push(app.doc);
    lastEditRef.current = Date.now();
    app.setDoc(prev);
  };
  const redo = () => {
    const next = histRef.current.future.pop();
    if (next === undefined) return;
    histRef.current.past.push(app.doc);
    lastEditRef.current = Date.now();
    app.setDoc(next);
  };
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const now = Date.now();
    if (now - lastEditRef.current > 700) pushHist(app.doc);
    lastEditRef.current = now;
    app.setDoc(e.target.value);
  };
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const mod = e.ctrlKey || e.metaKey;
    const k = e.key.toLowerCase();
    if (mod && k === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
    else if (mod && k === "y") { e.preventDefault(); redo(); }
  };

  // ---- sentence rewrite from the caret -----------------------------------------
  const sentenceAt = (pos: number): { start: number; end: number; text: string } | null => {
    const doc = app.doc;
    let s = pos;
    while (s > 0 && doc[s - 1] !== "\n" && (s < 2 || !/[.!?]\s/.test(doc.slice(s - 2, s)))) s--;
    const tail = doc.slice(pos);
    const m = tail.search(/[.!?\n]/);
    const e = m === -1 ? doc.length : pos + m + 1;
    const text = doc.slice(s, e).trim();
    if (text.split(/\s+/).length < 3) return null;
    return { start: s, end: e, text };
  };
  const rewriteRange = (idx: number, mode: RewriteMode, label: string) => {
    const range = sentenceAt(idx);
    if (!range) { app.toast("Could not locate the sentence to rewrite.", "warn"); return; }
    const out = rewriteSentences(range.text, mode, 4, { citations: true, terminology: true, quotations: true }, app.settings.dialect);
    const rewritten = out.map((c) => c.rewritten || c.original).join(" ");
    if (rewritten === range.text) { app.toast("That sentence is already tight in “" + label + "”.", "warn"); return; }
    const before = app.doc;
    const after = before.slice(0, range.start) + rewritten + before.slice(range.end);
    app.recordChange({ engine: "voice", operation: label + " · 1 sentence", reason: "Voice engine · " + mode, before, after });
    commit(after, label + ": 1 sentence");
    app.toast(label + " applied to the sentence.");
  };
  const rewriteAtCaret = (mode: RewriteMode, label: string) => {
    const ta = taRef.current;
    if (!ta) return;
    rewriteRange(ta.selectionStart, mode, label);
  };

  return (
    <div className="flex h-full min-h-0">
      {/* paper */}
      <div className="flex min-w-0 flex-1 flex-col p-4 lg:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="overline-label">Document editor</p>
            <h1 className="font-display text-[20px] font-bold tracking-tight text-mist-100">Draft workspace</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-md border border-ink-600 bg-ink-800 p-0.5">
              {(["write", "read"] as const).map((v) => (
                <button key={v} onClick={() => setView(v)}
                  className={"rounded px-3 py-1 font-display text-[12px] font-semibold " + (view === v ? "bg-mint-900 text-mint-300" : "text-mist-500")}>
                  {v === "write" ? "Write" : "Read"}
                </button>
              ))}
            </div>
            <button className="btn-ghost" onClick={() => setFindOpen(!findOpen)}><IcSearch size={13} /> Find</button>
            <button className="btn-ghost" onClick={() => { app.snapshot("Manual checkpoint"); app.toast("Version saved"); }}><IcClock size={13} /> Save version</button>
          </div>
        </div>

        {findOpen && (
          <div className="anim-rise mb-3 flex flex-wrap items-center gap-2 rounded-md border border-ink-600 bg-ink-850 px-3 py-2">
            <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find…" className="input-dark w-40" />
            <input value={replaceWith} onChange={(e) => setReplaceWith(e.target.value)} placeholder="Replace with…" className="input-dark w-40" />
            <button className="btn-ghost px-2.5 py-1 text-[11.5px]" onClick={() => doReplace(false)} disabled={!findCount}>Replace</button>
            <button className="btn-ghost px-2.5 py-1 text-[11.5px]" onClick={() => doReplace(true)} disabled={!findCount}>
              Replace all{find ? " (" + findCount + ")" : ""}
            </button>
            {find && (
              <span className="font-mono text-[10.5px] text-mist-500">
                {findCount} occurrence{findCount === 1 ? "" : "s"} found{wholeWord(find) ? " · whole word" : ""}
              </span>
            )}
            <button className="ml-auto rounded p-1 text-mist-500 hover:text-mist-200" aria-label="Close find bar" onClick={() => setFindOpen(false)}><IcX size={14} /></button>
          </div>
        )}

        {/* voice studio bar — scope + voice presets */}
        <div className="mb-2.5 rounded-lg border border-ink-700 bg-ink-850/90 px-3 py-2.5">
          <div className="mb-2 flex items-center gap-2">
            <p className="overline-label">Voice</p>
            <div className="flex rounded border border-ink-600 bg-ink-900 p-0.5">
              {([["sentence", "Sentence"], ["paragraph", `¶${safeParaIdx + 1}`], ["doc", "Document"]] as const).map(([id, lbl]) => (
                <button
                  key={id}
                  onClick={() => setVoiceScope(id)}
                  className={"rounded px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wider transition-colors " + (voiceScope === id ? "bg-mint-900 text-mint-300" : "text-mist-500 hover:text-mist-200")}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <span className="ml-auto text-[10.5px] text-mist-500">
              Rewrites pacing, syntax &amp; diction — not just words
            </span>
            <button
              onClick={splitActiveParagraph}
              className="rounded border border-ink-600 bg-ink-800 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-cyan-300 hover:border-cyan-500/60"
              title="Split active long paragraph into two balanced paragraphs"
            >
              Split ¶{safeParaIdx + 1}
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {VOICE_SPECS.map((v) => (
              <button
                key={v.id}
                onClick={() => applyVoicePreset(v.id)}
                title={`${v.hint}\nChanges: ${v.transforms.join(" · ")}\nApplies to ${voiceScope === "paragraph" ? "¶" + (safeParaIdx + 1) : voiceScope === "sentence" ? "the sentence at the caret" : "the whole document"}`}
                className={"group flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all " + (activeVoice === v.id ? "border-mint-500/70 bg-mint-900/60 text-mint-200" : "border-ink-600 bg-ink-800/70 text-mist-200 hover:border-mint-600/60 hover:text-mint-300")}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: v.tone }} />
                {v.label}
              </button>
            ))}
          </div>
        </div>

        {/* tiered fix bar */}
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-md border border-ink-700 bg-ink-850 px-3 py-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-mist-500">{autoFixable.length} fixable · {safeFixable.length} safe</span>
          <button className="btn-primary px-3 py-1.5 text-[12px]" onClick={() => setConfirmAuto(true)} disabled={!autoFixable.length}>
            <IcZapMini /> Auto fix {autoFixable.length ? autoFixable.length : ""}
          </button>
          <button className="btn-ghost px-3 py-1.5 text-[12px]" onClick={runSafeFix} disabled={!safeFixable.length}>
            <IcCheck size={12} /> Safe fix
          </button>
          <span className="hidden text-[10.5px] text-mist-600 sm:inline">Safe fix touches spelling &amp; punctuation only. Right-click any word for more actions.</span>
          {confirmAuto && (
            <span className="anim-rise flex items-center gap-2 rounded-md border border-mint-600/50 bg-mint-900/50 px-2.5 py-1.5">
              <span className="text-[11.5px] text-mint-200">{autoFixable.length} issues will be corrected.</span>
              <button className="btn-primary px-2 py-0.5 text-[11px]" onClick={runAutoFix}>Apply</button>
              <button className="btn-ghost px-2 py-0.5 text-[11px]" onClick={() => { setConfirmAuto(false); setTab("issues"); }}>Review</button>
            </span>
          )}
        </div>

        {view === "write" ? (
          <div className="paper-sheet relative min-h-0 flex-1 overflow-hidden rounded-lg border border-ink-600">
            <div className="pointer-events-none absolute left-0 top-0 z-20 h-full w-10 border-r border-[rgba(227,98,80,0.25)]" />
            {/* backdrop: identical metrics, renders the live squiggle marks */}
            <div
              ref={backdropRef}
              aria-hidden
              className="absolute inset-0 overflow-hidden whitespace-pre-wrap break-words px-14 py-8 font-sans text-[14.5px] leading-[28px] text-paperink"
              style={{ scrollbarGutter: "stable" }}
            >
              {marks.map((seg, i) =>
                seg.issue ? (
                  <mark
                    key={i}
                    title={seg.issue.message}
                    className={"mark-issue mark-" + seg.issue.severity + (activeIssue === seg.issue.id ? " ring-1 ring-coral-400" : "")}
                  >
                    {seg.text}
                  </mark>
                ) : (
                  <React.Fragment key={i}>{seg.text}</React.Fragment>
                ),
              )}
              {"\u200b"}
            </div>
            <textarea
              ref={taRef}
              value={app.doc}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onScroll={(e) => {
                const b = backdropRef.current;
                if (b) { b.scrollTop = e.currentTarget.scrollTop; b.scrollLeft = e.currentTarget.scrollLeft; }
              }}
              onDoubleClick={onDoubleClick}
              onContextMenu={onContextMenu}
              onMouseUp={(e) => { onTextClick(); trackCaretParagraph(e.currentTarget.selectionStart); }}
              onKeyUp={(e) => trackCaretParagraph(e.currentTarget.selectionStart)}
              spellCheck={false}
              style={{ scrollbarGutter: "stable" }}
              className="absolute inset-0 z-10 h-full w-full resize-none overflow-y-auto bg-transparent px-14 py-8 font-sans text-[14.5px] leading-[28px] text-transparent caret-[#1e2b23] outline-none selection:bg-[rgba(85, 179, 136, 0.45)] placeholder:text-[#9aa89e]"
              placeholder="Begin writing. Wrong words are underlined live. Double-click a word for synonyms; right-click for quick fixes."
            />
          </div>
        ) : (
          <div className="paper-sheet min-h-0 flex-1 overflow-y-auto rounded-lg border border-ink-600 px-14 py-8">
            {paragraphs.map((p, i) => (
              <p key={i} className="mb-5 font-sans text-[14.5px] leading-[28px] text-paperink">{p}</p>
            ))}
          </div>
        )}

        {/* right-click quick actions */}
        {ctx && view === "write" && (
          <>
            <div className="fixed inset-0 z-[70]" onClick={() => setCtx(null)} onContextMenu={(e) => { e.preventDefault(); setCtx(null); }} />
            <div className="anim-rise fixed z-[75] w-56 rounded-md border border-ink-600 bg-ink-800 p-1 shadow-2xl" style={{ left: ctx.x, top: ctx.y }}>
              <p className="px-2.5 pb-1 pt-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-mist-500">“{ctx.word}”</p>
              {ctx.issue && ctx.issue.replacement && (
                <button className="flex w-full items-center gap-2 rounded px-2.5 py-2 text-left text-[12.5px] text-mint-300 hover:bg-mint-900/60"
                  onClick={() => { applyIssue(ctx.issue!); setCtx(null); }}>
                  <IcCheck size={13} /> Fix → “{ctx.issue.replacement}”
                </button>
              )}
              {ctx.issue && ctx.issue.kind === "spelling" && suggestFor(ctx.word).slice(0, 3).map((s) => (
                <button key={s} className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-[12.5px] text-mist-200 hover:bg-ink-700"
                  onClick={() => { applyIssue(ctx.issue!, /^[A-Z]/.test(ctx.word) ? s[0].toUpperCase() + s.slice(1) : s); setCtx(null); }}>
                  <span className="w-3 text-mint-500">·</span> {s}
                </button>
              ))}
              <button className="flex w-full items-center gap-2 rounded px-2.5 py-2 text-left text-[12.5px] text-mist-200 hover:bg-ink-700"
                onClick={() => { const ta = taRef.current; const r = ta ? sentenceAt(ta.selectionStart) : undefined; setPop({ word: ctx.word, sentence: r?.text, offset: r && ta ? ta.selectionStart - r.start : undefined }); setCtx(null); }}>
                <IcSearch size={13} className="text-cyan-400" /> Synonyms &amp; antonyms
              </button>
              <button className="flex w-full items-center gap-2 rounded px-2.5 py-2 text-left text-[12.5px] text-mist-200 hover:bg-ink-700"
                onClick={() => { rewriteAtCaret("natural", "Rewrite sentence"); setCtx(null); }}>
                <IcPen size={13} className="text-mint-400" /> Rewrite sentence
              </button>
              <button className="flex w-full items-center gap-2 rounded px-2.5 py-2 text-left text-[12.5px] text-mist-200 hover:bg-ink-700"
                onClick={() => { rewriteAtCaret("concise", "Make concise"); setCtx(null); }}>
                <IcZapMini /> Make concise
              </button>
              <button className="flex w-full items-center gap-2 rounded px-2.5 py-2 text-left text-[12.5px] text-mist-200 hover:bg-ink-700"
                onClick={() => {
                  app.setDictionary([...app.dictionary, ctx.word.toLowerCase()]);
                  app.log("user", "Added “" + ctx.word + "” to personal dictionary");
                  app.toast("Added “" + ctx.word + "” to dictionary");
                  setCtx(null);
                }}>
                <IcCheck size={13} className="text-mist-400" /> Add to dictionary
              </button>
              {ctx.issue && (
                <button className="flex w-full items-center gap-2 rounded px-2.5 py-2 text-left text-[12.5px] text-mist-400 hover:bg-ink-700"
                  onClick={() => ignoreIssue(ctx.issue!)}>
                  <IcX size={13} /> Ignore finding
                </button>
              )}
            </div>
          </>
        )}

        {/* word popover */}
        {pop && view === "write" && (
          <div className="anim-rise mt-3 rounded-md border border-cyan-500/40 bg-ink-850 p-3.5">
            <div className="flex items-center justify-between">
              <p className="font-display text-[15px] font-bold text-mist-100">“{pop.word}”</p>
              <button className="rounded p-1 text-mist-500 hover:text-mist-200" onClick={() => setPop(null)}><IcX size={14} /></button>
            </div>
            {def && <p className="mt-1 text-[12px] text-mist-300">{def.def}</p>}
            {senses && senses.length > 0 && (
              <div className="mt-2 space-y-1">
                <p className="overline-label">Senses · ranked for this sentence</p>
                {senses.map((s, i) => (
                  <p key={s.sense} className="text-[11.5px] text-mist-400">
                    <span className={s.likely ? "text-mint-300" : "text-cyan-300"}>{s.sense}</span>
                    {s.likely && <span className="ml-1.5 rounded-full bg-mint-900 px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-wider text-mint-300">likely here</span>}
                    <span className="text-mist-500"> — {s.alts.join(", ")}</span>
                  </p>
                ))}
              </div>
            )}
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {(() => {
                const top = senses?.[0]?.alts ?? [];
                const merged = [...top, ...synonymsFor(pop.word)].filter((v, i, arr) => arr.indexOf(v) === i);
                return merged.map((s) => {
                  const contextual = top.includes(s);
                  return (
                    <button key={"s" + s} onClick={() => replaceWord(allNext, s)} title={contextual ? "Ranked for this sentence" : "General synonym"}
                      className={"rounded-full border px-2.5 py-1 text-[11px] transition-colors " + (contextual ? "border-mint-600/60 bg-mint-900/60 text-mint-300 hover:bg-mint-900" : "border-mint-600/40 bg-mint-900/40 text-mint-300/80 hover:bg-mint-900")}>
                      {s}
                    </button>
                  );
                });
              })()}
              {(ants ?? []).map((s) => (
                <button key={"a" + s} onClick={() => replaceWord(allNext, s)} className="rounded-full border border-coral-500/40 bg-coral-900/30 px-2.5 py-1 text-[11px] text-coral-300 hover:bg-coral-900/60" title="Antonym">¬ {s}</button>
              ))}
              {forms.map((s) => (
                <button key={"f" + s} onClick={() => replaceWord(allNext, s)} className="rounded-full border border-ink-600 bg-ink-800 px-2.5 py-1 text-[11px] text-mist-400 hover:text-mist-200" title="Word form">{s}</button>
              ))}
              {(phraseAlt ?? []).map((s) => (
                <button key={"p" + s} onClick={() => replaceWord(allNext, s)} className="rounded-full border border-cyan-500/40 bg-cyan-900/40 px-2.5 py-1 text-[11px] text-cyan-300 hover:bg-cyan-900" title="Phrase alternative">{s}</button>
              ))}
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <button
                className={"px-2.5 py-1 text-[11px] rounded border transition-colors " + (allNext ? "border-cyan-500/60 bg-cyan-900/50 text-cyan-300" : "border-ink-600 text-mist-400 hover:text-mist-200")}
                onClick={() => setAllNext(!allNext)}
                title="When on, the next alternative you pick replaces every occurrence in the document">
                Replace all: {allNext ? "on" : "off"}
              </button>
              <button className="btn-ghost px-2.5 py-1 text-[11px]" onClick={() => { app.setDictionary([...app.dictionary, pop.word.toLowerCase()]); app.toast("Added to dictionary"); setPop(null); }}><IcCheck size={11} /> Add to dictionary</button>
            </div>
            <p className="mt-2 text-[9.5px] leading-relaxed text-mist-600">
              {app.online ? "Bundled local lexicon shown. Online dictionary services can extend this entry." : "Offline dictionary: bundled local lexicon, no network needed."}
            </p>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md border border-ink-700 bg-ink-850 px-3.5 py-2 font-mono text-[10.5px] uppercase tracking-wider text-mist-500">
          <span>{a.words} words</span><span className="text-ink-500">·</span>
          <span>{a.sentences} sentences</span><span className="text-ink-500">·</span>
          <span>{a.paragraphs} ¶</span>
          {(() => {
            const struct = a.issues.filter((i) => i.kind === "structure").length;
            return struct > 0 ? <><span className="text-ink-500">·</span><span className="text-amber-400">{struct} layout note{struct === 1 ? "" : "s"}</span></> : null;
          })()}
          <span className="ml-auto flex items-center gap-1.5 text-mint-500"><span className="led" /> engines live</span>
        </div>
      </div>

      {/* rail */}
      <aside className="flex w-[340px] shrink-0 flex-col border-l border-ink-700 bg-ink-900/60">
        <div className="flex border-b border-ink-700">
          {(["issues", "linguistics", "patterns", "changes", "versions"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={"flex-1 px-1 py-3 font-display text-[10.5px] font-semibold transition-colors " + (tab === t ? "bg-ink-850 text-mint-300 shadow-[inset_0_-2px_0_#34c986]" : "text-mist-500 hover:text-mist-200")}>
              {t === "issues" ? "Issues " + visibleIssues.length : t === "linguistics" ? "Voice/Ling" : t === "patterns" ? "Patterns" : t === "changes" ? "Changes" : "Vers."}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {tab === "linguistics" && (
            a.words === 0 ? (
              <Empty icon={<IcPen size={22} className="text-mist-500" />} title="Nothing to analyse yet" sub="Start writing or paste text — voice, rhythm and linguistics are computed from your document." />
            ) : (
              <LinguisticRail
                text={voiceScope === "doc" ? app.doc : activeParagraph}
                scopeLabel={voiceScope === "doc" ? "Entire document" : `Paragraph ${safeParaIdx + 1} (${activeParagraph.split(/\s+/).filter(Boolean).length} words)`}
                onSplitPara={splitActiveParagraph}
              />
            )
          )}
          {tab === "issues" && (
            a.words === 0 ? (
              <Empty icon={<IcPen size={22} className="text-mist-500" />} title="Nothing to check yet" sub="Spelling, grammar, paragraphing and style checks run on your text as you write." />
            ) : visibleIssues.length === 0 ? (
              <Empty icon={<IcCheck size={22} className="text-mint-500" />} title="No findings" sub="Spelling, grammar, paragraphing, spacing and style checks all pass." />
            ) : (
              <div className="space-y-4">
                {ignored.size > 0 && (
                  <button
                    onClick={() => { setIgnored(new Set()); app.toast("Ignored findings restored"); }}
                    className="w-full rounded-md border border-ink-600 bg-ink-850 px-3 py-2 text-left text-[11px] text-mist-400 hover:text-mist-200">
                    {ignored.size} finding{ignored.size === 1 ? "" : "s"} ignored · click to restore
                  </button>
                )}
                {groups.map(([kind, list]) => (
                  <section key={kind}>
                    <p className="overline-label mb-1.5 px-1">{KIND_LABEL[kind as Issue["kind"]]} · {list.length}</p>
                    <ul className="space-y-1.5">
                      {list.map((i) => (
                        <li key={i.id} id={"issue-" + i.id}
                          className={"rounded-md border bg-ink-850 p-2.5 transition-colors " + (activeIssue === i.id ? "border-coral-500/60" : "border-ink-700 hover:border-ink-500")}>
                          <div className="flex items-start gap-2">
                            <SevDot sev={i.severity} />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-[12px] leading-snug text-mist-200">{i.message}</p>
                                {typeof i.confidence === "number" && (
                                  <span
                                    title="Engine confidence that this finding is correct"
                                    className={"shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[8.5px] " + (i.confidence >= 0.85 ? "bg-coral-900/60 text-coral-300" : i.confidence >= 0.6 ? "bg-amber-900/50 text-amber-300" : "bg-ink-700 text-mist-400")}>
                                    {Math.round(i.confidence * 100)}%
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-[10.5px] leading-snug text-mist-500">{KIND_WHY[i.kind]}</p>
                              {i.why && (
                                <p className="mt-1 rounded border-l-2 border-cyan-500/50 bg-cyan-900/15 px-2 py-1 text-[10px] leading-snug text-mist-400">
                                  <span className="font-semibold text-cyan-300">Why: </span>{i.why}
                                </p>
                              )}
                              {i.match && (
                                <p className="mt-1.5 truncate rounded bg-ink-900 px-2 py-1 font-mono text-[10.5px] text-mist-400">
                                  …{i.context.split(i.match)[0]}<mark className="rounded-sm bg-coral-500/25 px-0.5 text-coral-300">{i.match}</mark>{i.context.split(i.match).slice(1).join("")}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-1.5 pl-3.5">
                            {i.replacement !== "" && (
                              <button onClick={() => applyIssue(i)} className="inline-flex items-center gap-1 rounded border border-mint-600/50 bg-mint-900/50 px-2 py-1 text-[10.5px] font-medium text-mint-300 hover:bg-mint-900">
                                <IcCheck size={11} /> Apply “{i.replacement || "∅"}”
                              </button>
                            )}
                            {spellingAlts(i).map((s) => (
                              <button key={s} onClick={() => applyIssue(i, /^[A-Z]/.test(i.match) ? s[0].toUpperCase() + s.slice(1) : s)}
                                className="rounded border border-ink-600 px-2 py-1 text-[10.5px] text-mist-300 hover:border-mint-600/60 hover:text-mint-300">
                                {s}
                              </button>
                            ))}
                            {i.kind === "spelling" && i.match && (
                              <button onClick={() => { app.setDictionary([...app.dictionary, i.match.toLowerCase()]); app.toast("Added to dictionary"); }}
                                className="rounded border border-ink-600 px-2 py-1 text-[10.5px] text-mist-400 hover:text-mist-200">
                                Add to dictionary
                              </button>
                            )}
                            {i.match && (
                              <button
                                onClick={() => {
                                  const idx = app.doc.indexOf(i.match, Math.max(0, i.index - 40));
                                  if (idx === -1) return;
                                  setView("write");
                                  requestAnimationFrame(() => {
                                    const ta = taRef.current;
                                    if (!ta) return;
                                    ta.focus();
                                    ta.setSelectionRange(idx, idx + i.match.length);
                                    const line = app.doc.slice(0, idx).split("\n").length - 1;
                                    ta.scrollTop = Math.max(0, line * 28 - 120);
                                  });
                                }}
                                className="rounded border border-transparent px-2 py-1 text-[10.5px] text-mist-600 hover:text-mist-200">
                                Locate
                              </button>
                            )}
                            <button onClick={() => ignoreIssue(i)} className="rounded border border-transparent px-2 py-1 text-[10.5px] text-mist-600 hover:text-mist-300">
                              Ignore
                            </button>
                            {(i.kind === "clarity" || i.kind === "rhythm" || i.kind === "grammar" || i.kind === "wordiness" || i.kind === "passive" || i.kind === "style") && (
                              <>
                                <button onClick={() => rewriteRange(i.index, "natural", "Rewrite sentence")}
                                  className="rounded border border-cyan-500/40 px-2 py-1 text-[10.5px] text-cyan-300 hover:bg-cyan-900/50">
                                  Rewrite
                                </button>
                                <button onClick={() => rewriteRange(i.index, "concise", "Make concise")}
                                  className="rounded border border-ink-600 px-2 py-1 text-[10.5px] text-mist-400 hover:text-mist-200">
                                  Concise
                                </button>
                              </>
                            )}
                            {i.replacement === "" && <span className="font-mono text-[9px] uppercase tracking-wider text-mist-600">manual review</span>}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            )
          )}

          {tab === "patterns" && (
            a.words === 0 ? (
              <Empty icon={<IcPen size={22} className="text-mist-500" />} title="Nothing to scan yet" sub="Paragraph rhythm and formulaic-pattern checks run on your text." />
            ) : (
            <ul className="space-y-1.5">
              {a.paragraphRisks.filter((p) => p.band === "elevated" || p.band === "high" || p.band === "moderate").map((p) => (
                <li key={p.index} className="rounded-md border border-ink-700 bg-ink-850 p-2.5">
                  <p className="text-[12px] font-medium text-mist-200">Paragraph {p.index + 1} · {p.risk}% machine-consistent</p>
                  <p className="mt-0.5 text-[10.5px] text-mist-500">{p.signals.join(" · ")}</p>
                  <button className="btn-ghost mt-2 px-2 py-1 text-[10.5px]" onClick={() => implementPattern(p.index)}><IcZapMini /> Implement suggestion</button>
                </li>
              ))}
              {a.paragraphRisks.every((p) => p.band === "low" || p.band === "inconclusive") && (
                <Empty icon={<IcCheck size={22} className="text-mint-500" />} title="No formulaic patterns" sub="No paragraph reads as machine-consistent enough to warrant a rewrite." />
              )}
            </ul>
            )
          )}

          {tab === "changes" && (
            app.changes.length === 0 ? (
              <Empty icon={<IcClock size={22} className="text-mist-500" />} title="No tracked changes" sub="Every fix, rewrite and replacement is recorded here with undo." />
            ) : (
              <ul className="space-y-1.5">
                {app.changes.map((c) => (
                  <li key={c.id} className="rounded-md border border-ink-700 bg-ink-850 p-2.5">
                    <p className="text-[12px] font-medium text-mist-200">{c.operation}</p>
                    <p className="font-mono text-[9.5px] uppercase tracking-wider text-mist-500">{c.engine} · {timeAgo(c.at)} · {c.reason}</p>
                    <button className="btn-ghost mt-1.5 px-2 py-1 text-[10.5px]" onClick={() => { app.setDoc(c.before, "Undid: " + c.operation); app.toast("Reverted: " + c.operation); }}>
                      <IcRestore size={11} /> Undo
                    </button>
                  </li>
                ))}
              </ul>
            )
          )}

          {tab === "versions" && (
            <ul className="space-y-1.5">
              {app.versions.map((v, idx) => (
                <li key={v.id} className={"rounded-md border p-2.5 " + (idx === 0 ? "border-mint-600/50 bg-mint-900/30" : "border-ink-700 bg-ink-850")}>
                  <div className="flex items-center gap-2">
                    <IcLayers size={13} className={idx === 0 ? "text-mint-400" : "text-mist-500"} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-medium text-mist-200">{v.label}</p>
                      <p className="font-mono text-[9.5px] uppercase tracking-wider text-mist-500">{timeAgo(v.at)} · {v.words} words{idx === 0 ? " · current" : ""}</p>
                    </div>
                    {idx !== 0 && (
                      <button onClick={() => { app.snapshot("Before restore"); app.restore(v); }} className="inline-flex items-center gap-1 rounded border border-ink-600 px-2 py-1 text-[10.5px] text-mist-300 hover:border-mint-600/60 hover:text-mint-300">
                        <IcRestore size={11} /> Restore
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      {/* pattern before/after modal */}
      {patternModal && (() => {
        const spec = patternModal.voiceId ? VOICE_BY_ID[patternModal.voiceId] : null;
        const pv = patternModal.voiceId ? previewVoice(patternModal.before, patternModal.voiceId, 5, app.settings.dialect) : null;
        const afterPv = patternModal.voiceId ? previewVoice(patternModal.after, patternModal.voiceId, 5, app.settings.dialect) : null;
        return (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink-950/70 p-4 backdrop-blur-[2px]" onClick={() => setPatternModal(null)}>
          <div className="anim-rise w-full max-w-3xl rounded-lg border border-ink-600 bg-ink-900" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-ink-700 px-5 py-3.5">
              <div className="min-w-0">
                <p className="font-display text-[15px] font-bold text-mist-100">{patternModal.title ?? `Rewrite ¶${patternModal.index + 1} for variation`}</p>
                {spec && (
                  <p className="mt-0.5 text-[11px] text-mist-500">
                    {spec.hint}
                    {pv && afterPv && (
                      <span className="ml-2 font-mono text-[10px] text-cyan-300">
                        {pv.stats.sentences} → {afterPv.stats.sentences} sentences · {pv.stats.avgWords} → {afterPv.stats.avgWords} words/sentence
                      </span>
                    )}
                  </p>
                )}
              </div>
              <button className="rounded p-1 text-mist-400 hover:text-mist-100" onClick={() => setPatternModal(null)}><IcX size={16} /></button>
            </div>
            {spec && (
              <div className="flex flex-wrap gap-1.5 border-b border-ink-700 px-5 py-2.5">
                {spec.transforms.map((t) => (
                  <span key={t} className="rounded-full border border-ink-600 bg-ink-800/70 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-mist-400">{t}</span>
                ))}
              </div>
            )}
            <div className="grid max-h-[56vh] gap-4 overflow-y-auto p-5 md:grid-cols-2">
              <div>
                <p className="overline-label mb-1.5">Before</p>
                <p className="whitespace-pre-line rounded-md border border-ink-700 bg-ink-800/60 p-3 text-[12.5px] leading-relaxed text-mist-400">{patternModal.before}</p>
              </div>
              <div>
                <p className="overline-label mb-1.5">After</p>
                <p className="whitespace-pre-line rounded-md border border-mint-600/30 bg-mint-900/25 p-3 text-[12.5px] leading-relaxed text-mist-100">{patternModal.after}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-ink-700 px-5 py-3.5">
              <button className="btn-ghost" onClick={() => implementPattern(patternModal.index)}>Regenerate</button>
              <button className="btn-ghost" onClick={() => setPatternModal(null)}>Reject</button>
              <button className="btn-primary" onClick={acceptPattern}><IcCheck size={13} /> Accept</button>
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
}

function IcZapMini() {
  return (
    <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />
    </svg>
  );
}

function Empty({ icon, title, sub }: { icon: React.ReactNode; title: string; sub: string }) {
  return (
    <div className="rounded-md border border-dashed border-ink-600 px-4 py-8 text-center">
      <div className="mx-auto mb-2 w-fit">{icon}</div>
      <p className="text-[13px] font-medium text-mist-200">{title}</p>
      <p className="mt-1 text-[11.5px] text-mist-500">{sub}</p>
    </div>
  );
}

export function EditorGlyph() { return <IcPen size={14} />; }
