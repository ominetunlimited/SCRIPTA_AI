import React, { useMemo } from "react";
import { analyzeDeepLinguistics } from "../lib/sentenceStructuring";
import { analyzeVoiceProfile } from "../lib/voiceEngine";
import { auditHallucinationsLocal } from "../lib/antiHallucination";

export default function LinguisticRail({
  text,
  scopeLabel,
  onSplitPara,
}: {
  text: string;
  scopeLabel: string;
  onSplitPara?: () => void;
}) {
  const ling = useMemo(() => analyzeDeepLinguistics(text), [text]);
  const voice = useMemo(() => analyzeVoiceProfile(text), [text]);
  const truth = useMemo(() => auditHallucinationsLocal(text), [text]);

  return (
    <div className="space-y-3">
      <div className="rounded-md border border-mint-600/30 bg-mint-900/20 p-2.5">
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-mint-400">Scope · {scopeLabel}</p>
        <p className="mt-1 text-[11.5px] leading-snug text-mist-200">{voice.voiceVerdict}</p>
        <p className="mt-1 text-[10px] text-mist-500">{ling.dialectConsistency.verdict}</p>
      </div>

      {/* Emotion & Tempo */}
      <section className="rounded-md border border-ink-700 bg-ink-850 p-2.5">
        <div className="flex items-center justify-between mb-2">
          <p className="overline-label">Emotion &amp; Voice</p>
          <span className="font-mono text-[9px] text-cyan-300">{voice.dominantEmotion}</span>
        </div>
        <div className="space-y-1.5">
          {voice.emotions.map((e) => (
            <div key={e.label} title={e.cue}>
              <div className="flex justify-between text-[10.5px]">
                <span className="text-mist-300">{e.label}</span>
                <span className="font-mono text-[9.5px] text-mist-500 tabular-nums">{e.score}</span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-ink-700">
                <div className="h-full rounded-full bg-mint-500 transition-all duration-500" style={{ width: e.score + "%" }} />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2.5 border-t border-ink-700 pt-2 text-[10.5px] text-mist-400 space-y-1">
          <p><span className="text-mist-500">Culture:</span> {voice.cultureLabel}</p>
          <p><span className="text-mist-500">Stance:</span> {voice.pronounStance}</p>
          <p><span className="text-mist-500">Tempo:</span> ~{voice.tempo.readingWpmEstimate} WPM · breathability {voice.tempo.breathability}/100</p>
          <p className="font-mono text-[10px] text-mint-300">Beats: {voice.tempo.pattern}</p>
          <p className="text-[10px] text-mist-500">{voice.tempo.patternHint}</p>
        </div>
      </section>

      {/* Human style benchmarks */}
      <section className="rounded-md border border-ink-700 bg-ink-850 p-2.5">
        <p className="overline-label mb-1.5">Human style match</p>
        <ul className="space-y-1">
          {voice.styleMatches.slice(0, 4).map((m) => (
            <li key={m.id} className="flex items-center justify-between text-[11px]" title={m.description}>
              <span className="text-mist-300 truncate">{m.label}</span>
              <span className="font-mono text-[10px] tabular-nums text-cyan-300">{m.fitPct}%</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Syntax & Grammar Structure */}
      <section className="rounded-md border border-ink-700 bg-ink-850 p-2.5">
        <p className="overline-label mb-1.5">Syntax &amp; structure</p>
        <div className="grid grid-cols-2 gap-1.5 text-[10.5px]">
          <div className="rounded bg-ink-800/60 px-2 py-1">
            <span className="text-mist-500 block font-mono text-[8.5px]">CLAUSES / SENT</span>
            <span className="font-display font-bold text-mist-100 tabular-nums">{ling.syntax.clauseDensity}</span>
          </div>
          <div className="rounded bg-ink-800/60 px-2 py-1">
            <span className="text-mist-500 block font-mono text-[8.5px]">PASSIVE</span>
            <span className="font-display font-bold text-mist-100 tabular-nums">{ling.syntax.passiveCount}</span>
          </div>
        </div>
        <p className="mt-1.5 font-mono text-[9.5px] text-mist-500">
          Simple {ling.syntax.sentenceTypeMix.simple} · Cmpd {ling.syntax.sentenceTypeMix.compound} · Cplx {ling.syntax.sentenceTypeMix.complex} · C-C {ling.syntax.sentenceTypeMix.compoundComplex}
        </p>
        {ling.syntax.runOns.length > 0 && (
          <div className="mt-2 rounded border border-amber-500/30 bg-amber-900/20 p-2">
            <p className="text-[10.5px] font-medium text-amber-300">{ling.syntax.runOns.length} long / run-on sentence(s)</p>
            {onSplitPara && (
              <button onClick={onSplitPara} className="mt-1 font-mono text-[9.5px] uppercase text-mint-300 underline">
                Split active paragraph
              </button>
            )}
          </div>
        )}
        {ling.syntax.fragments.length > 0 && (
          <p className="mt-1.5 text-[10.5px] text-coral-300">Fragments: {ling.syntax.fragments.length}</p>
        )}
        {ling.syntax.commaSplices.length > 0 && (
          <p className="mt-1 text-[10.5px] text-amber-300">Comma splices: {ling.syntax.commaSplices.length}</p>
        )}
        {ling.syntax.nominalizations.length > 0 && (
          <p className="mt-1.5 text-[10px] text-mist-500">
            Heavy nouns: <span className="text-mist-300">{ling.syntax.nominalizations.slice(0, 5).join(", ")}</span>
          </p>
        )}
      </section>

      {/* Phonetics, Prosody & Rhyme */}
      <section className="rounded-md border border-ink-700 bg-ink-850 p-2.5">
        <div className="flex items-center justify-between mb-1">
          <p className="overline-label">Phonetics &amp; rhyme</p>
          <span className="font-mono text-[9px] text-mint-300">{ling.phonetics.euphonyLabel}</span>
        </div>
        <p className="text-[10.5px] text-mist-400">
          {ling.phonetics.totalSyllables} syllables · avg {ling.phonetics.avgSyllablesPerWord}/word · smoothness {ling.phonetics.liquidSmoothness}%
        </p>
        <p className="mt-0.5 font-mono text-[9.5px] text-mist-500">
          1-syl {ling.phonetics.monosyllablePct}% · 3+ syl {ling.phonetics.polysyllablePct}%
        </p>
        {ling.phonetics.alliterations.length > 0 && (
          <p className="mt-1.5 text-[10.5px] text-cyan-300">
            Alliteration: {ling.phonetics.alliterations.slice(0, 3).map((a) => `${a.phrase} (${a.sound})`).join(" · ")}
          </p>
        )}
        {ling.phonetics.rhymes.length > 0 ? (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {ling.phonetics.rhymes.slice(0, 4).map((r, idx) => (
              <span key={idx} className="rounded border border-ink-600 bg-ink-800 px-1.5 py-0.5 font-mono text-[9.5px] text-amber-300">
                {r.a} / {r.b} ({r.kind === "end-rhyme" ? "end" : "int"})
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-[10px] text-mist-500">No accidental prose rhymes detected.</p>
        )}
      </section>

      {/* Discourse & Pragmatics */}
      <section className="rounded-md border border-ink-700 bg-ink-850 p-2.5">
        <div className="flex items-center justify-between mb-1">
          <p className="overline-label">Discourse &amp; pragmatics</p>
          <span className="font-mono text-[9px] text-mist-300 tabular-nums">cohesion {ling.discourse.cohesionScore}</span>
        </div>
        <p className="text-[10.5px] text-mist-400">{ling.discourse.arcDiagnosis}</p>
        <p className="mt-1.5 text-[10.5px] text-mist-300">
          Posture: <span className="text-cyan-300">{ling.pragmatics.politenessPosture}</span> · Specificity <span className="font-mono">{ling.pragmatics.specificityScore}</span>
        </p>
        <p className="mt-0.5 font-mono text-[9.5px] text-mist-500">
          Hedges {ling.pragmatics.speechActs.hedging} · Boosters {ling.pragmatics.speechActs.boosting} · Directives {ling.pragmatics.speechActs.directive}
        </p>
        {ling.discourse.lexicalChains.length > 0 && (
          <p className="mt-1.5 text-[10px] text-mist-500">
            Topic threads: <span className="text-mint-300">{ling.discourse.lexicalChains.slice(0, 4).map((c) => `${c.word} (${c.count}×)`).join(", ")}</span>
          </p>
        )}
        {ling.discourse.weakAnaphora.length > 0 && (
          <p className="mt-1 text-[10px] text-amber-300">{ling.discourse.weakAnaphora[0]}</p>
        )}
      </section>

      {/* English Spelling vs Local/Cultural Words */}
      <section className="rounded-md border border-ink-700 bg-ink-850 p-2.5">
        <p className="overline-label mb-1.5">English vs local lexicon</p>
        {ling.dialectAndLocal.length === 0 ? (
          <p className="text-[10.5px] text-mist-500">No dialect-specific or cultural terms detected in this scope.</p>
        ) : (
          <ul className="space-y-1">
            {ling.dialectAndLocal.slice(0, 8).map((d) => (
              <li key={d.word} className="rounded bg-ink-800/60 px-2 py-1 text-[10.5px]">
                <span className={"font-mono font-semibold " + (d.kind === "local" ? "text-amber-300" : d.kind === "british" ? "text-mint-300" : "text-cyan-300")}>
                  {d.word}
                </span>
                <span className="ml-1.5 font-mono text-[8.5px] uppercase text-mist-500">{d.kind}</span>
                <p className="text-[10px] text-mist-400">{d.note}{d.alt ? ` · alt: ${d.alt}` : ""}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Anti-Hallucination quick check */}
      <section className="rounded-md border border-ink-700 bg-ink-850 p-2.5">
        <div className="flex items-center justify-between mb-1">
          <p className="overline-label">Anti-hallucination</p>
          <span className={"font-mono text-[9px] uppercase " + (truth.band === "high" ? "text-coral-300" : truth.band === "moderate" ? "text-amber-300" : "text-mint-300")}>
            {truth.band} ({truth.riskScore})
          </span>
        </div>
        {truth.audits.length === 0 ? (
          <p className="text-[10.5px] text-mint-300">No suspicious stats, dates, or bad DOIs in this scope.</p>
        ) : (
          <ul className="space-y-1">
            {truth.audits.slice(0, 4).map((a) => (
              <li key={a.id} className="rounded bg-ink-800/60 px-2 py-1 text-[10px] text-mist-300">
                <span className={"font-mono uppercase text-[8.5px] mr-1 " + (a.status === "suspect" ? "text-coral-300" : "text-amber-300")}>
                  {a.kind}
                </span>
                {a.reason}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
