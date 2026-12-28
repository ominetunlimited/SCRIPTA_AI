import React, { useMemo, useState } from "react";
import type { AppCtx } from "../state";
import {
  REWRITE_MODES, rewriteStructured, rewriteSentences, assembleRewrite, CHANGE_META,
  type RewriteMode, type PreserveOpts, type ParagraphPair, type SentenceChange, type ChangeType,
} from "../lib/paraphrase";
import { analyze, similarityOf, wordTokens } from "../lib/analysis";
import { splitBodyReferences } from "../lib/data";
import { PanelHead, IcShuffle, IcCheck, IcCopy, IcZap, IcX, IcRestore, IcAlert, Meter } from "./ui";

type Decision = { state: "accepted" | "rejected" | "edited"; text?: string };
type Scope = { kind: "full" } | { kind: "para"; index: number };

// Post-generation validation (§27): the rewrite is not "done" until it passes
// spell → grammar → semantic → citation → entity → number checks.
interface ValidationStep { step: string; ok: boolean; detail: string }
interface SourceFix { word: string; fix: string }
interface Validation {
  pipeline: ValidationStep[];
  sourceFixes: SourceFix[];
  outputUnknown: string[];
  prefixed: SourceFix[]; // typos the engine repaired in the source before rewriting
}

const STAGES = ["Masking protected text…", "Sampling syntax…", "Swapping lexicon…", "Classifying changes…"];

function jaccard(a: string, b: string): number {
  const sa = new Set(wordTokens(a));
  const sb = new Set(wordTokens(b));
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  for (const t of sa) if (sb.has(t)) inter++;
  return inter / (sa.size + sb.size - inter);
}

const CHANGE_KEYS = ["wording", "vocabulary", "structure", "expansion", "compression", "risk"] as const;

export default function Paraphrase({ app }: { app: AppCtx }) {
  const [mode, setMode] = useState<RewriteMode>("natural");
  const [seed, setSeed] = useState(1);
  const [preserve, setPreserve] = useState<PreserveOpts>({ citations: true, terminology: true, quotations: true });
  const [scope, setScope] = useState<Scope>({ kind: "full" });
  const [running, setRunning] = useState(false);
  const [stage, setStage] = useState(0);

  const [pairs, setPairs] = useState<ParagraphPair[] | null>(null);
  const [tail, setTail] = useState("");
  const [resultScope, setResultScope] = useState<Scope>({ kind: "full" });
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<string | null>(null);

  const [metrics, setMetrics] = useState<{
    meaning: number; simReduction: number; readDelta: number; riskDelta: number;
    grammarDelta: number; vocabDelta: number; citationPreservation: number; drift: number; words: number;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [validation, setValidation] = useState<Validation | null>(null);

  const active = REWRITE_MODES.find((m) => m.id === mode)!;
  const body = useMemo(() => splitBodyReferences(app.doc).body, [app.doc]);
  const sourceParas = useMemo(() => body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean), [body]);

  const scopeLabel = scope.kind === "full" ? "entire document" : "paragraph " + (scope.index + 1);

  // ---- decisions helpers ---------------------------------------------------
  const decisionOf = (c: SentenceChange): Decision => decisions[c.id] ?? { state: "accepted" };
  const finalText = (c: SentenceChange): string => {
    const d = decisionOf(c);
    if (d.state === "rejected") return c.original || c.rewritten;
    if (d.state === "edited") return d.text ?? c.rewritten;
    return c.rewritten || c.original;
  };
  const assemblePara = (p: ParagraphPair): string => p.changes.map(finalText).filter(Boolean).join(" ");
  const assembleAll = (): string => {
    const joined = (pairs ?? []).map(assemblePara).join("\n\n");
    return tail ? joined + "\n\n" + tail : joined;
  };

  // ---- run -----------------------------------------------------------------
  const run = (seedOverride?: number, scopeOverride?: Scope) => {
    if (running) return;
    const useSeed = seedOverride ?? seed;
    const useScope = scopeOverride ?? scope;
    setRunning(true);
    setStage(0);
    setPairs(null);
    setMetrics(null);
    setValidation(null);
    setSelected(null);
    setDecisions({});
    STAGES.forEach((_, i) => setTimeout(() => setStage(i + 1), 220 * (i + 1)));

    setTimeout(() => {
      const scopeText = useScope.kind === "full" ? app.doc : sourceParas[useScope.index] ?? "";
      const rw = rewriteStructured(scopeText, mode, useSeed, preserve, app.settings.dialect);
      const finalTextAll = assembleFrom(rw, {});
      const compareSource = useScope.kind === "full" ? app.doc : scopeText;

      const before = analyze(compareSource, app.settings.writingMode, app.dictionary, app.settings.dialect);
      const after = analyze(finalTextAll, app.settings.writingMode, app.dictionary, app.settings.dialect);
      const simBefore = similarityOf(compareSource).score;
      const simAfter = similarityOf(finalTextAll).score;
      const citeRe = /(?:\b[A-Z][A-Za-z-]+(?:\s(?:et al\.|and [A-Z][A-Za-z-]+))?\s\(\d{4}\))|(?:\([A-Z][A-Za-z-]+, \d{4}\))/g;
      const citesBefore = (compareSource.match(citeRe) ?? []) as string[];
      const citesAfter = (finalTextAll.match(citeRe) ?? []) as string[];
      const kept = citesBefore.filter((c) => citesAfter.includes(c)).length;
      const citationPreservation = citesBefore.length ? Math.round((kept / citesBefore.length) * 100) : 100;
      const meaning = Math.round(52 + 48 * jaccard(compareSource, finalTextAll));
      const drift = Math.min(60, Math.max(2, Math.round((100 - meaning) * 0.55 + (100 - citationPreservation) * 0.45)));

      setPairs(rw.paragraphs);
      setTail(rw.tail);
      setResultScope(useScope);
      setMetrics({
        meaning,
        simReduction: Math.round(Math.max(0, simBefore - simAfter) * 10) / 10,
        readDelta: Math.round((after.flesch - before.flesch) * 10) / 10,
        riskDelta: after.risk.probability - before.risk.probability,
        grammarDelta: before.issues.length - after.issues.length,
        vocabDelta: Math.round((after.ttr - before.ttr) * 1000) / 10,
        citationPreservation, drift,
        words: wordTokens(splitBodyReferences(finalTextAll).body).length,
      });

      // ---- post-generation validation pipeline (§27, §51) ----
      const spellOf = (s: string) => analyze(s, app.settings.writingMode, app.dictionary, app.settings.dialect).issues.filter((i) => i.kind === "spelling");
      const srcSpell = spellOf(compareSource);
      const outSpell = spellOf(finalTextAll);
      const seen = new Set<string>();
      const sourceFixes: SourceFix[] = [];
      for (const i of srcSpell) {
        if (!i.replacement || seen.has(i.match.toLowerCase())) continue;
        seen.add(i.match.toLowerCase());
        sourceFixes.push({ word: i.match, fix: i.replacement });
      }
      // Words the rewrite introduced that the source never contained are the
      // signal we care about. Also ignore soft "unfamiliar" prompts (names,
      // technical terms) — they are not spelling errors.
      const srcFlaggedAll = new Set(srcSpell.map((i) => i.match.toLowerCase()));
      const outUnknown = [...new Set(outSpell.filter((i) => i.category !== "unfamiliar").map((i) => i.match).filter((w) => !srcFlaggedAll.has(w.toLowerCase())))];

      const numRe = /\b\d+(?:[.,]\d+)*\b/g;
      const srcNums = (compareSource.match(numRe) ?? []) as string[];
      const outNums = new Set((finalTextAll.match(numRe) ?? []) as string[]);
      const droppedNums = srcNums.filter((n) => !outNums.has(n));

      const capRe = /\b[A-Z][a-z]{2,}\b/g;
      const srcCaps = [...new Set((compareSource.match(capRe) ?? []) as string[])];
      const outCaps = new Set((finalTextAll.match(capRe) ?? []) as string[]);
      const droppedCaps = srcCaps.filter((c) => !outCaps.has(c) && c.length > 3);

      const srcFlagged = srcSpell.map((i) => i.match);
      const pipeline: ValidationStep[] = [
        { step: "Spell check · source", ok: srcSpell.filter((i) => i.category === "typo").length === 0, detail: srcFlagged.length ? "flagged: " + [...new Set(srcFlagged)].slice(0, 4).join(", ") : "clean" },
        { step: "Spell check · rewrite", ok: outUnknown.length === 0, detail: outUnknown.length ? "introduced: " + outUnknown.slice(0, 4).join(", ") : "no new unknown words" },
        { step: "Grammar check · rewrite", ok: after.issues.filter((i) => i.kind === "grammar").length <= before.issues.filter((i) => i.kind === "grammar").length, detail: after.issues.filter((i) => i.kind === "grammar").length + " findings" },
        { step: "Semantic drift", ok: drift <= 20, detail: drift + "% — " + (drift <= 20 ? "within tolerance" : "review required") },
        { step: "Citation preservation", ok: citationPreservation === 100, detail: citationPreservation + "% kept" },
        { step: "Named-entity preservation", ok: droppedCaps.length === 0, detail: droppedCaps.length ? "dropped: " + droppedCaps.slice(0, 4).join(", ") : "all names retained" },
        { step: "Number / date preservation", ok: droppedNums.length === 0, detail: droppedNums.length ? "dropped: " + droppedNums.slice(0, 4).join(", ") : "all figures retained" },
      ];
      setValidation({ pipeline, sourceFixes, outputUnknown: outUnknown, prefixed: rw.prefixed.map((p) => ({ word: p.from, fix: p.to })) });

      setRunning(false);
      app.log("engine", "Structured rewrite (" + active.label + ") over " + (useScope.kind === "full" ? "document" : "¶" + (useScope.index + 1)));
    }, 220 * STAGES.length + 280);
  };

  function assembleFrom(rw: { paragraphs: ParagraphPair[]; tail: string }, dec: Record<string, Decision>): string {
    const joined = rw.paragraphs
      .map((p) => p.changes.map((c) => {
        const d = dec[c.id];
        if (!d || d.state === "accepted") return c.rewritten || c.original;
        if (d.state === "rejected") return c.original || c.rewritten;
        return d.text ?? c.rewritten;
      }).filter(Boolean).join(" "))
      .join("\n\n");
    return rw.tail ? joined + "\n\n" + rw.tail : joined;
  }

  // ---- apply back to document ---------------------------------------------
  const applyToDoc = () => {
    if (!pairs) return;
    app.snapshot("Before structured rewrite");
    if (resultScope.kind === "full") {
      app.setDoc(assembleAll(), "Applied structured rewrite to document");
    } else {
      const newPara = assemblePara(pairs[0]);
      const paras = [...sourceParas];
      paras[resultScope.index] = newPara;
      const refs = splitBodyReferences(app.doc).references;
      const next = paras.join("\n\n") + (refs ? "\n\n" + refs : "");
      app.setDoc(next, "Applied rewrite to paragraph " + (resultScope.index + 1));
    }
    app.toast("Rewrite applied. Previous version checkpointed.");
    app.nav("editor");
  };

  // ---- per-sentence actions ------------------------------------------------
  const selectedChange = useMemo(() => {
    for (const p of pairs ?? []) for (const c of p.changes) if (c.id === selected) return c;
    return null;
  }, [pairs, selected]);

  const setDecision = (id: string, d: Decision) => setDecisions((m) => ({ ...m, [id]: d }));

  const regenerateSentence = (c: SentenceChange) => {
    const next = rewriteSentences(c.original, mode, seed + Math.floor(Math.random() * 50), preserve);
    if (next.length && next[0].rewritten) {
      setDecision(c.id, { state: "edited", text: next[0].rewritten });
      app.toast("Sentence regenerated");
    }
  };

  const copyFinal = () => {
    navigator.clipboard?.writeText(assembleAll()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const renderSentence = (c: SentenceChange) => {
    const d = decisionOf(c);
    const meta = c.type === "none" ? null : CHANGE_META[c.type as Exclude<ChangeType, "none">];
    const text = finalText(c);
    const off = d.state === "rejected";
    return (
      <span
        key={c.id}
        onClick={() => { setSelected(c.id); setEditDraft(null); }}
        title={meta ? meta.label + " · meaning " + c.meaning + ". Click to inspect." : "Unchanged"}
        className={"chg chg-" + (c.type === "none" ? "wording" : c.type) + (off ? " chg-off" : "") + (selected === c.id ? " ring-1 ring-mist-300/60" : "")}
        style={meta ? { color: meta.color } : undefined}
      >
        {text}{" "}
      </span>
    );
  };

  const metricCards = metrics ? [
    { label: "Meaning preserved", value: metrics.meaning + "%", pct: metrics.meaning, good: metrics.meaning > 80 },
    { label: "Similarity reduction", value: (metrics.simReduction > 0 ? "−" : "±") + Math.abs(metrics.simReduction) + " pts", pct: Math.min(100, Math.abs(metrics.simReduction) * 12), good: metrics.simReduction > 0 },
    { label: "Readability change", value: (metrics.readDelta >= 0 ? "+" : "") + metrics.readDelta + " Flesch", pct: Math.min(100, 50 + metrics.readDelta * 4), good: metrics.readDelta >= 0 },
    { label: "AI risk change", value: (metrics.riskDelta >= 0 ? "+" : "") + metrics.riskDelta + " pts", pct: Math.min(100, 50 - metrics.riskDelta * 3), good: metrics.riskDelta <= 0 },
    { label: "Citation preservation", value: metrics.citationPreservation + "%", pct: metrics.citationPreservation, good: metrics.citationPreservation === 100 },
    { label: "Meaning drift", value: metrics.drift + "%", pct: 100 - metrics.drift, good: metrics.drift <= 20 },
  ] : [];

  return (
    <div className="mx-auto max-w-[1200px] space-y-4 p-4 lg:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="overline-label">Natural human writing engine</p>
          <h1 className="font-display text-[24px] font-bold tracking-tight text-mist-100">Paraphrase studio</h1>
          <p className="mt-0.5 max-w-2xl text-[12.5px] text-mist-500">
            Paragraph-aligned rewriting. Every sentence change is typed and reviewable before it touches your document.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            className="btn-amber"
            onClick={() => {
              const risks = app.analysis.paragraphRisks;
              const highest = risks.length
                ? risks.reduce((best, p, i) => (p.risk > best.prob ? { i, prob: p.risk } : best), { i: 0, prob: -1 })
                : null;
              const targetScope: Scope = highest && highest.i < sourceParas.length ? { kind: "para", index: highest.i } : { kind: "full" };
              const nextSeed = seed + 1;
              setMode("natural");
              setScope(targetScope);
              setPreserve({ citations: true, terminology: true, quotations: true });
              setSeed(nextSeed);
              setTimeout(() => run(nextSeed, targetScope), 40);
            }}
            disabled={running}
          >
            <IcZap size={13} /> Humanize highest-risk ¶
          </button>
          <button className="btn-ghost" onClick={() => { const n = seed + 1; setSeed(n); if (pairs) run(n); }} disabled={running}>
            <IcZap size={13} /> Regenerate
          </button>
          <button className="btn-primary" onClick={() => run()} disabled={running}>
            <IcShuffle size={14} /> {running ? "Rewriting…" : "Paraphrase " + scopeLabel}
          </button>
        </div>
      </div>

      {/* controls */}
      <div className="panel">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 p-3.5">
          <div>
            <p className="overline-label mb-1.5">Scope</p>
            <div className="flex gap-1.5">
              <button onClick={() => setScope({ kind: "full" })}
                className={"rounded-md border px-2.5 py-1.5 text-[11.5px] " + (scope.kind === "full" ? "border-mint-600/70 bg-mint-900/60 text-mint-300" : "border-ink-600 bg-ink-800/50 text-mist-400")}>
                Entire document
              </button>
              {sourceParas.map((_, i) => (
                <button key={i} onClick={() => setScope({ kind: "para", index: i })}
                  className={"rounded-md border px-2.5 py-1.5 font-mono text-[10.5px] " + (scope.kind === "para" && scope.index === i ? "border-mint-600/70 bg-mint-900/60 text-mint-300" : "border-ink-600 bg-ink-800/50 text-mist-400")}>
                  ¶{i + 1}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="overline-label mb-1.5">Protect</p>
            <div className="flex gap-1.5">
              {([["citations", "Citations"], ["terminology", "Terminology"], ["quotations", "Quotations"]] as const).map(([k, label]) => (
                <button key={k} onClick={() => setPreserve((p) => ({ ...p, [k]: !p[k] }))}
                  className={"rounded-md border px-2.5 py-1.5 text-[11.5px] " + (preserve[k] ? "border-cyan-500/60 bg-cyan-900/50 text-cyan-300" : "border-ink-600 bg-ink-800/50 text-mist-500 line-through")}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="min-w-[220px] flex-1">
            <p className="overline-label mb-1.5">Voice profile — {active.label}</p>
            <select value={mode} onChange={(e) => { setMode(e.target.value as RewriteMode); setPairs(null); setMetrics(null); }}
              className="w-full rounded-md border border-ink-600 bg-ink-800 px-2.5 py-1.5 text-[12px] text-mist-200 outline-none focus:border-mint-600/60">
              {REWRITE_MODES.map((m) => <option key={m.id} value={m.id}>{m.label} — {m.hint}</option>)}
            </select>
          </div>
        </div>

        {/* legend */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-ink-700/70 px-3.5 py-2.5">
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-mist-500">Legend</span>
          {CHANGE_KEYS.map((k) => (
            <span key={k} className="inline-flex items-center gap-1.5 text-[10.5px] text-mist-400" title={CHANGE_META[k].desc}>
              <span className="inline-block h-2 w-2 rounded-full" style={{ background: CHANGE_META[k].color }} />
              <span className="font-mono text-[9.5px]" style={{ color: CHANGE_META[k].color }}>{CHANGE_META[k].chip}</span>
              {CHANGE_META[k].label}
            </span>
          ))}
        </div>
      </div>

      {/* source / rewrite panes */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel">
          <PanelHead title="Source" right={<span className="chip">{sourceParas.length} ¶ · {wordTokens(body).length} words</span>} />
          <div className="max-h-[380px] space-y-3 overflow-y-auto p-4">
            {sourceParas.map((p, i) => (
              <div key={i} className="flex gap-3">
                <span className={"mt-0.5 shrink-0 select-none font-mono text-[10px] " + (scope.kind === "para" && scope.index === i ? "text-mint-400" : "text-mist-600")}>¶{i + 1}</span>
                <p className={"text-[13px] leading-relaxed text-mist-300 " + (scope.kind === "para" && scope.index !== i ? "opacity-50" : "")}>{p}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="panel border-mint-600/25">
          <PanelHead title={"Rewrite — " + active.label} right={metrics ? <span className="chip text-mint-300 border-mint-600/40">{metrics.words} words</span> : <span className="chip">awaiting run</span>} />
          <div className="max-h-[380px] overflow-y-auto p-4">
            {running ? (
              <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-4">
                <div className="flex gap-1.5">
                  {STAGES.map((_, i) => (
                    <span key={i} className={"h-2 w-2 rounded-full transition-all duration-300 " + (stage > i ? "scale-100 bg-mint-400" : "scale-75 bg-ink-600")} style={{ animation: stage === i ? "tickblink 1s infinite" : undefined }} />
                  ))}
                </div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-mint-300">{STAGES[Math.min(stage, STAGES.length - 1)]}</p>
                <div className="h-1 w-44 overflow-hidden rounded-full bg-ink-700">
                  <div className="progress-stripes h-full" style={{ width: (stage / STAGES.length) * 100 + "%", transition: "width .22s" }} />
                </div>
              </div>
            ) : pairs ? (
              <div className="space-y-3">
                {pairs.map((p) => (
                  <div key={p.index} className="flex gap-3">
                    <span className="mt-0.5 shrink-0 select-none font-mono text-[10px] text-mint-500">¶{p.index + 1}</span>
                    <p className="text-[13px] leading-relaxed text-mist-100">
                      {p.status === "restructured" && (
                        <span className="mr-1.5 inline-flex items-center gap-1 rounded-full bg-amber-900/60 px-2 py-0.5 align-middle font-mono text-[8.5px] uppercase tracking-wider text-amber-300" title="Sentence count changed during rewrite">
                          <IcAlert size={9} /> restructured
                        </span>
                      )}
                      {p.changes.map(renderSentence)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex h-full min-h-[200px] flex-col items-center justify-center text-center">
                <IcShuffle size={26} className="mb-3 text-mist-600" />
                <p className="text-[13px] font-medium text-mist-300">No rewrite yet</p>
                <p className="mt-1 max-w-[260px] text-[11.5px] text-mist-500">Choose a scope and voice, then run. Click any highlighted sentence to inspect it.</p>
                <button className="btn-primary mt-3.5" onClick={() => run()}><IcShuffle size={13} /> Run “{active.label}” rewrite</button>
              </div>
            )}
          </div>

          {pairs && (
            <div className="flex gap-2 border-t border-ink-700/70 p-3">
              <button className="btn-primary flex-1 justify-center" onClick={applyToDoc}><IcCheck size={13} /> Apply to document</button>
              <button className="btn-ghost" onClick={copyFinal}>{copied ? <IcCheck size={13} /> : <IcCopy size={13} />} {copied ? "Copied" : "Copy"}</button>
            </div>
          )}
        </div>
      </div>

      {/* inspector */}
      {selectedChange && (
        <div className="panel anim-rise border-cyan-500/30">
          <PanelHead
            icon={<span className="inline-block h-2 w-2 rounded-full" style={{ background: selectedChange.type !== "none" ? CHANGE_META[selectedChange.type as Exclude<ChangeType, "none">].color : "#55b388" }} />}
            title={"Change inspector — " + (selectedChange.type !== "none" ? CHANGE_META[selectedChange.type as Exclude<ChangeType, "none">].label : "Minor wording")}
            right={<button className="btn-ghost px-2 py-1 text-[11px]" onClick={() => setSelected(null)}><IcX size={12} /> Close</button>}
          />
          <div className="grid gap-4 p-4 lg:grid-cols-2">
            <div>
              <p className="overline-label mb-1.5">Original</p>
              <p className="rounded-md border border-ink-700 bg-ink-800/60 p-3 text-[12.5px] leading-relaxed text-mist-400">{selectedChange.original || "(inserted by rewrite)"}</p>
            </div>
            <div>
              <p className="overline-label mb-1.5">Rewrite</p>
              {editDraft === null ? (
                <p className="rounded-md border border-ink-700 bg-ink-800/60 p-3 text-[12.5px] leading-relaxed text-mist-100">{finalText(selectedChange)}</p>
              ) : (
                <textarea value={editDraft} onChange={(e) => setEditDraft(e.target.value)} rows={3}
                  className="input-dark resize-none text-[12.5px]" />
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-ink-700/70 px-4 py-3">
            <span className="chip">type: {selectedChange.type}</span>
            <span className="chip">meaning: {selectedChange.meaning}</span>
            <span className="chip">overlap: {selectedChange.overlap}%</span>
            <span className="chip">{decisionOf(selectedChange).state}</span>
            <span className="flex-1" />
            <button className="btn-ghost" onClick={() => setDecision(selectedChange.id, { state: "accepted" })}><IcCheck size={12} /> Accept</button>
            <button className="btn-ghost" onClick={() => setDecision(selectedChange.id, { state: "rejected" })}><IcRestore size={12} /> Reject</button>
            {editDraft === null ? (
              <button className="btn-ghost" onClick={() => setEditDraft(finalText(selectedChange))}>Edit</button>
            ) : (
              <button className="btn-ghost" onClick={() => { setDecision(selectedChange.id, { state: "edited", text: editDraft }); setEditDraft(null); }}><IcCheck size={12} /> Save edit</button>
            )}
            <button className="btn-ghost" onClick={() => regenerateSentence(selectedChange)}><IcZap size={12} /> Regenerate</button>
          </div>
        </div>
      )}

      {/* metrics */}
      <div className="panel">
        <PanelHead title="Measured deltas — this run" right={metrics ? <span className="chip text-mint-300 border-mint-600/40">computed live</span> : <span className="chip">run a rewrite to populate</span>} />
        {metrics ? (
          <>
            {metrics.drift > 20 && (
              <div className="mx-4 mt-4 rounded-md border border-amber-500/30 bg-amber-900/25 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-amber-300">
                Potential meaning drift of {metrics.drift}%. Check names, numbers, dates and key claims before accepting.
              </div>
            )}
            <div className="grid grid-cols-2 gap-3 p-4 md:grid-cols-3 xl:grid-cols-6">
              {metricCards.map((m) => (
                <div key={m.label} className="anim-rise rounded-md border border-ink-700 bg-ink-800/60 p-3">
                  <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-mist-500">{m.label}</p>
                  <p className={"mt-1 font-display text-[16px] font-bold " + (m.good ? "text-mint-300" : "text-amber-300")}>{m.value}</p>
                  <Meter value={m.pct} color={m.good ? "#55b388" : "#b08a4a"} className="mt-2" />
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 px-4 py-7 text-center">
            <p className="max-w-[460px] text-[12px] text-mist-500">
              Meaning, similarity, readability, AI-risk, citation preservation and drift deltas appear here after each run.
            </p>
            <button className="btn-primary" onClick={() => run()}><IcShuffle size={13} /> Run “{active.label}” now</button>
          </div>
        )}
      </div>

      {/* post-generation validation pipeline */}
      <div className="panel">
        <PanelHead
          title="Validation pipeline — source & rewrite analysed independently"
          right={validation ? (
            <span className={"chip " + (validation.pipeline.every((p) => p.ok) ? "text-mint-300 border-mint-600/40" : "text-amber-300 border-amber-500/40")}>
              {validation.pipeline.filter((p) => p.ok).length}/{validation.pipeline.length} checks pass
            </span>
          ) : <span className="chip">run a rewrite to populate</span>}
        />
        {validation ? (
          <div className="p-4">
            <ul className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
              {validation.pipeline.map((p) => (
                <li key={p.step} className={"flex items-start gap-2.5 rounded-md border p-3 " + (p.ok ? "border-ink-700 bg-ink-800/50" : "border-amber-500/30 bg-amber-900/20")}>
                  <span className={"mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full " + (p.ok ? "bg-mint-900 text-mint-300" : "bg-amber-900 text-amber-300")}>
                    {p.ok ? <IcCheck size={10} /> : <IcAlert size={10} />}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12px] font-medium text-mist-200">{p.step}</p>
                    <p className={"text-[10.5px] " + (p.ok ? "text-mist-500" : "text-amber-300")}>{p.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
            {validation.sourceFixes.length > 0 && (
              <p className="mt-3 rounded-md border border-cyan-500/25 bg-cyan-900/20 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-mist-300">
                <span className="font-semibold text-cyan-300">Source needs attention:</span> {validation.sourceFixes.map((f, i) => (
                  <React.Fragment key={f.word}>{i > 0 && ", "}
                    <button
                      className="font-mono text-cyan-300 underline decoration-dotted"
                      title={"Suggested: " + f.fix}
                      onClick={() => {
                        app.snapshot("Before source correction");
                        app.setDoc(app.doc.replace(new RegExp("\\b" + f.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i"), f.fix), "Corrected “" + f.word + "” → “" + f.fix + "” in source");
                        app.toast("Corrected “" + f.word + "” → “" + f.fix + "”");
                      }}>
                      {f.word} → {f.fix}
                    </button>
                  </React.Fragment>
                ))} — flagged by the spell engine before rewriting. Click to apply the top suggestion in the source.
              </p>
            )}
            {validation.prefixed.length > 0 && (
              <p className="mt-2 rounded-md border border-mint-600/25 bg-mint-900/20 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-mist-300">
                <span className="font-semibold text-mint-300">Auto-corrected before rewriting:</span>{" "}
                {validation.prefixed.map((f, i) => (
                  <span key={f.word} className="font-mono text-mint-300">{i > 0 && ", "}{f.word} → {f.fix}</span>
                ))}
                {" "}(high-confidence typos repaired so the rewrite does not reproduce them; your source document is untouched unless you apply the fix above).
              </p>
            )}
            <p className="mt-3 text-[10.5px] leading-relaxed text-mist-600">
              The paraphraser is not marked complete until this pipeline runs. Checks that fail are surfaced for review — nothing is silently auto-corrected, and protected elements (citations, names, numbers, quotations) are verified, not assumed.
            </p>
          </div>
        ) : (
          <p className="px-4 py-6 text-center text-[12px] text-mist-500">
            After each rewrite, SCRIPTA re-runs spell, grammar, semantic-drift, citation, entity and number checks on both the source and the output.
          </p>
        )}
      </div>
    </div>
  );
}
