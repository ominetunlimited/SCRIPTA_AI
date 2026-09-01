import React, { useMemo, useState } from "react";
import type { AppCtx } from "../state";
import { CORPUS, INDEX_COVERAGE, type MatchType } from "../lib/data";
import { wordTokens } from "../lib/analysis";
import { Gauge, Meter, PanelHead, IcRadar, IcGlobe, IcCheck, IcX } from "./ui";

const MODES: { id: MatchType | "crosslang" | "code" | "self"; label: string }[] = [
  { id: "exact", label: "Exact Match" },
  { id: "near", label: "Near Match" },
  { id: "semantic", label: "Semantic Match" },
  { id: "crosslang", label: "Cross-language" },
  { id: "code", label: "Code" },
  { id: "self", label: "Self-plagiarism" },
];

export default function Originality({ app }: { app: AppCtx }) {
  const [enabled, setEnabled] = useState<Record<string, boolean>>({
    exact: true, near: true, semantic: true, crosslang: true, code: true, self: true,
  });
  const sim = app.analysis.similarity;
  const threshold = app.settings.threshold;
  const over = sim.score >= threshold;

  const docTokens = useMemo(() => new Set(wordTokens(app.doc)), [app.doc]);

  const visible = CORPUS.filter((m) => {
    if (m.type === "near" && m.provenance === "institutional" && !enabled.self) return false;
    if (m.provenance === "institutional" && !enabled.self && m.type !== "near") return false;
    return enabled[m.type];
  });

  const toggle = (id: string) => {
    setEnabled((e) => ({ ...e, [id]: !e[id] }));
    app.log("user", "Scan mode toggled: " + id);
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-4 p-4 lg:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="overline-label">Plagiarism intelligence</p>
          <h1 className="font-display text-[24px] font-bold tracking-tight text-mist-100">Originality console</h1>
          <p className="mt-0.5 text-[12.5px] text-mist-500">
            Similarity is recomputed on every keystroke against {app.online ? "six source families" : "local indexes only"}.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={"chip " + (over ? "border-coral-500/50 text-coral-300" : "border-mint-600/40 text-mint-300")}>
            threshold {threshold}% · {over ? "flagged" : "clear"}
          </span>
          <button className="btn-ghost" onClick={() => app.setSettingsOpen(true)}>Adjust</button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* left column */}
        <div className="col-span-12 space-y-4 lg:col-span-4">
          <div className="panel">
            <PanelHead icon={<IcRadar size={14} />} title="Similarity index" />
            <div className="flex flex-col items-center p-5">
              <Gauge value={Math.min(100, sim.score * 4)} size={132} stroke={10} color={over ? "#e36250" : sim.score > threshold * 0.6 ? "#e5a63c" : "#42b8d6"} glow>
                <span className="font-display text-[30px] font-bold text-mist-100">{sim.score}%</span>
                <span className="font-mono text-[8.5px] uppercase tracking-wider text-mist-500">weighted</span>
              </Gauge>
              <div className="mt-4 w-full space-y-2.5">
                {([["Exact", sim.byType.exact, "#42b8d6"], ["Near", sim.byType.near, "#6cd0e8"], ["Semantic", sim.byType.semantic, "#a5e6f4"]] as const).map(([k, v, c]) => (
                  <div key={k}>
                    <div className="mb-1 flex justify-between text-[10.5px] text-mist-400">
                      <span>{k} match</span><span className="font-mono">{v} tokens</span>
                    </div>
                    <Meter value={Math.min(100, v * 6)} color={c} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="panel">
            <PanelHead title="Scan modes" />
            <div className="flex flex-wrap gap-1.5 p-3">
              {MODES.map((m) => (
                <button key={m.id} onClick={() => toggle(m.id)}
                  className={"rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider transition-all " +
                    (enabled[m.id]
                      ? "border-cyan-500/60 bg-cyan-900/60 text-cyan-300"
                      : "border-ink-600 bg-ink-850 text-mist-600 hover:text-mist-300")}>
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="panel">
            <PanelHead icon={<IcGlobe size={14} />} title="Source availability" right={
              <span className={"chip " + (app.online ? "text-mint-300 border-mint-600/40" : "text-amber-300 border-amber-500/40")}>
                {app.online ? "online" : "offline"}
              </span>
            } />
            <ul className="p-2">
              {INDEX_COVERAGE.map((s) => {
                const available = app.online || !s.online;
                return (
                  <li key={s.label} className={"flex items-center justify-between rounded-md px-2.5 py-1.5 text-[11.5px] " + (available ? "text-mist-300" : "text-mist-600 line-through decoration-ink-500")}>
                    <span>{s.label}</span>
                    <span className="flex items-center gap-2 font-mono text-[10px]">
                      <span className={available ? "text-mist-400" : "text-mist-600"}>{s.value}</span>
                      {available ? <IcCheck size={11} className="text-mint-500" /> : <IcX size={11} className="text-mist-600" />}
                    </span>
                  </li>
                );
              })}
            </ul>
            {!app.online && (
              <p className="mx-3 mb-3 rounded-md border border-amber-500/25 bg-amber-900/40 px-3 py-2 text-[10.5px] leading-relaxed text-amber-300/90">
                Offline mode: internet, CrossRef, OpenAlex and publisher APIs are unreachable. Scanning continues against the cached institutional repository and local fingerprint database.
              </p>
            )}
          </div>
        </div>

        {/* right column: matches */}
        <div className="col-span-12 lg:col-span-8">
          <div className="panel">
            <PanelHead title="Match evidence" right={<span className="chip">{sim.active.length} live · {visible.length} shown</span>} />
            <ul className="space-y-2.5 p-3.5">
              {visible.length === 0 && (
                <li className="rounded-md border border-dashed border-ink-600 px-4 py-8 text-center text-[12.5px] text-mist-500">
                  All scan modes disabled — enable at least one to compare against the corpus.
                </li>
              )}
              {visible.map((m) => {
                const live = sim.active.includes(m.id);
                const offlineBlocked = !app.online && m.provenance !== "institutional" && m.provenance !== "local";
                const tokens = wordTokens(m.quote);
                const present = tokens.filter((t) => docTokens.has(t)).length;
                return (
                  <li key={m.id} className={"rounded-md border p-3.5 transition-all " + (live && !offlineBlocked ? "border-ink-600 bg-ink-800/70 hover:border-cyan-500/40" : "border-ink-700/60 bg-ink-850/50 opacity-75")}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={"rounded-full px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wider " +
                        (m.type === "exact" ? "bg-cyan-900 text-cyan-300" : m.type === "near" ? "bg-ink-700 text-mist-300" : "bg-mint-900 text-mint-300")}>
                        {m.type} · {m.overlap}% overlap
                      </span>
                      {m.provenance === "institutional" && m.type === "near" && (
                        <span className="rounded-full bg-amber-900 px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-amber-300">self-match</span>
                      )}
                      <span className="font-mono text-[9.5px] uppercase tracking-wider text-mist-500">{m.provenance}</span>
                      <span className={"ml-auto flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-wider " + (live && !offlineBlocked ? "text-mint-400" : "text-mist-600")}>
                        <span className={"h-1.5 w-1.5 rounded-full " + (live && !offlineBlocked ? "bg-mint-500" : "bg-ink-500")} />
                        {offlineBlocked ? "source offline" : live ? "text present" : "text revised away"}
                      </span>
                    </div>
                    <p className="mt-2 text-[13px] font-medium text-mist-100">{m.source}</p>
                    <p className="text-[11px] text-mist-500">{m.venue} · {m.year} · <span className="font-mono text-[10px]">{m.ref}</span></p>
                    <blockquote className={"mt-2 border-l-2 pl-3 font-mono text-[11px] leading-relaxed " + (live && !offlineBlocked ? "border-cyan-500/60 text-mist-300" : "border-ink-600 text-mist-600 line-through decoration-ink-500")}>
                      “{m.quote}”
                    </blockquote>
                    {live && !offlineBlocked && (
                      <p className="mt-2 font-mono text-[9.5px] uppercase tracking-wider text-mist-500">{present}/{tokens.length} tokens still in document</p>
                    )}
                  </li>
                );
              })}
              {enabled.code && (
                <li className="rounded-md border border-dashed border-ink-600 px-4 py-3 text-center text-[11.5px] text-mist-500">
                  Code plagiarism: no fenced code blocks detected in this document — nothing to fingerprint.
                </li>
              )}
              {enabled.crosslang && (
                <li className="rounded-md border border-dashed border-ink-600 px-4 py-3 text-center text-[11.5px] text-mist-500">
                  Cross-language: {app.online ? "embedding-space comparison against 40 languages returned no matches." : "requires the online embedding index — reconnect to enable."}
                </li>
              )}
            </ul>
          </div>

          <div className="mt-4 panel">
            <PanelHead title="How the index is weighted" />
            <p className="px-4 py-3.5 text-[11.5px] leading-relaxed text-mist-400">
              Exact matches count their full token weight, near matches 80%, semantic matches 50%. The headline {sim.score}% is a weighted share of document tokens — deliberately conservative, because raw overlap punishes common academic phrasing. Matches you rewrite disappear from the index in real time; try editing the flagged sentences in the editor.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
