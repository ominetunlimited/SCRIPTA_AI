import React, { useState } from "react";
import type { AppCtx } from "../state";
import { analyze, similarityOf, wordTokens } from "../lib/analysis";
import { rewriteDocument, REWRITE_MODES, type RewriteMode } from "../lib/paraphrase";
import { findSources, formatRef } from "../lib/research";
import { CORPUS } from "../lib/data";
import { PanelHead, IcGlobe, IcCheck, IcCopy, IcZap, IcRadar, IcBook, IcShield, SevDot } from "./ui";

type Action = "check" | "rewrite" | "originality" | "cite";

const SURFACES: { id: string; label: string; sample: string }[] = [
  { id: "word", label: "Word add-in", sample: "The results clearly shows that the approach is very unique and it leverages a multifaceted framework in order to improve the outcomes significantly." },
  { id: "gdocs", label: "Google Docs", sample: "Our platform analyse user behaviour and utilise colour-coded dashboards. The data was collected over three month's with the organisation's permission." },
  { id: "ext", label: "Browser extension", sample: "Email reply draft: Thanks for reaching out! I wanted to quickly circle back regarding the proposal we discussed, there are a few items I think we should definitely leverage going forward." },
  { id: "wps", label: "WPS Office", sample: "The committee have decided that the programme of work will commence in the first quarter, behaviour of the markets notwithstanding." },
  { id: "clip", label: "Clipboard", sample: "Detection should not be relied upon, it has been argued by several scholars. The limitations of statistical detection are crucial to understand." },
  { id: "mobile", label: "Mobile share sheet", sample: "Quick note from the train: the grant deadline moved and the abstract needs shortening, can you check the citations when you get a moment?" },
];

export default function Anywhere({ app }: { app: AppCtx }) {
  const [text, setText] = useState(SURFACES[0].sample);
  const [surface, setSurface] = useState("word");
  const [mode, setMode] = useState<RewriteMode>("natural");
  const [busy, setBusy] = useState<Action | null>(null);
  const [result, setResult] = useState<{ action: Action; rendered: React.ReactNode } | null>(null);
  const [copied, setCopied] = useState(false);

  const fire = (action: Action) => {
    if (busy || !text.trim()) {
      if (!text.trim()) app.toast("Paste or capture some text first", "warn");
      return;
    }
    setBusy(action);
    setResult(null);
    app.log("engine", "Anywhere action from " + surface + ": " + action);
    setTimeout(() => {
      if (action === "check") {
        const a = analyze(text, "general");
        const top = [...a.issues].sort((x, y) => (y.severity === "high" ? 2 : y.severity === "medium" ? 1 : 0) - (x.severity === "high" ? 2 : x.severity === "medium" ? 1 : 0)).slice(0, 6);
        setResult({
          action,
          rendered: (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <span className="chip">{a.words} words</span>
                <span className="chip">{a.issues.length} findings</span>
                <span className="chip" style={{ color: a.risk.probability < 30 ? "#8fedc0" : "#f6be5c" }}>AI risk {a.risk.probability}%</span>
                <span className="chip">readability {a.flesch}</span>
              </div>
              {top.length === 0
                ? <p className="rounded-md border border-mint-600/30 bg-mint-900/30 px-3 py-2.5 text-[12px] text-mint-300"><IcCheck size={12} className="mr-1 inline" /> Clean passage. Nothing to repair.</p>
                : (
                  <ul className="space-y-1.5">
                    {top.map((i) => (
                      <li key={i.id} className="flex items-start gap-2 rounded-md border border-ink-700 bg-ink-850 px-3 py-2 text-[12px] text-mist-200">
                        <SevDot sev={i.severity} /><span>{i.message}</span>
                      </li>
                    ))}
                  </ul>
                )}
              <p className="text-[10.5px] text-mist-600">Full repair is available if you bring this passage into the document editor.</p>
            </div>
          ),
        });
      }
      if (action === "rewrite") {
        const out = rewriteDocument(text, mode, 2);
        setResult({
          action,
          rendered: (
            <div className="space-y-3">
              <p className="whitespace-pre-line rounded-md border border-mint-600/25 bg-ink-800/60 p-3.5 text-[13px] leading-relaxed text-mist-100">{out}</p>
              <div className="flex gap-2">
                <button className="btn-ghost" onClick={() => { navigator.clipboard?.writeText(out).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1400); }}>
                  {copied ? <IcCheck size={12} /> : <IcCopy size={12} />} {copied ? "Copied" : "Copy back"}
                </button>
                <button className="btn-ghost" onClick={() => { app.setDoc(app.doc + "\n\n" + out, "Inserted Anywhere rewrite into document"); app.toast("Appended to your document"); }}>
                  <IcZap size={12} /> Send to document
                </button>
              </div>
              <p className="text-[10.5px] text-mist-600">Rewritten in “{REWRITE_MODES.find((m) => m.id === mode)?.label}”. Meaning, names, numbers and citations are preserved.</p>
            </div>
          ),
        });
      }
      if (action === "originality") {
        const sim = similarityOf(text);
        const hits = CORPUS.filter((m) => sim.active.includes(m.id));
        setResult({
          action,
          rendered: (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <span className="chip" style={{ color: sim.score >= 15 ? "#f6be5c" : "#8fedc0" }}>similarity {sim.score}%</span>
                <span className="chip">{sim.matchedWords} matched tokens</span>
                <span className="chip">{app.online ? "6 source families" : "local indexes only"}</span>
              </div>
              {hits.length === 0
                ? <p className="rounded-md border border-mint-600/30 bg-mint-900/30 px-3 py-2.5 text-[12px] text-mint-300">No overlap with the indexed corpus.</p>
                : hits.map((h) => (
                  <div key={h.id} className="rounded-md border border-ink-700 bg-ink-850 p-3">
                    <p className="text-[12.5px] font-medium text-mist-100">{h.source} <span className="font-mono text-[9.5px] uppercase text-mist-500">· {h.type} {h.overlap}%</span></p>
                    <p className="mt-1 font-mono text-[11px] leading-relaxed text-mist-400">“{h.quote}”</p>
                  </div>
                ))}
            </div>
          ),
        });
      }
      if (action === "cite") {
        const { results, note } = findSources(text, app.online);
        setResult({
          action,
          rendered: (
            <div className="space-y-3">
              {results.map((s) => {
                const entry = { id: s.id, raw: "", authors: s.authors, surname: s.authors.split(",")[0], year: s.year, title: s.title, venue: s.venue, doi: s.doi, arxiv: s.arxiv, orcid: undefined, issues: [], citedInText: false };
                return (
                  <div key={s.id} className="rounded-md border border-ink-700 bg-ink-850 p-3">
                    <p className="text-[12.5px] font-medium text-mist-100">{s.title}</p>
                    <p className="mt-0.5 text-[11px] text-mist-500">{s.authors} · {s.venue} · {s.year} · <span className="font-mono text-[10px]">{s.doi ? "doi:" + s.doi : s.arxiv}</span></p>
                    <div className="mt-2 flex gap-2">
                      <button className="btn-ghost px-2 py-1 text-[10.5px]" onClick={() => { navigator.clipboard?.writeText(formatRef(entry, "APA")).catch(() => {}); app.toast("APA citation copied"); }}>Copy APA</button>
                      <button className="btn-ghost px-2 py-1 text-[10.5px]" onClick={() => { app.setDoc(app.doc + "\n\n" + formatRef(entry, "APA"), "Inserted citation from Anywhere"); app.toast("Citation appended to document"); }}>Insert</button>
                    </div>
                  </div>
                );
              })}
              <p className="rounded-md border border-ink-700 bg-ink-800/60 px-3 py-2.5 text-[10.5px] leading-relaxed text-mist-500">{note}</p>
            </div>
          ),
        });
      }
      setBusy(null);
    }, 520);
  };

  return (
    <div className="mx-auto max-w-[1100px] space-y-4 p-4 lg:p-5">
      <div>
        <p className="overline-label">Universal integration layer</p>
        <h1 className="font-display text-[24px] font-bold tracking-tight text-mist-100">SCRIPTA Anywhere</h1>
        <p className="mt-0.5 max-w-2xl text-[12.5px] text-mist-500">
          The same engines, invoked from outside the editor. In production, each surface below captures the highlighted text and routes it through SCRIPTA Core.
        </p>
      </div>

      <div className="panel">
        <PanelHead icon={<IcGlobe size={14} />} title="1 · Capture surface" right={<span className="chip">{SURFACES.length} surfaces</span>} />
        <div className="flex flex-wrap gap-1.5 p-3">
          {SURFACES.map((s) => (
            <button key={s.id}
              onClick={() => { setSurface(s.id); setText(s.sample); setResult(null); app.log("user", "Anywhere capture from " + s.label); app.toast("Captured from " + s.label); }}
              className={"rounded-md border px-3 py-2 text-[12px] transition-all duration-150 " +
                (surface === s.id
                  ? "border-cyan-500/60 bg-cyan-900/50 text-cyan-300 shadow-[0_0_16px_-8px_rgba(66,184,214,0.9)]"
                  : "border-ink-600 bg-ink-800/50 text-mist-400 hover:border-ink-500 hover:text-mist-200")}>
              <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle" style={{ background: surface === s.id ? "#42b8d6" : "#3a4a52" }} />
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel">
          <PanelHead title="2 · Captured text" right={
            <select value={mode} onChange={(e) => setMode(e.target.value as RewriteMode)}
              className="rounded border border-ink-600 bg-ink-800 px-2 py-1 text-[11px] text-mist-300 outline-none">
              {REWRITE_MODES.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
            </select>
          } />
          <textarea value={text} onChange={(e) => setText(e.target.value)}
            className="h-44 w-full resize-none bg-transparent p-4 font-sans text-[13px] leading-relaxed text-mist-100 outline-none placeholder:text-mist-600"
            placeholder="Paste text, or pick a capture surface above…" />
          <div className="grid grid-cols-2 gap-2 border-t border-ink-700 p-3 sm:grid-cols-4">
            <button onClick={() => fire("check")} disabled={busy !== null} className="btn-ghost justify-center disabled:opacity-50">
              <IcShield size={13} /> {busy === "check" ? "Checking…" : "Check"}
            </button>
            <button onClick={() => fire("rewrite")} disabled={busy !== null} className="btn-ghost justify-center disabled:opacity-50">
              <IcZap size={13} /> {busy === "rewrite" ? "Rewriting…" : "Rewrite"}
            </button>
            <button onClick={() => fire("originality")} disabled={busy !== null} className="btn-ghost justify-center disabled:opacity-50">
              <IcRadar size={13} /> {busy === "originality" ? "Scanning…" : "Originality"}
            </button>
            <button onClick={() => fire("cite")} disabled={busy !== null} className="btn-ghost justify-center disabled:opacity-50">
              <IcBook size={13} /> {busy === "cite" ? "Searching…" : "Cite"}
            </button>
          </div>
        </div>

        <div className="panel border-cyan-500/25">
          <PanelHead title="3 · Result" right={result ? <span className="chip text-cyan-300 border-cyan-500/30">{result.action}</span> : <span className="chip">awaiting action</span>} />
          <div className="min-h-[280px] p-3.5">
            {busy && (
              <div className="flex h-64 flex-col items-center justify-center gap-3">
                <div className="h-1 w-40 overflow-hidden rounded-full bg-ink-700"><div className="progress-stripes h-full w-2/3" /></div>
                <p className="font-mono text-[10.5px] uppercase tracking-widest text-cyan-300">routing through SCRIPTA Core…</p>
              </div>
            )}
            {!busy && !result && (
              <div className="flex h-64 flex-col items-center justify-center text-center">
                <IcGlobe size={24} className="mb-3 text-mist-600" />
                <p className="text-[13px] font-medium text-mist-300">Highlight → SCRIPTA → action</p>
                <p className="mt-1 max-w-[260px] text-[11.5px] text-mist-500">Check, rewrite, run originality or find a citation without leaving the surface you write in.</p>
              </div>
            )}
            {!busy && result && <div className="anim-rise">{result.rendered}</div>}
          </div>
        </div>
      </div>

      <p className="px-1 text-[10.5px] leading-relaxed text-mist-600">
        Architecture note: SCRIPTA Core is interface-agnostic. Web, extension, Word add-in, Google Docs, WPS, desktop, mobile and the public API are thin clients over the same engines, so results stay consistent whichever surface captured the text.
      </p>
    </div>
  );
}
