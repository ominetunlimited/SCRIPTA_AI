import React from "react";
import type { AppCtx } from "../state";
import { ENGINE_NAMES, timeAgo } from "../state";
import { toneColor, riskColor, severityRank } from "../lib/analysis";
import { CATEGORY_META, type IssueCategory } from "../lib/linguistics";
import { openPrintablePdfReport } from "../lib/exports";
import { downloadBrowserExtensionZip } from "../lib/extensionKit";
import { Gauge, Bar, PanelHead, IcDashboard, IcZap, IcShield, IcRadar, IcBook, IcPen, IcAlert, IcShuffle, IcDownload, IcGlobe, IcFile, useCountUp } from "./ui";

function Num({ value, className }: { value: number; className?: string }) {
  const v = useCountUp(value);
  return <span className={className}>{v}</span>;
}

export default function Dashboard({ app }: { app: AppCtx }) {
  const a = app.analysis;
  const r = app.research;
  const scores = a.scores;
  const running = app.scan.running;

  const gauges: { label: string; value: number; note: string }[] = [
    { label: "Grammar", value: scores.grammar, note: a.issues.length + " findings" },
    { label: "Originality", value: scores.originality, note: a.similarity.score + "% similarity" },
    { label: "AI Risk", value: scores.aiRisk, note: a.risk.probability + "% model-consistent" },
    { label: "Readability", value: scores.readability, note: "Flesch " + a.flesch },
    { label: "Citations", value: scores.citationQuality, note: r.issueCount + " issues" },
    { label: "Integrity", value: scores.academicIntegrity, note: "composite" },
    { label: "Research", value: scores.researchQuality, note: r.identifiers.length + " identifiers" },
    { label: "Consistency", value: scores.consistency, note: "¶ ±" + (100 - a.paragraphConsistency) },
    { label: "Vocabulary", value: scores.vocabulary, note: "TTR " + Math.round(a.ttr * 100) + "%" },
    { label: "Clarity", value: scores.clarity, note: a.issues.filter((i) => i.kind === "clarity").length + " clarity findings" },
    { label: "Sentences", value: scores.sentenceQuality, note: "rhythm + variety" },
  ];

  const engineStats = [
    a.issues.filter((i) => i.kind === "grammar" || i.kind === "spelling").length + " grammar/spell",
    (app.language.counts["syntax"] ?? 0) + " syntax signals",
    a.issues.filter((i) => i.kind === "clarity").length + " clarity notes",
    "Flesch " + a.flesch.toFixed(0),
    a.similarity.score + "% similarity",
    a.risk.probability + "% · CI " + a.risk.lo + "–" + a.risk.hi,
    a.risk.fingerprint,
    r.inTextCitations.length + " in-text cites",
    r.refs.length + " refs parsed",
    "formality " + a.formality + "/100",
    a.issues.filter((i) => i.kind === "repetition").length + " repeats",
    app.online ? "metadata ready" : "offline cached",
    r.identifiers.length + " identifiers",
  ];

  const findings = [
    ...a.issues.filter((i) => i.replacement).slice(0, 3).map((i) => ({
      sev: i.severity, text: i.message, where: "Editor · Writing Intelligence", go: "editor" as const,
    })),
    ...r.missingEntries.map((m) => ({
      sev: "medium" as const, text: "“" + m.author + ", " + m.year + "” cited but absent from the reference list", where: "Research · citation integrity", go: "research" as const,
    })),
    ...r.refs.flatMap((ref) => ref.issues.filter((i) => i.kind === "predatory" || i.kind === "fabricated" || i.kind === "duplicate").slice(0, 1).map((i) => ({
      sev: i.severity, text: (ref.surname || "Reference") + " (" + ref.year + "): " + i.label, where: "Research · reference forensics", go: "research" as const,
    }))),
    ...(a.risk.band !== "low" ? [{
      sev: "medium" as const, text: "Risk estimate " + a.risk.probability + "% — " + a.risk.bandLabel.toLowerCase() + "; review uniform passages", where: "AI Risk · probabilistic", go: "risk" as const,
    }] : []),
  ].sort((x, y) => severityRank(y.sev) - severityRank(x.sev)).slice(0, 7);

  const hasContent = a.words > 0;

  return (
    <div className="mx-auto max-w-[1200px] space-y-4 p-4 lg:p-5">
      {/* heading row */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="overline-label">Scan dashboard</p>
          <h1 className="font-display text-[24px] font-bold leading-tight tracking-tight text-mist-100">
            Overall document health
          </h1>
          <p className="mt-0.5 text-[12.5px] text-mist-500">
            {hasContent
              ? `${app.scan.lastRun ? "Last full scan " + timeAgo(app.scan.lastRun) : "No full scan yet"} · ${ENGINE_NAMES.length} passes · ${a.words} words analysed`
              : "No document loaded — nothing to analyse yet"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost" onClick={() => app.nav("editor")}><IcPen size={13} /> Open editor</button>
          {hasContent && (
            <button className="btn-primary" onClick={app.runScan} disabled={running}>
              <IcZap size={14} /> {running ? "Scanning…" : "Re-run scan"}
            </button>
          )}
        </div>
      </div>

      {!hasContent ? (
        <div className="panel flex flex-col items-center gap-3 px-6 py-20 text-center">
          <p className="font-display text-[18px] font-semibold text-mist-100">No document loaded</p>
          <p className="max-w-md text-[12.5px] leading-relaxed text-mist-500">
            Every figure on this dashboard is computed from the text you supply. Write in the editor, paste text, or import a file, and the analysis will run on that document only.
          </p>
          <div className="mt-1 flex flex-wrap justify-center gap-2">
            <button className="btn-primary" onClick={() => app.nav("editor")}><IcPen size={13} /> Start writing</button>
            <button className="btn-ghost" onClick={() => app.setDocsOpen(true)}><IcFile size={13} /> <span>Documents</span></button>
          </div>
        </div>
      ) : (<>

      {/* crisp instrument quick-action rail */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <button onClick={() => app.nav("paraphrase")} className="panel group flex items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:border-mint-600/60">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-mint-900/70 text-mint-400"><IcShuffle size={15} /></span>
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-semibold text-mist-100 group-hover:text-mint-300">Humanize &amp; rewrite</p>
            <p className="truncate font-mono text-[9.5px] text-mist-500">20 modes · drift check</p>
          </div>
        </button>
        <button onClick={() => app.nav("lexicon")} className="panel group flex items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:border-cyan-500/60">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-cyan-900/60 text-cyan-400"><IcBook size={15} /></span>
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-semibold text-mist-100 group-hover:text-cyan-300">Dictionary &amp; spell</p>
            <p className="truncate font-mono text-[9.5px] text-mist-500">WSD · thesaurus · live</p>
          </div>
        </button>
        <button onClick={() => { const ok = openPrintablePdfReport(app.title, app.doc, app.settings.dialect, a, r); if (!ok) app.toast("Allow pop-ups to open the PDF report", "warn"); }} className="panel group flex items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:border-amber-500/60">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-amber-900/60 text-amber-400"><IcDownload size={15} /></span>
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-semibold text-mist-100 group-hover:text-amber-300">PDF integrity report</p>
            <p className="truncate font-mono text-[9.5px] text-mist-500">print-ready audit</p>
          </div>
        </button>
        <button onClick={() => { downloadBrowserExtensionZip(window.location.origin); app.toast("Browser extension ZIP downloaded"); }} className="panel group flex items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:border-mint-600/60">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-ink-700 text-mist-200"><IcGlobe size={15} /></span>
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-semibold text-mist-100 group-hover:text-mint-300">Browser extension</p>
            <p className="truncate font-mono text-[9.5px] text-mist-500">Chrome / Edge MV3 .zip</p>
          </div>
        </button>
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* ------------------------------ left: health ------------------------------ */}
        <div className="col-span-12 xl:col-span-8">
          <div className="panel">
            <PanelHead icon={<IcDashboard size={14} />} title="Document health — live composite" right={
              <span className="chip">{running ? "engines running" : "all 13 passes ready"}</span>
            } />
            <div className="flex flex-col gap-5 p-4 md:flex-row md:items-center">
              <div className="flex shrink-0 flex-col items-center gap-2">
                <Gauge value={scores.document} size={148} stroke={11} color={toneColor(scores.document)}>
                  <Num value={scores.document} className="font-display text-[38px] font-bold leading-none tabular-nums text-mist-100" />
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-mist-500">/ 100</span>
                </Gauge>
                <p className="font-display text-[13px] font-semibold text-mist-200">
                  {scores.document >= 85 ? "Publishable condition" : scores.document >= 70 ? "Minor revision needed" : "Significant revision needed"}
                </p>
              </div>
              <div className="grid flex-1 grid-cols-3 gap-x-4 gap-y-4 sm:grid-cols-3">
                {gauges.map((g) => {
                  const col = g.label === "AI Risk" ? riskColor(a.risk.band) : toneColor(g.value);
                  return (
                    <div key={g.label} className="flex flex-col items-center gap-1 rounded-md py-2 transition-colors hover:bg-ink-800/60">
                      <Gauge value={g.value} size={62} stroke={5} color={col}>
                        <Num value={g.value} className="font-display text-[14px] font-bold tabular-nums text-mist-100" />
                      </Gauge>
                      <p className="text-[10.5px] font-medium text-mist-300">{g.label}</p>
                      <p className="font-mono text-[8.5px] uppercase tracking-wider text-mist-500">{g.note}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* rhythm + stats */}
          <div className="mt-4 grid gap-4 lg:grid-cols-5">
            <div className="panel lg:col-span-3">
              <PanelHead title="Sentence rhythm fingerprint" right={<span className="chip">n = {a.sentenceLens.length}</span>} />
              <div className="p-4">
                {a.sentenceLens.length ? (
                  <>
                    <Bar data={a.sentenceLens} color="#55b388" height={72} />
                    <div className="mt-3 flex items-center justify-between text-[11px] text-mist-500">
                      <span>shortest {a.shortestSentence.len}w</span>
                      <span className="font-mono uppercase tracking-wider">burstiness {Math.round(a.burstiness)} / 100</span>
                      <span>longest {a.longestSentence.len}w</span>
                    </div>
                    <p className="mt-2.5 rounded-md border border-ink-700 bg-ink-800/60 px-3 py-2 text-[11.5px] leading-relaxed text-mist-400">
                      {a.burstiness > 55
                        ? "Healthy alternation of long and short sentences — a strong human editing signal."
                        : a.burstiness > 35
                          ? "Moderate variation. Some passages run uniform; splitting or merging sentences would improve rhythm."
                          : "Sentences are unusually uniform — the primary statistical signal risk models key on."}
                    </p>
                  </>
                ) : (
                  <p className="py-6 text-center text-[12px] text-mist-500">Write something in the editor to see the rhythm map.</p>
                )}
              </div>
            </div>

            <div className="panel lg:col-span-2">
              <PanelHead title="Writing analytics" right={<IcBook size={13} className="text-mist-500" />} />
              <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 p-4">
                {[
                  ["Avg sentence", a.avgSentenceLen + " words"],
                  ["Reading level", a.readingLevel.split(" ")[0]],
                  ["Flesch ease", a.flesch.toFixed(0)],
                  ["Passive voice", a.passivePct + "%"],
                  ["Lexical diversity", Math.round(a.ttr * 100) + "%"],
                  ["Transition quality", a.transitionScore + " / 100"],
                  ["Formality", a.formality + " / 100"],
                  ["Paragraph balance", a.paragraphConsistency + "%"],
                  ["Reading time", a.readingTimeMin + " min"],
                  ["Review time", a.reviewTimeMin + " min"],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-md bg-ink-800/50 px-2.5 py-2">
                    <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-mist-500">{k}</dt>
                    <dd className="mt-0.5 font-display text-[13.5px] font-semibold tabular-nums text-mist-100">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        {/* ------------------------------ right column ------------------------------ */}
        <div className="col-span-12 space-y-4 xl:col-span-4">
          <div className="panel">
            <PanelHead icon={<IcShield size={14} />} title="Engine telemetry · 13 passes" />
            <ul className="grid grid-cols-1 gap-0.5 p-2 sm:grid-cols-2 xl:grid-cols-1">
              {ENGINE_NAMES.map((e, i) => {
                const active = running && app.scan.step === i;
                const done = !running || app.scan.step > i;
                const stat = engineStats[i] ?? "ready";
                return (
                  <li key={e} className={"flex items-center gap-2.5 rounded-md px-2.5 py-1.5 transition-colors " + (active ? "bg-mint-900/60" : "hover:bg-ink-800/60")}>
                    <span className={"led " + (active ? "text-mint-400" : done ? "text-mint-600" : "text-ink-500")} style={!active && !done ? { animation: "none", opacity: 0.3 } : undefined} />
                    <div className="min-w-0 flex-1">
                      <p className={"text-[12px] leading-tight " + (active ? "font-medium text-mint-300" : "text-mist-200")}>{e}</p>
                      <p className="truncate font-mono text-[9px] uppercase tracking-wider text-mist-500">{active ? "processing…" : stat}</p>
                    </div>
                    <span className={"font-mono text-[9px] " + (active ? "text-mint-400" : "text-mist-600")}>{active ? "RUN" : done ? "OK" : "QUE"}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="panel">
            <PanelHead icon={<IcRadar size={14} />} title="Issue taxonomy" right={
              <span className="chip" style={{ color: app.language.classCounts.error ? "#d28578" : "#a3d9bd", borderColor: app.language.classCounts.error ? "#d2857855" : "#55b38855" }}>
                {app.language.classCounts.error}E · {app.language.classCounts.warning}W · {app.language.classCounts.suggestion + app.language.classCounts.style + app.language.classCounts.information}S
              </span>
            } />
            <div className="p-3">
              {(() => {
                const cats = (Object.keys(CATEGORY_META) as IssueCategory[]).filter((c) => app.language.counts[c] > 0);
                if (!cats.length) return <p className="px-2 py-5 text-center text-[12px] text-mist-500">No located issues in this version of the document.</p>;
                const max = Math.max(...cats.map((c) => app.language.counts[c]));
                return (
                  <ul className="space-y-1">
                    {cats.map((c) => {
                      const n = app.language.counts[c];
                      const meta = CATEGORY_META[c];
                      return (
                        <li key={c}>
                          <button
                            onClick={() => app.nav("editor")}
                            className="group flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-ink-800/70"
                            title={meta.hint + " — open the editor"}
                          >
                            <span className="w-24 shrink-0 text-[11.5px] text-mist-300 group-hover:text-mist-100">{meta.label}</span>
                            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-700">
                              <span className="block h-full rounded-full transition-all duration-700" style={{ width: Math.max(8, (n / max) * 100) + "%", background: meta.tone }} />
                            </span>
                            <span className="w-7 shrink-0 text-right font-display text-[13px] font-bold tabular-nums" style={{ color: meta.tone }}>{n}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                );
              })()}
              <p className="mt-2 border-t border-ink-700/70 px-2 pt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-mist-600">
                {app.language.paragraphs.length} ¶ · every count traces to a located issue
              </p>
            </div>
          </div>

          <div className="panel">
            <PanelHead icon={<IcAlert size={14} />} title="Priority findings" right={<span className="chip">{findings.length}</span>} />
            <ul className="space-y-1 p-2">
              {findings.length === 0 && (
                <li className="px-3 py-5 text-center text-[12px] text-mist-500">No open findings — the document is in good shape.</li>
              )}
              {findings.map((f, i) => (
                <li key={i}>
                  <button onClick={() => app.nav(f.go)} className="group w-full rounded-md px-2.5 py-2 text-left transition-colors hover:bg-ink-800/70">
                    <p className="text-[12px] leading-snug text-mist-200 group-hover:text-mist-100">{f.text}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-mist-500">
                      <span className={"h-1.5 w-1.5 rounded-full " + (f.sev === "high" ? "bg-coral-400" : "bg-amber-400")} />
                      {f.where}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="panel">
            <PanelHead icon={<IcRadar size={14} />} title="Integrity posture" />
            <div className="space-y-3 p-4">
              <div>
                <div className="mb-1 flex justify-between text-[11px]"><span className="text-mist-400">AI writing risk</span><span className="font-mono tabular-nums text-mist-200">{a.risk.probability}% ± {a.risk.hi - a.risk.probability}</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-ink-700">
                  <div className="h-full rounded-full" style={{ width: a.risk.probability + "%", background: riskColor(a.risk.band), transition: "width .8s" }} />
                </div>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-[11px]"><span className="text-mist-400">Similarity index</span><span className="font-mono tabular-nums text-mist-200">{a.similarity.score}%</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-ink-700">
                  <div className="h-full rounded-full bg-cyan-500" style={{ width: Math.min(100, a.similarity.score * 3) + "%", transition: "width .8s" }} />
                </div>
              </div>
              <p className="rounded-md border border-amber-500/25 bg-amber-900/40 px-3 py-2.5 text-[11px] leading-relaxed text-amber-300/90">
                Neither figure is a verdict. SCRIPTA reports probabilities with uncertainty so reviewers can weigh them alongside drafts, process, and judgement.
              </p>
            </div>
          </div>
        </div>
      </div>
      </>)}
    </div>
  );
}
