import React, { useEffect, useMemo, useRef, useState } from "react";
import type { AppCtx } from "../state";
import { timeAgo } from "../state";
import type { Issue } from "../lib/analysis";
import { SYN_FORMAL, SYN_PLAIN } from "../lib/data";
import { IcCheck, IcRestore, IcClock, SevDot, IcLayers, IcShield, IcX } from "./ui";

const KIND_LABEL: Record<Issue["kind"], string> = {
  spelling: "Spelling", grammar: "Grammar", wordiness: "Wordiness",
  passive: "Passive voice", style: "Style", dialect: "Dialect",
  repetition: "Repetition", clarity: "Clarity", rhythm: "Sentence intelligence",
};

// ------------------------------- word tools --------------------------------

const GROUPS: string[][] = [
  ["good", "excellent", "solid", "sound"], ["bad", "poor", "weak"], ["big", "large", "vast"],
  ["small", "slight", "minor"], ["show", "reveal", "demonstrate", "display"],
  ["important", "vital", "crucial", "key"], ["clear", "evident", "plain", "obvious"],
  ["hard", "difficult", "demanding"], ["easy", "simple", "straightforward"],
  ["fast", "rapid", "swift", "quick"], ["slow", "gradual", "unhurried"],
  ["help", "aid", "assist"], ["use", "employ", "apply"], ["think", "believe", "reckon", "consider"],
  ["say", "state", "remark", "observe"], ["get", "obtain", "gain"],
  ["start", "begin", "open", "commence"], ["end", "close", "conclude", "finish"],
  ["new", "fresh", "recent", "novel"], ["old", "aged", "venerable"],
  ["great", "fine", "notable"], ["strong", "robust", "sturdy"], ["weak", "frail", "feeble"],
  ["bright", "luminous", "vivid"], ["calm", "serene", "composed"],
  ["happy", "glad", "content"], ["sad", "sombre", "heavy"], ["angry", "furious", "irate"],
  ["cold", "chilly", "frigid"], ["warm", "mild", "balmy"], ["rich", "wealthy", "affluent"],
  ["silent", "mute", "hushed"], ["loud", "noisy", "thunderous"],
  ["ancient", "antique", "old"], ["modern", "contemporary", "current"],
];
const ANTONYM_PAIRS: string[][] = [
  ["good", "bad"], ["big", "small"], ["fast", "slow"], ["hard", "easy"], ["start", "end"],
  ["strong", "weak"], ["clear", "obscure"], ["accept", "refuse"], ["rise", "fall"],
  ["open", "close"], ["early", "late"], ["simple", "complex"], ["ancient", "modern"],
  ["honest", "deceitful"], ["calm", "turbulent"], ["expand", "contract"], ["include", "exclude"],
  ["remember", "forget"], ["create", "destroy"], ["increase", "decrease"], ["public", "private"],
  ["possible", "impossible"], ["visible", "invisible"], ["certain", "doubtful"],
  ["victory", "defeat"], ["light", "dark"], ["warm", "cold"], ["rich", "poor"], ["loud", "silent"],
];

function synonymsOf(word: string): string[] {
  const w = word.toLowerCase();
  const out = new Set<string>();
  for (const g of GROUPS) {
    if (g.includes(w)) g.forEach((x) => x !== w && out.add(x));
  }
  (SYN_FORMAL[w] ?? []).forEach((x) => out.add(x));
  (SYN_PLAIN[w] ?? []).forEach((x) => out.add(x));
  for (const [k, v] of Object.entries(SYN_FORMAL)) if (v.includes(w)) out.add(k);
  for (const [k, v] of Object.entries(SYN_PLAIN)) if (v.includes(w)) out.add(k);
  return [...out].slice(0, 8);
}

function antonymOf(word: string): string | null {
  const w = word.toLowerCase();
  for (const [a, b] of ANTONYM_PAIRS) {
    if (a === w) return b;
    if (b === w) return a;
  }
  return null;
}

function matchCase(replacement: string, original: string): string {
  if (!original) return replacement;
  if (original[0] === original[0].toUpperCase()) return replacement[0].toUpperCase() + replacement.slice(1);
  return replacement;
}

interface WordPop { word: string; index: number; x: number; y: number }

// ------------------------------ reading view -------------------------------

function ReadingView({ app, marks, onWord }: {
  app: AppCtx;
  marks: { start: number; end: number; issue: Issue }[];
  onWord: (pop: WordPop) => void;
}) {
  const { body } = useMemo(() => {
    const refMatch = app.doc.search(/\n\s*References\s*\n/i);
    return { body: refMatch > -1 ? app.doc.slice(0, refMatch) : app.doc };
  }, [app.doc]);

  const paragraphs = body.split(/\n{2,}/).filter((p) => p.trim());
  const risks = app.analysis.paragraphRisks;

  const handleDbl = (e: React.MouseEvent, paraText: string) => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) return;
    const word = sel.toString().trim();
    if (!word || word.length > 24 || /\n/.test(word)) return;
    const el = (e.target as HTMLElement).closest("p");
    if (!el) return;
    const range = sel.getRangeAt(0);
    // Offset of the selection start within the paragraph's plain text.
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let pos = 0;
    let node = walker.nextNode();
    while (node) {
      if (node === range.startContainer) { pos += range.startOffset; break; }
      pos += (node.nodeValue ?? "").length;
      node = walker.nextNode();
    }
    const docOffset = app.doc.indexOf(paraText);
    if (docOffset === -1) return;
    let index = docOffset + pos;
    if (app.doc.slice(index, index + word.length).toLowerCase() !== word.toLowerCase()) {
      const fallback = paraText.toLowerCase().indexOf(word.toLowerCase());
      if (fallback === -1) return;
      index = docOffset + fallback;
    }
    const rect = range.getBoundingClientRect();
    onWord({ word, index, x: Math.min(rect.left, window.innerWidth - 300), y: Math.min(rect.bottom + 6, window.innerHeight - 260) });
  };

  return (
    <div className="h-full overflow-y-auto px-14 py-8">
      {paragraphs.map((p, pi) => {
        const base = body.indexOf(p);
        const pMarks = marks.filter((m) => m.start >= base && m.end <= base + p.length)
          .sort((a, b) => a.start - b.start);
        let cursor = base;
        const parts: React.ReactNode[] = [];
        pMarks.forEach((m) => {
          if (m.start > cursor) parts.push(<span key={"t" + cursor}>{app.doc.slice(cursor, m.start)}</span>);
          const sev = m.issue.severity;
          const bg = sev === "high" ? "rgba(227,98,80,0.18)" : sev === "medium" ? "rgba(229,166,60,0.16)" : "rgba(66,184,214,0.14)";
          const bc = sev === "high" ? "rgba(227,98,80,0.55)" : sev === "medium" ? "rgba(229,166,60,0.5)" : "rgba(66,184,214,0.45)";
          parts.push(
            <mark key={"m" + m.start} title={m.issue.message}
              style={{ background: bg, color: "inherit", borderBottom: "2px solid " + bc, borderRadius: 2, padding: "0 1px", cursor: "help" }}>
              {app.doc.slice(m.start, m.end)}
            </mark>,
          );
          cursor = m.end;
        });
        if (cursor < base + p.length) parts.push(<span key={"e" + cursor}>{app.doc.slice(cursor, base + p.length)}</span>);
        const risk = risks.find((r) => r.index === pi);
        const rail = risk && risk.band === "high" ? "#e36250" : risk && risk.band === "elevated" ? "#f5826c" : risk && risk.band === "moderate" ? "#e5a63c" : "transparent";
        return (
          <p key={pi} onDoubleClick={(e) => handleDbl(e, p)}
            className="mb-5 border-l-2 pl-3 font-serif text-[15px] leading-[28px] text-paperink transition-colors"
            style={{ borderColor: rail, fontFamily: "'IBM Plex Sans', sans-serif" }}>
            {parts}
          </p>
        );
      })}
      <p className="mt-6 border-t border-dashed border-[#d8ded9] pt-3 text-[10.5px] uppercase tracking-wider text-[#93a39a]">
        Double-click any word to replace it with a synonym or antonym
      </p>
    </div>
  );
}

// --------------------------------- editor ----------------------------------

export default function Editor({ app }: { app: AppCtx }) {
  const [tab, setTab] = useState<"issues" | "patterns" | "versions">("issues");
  const [view, setView] = useState<"read" | "write">("read");
  const [pop, setPop] = useState<WordPop | null>(null);
  const [fixing, setFixing] = useState(false);
  const taRef = useRef<HTMLTextAreaElement>(null);

  const a = app.analysis;
  const issues = a.issues;

  const groups = useMemo(() => {
    const g = new Map<string, Issue[]>();
    for (const i of issues) {
      const arr = g.get(i.kind) ?? [];
      arr.push(i);
      g.set(i.kind, arr);
    }
    return [...g.entries()];
  }, [issues]);

  const marks = useMemo(() => {
    const found: { start: number; end: number; issue: Issue }[] = [];
    for (const i of issues) {
      if (!i.match || i.match.length < 3) continue;
      const idx = app.doc.indexOf(i.match, Math.max(0, i.index - 60));
      if (idx === -1) continue;
      const end = idx + i.match.length;
      if (found.some((m) => idx < m.end && end > m.start)) continue;
      found.push({ start: idx, end, issue: i });
      if (found.length >= 40) break;
    }
    return found.sort((x, y) => x.start - y.start);
  }, [issues, app.doc]);

  const autoFixable = issues.filter((i) => i.replacement && i.replacement !== "");

  const apply = (issue: Issue) => {
    const idx = app.doc.indexOf(issue.match, Math.max(0, issue.index - 60));
    if (idx === -1) {
      app.toast("The text changed since analysis. Re-run the scan.", "warn");
      return;
    }
    app.setDoc(app.doc.slice(0, idx) + issue.replacement + app.doc.slice(idx + issue.match.length));
    app.log("user", "Applied fix: " + issue.message);
    app.toast("Fixed: " + issue.message);
  };

  const fixAll = () => {
    if (!autoFixable.length || fixing) return;
    setFixing(true);
    app.snapshot("Before critical repair");
    let d = app.doc;
    const sorted = [...autoFixable].sort((x, y) => y.index - x.index);
    let applied = 0;
    for (const i of sorted) {
      const idx = d.indexOf(i.match, Math.max(0, i.index - 120));
      if (idx === -1) continue;
      d = d.slice(0, idx) + i.replacement + d.slice(idx + i.match.length);
      applied++;
    }
    setTimeout(() => {
      app.setDoc(d, "One-click critical repair: " + applied + " corrections applied");
      app.log("user", "Critical repair applied " + applied + " fixes");
      app.toast(applied + " corrections applied. Version checkpointed.", applied ? "ok" : "warn");
      setFixing(false);
    }, 350);
  };

  const replaceWord = (replacement: string) => {
    if (!pop) return;
    const r = matchCase(replacement, pop.word);
    app.setDoc(app.doc.slice(0, pop.index) + r + app.doc.slice(pop.index + pop.word.length),
      "Replaced “" + pop.word + "” with “" + r + "”");
    app.toast("Replaced with “" + r + "”");
    setPop(null);
  };

  useEffect(() => {
    if (!pop) return;
    const close = () => setPop(null);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setPop(null);
    window.addEventListener("mousedown", close);
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("mousedown", close); window.removeEventListener("keydown", key); };
  }, [pop]);

  const docBand = a.words < 80 ? "inconclusive" : a.risk.band;

  return (
    <div className="flex h-full min-h-0">
      {/* ------------------------------ paper ------------------------------ */}
      <div className="flex min-w-0 flex-1 flex-col p-4 lg:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="overline-label">Document editor · {app.settings.writingMode} mode</p>
            <h1 className="font-display text-[20px] font-bold tracking-tight text-mist-100">Draft workspace</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {autoFixable.length > 0 && (
              <button className="btn-amber" onClick={fixAll} disabled={fixing}>
                <IcCheck size={13} /> {fixing ? "Repairing…" : "Fix critical issues · " + autoFixable.length}
              </button>
            )}
            <button className="btn-ghost" onClick={() => { app.snapshot("Manual checkpoint"); app.toast("Version saved"); }}>
              <IcClock size={13} /> Save version
            </button>
            <div className="flex items-center rounded-md border border-ink-600 bg-ink-800 p-0.5">
              {(["read", "write"] as const).map((v) => (
                <button key={v} onClick={() => setView(v)}
                  className={"rounded px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-all " +
                    (view === v ? "bg-mint-900 text-mint-300" : "text-mist-500 hover:text-mist-200")}>
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={"paper-sheet relative min-h-0 flex-1 overflow-hidden rounded-lg border border-ink-600 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.8)] " + (app.scan.running ? "scan-sweep" : "")}>
          <div className="pointer-events-none absolute left-0 top-0 h-full w-10 border-r border-[rgba(227,98,80,0.25)]" />
          {view === "write" ? (
            <textarea
              ref={taRef}
              value={app.doc}
              onChange={(e) => app.setDoc(e.target.value)}
              spellCheck={false}
              className="h-full w-full resize-none bg-transparent px-14 py-8 font-sans text-[14.5px] leading-[28px] text-paperink outline-none placeholder:text-[#9aa89e]"
              placeholder="Begin writing. Every keystroke re-runs the engines."
            />
          ) : (
            <ReadingView app={app} marks={marks} onWord={setPop} />
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md border border-ink-700 bg-ink-850 px-3.5 py-2 font-mono text-[10.5px] uppercase tracking-wider text-mist-500">
          <span>{a.words} words</span>
          <span className="text-ink-500">·</span>
          <span>{a.sentences} sentences</span>
          <span className="text-ink-500">·</span>
          <span>{issues.length} findings</span>
          <span className="text-ink-500">·</span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: docBand === "low" ? "#34c986" : docBand === "inconclusive" ? "#8a97a0" : "#e5a63c" }} />
            AI patterns {docBand}
          </span>
          <span className="ml-auto flex items-center gap-1.5 text-mint-500">
            <span className="led" /> engines live
          </span>
        </div>
      </div>

      {/* ------------------------------ right rail ------------------------------ */}
      <aside className="hidden w-[340px] shrink-0 flex-col border-l border-ink-700 bg-ink-900/60 md:flex">
        <div className="flex border-b border-ink-700">
          {([["issues", "Issues · " + issues.length], ["patterns", "AI patterns"], ["versions", "Versions · " + app.versions.length]] as const).map(([t, label]) => (
            <button key={t} onClick={() => setTab(t)}
              className={"flex-1 px-2 py-3 font-display text-[11.5px] font-semibold transition-colors " + (tab === t ? "bg-ink-850 text-mint-300 shadow-[inset_0_-2px_0_#34c986]" : "text-mist-500 hover:text-mist-200")}>
              {label}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {tab === "issues" && (
            issues.length === 0 ? (
              <div className="rounded-md border border-dashed border-ink-600 px-4 py-8 text-center">
                <IcCheck size={22} className="mx-auto mb-2 text-mint-500" />
                <p className="text-[13px] font-medium text-mist-200">No findings</p>
                <p className="mt-1 text-[11.5px] text-mist-500">Grammar, spelling, wordiness, clarity and rhythm checks all pass.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {groups.map(([kind, list]) => (
                  <section key={kind}>
                    <p className="overline-label mb-1.5 px-1">{KIND_LABEL[kind as Issue["kind"]]} · {list.length}</p>
                    <ul className="space-y-1.5">
                      {list.map((i) => (
                        <li key={i.id} className="rounded-md border border-ink-700 bg-ink-850 p-2.5 transition-colors hover:border-ink-500">
                          <div className="flex items-start gap-2">
                            <SevDot sev={i.severity} />
                            <div className="min-w-0 flex-1">
                              <p className="text-[12px] leading-snug text-mist-200">{i.message}</p>
                              {i.match && i.match.length > 2 && (
                                <p className="mt-1 rounded bg-ink-900 px-2 py-1 font-mono text-[10px] text-mist-400">
                                  …{i.context.split(i.match)[0].slice(-40)}<mark className="rounded-sm bg-coral-500/25 px-0.5 text-coral-300">{i.match.slice(0, 40)}</mark>
                                </p>
                              )}
                            </div>
                          </div>
                          {i.replacement !== undefined && i.replacement !== "" ? (
                            <button onClick={() => apply(i)}
                              className="mt-2 inline-flex items-center gap-1 rounded border border-mint-600/50 bg-mint-900/50 px-2 py-1 text-[10.5px] font-medium text-mint-300 transition-colors hover:bg-mint-900">
                              <IcCheck size={11} /> Apply “{i.replacement}”
                            </button>
                          ) : (
                            <p className="mt-1.5 pl-3.5 font-mono text-[9.5px] uppercase tracking-wider text-mist-600">review manually · no safe auto-fix</p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            )
          )}

          {tab === "patterns" && (
            <div className="space-y-2">
              <div className="rounded-md border border-ink-700 bg-ink-850 p-3">
                <p className="flex items-center gap-1.5 text-[12px] font-medium text-mist-200"><IcShield size={12} className="text-cyan-400" /> Paragraph-level detection</p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-mist-500">
                  Highlighting potentially machine-assisted passages, never the whole document. Probabilistic; full evidence on the AI Writing Risk panel.
                </p>
              </div>
              {a.paragraphRisks.map((p) => {
                const color = p.band === "low" ? "#34c986" : p.band === "moderate" ? "#e5a63c" : p.band === "elevated" ? "#f5826c" : p.band === "high" ? "#e36250" : "#8a97a0";
                return (
                  <div key={p.index} className="rounded-md border border-ink-700 bg-ink-850 p-2.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[9.5px] uppercase tracking-wider text-mist-500">¶{p.index + 1} · {p.words}w</span>
                      <span className="ml-auto rounded-full px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-wider" style={{ background: color + "22", color }}>
                        {p.band}{p.band !== "inconclusive" && " · " + p.risk + "%"}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[10px] leading-snug text-mist-600">{p.signals.join(" · ")}</p>
                  </div>
                );
              })}
              <p className="px-1 pt-1 text-[10px] leading-relaxed text-mist-600">
                Amber and coral rails appear beside paragraphs in the reading view. Improving specificity and rhythm genuinely lowers these; chasing the number does not prove authorship.
              </p>
            </div>
          )}

          {tab === "versions" && (
            <ul className="space-y-1.5">
              {app.versions.map((v, idx) => (
                <li key={v.id} className={"rounded-md border p-2.5 transition-colors " + (idx === 0 ? "border-mint-600/50 bg-mint-900/30" : "border-ink-700 bg-ink-850 hover:border-ink-500")}>
                  <div className="flex items-center gap-2">
                    <IcLayers size={13} className={idx === 0 ? "text-mint-400" : "text-mist-500"} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-medium text-mist-200">{v.label}</p>
                      <p className="font-mono text-[9.5px] uppercase tracking-wider text-mist-500">{timeAgo(v.at)} · {v.words} words {idx === 0 ? "· current" : ""}</p>
                    </div>
                    {idx !== 0 && (
                      <button
                        onClick={() => { app.snapshot("Before restore"); app.restore(v); }}
                        className="inline-flex items-center gap-1 rounded border border-ink-600 px-2 py-1 text-[10.5px] text-mist-300 transition-colors hover:border-mint-600/60 hover:text-mint-300">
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

      {/* word popover */}
      {pop && (
        <div className="anim-rise fixed z-[85] w-[280px] rounded-lg border border-ink-600 bg-ink-800 p-3 shadow-2xl"
          style={{ left: pop.x, top: pop.y }} onMouseDown={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between">
            <p className="font-display text-[15px] font-bold text-mist-100">{pop.word}</p>
            <button onClick={() => setPop(null)} className="rounded p-1 text-mist-500 hover:bg-ink-700 hover:text-mist-200"><IcX size={13} /></button>
          </div>
          {(() => {
            const syns = synonymsOf(pop.word);
            const ant = antonymOf(pop.word);
            return (
              <div className="mt-2 space-y-2.5">
                <div>
                  <p className="overline-label mb-1">Synonyms</p>
                  {syns.length ? (
                    <div className="flex flex-wrap gap-1">
                      {syns.map((s) => (
                        <button key={s} onClick={() => replaceWord(s)}
                          className="rounded border border-mint-600/40 bg-mint-900/40 px-2 py-1 text-[11px] text-mint-300 transition-colors hover:bg-mint-900">
                          {s}
                        </button>
                      ))}
                    </div>
                  ) : <p className="text-[10.5px] text-mist-600">No closer synonyms in the local thesaurus.</p>}
                </div>
                {ant && (
                  <div>
                    <p className="overline-label mb-1">Antonym</p>
                    <button onClick={() => replaceWord(ant)}
                      className="rounded border border-coral-500/40 bg-coral-900/40 px-2 py-1 text-[11px] text-coral-300 transition-colors hover:bg-coral-900">
                      {ant}
                    </button>
                  </div>
                )}
                <p className="border-t border-ink-700 pt-2 text-[9.5px] text-mist-600">Replacement keeps your capitalisation and is logged to the audit trail.</p>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
