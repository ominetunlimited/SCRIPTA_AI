import React, { useMemo, useState } from "react";
import type { AppCtx } from "../state";
import { timeAgo } from "../state";
import type { Issue } from "../lib/analysis";
import { rewriteSentences } from "../lib/paraphrase";
import { lookupLocal, sensesOf, wordForms, PHRASE_ALTS, ANTONYMS } from "../lib/dictionary";
import { SYN_FORMAL, SYN_PLAIN } from "../lib/data";
import { PanelHead, IcPen, IcCheck, IcRestore, IcClock, IcSearch, IcLayers, IcX, SevDot } from "./ui";

const KIND_LABEL: Record<Issue["kind"], string> = {
  spelling: "Spelling", grammar: "Grammar", wordiness: "Wordiness",
  passive: "Passive voice", style: "Style", dialect: "Dialect", repetition: "Repetition",
  clarity: "Clarity", rhythm: "Rhythm",
};

const KIND_WHY: Record<Issue["kind"], string> = {
  spelling: "Misspellings undermine credibility and can distract a reader from the argument.",
  grammar: "Grammar faults interrupt reading and may change the intended meaning.",
  wordiness: "Extra words dilute the point; tight prose carries more authority.",
  passive: "Overused passive voice hides who is acting and slows the sentence down.",
  style: "Stylistic habits (repetition, uniform openings) flatten the author's voice.",
  dialect: "Mixing British and American forms reads as careless in formal work.",
  repetition: "Repeated phrasing tires the reader and weakens emphasis.",
  clarity: "If the reader must re-read, the sentence is doing avoidable work.",
  rhythm: "Uniform or overloaded rhythm is a strong machine-writing signal and is hard to read.",
};

// High-confidence, meaning-safe fixes (spelling + duplicated tokens + punctuation spacing).
const isSafe = (i: Issue) =>
  i.kind === "spelling" ||
  (i.replacement !== "" && ["Repeated word.", "Duplicated article.", "Multiple consecutive spaces.", "Duplicated terminal punctuation.", "Space before punctuation."].includes(i.message));

interface Popover { word: string; x: number; y: number }

export default function Editor({ app }: { app: AppCtx }) {
  const [tab, setTab] = useState<"issues" | "patterns" | "changes" | "versions">("issues");
  const [view, setView] = useState<"write" | "read">("write");
  const [find, setFind] = useState("");
  const [replaceWith, setReplaceWith] = useState("");
  const [findOpen, setFindOpen] = useState(false);
  const [confirmAuto, setConfirmAuto] = useState(false);
  const [pop, setPop] = useState<Popover | null>(null);
  const [patternModal, setPatternModal] = useState<{ index: number; before: string; after: string } | null>(null);

  const a = app.analysis;
  const issues = a.issues;
  const autoFixable = issues.filter((i) => i.replacement !== "");
  const safeFixable = issues.filter(isSafe);

  const groups = useMemo(() => {
    const g = new Map<string, Issue[]>();
    for (const i of issues) (g.get(i.kind) ?? []).push(i);
    return [...g.entries()];
  }, [issues]);

  // ---- single fix ----------------------------------------------------------
  const locate = (issue: Issue): number => app.doc.indexOf(issue.match, Math.max(0, issue.index - 30));
  const applyIssue = (issue: Issue) => {
    const idx = locate(issue);
    if (idx === -1 || !issue.match) { app.toast("Text changed since analysis. Findings will refresh.", "warn"); return; }
    const before = app.doc;
    const after = before.slice(0, idx) + issue.replacement + before.slice(idx + issue.match.length);
    app.recordChange({ engine: "writing", operation: "Fix: " + issue.message, reason: KIND_LABEL[issue.kind], before, after });
    app.setDoc(after, "Applied fix: " + issue.message);
    app.toast("Fixed: " + issue.message);
  };

  // ---- batch auto fix -------------------------------------------------------
  const runAutoFix = () => {
    let doc = app.doc;
    const before = doc;
    let applied = 0;
    const sorted = [...autoFixable].sort((x, y) => locate(y) - locate(x));
    for (const i of sorted) {
      const idx = doc.indexOf(i.match, Math.max(0, i.index - 30));
      if (idx === -1 || !i.match) continue;
      doc = doc.slice(0, idx) + i.replacement + doc.slice(idx + i.match.length);
      applied++;
    }
    if (!applied) { app.toast("Nothing auto-fixable found.", "warn"); return; }
    app.recordChange({ engine: "writing", operation: "Auto fix (" + applied + " corrections)", reason: "High-confidence batch repair", before, after: doc });
    app.setDoc(doc, "Auto-fixed " + applied + " issues");
    app.toast(applied + " issues corrected.");
    setConfirmAuto(false);
  };

  const runSafeFix = () => {
    let doc = app.doc;
    const before = doc;
    let applied = 0;
    const sorted = [...safeFixable].sort((x, y) => locate(y) - locate(x));
    for (const i of sorted) {
      const idx = doc.indexOf(i.match, Math.max(0, i.index - 30));
      if (idx === -1 || !i.match) continue;
      doc = doc.slice(0, idx) + i.replacement + doc.slice(idx + i.match.length);
      applied++;
    }
    if (!applied) { app.toast("No high-confidence fixes available.", "warn"); return; }
    app.recordChange({ engine: "writing", operation: "Safe fix (" + applied + " corrections)", reason: "Spelling and punctuation only", before, after: doc });
    app.setDoc(doc, "Safe-fixed " + applied + " issues");
    app.toast(applied + " safe corrections applied.");
  };

  // ---- find / replace -------------------------------------------------------
  const doReplace = (all: boolean) => {
    if (!find) return;
    const before = app.doc;
    const after = all ? app.doc.split(find).join(replaceWith) : app.doc.replace(find, replaceWith);
    if (after === before) { app.toast("No match for “" + find + "”.", "warn"); return; }
    const n = all ? before.split(find).length - 1 : 1;
    app.recordChange({ engine: "writing", operation: (all ? "Replace all" : "Replace") + " “" + find + "”", reason: n + " occurrence" + (n === 1 ? "" : "s"), before, after });
    app.setDoc(after, "Replaced " + n + " occurrence" + (n === 1 ? "" : "s"));
    app.toast("Replaced " + n + " occurrence" + (n === 1 ? "" : "s") + ".");
  };

  // ---- word popover ---------------------------------------------------------
  const onDoubleClick = () => {
    const sel = window.getSelection();
    const word = sel?.toString().trim() ?? "";
    if (!word || /\s/.test(word)) { setPop(null); return; }
    setPop({ word: word.replace(/[.,;:!?"'’]/g, ""), x: 0, y: 0 });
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

  const replaceWord = (all: boolean, to: string) => {
    if (!pop) return;
    const re = new RegExp("\\b" + pop.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", all ? "gi" : "i");
    const before = app.doc;
    const after = all ? before.replace(re, to) : before.replace(re, to);
    if (after === before) { app.toast("No match.", "warn"); return; }
    app.recordChange({ engine: "voice", operation: "Replace word “" + pop.word + "” → “" + to + "”", reason: all ? "Replace all" : "Single replacement", before, after });
    app.setDoc(after, "Replaced “" + pop.word + "” with “" + to + "”");
    app.toast("Replaced with “" + to + "”.");
    setPop(null);
  };

  // ---- AI pattern implement --------------------------------------------------
  const paragraphs = useMemo(() => app.doc.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean), [app.doc]);
  const implementPattern = (index: number) => {
    const p = paragraphs[index];
    const rw = rewriteSentences(p, "natural", 3, { citations: true, terminology: true, quotations: true });
    const after = rw.map((c) => c.rewritten || c.original).join(" ");
    setPatternModal({ index, before: p, after });
  };
  const acceptPattern = () => {
    if (!patternModal) return;
    const paras = [...paragraphs];
    paras[patternModal.index] = patternModal.after;
    const before = app.doc;
    const after = paras.join("\n\n");
    app.recordChange({ engine: "risk", operation: "Rewrote ¶" + (patternModal.index + 1) + " for variation", reason: "Reduce formulaic pattern", before, after });
    app.setDoc(after, "Rewrote paragraph " + (patternModal.index + 1));
    app.toast("Paragraph rewritten.");
    setPatternModal(null);
  };

  const def = pop ? lookupLocal(pop.word) : null;
  const senses = pop ? sensesOf(pop.word) : null;
  const forms = pop ? wordForms(pop.word) : [];
  const phraseAlt = pop ? PHRASE_ALTS[pop.word.toLowerCase()] : null;
  const ants = pop ? ANTONYMS[pop.word.toLowerCase()] : null;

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
            <button className="btn-ghost px-2.5 py-1 text-[11.5px]" onClick={() => doReplace(false)}>Replace</button>
            <button className="btn-ghost px-2.5 py-1 text-[11.5px]" onClick={() => doReplace(true)}>Replace all</button>
            <button className="ml-auto rounded p-1 text-mist-500 hover:text-mist-200" onClick={() => setFindOpen(false)}><IcX size={14} /></button>
          </div>
        )}

        {/* tiered fix bar */}
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-md border border-ink-700 bg-ink-850 px-3 py-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-mist-500">{autoFixable.length} fixable · {safeFixable.length} safe</span>
          <button className="btn-primary px-3 py-1.5 text-[12px]" onClick={() => setConfirmAuto(true)} disabled={!autoFixable.length}>
            <IcZapMini /> Auto fix {autoFixable.length ? autoFixable.length : ""}
          </button>
          <button className="btn-ghost px-3 py-1.5 text-[12px]" onClick={runSafeFix} disabled={!safeFixable.length}>
            <IcCheck size={12} /> Safe fix
          </button>
          <span className="hidden text-[10.5px] text-mist-600 sm:inline">Safe fix only touches spelling &amp; punctuation. Everything else stays in manual review.</span>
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
            <div className="pointer-events-none absolute left-0 top-0 h-full w-10 border-r border-[rgba(227,98,80,0.25)]" />
            <textarea
              value={app.doc}
              onChange={(e) => app.setDoc(e.target.value)}
              onDoubleClick={onDoubleClick}
              spellCheck={false}
              className="h-full w-full resize-none bg-transparent px-14 py-8 font-sans text-[14.5px] leading-[28px] text-paperink outline-none"
              placeholder="Begin writing. Double-click any word for synonyms, antonyms and replacements."
            />
          </div>
        ) : (
          <div className="paper-sheet min-h-0 flex-1 overflow-y-auto rounded-lg border border-ink-600 px-14 py-8">
            {paragraphs.map((p, i) => (
              <p key={i} className="mb-5 font-sans text-[14.5px] leading-[28px] text-paperink">{p}</p>
            ))}
          </div>
        )}

        {/* word popover */}
        {pop && view === "write" && (
          <div className="anim-rise mt-3 rounded-md border border-cyan-500/40 bg-ink-850 p-3.5">
            <div className="flex items-center justify-between">
              <p className="font-display text-[15px] font-bold text-mist-100">“{pop.word}”</p>
              <button className="rounded p-1 text-mist-500 hover:text-mist-200" onClick={() => setPop(null)}><IcX size={14} /></button>
            </div>
            {def && <p className="mt-1 text-[12px] text-mist-300">{def.def} <span className="text-mist-500">e.g. {def.example}</span></p>}
            {senses && (
              <div className="mt-2 space-y-1">
                <p className="overline-label">Contextual senses</p>
                {senses.map((s) => (
                  <p key={s.sense} className="text-[11.5px] text-mist-400"><span className="text-cyan-300">{s.sense}:</span> {s.alts.join(", ")}</p>
                ))}
              </div>
            )}
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {synonymsFor(pop.word).map((s) => (
                <button key={"s" + s} onClick={() => replaceWord(false, s)} className="rounded-full border border-mint-600/40 bg-mint-900/40 px-2.5 py-1 text-[11px] text-mint-300 hover:bg-mint-900">{s}</button>
              ))}
              {(ants ?? []).map((s) => (
                <button key={"a" + s} onClick={() => replaceWord(false, s)} className="rounded-full border border-coral-500/40 bg-coral-900/30 px-2.5 py-1 text-[11px] text-coral-300 hover:bg-coral-900/60" title="Antonym">¬ {s}</button>
              ))}
              {forms.map((s) => (
                <button key={"f" + s} onClick={() => replaceWord(false, s)} className="rounded-full border border-ink-600 bg-ink-800 px-2.5 py-1 text-[11px] text-mist-400 hover:text-mist-200" title="Word form">{s}</button>
              ))}
              {(phraseAlt ?? []).map((s) => (
                <button key={"p" + s} onClick={() => replaceWord(false, s)} className="rounded-full border border-cyan-500/40 bg-cyan-900/40 px-2.5 py-1 text-[11px] text-cyan-300 hover:bg-cyan-900" title="Phrase alternative">{s}</button>
              ))}
            </div>
            <div className="mt-2.5 flex gap-2">
              <button className="btn-ghost px-2.5 py-1 text-[11px]" onClick={() => app.setDictionary([...app.dictionary, pop.word.toLowerCase()])}><IcCheck size={11} /> Add to dictionary</button>
            </div>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md border border-ink-700 bg-ink-850 px-3.5 py-2 font-mono text-[10.5px] uppercase tracking-wider text-mist-500">
          <span>{a.words} words</span><span className="text-ink-500">·</span>
          <span>{a.sentences} sentences</span><span className="text-ink-500">·</span>
          <span>{a.paragraphs} ¶</span>
          <span className="ml-auto flex items-center gap-1.5 text-mint-500"><span className="led" /> engines live</span>
        </div>
      </div>

      {/* rail */}
      <aside className="flex w-[340px] shrink-0 flex-col border-l border-ink-700 bg-ink-900/60">
        <div className="flex border-b border-ink-700">
          {(["issues", "patterns", "changes", "versions"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={"flex-1 px-1 py-3 font-display text-[11px] font-semibold transition-colors " + (tab === t ? "bg-ink-850 text-mint-300 shadow-[inset_0_-2px_0_#34c986]" : "text-mist-500 hover:text-mist-200")}>
              {t === "issues" ? "Issues " + issues.length : t === "patterns" ? "Patterns" : t === "changes" ? "Changes " + app.changes.length : "Versions"}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {tab === "issues" && (
            issues.length === 0 ? (
              <Empty icon={<IcCheck size={22} className="text-mint-500" />} title="No findings" sub="Spelling, grammar, clarity and style checks all pass." />
            ) : (
              <div className="space-y-4">
                {groups.map(([kind, list]) => (
                  <section key={kind}>
                    <p className="overline-label mb-1.5 px-1">{KIND_LABEL[kind as Issue["kind"]]} · {list.length}</p>
                    <ul className="space-y-1.5">
                      {list.map((i) => (
                        <li key={i.id} className="rounded-md border border-ink-700 bg-ink-850 p-2.5 hover:border-ink-500">
                          <div className="flex items-start gap-2">
                            <SevDot sev={i.severity} />
                            <div className="min-w-0 flex-1">
                              <p className="text-[12px] leading-snug text-mist-200">{i.message}</p>
                              <p className="mt-1 text-[10.5px] leading-snug text-mist-500">{KIND_WHY[i.kind]}</p>
                              {i.match && (
                                <p className="mt-1.5 truncate rounded bg-ink-900 px-2 py-1 font-mono text-[10.5px] text-mist-400">
                                  …{i.context.split(i.match)[0]}<mark className="rounded-sm bg-coral-500/25 px-0.5 text-coral-300">{i.match}</mark>{i.context.split(i.match).slice(1).join("")}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="mt-2 flex items-center gap-1.5 pl-3.5">
                            {i.replacement !== undefined && i.replacement !== "" && (
                              <button onClick={() => applyIssue(i)} className="inline-flex items-center gap-1 rounded border border-mint-600/50 bg-mint-900/50 px-2 py-1 text-[10.5px] font-medium text-mint-300 hover:bg-mint-900">
                                <IcCheck size={11} /> Apply “{i.replacement || "∅"}”
                              </button>
                            )}
                            {i.kind === "spelling" && i.match && (
                              <button onClick={() => { app.setDictionary([...app.dictionary, i.match.toLowerCase()]); app.toast("Added to dictionary"); }}
                                className="rounded border border-ink-600 px-2 py-1 text-[10.5px] text-mist-400 hover:text-mist-200">
                                Add to dictionary
                              </button>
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
      {patternModal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink-950/70 p-4 backdrop-blur-[2px]" onClick={() => setPatternModal(null)}>
          <div className="anim-rise w-full max-w-2xl rounded-lg border border-ink-600 bg-ink-900" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-ink-700 px-5 py-3.5">
              <p className="font-display text-[15px] font-bold text-mist-100">Rewrite ¶{patternModal.index + 1} for variation</p>
              <button className="rounded p-1 text-mist-400 hover:text-mist-100" onClick={() => setPatternModal(null)}><IcX size={16} /></button>
            </div>
            <div className="grid gap-4 p-5 md:grid-cols-2">
              <div>
                <p className="overline-label mb-1.5">Before</p>
                <p className="rounded-md border border-ink-700 bg-ink-800/60 p-3 text-[12.5px] leading-relaxed text-mist-400">{patternModal.before}</p>
              </div>
              <div>
                <p className="overline-label mb-1.5">After</p>
                <p className="rounded-md border border-mint-600/30 bg-mint-900/25 p-3 text-[12.5px] leading-relaxed text-mist-100">{patternModal.after}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-ink-700 px-5 py-3.5">
              <button className="btn-ghost" onClick={() => implementPattern(patternModal.index)}>Regenerate</button>
              <button className="btn-ghost" onClick={() => setPatternModal(null)}>Reject</button>
              <button className="btn-primary" onClick={acceptPattern}><IcCheck size={13} /> Accept</button>
            </div>
          </div>
        </div>
      )}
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
