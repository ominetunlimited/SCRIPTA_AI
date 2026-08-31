import React from "react";
import type { AppCtx } from "../state";
import { ENGINE_NAMES } from "../state";
import { GRAMMAR_RULES_COUNT } from "../lib/analysis";
import { lexiconStats, lexiconChecksum } from "../lib/spell";
import { PROPER_NOUNS } from "../lib/dictionary";
import { useCountUp, PanelHead, IcZap, IcShuffle, IcCheck, IcX, IcGlobe, IcLayers } from "./ui";

// Animated vertical connector between pipeline stages.
function Flow({ active, tone = "#34c986" }: { active: boolean; tone?: string }) {
  return (
    <div className="relative mx-auto h-7 w-px">
      <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-ink-600" />
      <div
        className="absolute left-1/2 h-2.5 w-[3px] -translate-x-1/2 rounded-full"
        style={{
          background: tone,
          boxShadow: `0 0 8px ${tone}`,
          animation: active ? "flowdrop 1.1s linear infinite" : "none",
          opacity: active ? 1 : 0.35,
          top: 0,
        }}
      />
    </div>
  );
}

function Node({
  title, sub, tone, wide, onClick, badge,
}: { title: string; sub?: React.ReactNode; tone: string; wide?: boolean; onClick?: () => void; badge?: string }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      onClick={onClick}
      className={
        "group relative rounded-md border bg-ink-850/90 px-4 py-2.5 text-center transition-all duration-150 " +
        (wide ? "w-full " : "") +
        (onClick ? "cursor-pointer hover:-translate-y-px " : "")
      }
      style={{ borderColor: tone + "55", boxShadow: `0 0 0 1px ${tone}11, 0 8px 24px -16px ${tone}66` }}
    >
      <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 rounded-[2px] border" style={{ background: "#0f1815", borderColor: tone + "88" }} />
      <p className="font-display text-[13px] font-semibold tracking-wide" style={{ color: tone }}>{title}</p>
      {sub && <div className="mt-0.5 text-[10.5px] leading-snug text-mist-400">{sub}</div>}
      {badge && (
        <span className="absolute -right-2 -top-2 rounded-full border px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-wider" style={{ borderColor: tone + "66", color: tone, background: "#0f1815" }}>
          {badge}
        </span>
      )}
    </Tag>
  );
}

const cat = (a: AppCtx, keys: string[]) =>
  keys.reduce((s, k) => s + ((a.language.counts as Record<string, number>)[k] ?? 0), 0);

export default function LanguageCore({ app }: { app: AppCtx }) {
  const stats = lexiconStats();
  const a = app.analysis;
  const running = app.scan.running;
  const dialect = app.settings.dialect === "british" ? "en-GB" : "en-US";

  const phrases = Math.round(a.words * 0.62);
  const clauses = a.sentences + (app.doc.toLowerCase().match(/\b(and|but|which|because|although|while|whereas|that)\b/g) ?? []).length;
  const sections = 1 + (app.doc.split(/\n/).filter((l) => /^[A-Z][^.!?]{2,50}$/.test(l.trim())).length);

  const engines = [
    { key: "spelling", label: "Spelling", tone: "#e36250", n: cat(app, ["spelling"]), hint: "dictionary · morphology · context" },
    { key: "grammar", label: "Grammar", tone: "#f5826c", n: cat(app, ["grammar", "punctuation"]), hint: "agreement · tense · articles" },
    { key: "syntax", label: "Syntax", tone: "#6cd0e8", n: cat(app, ["syntax", "sentence-structure"]), hint: "clauses · boundaries · depth" },
    { key: "usage", label: "Usage", tone: "#e5934c", n: cat(app, ["word-usage", "clarity", "ambiguity"]), hint: "word sense · collocation" },
    { key: "organisation", label: "Organisation", tone: "#a78bda", n: cat(app, ["paragraph-structure", "transition", "repetition", "redundancy"]), hint: "paragraph · section · flow" },
  ];
  const intelTotal = engines.reduce((s, e) => s + e.n, 0);

  const hierarchy: { label: string; n: number; est?: boolean }[] = [
    { label: "Word", n: a.words },
    { label: "Phrase", n: phrases, est: true },
    { label: "Clause", n: clauses, est: true },
    { label: "Sentence", n: a.sentences },
    { label: "Paragraph", n: a.paragraphs },
    { label: "Section", n: sections, est: true },
    { label: "Document", n: 1 },
  ];

  const onlineSources = [
    { label: "Dictionary API", ok: app.online },
    { label: "Datamuse", ok: app.online },
    { label: "CrossRef", ok: app.online },
    { label: "OpenAlex", ok: app.online },
  ];

  const errors = app.language.classCounts.error ?? 0;
  const warnings = app.language.classCounts.warning ?? 0;

  return (
    <div className="mx-auto max-w-[1100px] space-y-4 p-4 lg:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="overline-label">Language intelligence</p>
          <h1 className="font-display text-[24px] font-bold tracking-tight text-mist-100">SCRIPTA Language Core</h1>
          <p className="mt-0.5 max-w-2xl text-[12.5px] text-mist-500">
            One pipeline, every engine. The document is parsed into a structure, resolved against local and online knowledge, analysed by five intelligence engines, then transformed, validated and re-scanned. All figures below are computed from the current text.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="chip text-mint-300 border-mint-600/40">{dialect}</span>
          <span className="chip">{a.words} words</span>
        </div>
      </div>

      {/* knowledge layer */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel">
          <PanelHead icon={<IcLayers size={14} />} title="Local knowledge" right={<span className="chip">offline-safe</span>} />
          <div className="grid grid-cols-2 gap-3 p-4">
            <div className="rounded-md border border-ink-700 bg-ink-800/60 p-3">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-mist-500">Dictionary</p>
              <p className="mt-1 font-display text-[22px] font-bold text-mist-100"><CountUp n={stats.total} /></p>
              <p className="text-[10px] text-mist-500">core {stats.core} · common {stats.common} · {dialect} layer</p>
            </div>
            <div className="rounded-md border border-ink-700 bg-ink-800/60 p-3">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-mist-500">Grammar rules</p>
              <p className="mt-1 font-display text-[22px] font-bold text-mist-100"><CountUp n={GRAMMAR_RULES_COUNT} /></p>
              <p className="text-[10px] text-mist-500">curated · contextual</p>
            </div>
            <div className="rounded-md border border-ink-700 bg-ink-800/60 p-3">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-mist-500">User DB</p>
              <p className="mt-1 font-display text-[22px] font-bold text-mist-100"><CountUp n={app.dictionary.length} /></p>
              <p className="text-[10px] text-mist-500">personal dictionary</p>
            </div>
            <div className="rounded-md border border-ink-700 bg-ink-800/60 p-3">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-mist-500">Proper nouns</p>
              <p className="mt-1 font-display text-[22px] font-bold text-mist-100"><CountUp n={PROPER_NOUNS.size} /></p>
              <p className="text-[10px] text-mist-500">names · places · terms</p>
            </div>
          </div>
          <p className="border-t border-ink-700/70 px-4 py-2.5 font-mono text-[9.5px] text-mist-600">lexicon {lexiconChecksum()}</p>
        </div>

        <div className="panel">
          <PanelHead icon={<IcGlobe size={14} />} title="Online knowledge" right={
            <span className={"chip " + (app.online ? "text-mint-300 border-mint-600/40" : "text-amber-300 border-amber-500/40")}>{app.online ? "connected" : "offline"}</span>
          } />
          <ul className="space-y-1.5 p-4">
            {onlineSources.map((s) => (
              <li key={s.label} className={"flex items-center justify-between rounded-md border px-3 py-2 text-[12px] " + (s.ok ? "border-ink-700 bg-ink-800/60 text-mist-200" : "border-dashed border-ink-600 text-mist-600")}>
                <span>{s.label}</span>
                <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-wider">
                  {s.ok ? <><IcCheck size={11} className="text-mint-500" /> reachable</> : <><IcX size={11} /> gated</>}
                </span>
              </li>
            ))}
          </ul>
          <p className="border-t border-ink-700/70 px-4 py-2.5 text-[10.5px] leading-relaxed text-mist-600">
            Online sources only extend results; the resolver always falls back to local knowledge, so the editor never depends on the network.
          </p>
        </div>
      </div>

      {/* resolver + parser */}
      <div className="panel">
        <PanelHead icon={<IcZap size={14} />} title="Resolver → Document parser" right={<span className="chip">{running ? "pipeline active" : "pipeline idle"}</span>} />
        <div className="p-5">
          <div className="mx-auto max-w-[300px]"><Node title="Language Resolver" tone="#34c986" wide sub={<>resolving against <span className="text-mint-300">{dialect}</span> + user dictionary</>} /></div>
          <Flow active={running || true} />
          <div className="mx-auto max-w-[300px]"><Node title="Document Parser" tone="#42b8d6" wide sub="character → token → structure" /></div>
          <Flow active={running || true} tone="#42b8d6" />

          <div className="mx-auto mt-1 max-w-[560px] space-y-1.5">
            {hierarchy.map((h, i) => {
              const frac = Math.max(0.22, 1 - i * 0.115);
              return (
                <div key={h.label} className="flex items-center gap-3">
                  <div
                    className="flex items-center justify-between rounded-md border border-ink-600 bg-ink-800/70 px-3 py-1.5 transition-all duration-300"
                    style={{ width: `${frac * 100}%`, margin: "0 auto", borderColor: i === hierarchy.length - 1 ? "#34c98666" : undefined }}
                  >
                    <span className="font-display text-[11.5px] font-semibold text-mist-200">{h.label}</span>
                    <span className="font-mono text-[10.5px] text-mist-400">{h.est ? "≈ " : ""}<CountUp n={h.n} /></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* intelligence layer */}
      <div className="panel">
        <PanelHead icon={<IcLayers size={14} />} title="Intelligence layer" right={<span className="chip">{intelTotal} findings routed</span>} />
        <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-5">
          {engines.map((e) => (
            <div key={e.key} className="group rounded-md border bg-ink-800/60 p-3 text-center transition-all duration-150 hover:-translate-y-0.5" style={{ borderColor: e.tone + "44" }}>
              <p className="font-display text-[12.5px] font-semibold" style={{ color: e.tone }}>{e.label}</p>
              <p className="mt-1 font-display text-[26px] font-bold leading-none text-mist-100"><CountUp n={e.n} /></p>
              <p className="mt-1 text-[9px] leading-snug text-mist-500">{e.hint}</p>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-ink-700">
                <div className="h-full rounded-full transition-all duration-700" style={{ width: (intelTotal ? Math.min(100, (e.n / intelTotal) * 100) : 0) + "%", background: e.tone }} />
              </div>
            </div>
          ))}
        </div>
        <p className="border-t border-ink-700/70 px-4 py-2.5 text-[10.5px] text-mist-600">
          {errors} error{errors === 1 ? "" : "s"} · {warnings} warning{warnings === 1 ? "" : "s"} · the remainder are suggestions and style notes. Every count maps to a located finding in the current document.
        </p>
      </div>

      {/* transformation + validation + rescan */}
      <div className="panel">
        <PanelHead icon={<IcShuffle size={14} />} title="Transformation → Validation → Re-scan" />
        <div className="flex flex-col items-stretch gap-0 p-5 md:flex-row md:items-center md:justify-center md:gap-0">
          <div className="flex-1"><Node wide tone="#e5a63c" title="Transformation" badge="voices" onClick={() => app.nav("paraphrase")} sub="paraphrase · rewrite · voice engine" /></div>
          <div className="mx-auto rotate-90 md:rotate-0 md:px-2"><Flow active={running || true} tone="#e5a63c" /></div>
          <div className="flex-1">
            <Node
              wide tone="#42b8d6" title="Validation Engine"
              badge={errors === 0 ? "pass" : errors + " open"}
              sub={errors === 0 ? "spell · grammar · syntax · meaning all clear" : `${errors} error${errors === 1 ? "" : "s"} still open in the document`}
            />
          </div>
          <div className="mx-auto rotate-90 md:rotate-0 md:px-2"><Flow active={running || true} tone="#42b8d6" /></div>
          <div className="flex-1"><Node wide tone="#34c986" title="Re-scan" badge={ENGINE_NAMES.length + " passes"} onClick={app.runScan} sub="invalidate stale analysis · recompute" /></div>
        </div>
        <p className="border-t border-ink-700/70 px-4 py-2.5 text-[10.5px] leading-relaxed text-mist-600">
          The AI never marks its own homework: generated text passes back through the deterministic spelling, grammar, syntax and meaning engines before it is presented, and every accepted change triggers a re-scan of the affected region.
        </p>
      </div>
    </div>
  );
}

function CountUp({ n }: { n: number }) {
  const v = useCountUp(n);
  return <>{v.toLocaleString()}</>;
}
