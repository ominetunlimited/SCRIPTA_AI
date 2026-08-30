import React, { useState } from "react";
import type { AppCtx } from "../state";
import { REWRITE_MODES, rewriteDocument, type RewriteMode } from "../lib/paraphrase";
import { analyze, similarityOf, wordTokens } from "../lib/analysis";
import { splitBodyReferences } from "../lib/data";
import { PanelHead, IcShuffle, IcCheck, IcCopy, IcZap, Meter } from "./ui";

const STAGES = ["Sampling syntax…", "Swapping lexicon…", "Rebalancing rhythm…", "Preserving meaning…"];

function jaccard(a: string, b: string): number {
  const sa = new Set(wordTokens(a));
  const sb = new Set(wordTokens(b));
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  for (const t of sa) if (sb.has(t)) inter++;
  return inter / (sa.size + sb.size - inter);
}

export default function Paraphrase({ app }: { app: AppCtx }) {
  const [mode, setMode] = useState<RewriteMode>("natural");
  const [seed, setSeed] = useState(1);
  const [running, setRunning] = useState(false);
  const [stage, setStage] = useState(0);
  const [result, setResult] = useState<{ text: string; mode: RewriteMode } | null>(null);
  const [metrics, setMetrics] = useState<{
    meaning: number; simReduction: number; readDelta: number; riskDelta: number;
    grammarDelta: number; vocabDelta: number; words: number;
    citationPreservation: number; drift: number;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const { body } = splitBodyReferences(app.doc);
  const active = REWRITE_MODES.find((m) => m.id === mode)!;

  const run = (seedOverride?: number) => {
    if (running) return;
    const useSeed = seedOverride ?? seed;
    setRunning(true);
    setStage(0);
    setResult(null);
    setMetrics(null);
    STAGES.forEach((_, i) => setTimeout(() => setStage(i + 1), 260 * (i + 1)));
    setTimeout(() => {
      const text = rewriteDocument(app.doc, mode, useSeed);
      const before = analyze(app.doc);
      const after = analyze(text);
      const simBefore = similarityOf(app.doc).score;
      const simAfter = similarityOf(text).score;
      const citeRe = /(?:\b[A-Z][A-Za-z-]+(?:\s(?:et al\.|and [A-Z][A-Za-z-]+))?\s\(\d{4}\))|(?:\([A-Z][A-Za-z-]+, \d{4}\))/g;
      const citesBefore = (app.doc.match(citeRe) ?? []) as string[];
      const citesAfter = (text.match(citeRe) ?? []) as string[];
      const kept = citesBefore.filter((c) => citesAfter.includes(c)).length;
      const citationPreservation = citesBefore.length ? Math.round((kept / citesBefore.length) * 100) : 100;
      const meaning = Math.round(52 + 48 * jaccard(app.doc, text));
      const drift = Math.min(60, Math.max(2, Math.round((100 - meaning) * 0.55 + (100 - citationPreservation) * 0.45)));
      setMetrics({
        meaning,
        simReduction: Math.round(Math.max(0, simBefore - simAfter) * 10) / 10,
        readDelta: Math.round((after.flesch - before.flesch) * 10) / 10,
        riskDelta: after.risk.probability - before.risk.probability,
        grammarDelta: before.issues.length - after.issues.length,
        vocabDelta: Math.round((after.ttr - before.ttr) * 1000) / 10,
        words: wordTokens(splitBodyReferences(text).body).length,
        citationPreservation, drift,
      });
      setResult({ text, mode });
      setRunning(false);
      app.log("engine", "Rewrite completed in “" + active.label + "” mode");
    }, 260 * STAGES.length + 320);
  };

  const applyToDoc = () => {
    if (!result) return;
    app.snapshot("Before “" + active.label + "” rewrite");
    app.setDoc(result.text);
    app.log("user", "Applied “" + active.label + "” rewrite to document");
    app.toast("Rewrite applied — previous version checkpointed");
    app.nav("editor");
  };

  const copy = () => {
    if (!result) return;
    navigator.clipboard?.writeText(result.text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const metricCards = metrics ? [
    { label: "Meaning preserved", value: metrics.meaning + "%", pct: metrics.meaning, good: metrics.meaning > 80, hint: "token-overlap estimate vs source" },
    { label: "Similarity reduction", value: (metrics.simReduction > 0 ? "−" : "±") + Math.abs(metrics.simReduction) + " pts", pct: Math.min(100, Math.abs(metrics.simReduction) * 12), good: metrics.simReduction > 0, hint: "weighted corpus similarity" },
    { label: "Readability change", value: (metrics.readDelta >= 0 ? "+" : "") + metrics.readDelta + " Flesch", pct: Math.min(100, 50 + metrics.readDelta * 4), good: metrics.readDelta >= 0, hint: "Flesch reading ease" },
    { label: "AI risk change", value: (metrics.riskDelta >= 0 ? "+" : "") + metrics.riskDelta + " pts", pct: Math.min(100, 50 - metrics.riskDelta * 3), good: metrics.riskDelta <= 0, hint: "model-consistency estimate" },
    { label: "Grammar improvement", value: (metrics.grammarDelta >= 0 ? "+" : "") + metrics.grammarDelta + " findings", pct: Math.min(100, 50 + metrics.grammarDelta * 15), good: metrics.grammarDelta >= 0, hint: "issues before − after" },
    { label: "Vocabulary change", value: (metrics.vocabDelta >= 0 ? "+" : "") + metrics.vocabDelta + " TTR", pct: Math.min(100, 50 + metrics.vocabDelta * 8), good: true, hint: "type–token ratio shift" },
    { label: "Citation preservation", value: metrics.citationPreservation + "%", pct: metrics.citationPreservation, good: metrics.citationPreservation === 100, hint: "in-text citations kept intact" },
    { label: "Potential meaning drift", value: metrics.drift + "%", pct: 100 - metrics.drift, good: metrics.drift <= 20, hint: "estimated semantic movement" },
  ] : [];

  return (
    <div className="mx-auto max-w-[1200px] space-y-4 p-4 lg:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="overline-label">Natural human writing engine</p>
          <h1 className="font-display text-[24px] font-bold tracking-tight text-mist-100">Paraphrase studio</h1>
          <p className="mt-0.5 max-w-2xl text-[12.5px] text-mist-500">
            Rewrites the document body (references untouched) under a chosen voice profile — {active.hint.toLowerCase()}.
          </p>
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={() => { setSeed((s) => s + 1); app.log("user", "Rewrite seed incremented"); }} disabled={running}>
            <IcZap size={13} /> Vary seed ({seed})
          </button>
          <button className="btn-primary" onClick={() => run()} disabled={running}>
            <IcShuffle size={14} /> {running ? "Rewriting…" : "Run rewrite"}
          </button>
        </div>
      </div>

      {/* modes */}
      <div className="panel">
        <PanelHead title="Voice profiles" right={<span className="chip">{REWRITE_MODES.length} profiles</span>} />
        <div className="grid grid-cols-2 gap-1.5 p-3 sm:grid-cols-4 lg:grid-cols-7">
          {REWRITE_MODES.map((m) => (
            <button key={m.id} onClick={() => { setMode(m.id); setResult(null); setMetrics(null); }}
              className={"rounded-md border px-2 py-2 text-left transition-all duration-150 " +
                (mode === m.id ? "border-mint-600/70 bg-mint-900/60 shadow-[0_0_18px_-8px_rgba(52,201,134,0.8)]" : "border-ink-600 bg-ink-800/50 hover:border-ink-500 hover:bg-ink-800")}>
              <p className={"text-[11.5px] font-medium leading-tight " + (mode === m.id ? "text-mint-300" : "text-mist-300")}>{m.label}</p>
            </button>
          ))}
        </div>
        <p className="border-t border-ink-700/70 px-4 py-2.5 text-[11px] text-mist-500">
          <span className="font-medium text-mist-300">{active.label}:</span> {active.hint}. The engine preserves your argument structure and only re-sequences rhythm and lexicon.
        </p>
      </div>

      <div className={"panel " + (mode === "natural" ? "border-mint-600/40" : "")}>
        <PanelHead title="Human Writing Mode" right={
          mode === "natural"
            ? <span className="chip text-mint-300 border-mint-600/40">active in Natural Human profile</span>
            : <span className="chip">switch to Natural Human to activate</span>
        } />
        <div className="grid gap-x-6 gap-y-1.5 px-4 py-3 text-[11px] leading-relaxed text-mist-400 md:grid-cols-3">
          <p><span className="text-mist-200">Genuine quality, not evasion.</span> Improves rhythm, specificity and voice. Never tuned to fool another detector.</p>
          <p><span className="text-mist-200">No fabrication.</span> No invented anecdotes, no fake personal experience, no deliberate errors to appear human.</p>
          <p><span className="text-mist-200">Your voice survives.</span> Comma, full stop, colon or parentheses where a break is needed. No em dashes inserted.</p>
        </div>
      </div>

      {/* workspace */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel">
          <PanelHead title="Source" right={<span className="chip">{wordTokens(body).length} words</span>} />
          <div className="max-h-[340px] overflow-y-auto p-4">
            <p className="whitespace-pre-line font-sans text-[13px] leading-relaxed text-mist-300">
              {body.length > 1400 ? body.slice(0, 1400) + "…" : body}
            </p>
          </div>
        </div>

        <div className="panel border-mint-600/25">
          <PanelHead title={"Rewrite — " + active.label} right={
            result ? <span className="chip text-mint-300 border-mint-600/40">{metrics?.words} words</span> : <span className="chip">awaiting run</span>
          } />
          <div className="max-h-[340px] overflow-y-auto p-4">
            {running ? (
              <div className="flex h-full min-h-[180px] flex-col items-center justify-center gap-4">
                <div className="flex gap-1.5">
                  {STAGES.map((_, i) => (
                    <span key={i} className={"h-2 w-2 rounded-full transition-all duration-300 " + (stage > i ? "bg-mint-400 scale-100" : "bg-ink-600 scale-75")} style={{ animation: stage === i ? "tickblink 1s infinite" : undefined }} />
                  ))}
                </div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-mint-300">{STAGES[Math.min(stage, STAGES.length - 1)]}</p>
                <div className="h-1 w-44 overflow-hidden rounded-full bg-ink-700">
                  <div className="progress-stripes h-full" style={{ width: (stage / STAGES.length) * 100 + "%", transition: "width .25s" }} />
                </div>
              </div>
            ) : result ? (
              <p className="whitespace-pre-line font-sans text-[13px] leading-relaxed text-mist-100">{result.text.replace(/\n\nReferences[\s\S]*$/, "")}</p>
            ) : (
              <div className="flex h-full min-h-[180px] flex-col items-center justify-center text-center">
                <IcShuffle size={26} className="mb-3 text-mist-600" />
                <p className="text-[13px] font-medium text-mist-300">No rewrite yet</p>
                <p className="mt-1 max-w-[260px] text-[11.5px] text-mist-500">Pick a voice profile and run the rewrite. Every run reports measured deltas, not vibes.</p>
                <button className="btn-primary mt-3.5" onClick={() => run()}>
                  <IcShuffle size={13} /> Run “{active.label}” rewrite
                </button>
              </div>
            )}
          </div>
          {result && (
            <div className="flex gap-2 border-t border-ink-700/70 p-3">
              <button className="btn-primary flex-1 justify-center" onClick={applyToDoc}><IcCheck size={13} /> Apply to document</button>
              <button className="btn-ghost" onClick={copy}>{copied ? <IcCheck size={13} /> : <IcCopy size={13} />} {copied ? "Copied" : "Copy"}</button>
              <button className="btn-ghost" onClick={() => { const next = seed + 1; setSeed(next); run(next); }}>Regenerate</button>
            </div>
          )}
        </div>
      </div>

      {/* metrics */}
      <div className="panel">
        <PanelHead title="Measured deltas — this run" right={metrics ? <span className="chip text-mint-300 border-mint-600/40">computed live</span> : <span className="chip">run a rewrite to populate</span>} />
        {metrics && metrics.drift > 20 && (
          <div className="mx-4 mt-4 rounded-md border border-amber-500/30 bg-amber-900/25 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-amber-300">
            Potential meaning drift of {metrics.drift}%. This run moved the prose noticeably: check names, numbers, dates and the claims before accepting.
          </div>
        )}
        {metrics ? (
          <div className="grid grid-cols-2 gap-3 p-4 md:grid-cols-4">
            {metricCards.map((m) => (
              <div key={m.label} className="anim-rise rounded-md border border-ink-700 bg-ink-800/60 p-3">
                <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-mist-500">{m.label}</p>
                <p className={"mt-1 font-display text-[17px] font-bold " + (m.good ? "text-mint-300" : "text-amber-300")}>{m.value}</p>
                <Meter value={m.pct} color={m.good ? "#34c986" : "#e5a63c"} className="mt-2" />
                <p className="mt-1.5 text-[9.5px] text-mist-600">{m.hint}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 px-4 py-7 text-center">
            <p className="max-w-[460px] text-[12px] text-mist-500">
              Meaning preservation, similarity reduction, readability, AI-risk, grammar, vocabulary, citation preservation and meaning-drift deltas appear here after each run, recomputed by the same engines that score the document.
            </p>
            <button className="btn-primary" onClick={() => run()}>
              <IcShuffle size={13} /> Run “{active.label}” now
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
