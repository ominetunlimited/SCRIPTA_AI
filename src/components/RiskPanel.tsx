import React from "react";
import type { AppCtx } from "../state";
import { Gauge, Meter, PanelHead, IcShield, IcAlert, IcInfo, IcCheck, IcShuffle } from "./ui";
import type { RiskBand } from "../lib/analysis";

const BAND_META: Record<RiskBand, { label: string; color: string }> = {
  low: { label: "Low Risk", color: "#34c986" },
  moderate: { label: "Moderate Risk", color: "#e5a63c" },
  elevated: { label: "Elevated Risk", color: "#f5826c" },
  high: { label: "High Risk", color: "#e36250" },
  inconclusive: { label: "Inconclusive", color: "#8a97a0" },
};

function mapDocBand(band: string): RiskBand {
  return band === "low" ? "low" : band === "guarded" ? "moderate" : band === "elevated" ? "elevated" : "high";
}

export default function RiskPanel({ app }: { app: AppCtx }) {
  const r = app.analysis.risk;
  const meta = BAND_META[mapDocBand(r.band)];
  const grade = app.analysis.aiGrade;
  const ci = app.settings.showCI;
  const paragraphs = app.analysis.paragraphRisks;
  const docTooShort = app.analysis.words < 80;

  return (
    <div className="mx-auto max-w-[1200px] space-y-4 p-4 lg:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="overline-label">AI writing risk analysis</p>
          <h1 className="font-display text-[24px] font-bold tracking-tight text-mist-100">Probabilistic assessment, not a verdict</h1>
          <p className="mt-0.5 max-w-2xl text-[12.5px] text-mist-500">
            Multiple independent signals, a confidence interval, and the evidence behind the number. No document is ever simply labelled “AI”.
          </p>
        </div>
        <div className="flex gap-2">
          {(["low", "moderate", "elevated", "high", "inconclusive"] as RiskBand[]).map((b) => (
            <span key={b} className="chip" style={{ color: BAND_META[b].color, borderColor: BAND_META[b].color + "55" }}>{BAND_META[b].label}</span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* verdict column */}
        <div className="col-span-12 lg:col-span-4">
          <div className="panel">
            <PanelHead icon={<IcShield size={14} />} title="AI writing risk" right={<span className="chip">document level</span>} />
            <div className="flex flex-col items-center p-5">
              <Gauge value={r.probability} size={168} stroke={12} color={meta.color} glow>
                <span className="font-display text-[40px] font-bold text-mist-100">{docTooShort ? "—" : r.probability + "%"}</span>
                <span className="font-mono text-[8.5px] uppercase tracking-wider text-mist-500">est. probability</span>
              </Gauge>
              <p className="mt-3 font-display text-[17px] font-bold" style={{ color: docTooShort ? BAND_META.inconclusive.color : meta.color }}>
                {docTooShort ? "Inconclusive" : meta.label}
              </p>
              {docTooShort && <p className="mt-1 text-center text-[11px] text-mist-500">Under 80 words is too little text to profile. Keep writing.</p>}

              <div className="mt-4 w-full space-y-2.5">
                <div className="flex items-center justify-between rounded-md border border-ink-700 bg-ink-850 px-3 py-2">
                  <span className="text-[11.5px] text-mist-400">Confidence</span>
                  <span className="font-mono text-[12px] text-mist-100">{r.confidence}%</span>
                </div>
                {ci && (
                  <div className="flex items-center justify-between rounded-md border border-ink-700 bg-ink-850 px-3 py-2">
                    <span className="text-[11.5px] text-mist-400">90% interval</span>
                    <span className="font-mono text-[12px] text-cyan-300">{r.lo}% – {r.hi}%</span>
                  </div>
                )}
                <div className="flex items-center justify-between rounded-md border border-ink-700 bg-ink-850 px-3 py-2">
                  <span className="text-[11.5px] text-mist-400">Human editing signals</span>
                  <span className="font-mono text-[12px] text-mist-100">{r.humanEditing}</span>
                </div>
                <div className="flex items-center justify-between rounded-md border border-ink-700 bg-ink-850 px-3 py-2">
                  <span className="text-[11.5px] text-mist-400">Writing fingerprint</span>
                  <span className="font-mono text-[12px] text-mist-100">{r.fingerprint}</span>
                </div>
              </div>

              <div className="mt-4 w-full rounded-md border border-ink-700 bg-ink-850 p-3.5">
                <div className="flex items-baseline justify-between">
                  <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-mist-500">AI writing grade</p>
                  <span className="font-display text-[26px] font-bold leading-none" style={{ color: grade.letter === "A" || grade.letter === "B" ? "#8fedc0" : grade.letter === "C" ? "#f6be5c" : "#f5826c" }}>{grade.letter}</span>
                </div>
                <p className="mt-1 text-[11px] text-mist-400">{grade.label}.</p>
                <p className="mt-1.5 border-t border-ink-700 pt-1.5 text-[10px] leading-relaxed text-mist-600">
                  An analytic indicator only. A grade never means “proven human-written” or “proven AI”.
                </p>
              </div>

              <div className="mt-3 w-full rounded-md border border-mint-600/25 bg-mint-900/25 p-3.5">
                <p className="text-[11px] leading-relaxed text-mist-300">
                  <span className="font-semibold text-mint-300">Quality ≠ probability.</span> This document's writing quality scores {app.analysis.scores.document}/100 on the dashboard. A human draft can score poorly; model text can score well. The two measurements stay separate.
                </p>
              </div>
              <button
                onClick={() => app.nav("paraphrase")}
                className="btn-primary mt-3 w-full justify-center"
              >
                <IcShuffle size={14} /> Humanize &amp; vary rhythm
              </button>
            </div>
          </div>
        </div>

        {/* evidence column */}
        <div className="col-span-12 lg:col-span-8">
          <div className="panel">
            <PanelHead title="Signal evidence" right={<span className="chip">{r.indicators.length} independent signals</span>} />
            <div className="grid gap-x-6 gap-y-3 p-4 md:grid-cols-2">
              {r.indicators.map((ind) => (
                <div key={ind.key}>
                  <div className="mb-1 flex items-baseline justify-between text-[11.5px]">
                    <span className="text-mist-300">{ind.label}</span>
                    <span className="font-mono text-[10.5px]" style={{ color: ind.score >= 66 ? "#8fedc0" : ind.score >= 40 ? "#f6be5c" : "#f5826c" }}>{ind.display}</span>
                  </div>
                  <Meter value={ind.score} color={ind.score >= 66 ? "#34c986" : ind.score >= 40 ? "#e5a63c" : "#e36250"} />
                  <p className="mt-1 text-[9.5px] leading-snug text-mist-600">{ind.note}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 panel">
            <PanelHead title="Paragraph-level assessment" right={<span className="chip">highlight, never blanket-label</span>} />
            <ul className="space-y-2 p-4">
              {paragraphs.map((p) => {
                const m = BAND_META[p.band];
                return (
                  <li key={p.index} className="rounded-md border border-ink-700 bg-ink-850 p-3">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[9.5px] uppercase tracking-wider text-mist-500">¶{p.index + 1}</span>
                      <span className="font-mono text-[9.5px] text-mist-600">{p.words} words</span>
                      <span className="ml-auto rounded-full px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-wider" style={{ background: m.color + "22", color: m.color }}>
                        {m.label} {p.band !== "inconclusive" && "· " + p.risk + "%"}
                      </span>
                    </div>
                    {p.band !== "inconclusive" && (
                      <div className="mt-2"><Meter value={p.risk} color={m.color} /></div>
                    )}
                    <p className="mt-1.5 text-[10px] leading-snug text-mist-600">{p.signals.join(" · ")}</p>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="panel">
              <PanelHead title="Detection vs recommendation" />
              <div className="space-y-2.5 p-4 text-[11.5px] leading-relaxed text-mist-400">
                <p><span className="font-medium text-cyan-300">Detection</span> estimates how machine-consistent the prose is. It can be wrong in both directions.</p>
                <p><span className="font-medium text-mint-300">Recommendation</span> is separate: rewrite for specificity, rhythm and voice because that makes the writing better. Never to chase a score of 0%.</p>
                <p className="border-t border-ink-700 pt-2 text-[10.5px] text-mist-600">Editing text until a detector is satisfied is not proof of human authorship, and SCRIPTA will not pretend it is.</p>
              </div>
            </div>
            <div className="panel">
              <PanelHead title="Uncertainty, stated plainly" />
              <div className="space-y-2 p-4">
                <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-mist-400">
                  <IcAlert size={13} className="mt-0.5 shrink-0 text-amber-400" /> {r.falsePositiveNote}
                </p>
                <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-mist-400">
                  <IcInfo size={13} className="mt-0.5 shrink-0 text-cyan-400" /> Formal registers and non-native English both read as “predictable” to statistical detectors. SCRIPTA discounts uniformity that the dialect and formality checks can explain.
                </p>
                <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-mist-400">
                  <IcCheck size={13} className="mt-0.5 shrink-0 text-mint-500" /> Where evidence is weak, the assessment says Inconclusive rather than forcing a category.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
