import React from "react";
import type { AppCtx } from "../state";
import { riskColor } from "../lib/analysis";
import { Gauge, Meter, PanelHead, IcShield, IcInfo, IcAlert } from "./ui";

export default function RiskPanel({ app }: { app: AppCtx }) {
  const r = app.analysis.risk;
  const color = riskColor(r.band);
  const a = app.analysis;

  return (
    <div className="mx-auto max-w-[1200px] space-y-4 p-4 lg:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="overline-label">AI writing risk analysis</p>
          <h1 className="font-display text-[24px] font-bold tracking-tight text-mist-100">Probabilistic assessment — not a verdict</h1>
          <p className="mt-0.5 max-w-2xl text-[12.5px] text-mist-500">
            Thirteen stylometric indicators, reported with uncertainty. No detector can prove authorship; this panel shows the evidence and lets you weigh it.
          </p>
        </div>
        <button className="btn-ghost" onClick={() => app.nav("paraphrase")}>Improve rhythm →</button>
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* ------------------------------ verdict ------------------------------ */}
        <div className="col-span-12 lg:col-span-4">
          <div className="panel h-full">
            <PanelHead icon={<IcShield size={14} />} title="Risk estimate" right={<span className="chip" style={{ color }}>confidence {r.confidence}%</span>} />
            <div className="flex flex-col items-center p-5">
              <Gauge value={r.probability} size={168} stroke={12} color={color} glow>
                <span className="font-display text-[42px] font-bold leading-none" style={{ color }}>{r.probability}%</span>
                <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.15em] text-mist-500">est. probability</span>
              </Gauge>

              <p className="mt-3 rounded-full border px-4 py-1.5 font-display text-[15px] font-bold" style={{ borderColor: color + "55", color, background: color + "14" }}>
                {r.bandLabel}
              </p>

              {app.settings.showCI && (
                <div className="mt-4 w-full">
                  <div className="mb-1 flex justify-between font-mono text-[9.5px] uppercase tracking-wider text-mist-500">
                    <span>CI {r.lo}%</span><span>95% interval</span><span>CI {r.hi}%</span>
                  </div>
                  <div className="relative h-2.5 rounded-full bg-ink-700">
                    <div className="absolute inset-y-0 rounded-full opacity-60"
                      style={{ left: r.lo + "%", width: (r.hi - r.lo) + "%", background: color }} />
                    <div className="absolute top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-mist-100" style={{ left: "calc(" + r.probability + "% - 1px)" }} />
                  </div>
                </div>
              )}

              <dl className="mt-5 grid w-full grid-cols-2 gap-2">
                {[
                  ["Human editing", r.humanEditing],
                  ["Sentence diversity", r.sentenceDiversity],
                  ["Vocabulary variation", r.vocabVariation],
                  ["Perplexity", r.perplexityLabel],
                  ["Burstiness", r.burstinessLabel],
                  ["Fingerprint", r.fingerprint],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-md bg-ink-800/60 px-2.5 py-2">
                    <dt className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-mist-500">{k}</dt>
                    <dd className="mt-0.5 font-display text-[13px] font-semibold text-mist-100">{v}</dd>
                  </div>
                ))}
              </dl>

              <p className="mt-4 text-center text-[11.5px] leading-relaxed text-mist-400">{r.verdict}</p>
            </div>
          </div>
        </div>

        {/* ------------------------------ indicators ------------------------------ */}
        <div className="col-span-12 lg:col-span-8">
          <div className="panel">
            <PanelHead icon={<IcInfo size={14} />} title="Indicator evidence" right={<span className="chip">10 of 13 shown</span>} />
            <ul className="grid gap-x-6 gap-y-1 p-4 md:grid-cols-2">
              {r.indicators.map((ind) => (
                <li key={ind.key} className="group rounded-md px-2 py-2.5 transition-colors hover:bg-ink-800/60">
                  <div className="mb-1.5 flex items-baseline justify-between gap-2">
                    <span className="text-[12.5px] font-medium text-mist-200">{ind.label}</span>
                    <span className={"font-mono text-[10px] uppercase tracking-wider " + (ind.score >= 62 ? "text-mint-400" : ind.score >= 40 ? "text-amber-400" : "text-coral-400")}>
                      {ind.display}
                    </span>
                  </div>
                  <Meter value={ind.score} color={ind.score >= 62 ? "#34c986" : ind.score >= 40 ? "#e5a63c" : "#e36250"} />
                  <p className="mt-1.5 text-[10.5px] leading-relaxed text-mist-500">{ind.note}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {/* fingerprint */}
            <div className="panel">
              <PanelHead title="Writing fingerprint" right={<span className="chip">rhythm signature</span>} />
              <div className="p-4">
                <div className="flex items-end gap-[3px]" style={{ height: 80 }}>
                  {a.sentenceLens.map((l, i) => {
                    const max = Math.max(1, ...a.sentenceLens);
                    const flat = a.avgSentenceLen;
                    return (
                      <div key={i} className="relative flex-1" style={{ height: "100%" }}>
                        <div className="absolute bottom-0 w-full rounded-t-[2px]" style={{ height: Math.max(6, (l / max) * 100) + "%", background: color, opacity: 0.75, transition: "height .5s" }} />
                        <div className="absolute w-full border-t border-dashed border-mist-500/50" style={{ bottom: (flat / max) * 100 + "%" }} />
                      </div>
                    );
                  })}
                </div>
                <div className="mt-2 flex items-center gap-2 text-[10px] text-mist-500">
                  <span className="inline-block h-[2px] w-5 border-t border-dashed border-mist-500" /> model-typical uniform baseline
                  <span className="ml-auto font-mono uppercase tracking-wider">{r.fingerprint}</span>
                </div>
              </div>
            </div>

            {/* honest limits */}
            <div className="panel border-amber-500/30">
              <PanelHead icon={<IcAlert size={14} className="text-amber-400" />} title="What this number cannot do" />
              <div className="space-y-3 p-4">
                <p className="text-[12px] leading-relaxed text-mist-300">{r.falsePositiveNote}</p>
                <ul className="space-y-2">
                  {[
                    "A low score does not certify human authorship — edited model text routinely scores low.",
                    "A high score does not identify a model — formulaic, translated, and non-native writing scores high too.",
                    "Never use this estimate as sole grounds for an academic or employment decision.",
                  ].map((t, i) => (
                    <li key={i} className="flex gap-2 text-[11.5px] leading-relaxed text-mist-400">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" /> {t}
                    </li>
                  ))}
                </ul>
                <p className="rounded-md border border-ink-700 bg-ink-800/70 px-3 py-2 text-[10.5px] leading-relaxed text-mist-500">
                  Pair the estimate with provenance — draft histories, version control, and oral defence settle authorship questions far more honestly than any score.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
