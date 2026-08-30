import React, { useMemo, useState } from "react";
import type { AppCtx } from "../state";
import { timeAgo } from "../state";
import type { Issue, IssueKind } from "../lib/analysis";
import { splitSentences } from "../lib/analysis";
import { IcCheck, IcRestore, IcClock, SevDot, PanelHead, IcLayers, IcX, IcZap, IcPen } from "./ui";

const KIND_LABEL: Record<IssueKind, string> = {
  spelling: "Spelling", grammar: "Grammar", wordiness: "Wordiness",
  passive: "Passive voice", style: "Style", dialect: "Dialect", repetition: "Repetition",
  clarity: "Clarity", rhythm: "Sentence rhythm",
};

const WHY: Record<IssueKind, string> = {
  spelling: "Misspellings undermine credibility before the argument is even read.",
  grammar: "Agreement and article errors force the reader to re-parse the sentence.",
  wordiness: "Extra words dilute the claim and slow the reader down.",
  passive: "Passive constructions hide the agent; readers trust sentences that name who did what.",
  style: "Register mismatches make the prose feel inconsistent with its audience.",
  dialect: "Mixing British and American conventions looks careless in formal work.",
  repetition: "Repeated phrasing reads as padding and weakens emphasis.",
  clarity: "If the reader must guess your meaning, the sentence is working against you.",
  rhythm: "Monotonous or overloaded rhythm is the fastest way to lose a reader.",
};

const PRIORITY: IssueKind[] = ["spelling", "grammar", "clarity", "dialect", "wordiness", "repetition", "rhythm", "passive", "style"];

const MODE_LENS: Record<string, { title: string; points: string[] }> = {
  general: { title: "General lens", points: ["Balanced checks across grammar, clarity and rhythm."] },
  academic: { title: "Academic lens", points: ["Formal register expected; contractions and informal lexis are flagged.", "Argument structure, hedging and citation patterns weigh heavily."] },
  creative: { title: "Creative lens", points: ["Contractions and informal texture are protected, never flattened.", "Pacing, exposition blocks and scene movement get extra attention."] },
  journalist: { title: "Journalist lens", points: ["Unsupported assertions are called out until attributed.", "Attribution, quotation formatting and legal-risk language are checked."] },
};

export default function Editor({ app }: { app: AppCtx }) {
  const [tab, setTab] = useState<"issues" | "reading" | "versions">("issues");
  const [selected, setSelected] = useState<Issue | null>(null);
  const [compareId, setCompareId] = useState<number | null>(null);
  const a = app.analysis;
  const issues = a.issues;
  const lens = MODE_LENS[app.settings.writingMode];

  const groups = useMemo(() => {
    const g = new Map<IssueKind, Issue[]>();
    for (const i of issues) {
      const arr = g.get(i.kind) ?? [];
      arr.push(i);
      g.set(i.kind, arr);
    }
    return [...g.entries()];
  }, [issues]);

  const bodyParagraphs = useMemo(
    () => app.doc.split(/^References\b/m)[0].split(/\n{2,}/).map((p) => p.trim()).filter(Boolean),
    [app.doc],
  );

  const apply = (issue: Issue) => {
    if (!issue.replacement) return;
    const idx = app.doc.indexOf(issue.match, Math.max(0, issue.index - 40));
    if (idx === -1) {
      app.toast("Text changed since analysis — re-run the scan", "warn");
      return;
    }
    app.setDoc(app.doc.slice(0, idx) + issue.replacement + app.doc.slice(idx + issue.match.length));
    app.log("user", "Applied fix: " + issue.message);
    app.toast("Fixed: “" + (issue.replacement.length < 34 ? issue.replacement : issue.replacement.slice(0, 34) + "…") + "”");
    setSelected(null);
  };

  const fixCritical = () => {
    const ordered = [...issues].filter((i) => i.replacement)
      .sort((x, y) => PRIORITY.indexOf(x.kind) - PRIORITY.indexOf(y.kind));
    if (!ordered.length) {
      app.toast("Nothing auto-repairable. The remaining findings are review-only.", "warn");
      return;
    }
    app.snapshot("Before critical repair");
    let text = app.doc;
    let fixed = 0;
    for (const i of ordered) {
      const idx = text.indexOf(i.match, Math.max(0, i.index - 40));
      if (idx === -1) continue;
      text = text.slice(0, idx) + i.replacement + text.slice(idx + i.match.length);
      fixed++;
    }
    app.setDoc(text, "One-click critical repair applied " + fixed + " fixes in priority order");
    app.toast("Repaired " + fixed + " critical issues · " + (issues.length - fixed) + " left for review");
  };

  const compareVersion = compareId !== null ? app.versions.find((v) => v.id === compareId) : null;
  const diff = useMemo(() => {
    if (!compareVersion) return null;
    const before = new Set(splitSentences(compareVersion.text).map((s) => s.trim()));
    const after = new Set(splitSentences(app.doc).map((s) => s.trim()));
    return {
      removed: [...before].filter((s) => !after.has(s)).slice(0, 10),
      added: [...after].filter((s) => !before.has(s)).slice(0, 10),
    };
  }, [compareVersion, app.doc]);

  const renderParagraph = (p: string, key: number) => {
    const hits = issues.filter((i) => i.match.length > 1 && p.includes(i.match));
    const unique = [...new Map(hits.map((i) => [i.match, i])).values()].sort((x, y) => y.match.length - x.match.length);
    if (!unique.length) return <p key={key} className="mb-4 text-[14.5px] leading-[1.9] text-paperink">{p}</p>;
    const parts: React.ReactNode[] = [];
    let rest = p;
    let k = 0;
    while (rest.length) {
      let earliest = -1;
      let found: Issue | null = null;
      for (const i of unique) {
        const at = rest.indexOf(i.match);
        if (at !== -1 && (earliest === -1 || at < earliest)) { earliest = at; found = i; }
      }
      if (!found || earliest === -1) { parts.push(<span key={k++}>{rest}</span>); break; }
      if (earliest > 0) parts.push(<span key={k++}>{rest.slice(0, earliest)}</span>);
      const issue = found;
      parts.push(
        <button
          key={k++}
          onClick={() => { setSelected(issue); setTab("reading"); }}
          className={"mark-issue mark-" + issue.severity}
          title={KIND_LABEL[issue.kind] + ": " + issue.message}
        >
          {rest.slice(earliest, earliest + issue.match.length)}
        </button>,
      );
      rest = rest.slice(earliest + issue.match.length);
    }
    return <p key={key} className="mb-4 text-[14.5px] leading-[1.9] text-paperink">{parts}</p>;
  };

  return (
    <div className="flex h-full min-h-0">
      {/* ------------------------------ paper ------------------------------ */}
      <div className="flex min-w-0 flex-1 flex-col p-3 lg:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="overline-label">Document editor · {lens.title}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {lens.points.map((pt) => <span key={pt} className="chip">{pt}</span>)}
            </div>
          </div>
          <div className="flex gap-2">
            <button className="btn-amber" onClick={fixCritical}><IcZap size={13} /> Fix critical issues</button>
            <button className="btn-ghost" onClick={() => { app.snapshot("Manual checkpoint"); app.toast("Version saved"); }}>
              <IcClock size={13} /> Save version
            </button>
          </div>
        </div>

        <div className={"paper-sheet relative min-h-0 flex-1 overflow-hidden rounded-lg border border-ink-600 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.8)] " + (app.scan.running ? "scan-sweep" : "")}>
          <div className="pointer-events-none absolute left-0 top-0 h-full w-10 border-r border-[rgba(227,98,80,0.25)]" />
          {tab !== "reading" ? (
            <textarea
              value={app.doc}
              onChange={(e) => app.setDoc(e.target.value)}
              spellCheck={false}
              className="h-full w-full resize-none bg-transparent px-14 py-8 font-sans text-[14.5px] leading-[28px] text-paperink outline-none placeholder:text-[#9aa89e]"
              placeholder="Begin writing — every keystroke re-runs the engines…"
            />
          ) : (
            <div className="h-full overflow-y-auto px-14 py-8">
              {selected && (
                <div className="anim-rise sticky top-0 z-10 mb-5 rounded-lg border border-ink-500 bg-ink-900 p-4 shadow-2xl">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.14em] text-cyan-400">
                        <SevDot sev={selected.severity} /> {KIND_LABEL[selected.kind]} · why it matters
                      </p>
                      <p className="mt-1.5 text-[13px] font-medium text-mist-100">{selected.message}</p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-mist-400">{WHY[selected.kind]}</p>
                      {selected.match && (
                        <p className="mt-2 rounded bg-ink-800 px-2.5 py-1.5 font-mono text-[10.5px] text-coral-300">“{selected.match.slice(0, 90)}{selected.match.length > 90 ? "…" : ""}”</p>
                      )}
                    </div>
                    <button onClick={() => setSelected(null)} className="rounded p-1 text-mist-500 hover:bg-ink-800 hover:text-mist-200"><IcX size={14} /></button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selected.replacement && (
                      <button onClick={() => apply(selected)} className="btn-primary px-2.5 py-1.5 text-[11.5px]">
                        <IcCheck size={12} /> Use “{selected.replacement.slice(0, 28)}{selected.replacement.length > 28 ? "…" : ""}”
                      </button>
                    )}
                    {selected.kind === "wordiness" && selected.replacement && (
                      <button onClick={() => { app.toast("Alternative noted. The concise form is the stronger choice here."); }} className="btn-ghost px-2.5 py-1.5 text-[11.5px]">
                        Alternative: recast the clause
                      </button>
                    )}
                    <button onClick={() => { setSelected(null); app.log("user", "Kept original: " + selected.message); }} className="btn-ghost px-2.5 py-1.5 text-[11.5px]">
                      Keep original
                    </button>
                  </div>
                </div>
              )}
              {bodyParagraphs.map((p, i) => renderParagraph(p, i))}
              <p className="mt-6 border-t border-dashed border-[rgba(26,42,35,0.9)] pt-3 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#8b9a8f]">
                reading view · click any underlined passage for problem, rationale and fixes
              </p>
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md border border-ink-700 bg-ink-850 px-3.5 py-2 font-mono text-[10.5px] uppercase tracking-wider text-mist-500">
          <span>{a.words} words</span><span className="text-ink-500">·</span>
          <span>{a.sentences} sentences</span><span className="text-ink-500">·</span>
          <span>{a.paragraphs} ¶</span><span className="text-ink-500">·</span>
          <span>{issues.length} findings</span>
          <span className="ml-auto flex items-center gap-1.5 text-mint-500"><span className="led" /> engines live</span>
        </div>
      </div>

      {/* ------------------------------ right rail ------------------------------ */}
      <aside className="flex w-[330px] shrink-0 flex-col border-l border-ink-700 bg-ink-900/60 max-lg:hidden">
        <div className="flex border-b border-ink-700">
          {(["issues", "reading", "versions"] as const).map((t) => (
            <button key={t} onClick={() => { setTab(t); if (t !== "reading") setSelected(null); }}
              className={"flex-1 px-2 py-3 font-display text-[12px] font-semibold transition-colors " + (tab === t ? "bg-ink-850 text-mint-300 shadow-[inset_0_-2px_0_#34c986]" : "text-mist-500 hover:text-mist-200")}>
              {t === "issues" ? "Issues · " + issues.length : t === "reading" ? "Reading view" : "Versions · " + app.versions.length}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {tab === "issues" && (
            issues.length === 0 ? (
              <div className="rounded-md border border-dashed border-ink-600 px-4 py-8 text-center">
                <IcCheck size={22} className="mx-auto mb-2 text-mint-500" />
                <p className="text-[13px] font-medium text-mist-200">No findings</p>
                <p className="mt-1 text-[11.5px] text-mist-500">Grammar, clarity, rhythm and style checks all pass.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {groups.map(([kind, list]) => (
                  <section key={kind}>
                    <p className="overline-label mb-1.5 px-1">{KIND_LABEL[kind]} · {list.length}</p>
                    <ul className="space-y-1.5">
                      {list.map((i) => (
                        <li key={i.id} className="rounded-md border border-ink-700 bg-ink-850 p-2.5 transition-colors hover:border-ink-500">
                          <div className="flex items-start gap-2">
                            <SevDot sev={i.severity} />
                            <div className="min-w-0 flex-1">
                              <p className="text-[12px] leading-snug text-mist-200">{i.message}</p>
                              {i.match && (
                                <p className="mt-1 truncate rounded bg-ink-900 px-2 py-1 font-mono text-[10.5px] text-mist-400">
                                  …{i.context.split(i.match)[0]}<mark className="rounded-sm bg-coral-500/25 px-0.5 text-coral-300">{i.match.slice(0, 40)}</mark>
                                </p>
                              )}
                            </div>
                          </div>
                          {i.replacement ? (
                            <button onClick={() => apply(i)}
                              className="mt-2 inline-flex items-center gap-1 rounded border border-mint-600/50 bg-mint-900/50 px-2 py-1 text-[10.5px] font-medium text-mint-300 transition-colors hover:bg-mint-900">
                              <IcCheck size={11} /> Apply “{i.replacement.slice(0, 26)}{i.replacement.length > 26 ? "…" : ""}”
                            </button>
                          ) : (
                            <p className="mt-1.5 pl-3.5 font-mono text-[9.5px] uppercase tracking-wider text-mist-600">review manually — no safe auto-fix</p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            )
          )}

          {tab === "reading" && (
            <div className="rounded-md border border-dashed border-ink-600 px-4 py-6 text-center">
              <IcPen size={18} className="mx-auto mb-2 text-cyan-400" />
              <p className="text-[12px] font-medium text-mist-200">Reading view is on the paper</p>
              <p className="mt-1 text-[11px] leading-relaxed text-mist-500">Findings appear as subtle underlines inside the document. Click one for the problem, the rationale, a suggested fix and the option to keep your original.</p>
            </div>
          )}

          {tab === "versions" && (
            <div className="space-y-1.5">
              {diff && compareVersion && (
                <div className="anim-rise mb-3 rounded-md border border-cyan-500/30 bg-ink-850 p-3">
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-[9.5px] uppercase tracking-wider text-cyan-300">vs “{compareVersion.label}”</p>
                    <button onClick={() => setCompareId(null)} className="rounded p-0.5 text-mist-500 hover:text-mist-200"><IcX size={12} /></button>
                  </div>
                  <p className="mt-1.5 font-mono text-[9.5px] text-mist-500">sentence-level change view</p>
                  <ul className="mt-2 space-y-1">
                    {diff.removed.map((s) => (
                      <li key={"r" + s.slice(0, 20)} className="rounded bg-coral-900/25 px-2 py-1 text-[10.5px] leading-snug text-coral-300 line-through decoration-coral-500/40">− {s.slice(0, 90)}{s.length > 90 ? "…" : ""}</li>
                    ))}
                    {diff.added.map((s) => (
                      <li key={"a" + s.slice(0, 20)} className="rounded bg-mint-900/25 px-2 py-1 text-[10.5px] leading-snug text-mint-300">+ {s.slice(0, 90)}{s.length > 90 ? "…" : ""}</li>
                    ))}
                    {!diff.removed.length && !diff.added.length && <li className="text-[10.5px] text-mist-500">No sentence-level differences.</li>}
                  </ul>
                </div>
              )}
              <ul className="space-y-1.5">
                {app.versions.map((v, idx) => (
                  <li key={v.id} className={"rounded-md border p-2.5 transition-colors " + (idx === 0 ? "border-mint-600/50 bg-mint-900/30" : "border-ink-700 bg-ink-850 hover:border-ink-500")}>
                    <div className="flex items-center gap-2">
                      <IcLayers size={13} className={idx === 0 ? "text-mint-400" : "text-mist-500"} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-medium text-mist-200">{v.label}</p>
                        <p className="font-mono text-[9.5px] uppercase tracking-wider text-mist-500">{timeAgo(v.at)} · {v.words} words {idx === 0 ? "· latest" : ""}</p>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => setCompareId(v.id)}
                          className="rounded border border-ink-600 px-1.5 py-1 text-[10px] text-mist-300 transition-colors hover:border-cyan-500/60 hover:text-cyan-300">
                          Compare
                        </button>
                        {idx !== 0 && (
                          <button onClick={() => { app.snapshot("Before restore"); app.restore(v); }}
                            className="inline-flex items-center gap-1 rounded border border-ink-600 px-1.5 py-1 text-[10px] text-mist-300 transition-colors hover:border-mint-600/60 hover:text-mint-300">
                            <IcRestore size={10} /> Restore
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="px-2 pt-1 text-[10.5px] leading-relaxed text-mist-600">
                Every AI-assisted change is checkpointed first. Nothing is silently overwritten.
              </p>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
