import React, { useMemo, useState } from "react";
import type { AppCtx } from "../state";
import { CORPUS, INDEX_COVERAGE, type MatchType } from "../lib/data";
import { wordTokens } from "../lib/analysis";
import { verifyPlagiarismLive, type PlagiarismScanReport } from "../lib/plagiarism";
import { Gauge, Meter, PanelHead, IcRadar, IcGlobe, IcCheck, IcX, IcZap, EmptyDoc } from "./ui";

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
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState("");
  const [report, setReport] = useState<PlagiarismScanReport | null>(null);

  const sim = app.analysis.similarity;
  const threshold = app.settings.threshold;
  const headlineScore = report ? Math.max(sim.score, report.weightedScore) : sim.score;
  const over = headlineScore >= threshold;

  const docTokens = useMemo(() => new Set(wordTokens(app.doc)), [app.doc]);

  const visible = CORPUS.filter((m) => {
    if (m.provenance === "institutional" && !enabled.self) return false;
    return enabled[m.type];
  });

  const toggle = (id: string) => {
    setEnabled((e) => ({ ...e, [id]: !e[id] }));
    app.log("user", "Scan mode toggled: " + id);
  };

  const runLiveVerification = async () => {
    if (scanning) return;
    setScanning(true);
    setProgress(app.online ? "Fingerprinting distinctive passages…" : "Running offline workspace self-check…");
    app.log("engine", "Live plagiarism verification started (OpenAlex · CrossRef · Wikipedia · Workspace)");
    try {
      const res = await verifyPlagiarismLive(
        app.activeDocId,
        app.doc,
        app.documents,
        app.online,
        (label) => setProgress(label),
      );
      setReport(res);
      app.log("engine", `Plagiarism scan complete: ${res.matches.length} verified source match(es)`);
      app.toast(
        app.online
          ? `Verified ${res.checkedPassages} passage(s) across ${res.sourcesQueried.length} source index(es)`
          : `Offline: checked ${res.matches.length} workspace self-match(es) — reconnect for live indexes`,
        app.online ? "ok" : "warn",
      );
    } catch {
      app.toast("Live verification interrupted — local results kept.", "warn");
    } finally {
      setScanning(false);
      setProgress("");
    }
  };

  if (app.analysis.words === 0) {
    return (
      <div className="mx-auto max-w-[1200px] space-y-4 p-4 lg:p-5">
        <div>
          <p className="overline-label">Plagiarism intelligence · real work verification</p>
          <h1 className="font-display text-[24px] font-bold tracking-tight text-mist-100">Originality console</h1>
        </div>
        <EmptyDoc onOpenEditor={() => app.nav("editor")} sub="Originality is checked against the text you supply. Write, paste or import a document, then run the live verification against OpenAlex, CrossRef and Wikipedia." />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] space-y-4 p-4 lg:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="overline-label">Plagiarism intelligence · real work verification</p>
          <h1 className="font-display text-[24px] font-bold tracking-tight text-mist-100">Originality console</h1>
          <p className="mt-0.5 text-[12.5px] text-mist-500">
            Live k-shingle fingerprinting against {app.online ? "OpenAlex, CrossRef, Wikipedia & your workspace" : "local workspace & cached indexes"}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={"chip " + (over ? "border-coral-500/50 text-coral-300" : "border-mint-600/40 text-mint-300")}>
            threshold {threshold}% · {over ? "flagged" : "clear"}
          </span>
          <button className="btn-primary" onClick={runLiveVerification} disabled={scanning}>
            <IcZap size={14} /> {scanning ? "Verifying real works…" : "Verify real works (Live)"}
          </button>
          <button className="btn-ghost" onClick={() => app.setSettingsOpen(true)}>Adjust</button>
        </div>
      </div>

      {scanning && (
        <div className="panel flex items-center gap-3 border-cyan-500/40 px-4 py-3">
          <div className="h-1.5 w-32 overflow-hidden rounded-full bg-ink-700"><div className="progress-stripes h-full w-3/4" /></div>
          <p className="font-mono text-[11px] text-cyan-300 truncate">{progress}</p>
        </div>
      )}

      <div className="grid grid-cols-12 gap-4">
        {/* left column */}
        <div className="col-span-12 space-y-4 lg:col-span-4">
          <div className="panel">
            <PanelHead icon={<IcRadar size={14} />} title="Similarity index" />
            <div className="flex flex-col items-center p-5">
              <Gauge value={Math.min(100, headlineScore * 4)} size={132} stroke={10} color={over ? "#c45a4e" : headlineScore > threshold * 0.6 ? "#b08a4a" : "#7ab8c8"}>
                <span className="font-display text-[30px] font-bold tabular-nums text-mist-100">{headlineScore}%</span>
                <span className="font-mono text-[8.5px] uppercase tracking-wider text-mist-500">{report ? "live + local" : "weighted"}</span>
              </Gauge>
              <div className="mt-4 w-full space-y-2.5">
                {([["Exact", sim.byType.exact, "#7ab8c8"], ["Near", sim.byType.near, "#7ab8c8"], ["Semantic", sim.byType.semantic, "#a9d3de"]] as const).map(([k, v, c]) => (
                  <div key={k}>
                    <div className="mb-1 flex justify-between text-[10.5px] text-mist-400">
                      <span>{k} match (local)</span><span className="font-mono tabular-nums">{v} tokens</span>
                    </div>
                    <Meter value={Math.min(100, v * 6)} color={c} />
                  </div>
                ))}
                {report && (
                  <p className="rounded border border-mint-600/30 bg-mint-900/20 px-2.5 py-1.5 font-mono text-[9.5px] text-mint-300">
                    Live scan: {report.checkedPassages} passages · {report.matches.length} real source hits · {report.codeBlocksFound} code block(s)
                  </p>
                )}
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
          </div>
        </div>

        {/* right column: live verified works + local corpus */}
        <div className="col-span-12 space-y-4 lg:col-span-8">
          {report && (
            <div className="panel border-mint-600/35">
              <PanelHead
                title={`Verified real works (${report.matches.length})`}
                right={<span className="chip text-mint-300 border-mint-600/40">{report.weightedScore}% live score</span>}
              />
              <ul className="space-y-2.5 p-3.5">
                {report.matches.length === 0 && (
                  <li className="rounded-md border border-mint-600/30 bg-mint-900/20 px-4 py-6 text-center text-[12.5px] text-mint-300">
                    No significant shingle or phrase overlap found across the queried OpenAlex, CrossRef, Wikipedia, and workspace indexes.
                  </li>
                )}
                {report.matches.map((m) => (
                  <li key={m.id} className="rounded-md border border-ink-600 bg-ink-800/70 p-3.5 hover:border-mint-600/50">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={"rounded-full px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wider " +
                        (m.matchType === "exact" ? "bg-coral-900 text-coral-300" : m.matchType === "self" ? "bg-amber-900 text-amber-300" : m.matchType === "near" ? "bg-cyan-900 text-cyan-300" : "bg-mint-900 text-mint-300")}>
                        {m.matchType} · {m.overlapPct}% overlap
                      </span>
                      <span className="font-mono text-[9.5px] uppercase text-mist-500">{m.sourceKind}</span>
                      <span className="font-mono text-[9.5px] text-mist-500">{m.sharedShingles} shared shingle{m.sharedShingles === 1 ? "" : "s"}</span>
                      {m.url && (
                        <a href={m.url} target="_blank" rel="noreferrer" className="ml-auto font-mono text-[10px] text-cyan-300 hover:underline">
                          Confirm source ↗
                        </a>
                      )}
                    </div>
                    <p className="mt-2 text-[13px] font-medium text-mist-100">{m.title}</p>
                    <p className="text-[11px] text-mist-500">{m.authors} · {m.venue} · {m.year}{m.doi ? ` · doi:${m.doi}` : ""}</p>
                    <blockquote className="mt-2 border-l-2 border-mint-500/60 pl-3 font-mono text-[11px] leading-relaxed text-mist-300">
                      <span className="text-mist-500">Your text: </span>“{m.passage}”
                    </blockquote>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-mist-400">
                      <span className="font-mono text-[9.5px] uppercase text-mist-500 mr-1">Matched abstract/snippet:</span>
                      {m.snippet}
                    </p>
                  </li>
                ))}
                {report.errors.length > 0 && (
                  <li className="rounded border border-amber-500/25 bg-amber-900/20 px-3 py-2 text-[10.5px] text-amber-300">
                    Notes: {report.errors.join(" · ")}
                  </li>
                )}
              </ul>
            </div>
          )}

          <div className="panel">
            <PanelHead title="Local reference corpus (real-time keystroke check)" right={<span className="chip">{sim.active.length} live · {visible.length} shown</span>} />
            <ul className="space-y-2.5 p-3.5">
              {visible.length === 0 && (
                <li className="rounded-md border border-ink-700 bg-ink-850 px-4 py-8 text-center text-[12px] text-mist-500">
                  No bundled reference passages. Run “Verify real works (Live)” to check your text against OpenAlex, CrossRef and Wikipedia.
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
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
