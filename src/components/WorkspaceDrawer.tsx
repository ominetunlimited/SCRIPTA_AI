import React from "react";
import type { AppCtx } from "../state";
import { timeAgo } from "../state";
import { wordTokens } from "../lib/analysis";
import { SAMPLE_DOC, SAMPLE_TITLE } from "../lib/data";
import { IcX, IcFile, IcPlus } from "./ui";

const TEMPLATES: { id: string; label: string; desc: string; title: string; body: string }[] = [
  {
    id: "blank",
    label: "Blank document",
    desc: "Start with a clean manuscript",
    title: "Untitled document",
    body: "",
  },
  {
    id: "paper",
    label: "Academic paper (IMRaD)",
    desc: "Abstract, intro, methods, results, references",
    title: "Empirical Study Title",
    body: `Abstract\n\nState the research question, method, key finding, and practical implication in 120–200 words.\n\nIntroduction\n\nIntroduce the problem context, identify the gap in prior literature, and state the thesis clearly.\n\nMethods\n\nDescribe the corpus, sampling criteria, measurement instruments, and analytical procedure so others can replicate the work.\n\nResults\n\nReport findings objectively using exact figures, confidence intervals, and tables where helpful.\n\nDiscussion\n\nInterpret what the results mean, compare with prior studies, note limitations, and suggest directions for future research.\n\nReferences\n\n`,
  },
  {
    id: "litreview",
    label: "Literature review matrix",
    desc: "Synthesise sources, claims, and gaps",
    title: "Literature Review",
    body: `Scope and Search Strategy\n\nDefine the databases queried, inclusion criteria, date range, and core keywords.\n\nTheme 1: Foundational Debates\n\nCompare converging and contrasting findings across primary authors rather than summarising each paper in isolation.\n\nTheme 2: Methodological Limitations\n\nIdentify measurement flaws, sample bias, or unresolved contradictions.\n\nResearch Gap and Synthesis\n\nArticulate exactly what remains unknown and why the present study addresses it.\n\nReferences\n\n`,
  },
  {
    id: "sample",
    label: "Sample Integrity Paper",
    desc: "Restore SCRIPTA's demo manuscript",
    title: SAMPLE_TITLE,
    body: SAMPLE_DOC,
  },
];

export default function WorkspaceDrawer({ app }: { app: AppCtx }) {
  if (!app.docsOpen) return null;

  return (
    <div className="fixed inset-0 z-[85] flex justify-start bg-ink-950/60 backdrop-blur-[2px]" onClick={() => app.setDocsOpen(false)}>
      <div className="anim-rise flex h-full w-[380px] max-w-[92vw] flex-col border-r border-ink-700 bg-ink-900" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-ink-700 px-5 py-4">
          <div>
            <h2 className="font-display text-[15px] font-bold text-mist-100">Documents</h2>
            <p className="font-mono text-[10px] uppercase tracking-wider text-mist-500">{app.documents.length} saved locally in browser</p>
          </div>
          <button onClick={() => app.setDocsOpen(false)} className="rounded p-1.5 text-mist-400 hover:bg-ink-800 hover:text-mist-100">
            <IcX size={16} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          <section>
            <p className="overline-label mb-2 px-1">Library</p>
            <ul className="space-y-1.5">
              {app.documents.map((d) => {
                const active = d.id === app.activeDocId;
                const wc = wordTokens(d.body).length;
                return (
                  <li key={d.id} className={"group flex items-center gap-2 rounded-lg border px-3 py-2.5 transition-colors " + (active ? "border-mint-600/60 bg-mint-900/35" : "border-ink-700 bg-ink-850 hover:border-ink-500")}>
                    <button
                      onClick={() => { app.switchDocument(d.id); app.setDocsOpen(false); }}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      <IcFile size={14} className={active ? "text-mint-400" : "text-mist-500"} />
                      <div className="min-w-0 flex-1">
                        <p className={"truncate text-[13px] font-medium " + (active ? "text-mint-300" : "text-mist-100")}>{d.title || "Untitled document"}</p>
                        <p className="font-mono text-[9.5px] text-mist-500">{wc} words · updated {timeAgo(d.updatedAt)}</p>
                      </div>
                    </button>
                    {app.documents.length > 1 && (
                      <button
                        onClick={() => app.deleteDocument(d.id)}
                        title="Delete document"
                        className="rounded p-1 text-mist-600 opacity-60 transition-colors hover:bg-ink-700 hover:text-coral-300 group-hover:opacity-100"
                      >
                        <IcX size={13} />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <p className="overline-label mb-2 px-1">Create from template</p>
            <div className="grid grid-cols-1 gap-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    app.createDocument(t.title, t.body);
                    app.setDocsOpen(false);
                    app.nav("editor");
                  }}
                  className="flex items-start gap-2.5 rounded-lg border border-ink-700 bg-ink-850 px-3 py-2.5 text-left transition-colors hover:border-mint-600/50 hover:bg-ink-800"
                >
                  <span className="mt-0.5 text-mint-400"><IcPlus size={14} /></span>
                  <div>
                    <p className="text-[12.5px] font-semibold text-mist-100">{t.label}</p>
                    <p className="text-[11px] text-mist-500">{t.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
