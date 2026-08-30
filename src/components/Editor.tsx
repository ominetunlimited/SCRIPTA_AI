import React, { useMemo, useState } from "react";
import type { AppCtx } from "../state";
import { timeAgo } from "../state";
import type { Issue } from "../lib/analysis";
import { IcPen, IcCheck, IcRestore, IcClock, SevDot, PanelHead, IcLayers } from "./ui";

const KIND_LABEL: Record<Issue["kind"], string> = {
  spelling: "Spelling", grammar: "Grammar", wordiness: "Wordiness",
  passive: "Passive voice", style: "Style", dialect: "Dialect", repetition: "Repetition",
};

export default function Editor({ app }: { app: AppCtx }) {
  const [tab, setTab] = useState<"issues" | "versions">("issues");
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

  const apply = (issue: Issue) => {
    const idx = app.doc.indexOf(issue.match, Math.max(0, issue.index - 30));
    if (idx === -1) {
      app.toast("Text changed since analysis — re-scanning", "warn");
      return;
    }
    app.setDoc(app.doc.slice(0, idx) + issue.replacement + app.doc.slice(idx + issue.match.length));
    app.log("user", "Applied fix: " + issue.message);
    app.toast("Fixed: " + issue.message);
  };

  return (
    <div className="flex h-full min-h-0">
      {/* ------------------------------ paper ------------------------------ */}
      <div className="flex min-w-0 flex-1 flex-col p-4 lg:p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <p className="overline-label">Document editor</p>
            <h1 className="font-display text-[20px] font-bold tracking-tight text-mist-100">Draft workspace</h1>
          </div>
          <button className="btn-ghost" onClick={() => { app.snapshot("Manual checkpoint"); app.toast("Version saved"); }}>
            <IcClock size={13} /> Save version
          </button>
        </div>

        <div className={"paper-sheet relative min-h-0 flex-1 overflow-hidden rounded-lg border border-ink-600 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.8)] " + (app.scan.running ? "scan-sweep" : "")}>
          <div className="pointer-events-none absolute left-0 top-0 h-full w-10 border-r border-[rgba(227,98,80,0.25)]" />
          <textarea
            value={app.doc}
            onChange={(e) => app.setDoc(e.target.value)}
            spellCheck={false}
            className="h-full w-full resize-none bg-transparent px-14 py-8 font-sans text-[14.5px] leading-[28px] text-paperink outline-none placeholder:text-[#9aa89e]"
            placeholder="Begin writing — every keystroke re-runs the six engines…"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md border border-ink-700 bg-ink-850 px-3.5 py-2 font-mono text-[10.5px] uppercase tracking-wider text-mist-500">
          <span>{a.words} words</span>
          <span className="text-ink-500">·</span>
          <span>{a.sentences} sentences</span>
          <span className="text-ink-500">·</span>
          <span>{a.paragraphs} ¶</span>
          <span className="text-ink-500">·</span>
          <span>{a.chars} chars</span>
          <span className="ml-auto flex items-center gap-1.5 text-mint-500">
            <span className="led" /> engines live
          </span>
        </div>
      </div>

      {/* ------------------------------ right rail ------------------------------ */}
      <aside className="flex w-[340px] shrink-0 flex-col border-l border-ink-700 bg-ink-900/60">
        <div className="flex border-b border-ink-700">
          {(["issues", "versions"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={"flex-1 px-3 py-3 font-display text-[12.5px] font-semibold transition-colors " + (tab === t ? "bg-ink-850 text-mint-300 shadow-[inset_0_-2px_0_#34c986]" : "text-mist-500 hover:text-mist-200")}>
              {t === "issues" ? "Issues · " + issues.length : "Versions · " + app.versions.length}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {tab === "issues" ? (
            issues.length === 0 ? (
              <div className="rounded-md border border-dashed border-ink-600 px-4 py-8 text-center">
                <IcCheck size={22} className="mx-auto mb-2 text-mint-500" />
                <p className="text-[13px] font-medium text-mist-200">No findings</p>
                <p className="mt-1 text-[11.5px] text-mist-500">Spelling, grammar, wordiness and style checks all pass.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {groups.map(([kind, list]) => (
                  <section key={kind}>
                    <p className="overline-label mb-1.5 px-1">{KIND_LABEL[kind as Issue["kind"]]} · {list.length}</p>
                    <ul className="space-y-1.5">
                      {list.map((i) => (
                        <li key={i.id} className="group rounded-md border border-ink-700 bg-ink-850 p-2.5 transition-colors hover:border-ink-500">
                          <div className="flex items-start gap-2">
                            <SevDot sev={i.severity} />
                            <div className="min-w-0 flex-1">
                              <p className="text-[12px] leading-snug text-mist-200">{i.message}</p>
                              {i.match && (
                                <p className="mt-1 truncate rounded bg-ink-900 px-2 py-1 font-mono text-[10.5px] text-mist-400">
                                  …{i.context.split(i.match)[0]}<mark className="rounded-sm bg-coral-500/25 px-0.5 text-coral-300">{i.match}</mark>{i.context.split(i.match).slice(1).join("")}
                                </p>
                              )}
                            </div>
                          </div>
                          {i.replacement !== undefined && i.replacement !== "" && (
                            <div className="mt-2 flex items-center gap-2">
                              <button onClick={() => apply(i)}
                                className="inline-flex items-center gap-1 rounded border border-mint-600/50 bg-mint-900/50 px-2 py-1 text-[10.5px] font-medium text-mint-300 transition-colors hover:bg-mint-900">
                                <IcCheck size={11} /> Apply “{i.replacement || "∅"}”
                              </button>
                            </div>
                          )}
                          {i.replacement === "" && i.match && (
                            <p className="mt-1.5 pl-3.5 font-mono text-[9.5px] uppercase tracking-wider text-mist-600">review manually — no safe auto-fix</p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            )
          ) : (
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
              <li className="px-2 pt-1 text-[10.5px] leading-relaxed text-mist-600">
                Checkpoints are created automatically on full scans and paraphrase applications, and manually from the editor toolbar.
              </li>
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}

export function EditorGlyph() { return <IcPen size={14} />; }
