import React, { useEffect, useRef, useState } from "react";
import type { AppCtx, ModuleId } from "../state";
import { ENGINE_NAMES, timeAgo } from "../state";
import {
  IcLogo, IcDashboard, IcPen, IcShield, IcRadar, IcBook, IcShuffle, IcSpark,
  IcGear, IcDownload, IcWifi, IcWifiOff, IcChevron, IcX, IcClock, IcFile, IcZap, IcCheck, IcCopy,
} from "./ui";
import { buildMarkdown, buildHtml, buildLatex, downloadFile, slug } from "../lib/data";
import { buildBibliography, type CitationStyle } from "../lib/research";

const NAV: { group: string; items: { id: ModuleId; label: string; icon: React.ReactNode }[] }[] = [
  {
    group: "Analyse",
    items: [
      { id: "dashboard", label: "Scan Dashboard", icon: <IcDashboard size={15} /> },
      { id: "editor", label: "Document Editor", icon: <IcPen size={15} /> },
      { id: "risk", label: "AI Writing Risk", icon: <IcShield size={15} /> },
      { id: "originality", label: "Originality", icon: <IcRadar size={15} /> },
      { id: "research", label: "Research & Citations", icon: <IcBook size={15} /> },
    ],
  },
  {
    group: "Create",
    items: [
      { id: "paraphrase", label: "Paraphrase Studio", icon: <IcShuffle size={15} /> },
      { id: "assistant", label: "Assistant", icon: <IcSpark size={15} /> },
    ],
  },
];

export default function Shell({ app, children }: { app: AppCtx; children: React.ReactNode }) {
  const { scan, analysis } = app;
  const [exportOpen, setExportOpen] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) setExportOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const doExport = (fmt: "md" | "html" | "latex" | "txt") => {
    const name = slug(app.title);
    if (fmt === "md") downloadFile(name + ".md", buildMarkdown(app.title, app.doc), "text/markdown");
    if (fmt === "html") downloadFile(name + ".html", buildHtml(app.title, app.doc), "text/html");
    if (fmt === "latex") downloadFile(name + ".tex", buildLatex(app.title, app.doc), "application/x-tex");
    if (fmt === "txt") downloadFile(name + ".txt", app.doc, "text/plain");
    app.log("user", "Exported document as " + fmt.toUpperCase());
    app.toast("Exported " + name + "." + (fmt === "latex" ? "tex" : fmt));
    setExportOpen(false);
  };

  const engineState = (i: number) =>
    scan.running ? (scan.step > i ? "done" : scan.step === i ? "active" : "wait") : "done";

  return (
    <div className="flex h-full">
      {/* ------------------------------ sidebar ------------------------------ */}
      <aside className="flex w-[228px] shrink-0 flex-col border-r border-ink-700 bg-ink-900/80">
        <div className="flex items-center gap-2.5 px-4 pb-4 pt-4">
          <IcLogo size={30} />
          <div>
            <p className="font-display text-[16px] font-bold leading-none tracking-tight text-mist-100">Write<span className="text-mint-400">OS</span></p>
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-mist-500">Writing Intelligence</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5">
          {NAV.map((g) => (
            <div key={g.group} className="mb-3">
              <p className="overline-label px-2 pb-1.5 pt-2">{g.group}</p>
              {g.items.map((it) => {
                const active = app.module === it.id;
                return (
                  <button
                    key={it.id}
                    onClick={() => app.nav(it.id)}
                    className={
                      "group mb-0.5 flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] transition-all duration-150 " +
                      (active
                        ? "bg-mint-900/70 font-medium text-mint-300 shadow-[inset_2px_0_0_#34c986]"
                        : "text-mist-400 hover:bg-ink-800 hover:text-mist-100")
                    }
                  >
                    <span className={active ? "text-mint-400" : "text-mist-500 group-hover:text-mist-300"}>{it.icon}</span>
                    {it.label}
                  </button>
                );
              })}
            </div>
          ))}

          <div className="mt-2 rounded-md border border-ink-700 bg-ink-850 p-2.5">
            <p className="overline-label mb-2">Engines</p>
            <ul className="space-y-1.5">
              {ENGINE_NAMES.map((e, i) => {
                const st = engineState(i);
                return (
                  <li key={e} className="flex items-center gap-2 text-[10.5px] text-mist-400">
                    <span className={
                      "led " + (st === "active" ? "text-mint-400" : st === "done" ? "text-mint-600" : "text-ink-500")
                    } style={st === "wait" ? { animation: "none", opacity: 0.3 } : undefined} />
                    <span className={st === "active" ? "text-mint-300" : ""}>{e}</span>
                    {st === "active" && <span className="ml-auto font-mono text-[9px] text-mint-400">RUN</span>}
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        <div className="border-t border-ink-700 p-3">
          <button
            onClick={() => {
              app.setOnline(!app.online);
              app.log("system", app.online ? "Switched to offline mode — local indexes only" : "Reconnected — remote indexes enabled");
              app.toast(app.online ? "Offline — local engines only" : "Online — remote indexes enabled", app.online ? "warn" : "ok");
            }}
            className="mb-2 flex w-full items-center justify-between rounded-md border border-ink-600 bg-ink-800/60 px-2.5 py-2 text-[12px] text-mist-300 transition-colors hover:border-mint-600/50"
          >
            <span className="flex items-center gap-2">
              {app.online ? <IcWifi size={14} className="text-mint-400" /> : <IcWifiOff size={14} className="text-amber-400" />}
              {app.online ? "Online · synced" : "Offline · local"}
            </span>
            <span className={"relative inline-flex h-4 w-7 items-center rounded-full transition-colors " + (app.online ? "bg-mint-600" : "bg-ink-600")}>
              <span className={"absolute h-3 w-3 rounded-full bg-ink-950 transition-all " + (app.online ? "left-3.5" : "left-0.5")} />
            </span>
          </button>
          <button onClick={() => app.setSettingsOpen(true)} className="btn-ghost w-full justify-center py-1.5 text-[12px]">
            <IcGear size={13} /> Settings & audit
          </button>
        </div>
      </aside>

      {/* ------------------------------- main -------------------------------- */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[54px] shrink-0 items-center gap-3 border-b border-ink-700 bg-ink-900/60 px-4">
          <input
            value={app.title}
            onChange={(e) => app.setTitle(e.target.value)}
            onBlur={() => app.title.trim() === "" && app.setTitle("Untitled document")}
            className="min-w-0 flex-1 truncate rounded-md border border-transparent bg-transparent px-2 py-1.5 font-display text-[14.5px] font-semibold text-mist-100 outline-none transition-colors hover:border-ink-600 focus:border-mint-600/60 focus:bg-ink-800/60"
            aria-label="Document title"
          />
          <div className="hidden items-center gap-1.5 lg:flex">
            <span className="chip"><IcFile size={11} />{analysis.words} words</span>
            <span className="chip"><IcClock size={11} />{analysis.readingTimeMin} min read</span>
            <span className="chip" style={{ color: app.analysis.risk.band === "low" ? "#8fedc0" : "#f6be5c" }}>
              risk {analysis.risk.probability}%
            </span>
            <span className="chip">sim {analysis.similarity.score}%</span>
          </div>

          {scan.running && (
            <div className="flex items-center gap-2 rounded-md border border-mint-600/40 bg-mint-900/50 px-2.5 py-1.5">
              <div className="h-1.5 w-24 overflow-hidden rounded-full bg-ink-700">
                <div className="progress-stripes h-full rounded-full" style={{ width: (scan.step / 6) * 100 + "%", transition: "width .35s" }} />
              </div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-mint-300">
                {ENGINE_NAMES[Math.min(scan.step, 5)]}
              </span>
            </div>
          )}

          <button onClick={app.runScan} disabled={scan.running}
            className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
            <IcZap size={14} /> {scan.running ? "Scanning…" : "Run full scan"}
          </button>

          <div className="relative" ref={exportRef}>
            <button onClick={() => setExportOpen(!exportOpen)} className="btn-ghost">
              <IcDownload size={14} /> Export <IcChevron size={12} className={"transition-transform " + (exportOpen ? "rotate-180" : "")} />
            </button>
            {exportOpen && (
              <div className="anim-rise absolute right-0 top-[calc(100%+6px)] z-50 w-52 rounded-md border border-ink-600 bg-ink-800 p-1 shadow-2xl">
                {[
                  { id: "md" as const, label: "Markdown (.md)" },
                  { id: "html" as const, label: "Styled HTML (.html)" },
                  { id: "latex" as const, label: "LaTeX (.tex)" },
                  { id: "txt" as const, label: "Plain text (.txt)" },
                ].map((o) => (
                  <button key={o.id} onClick={() => doExport(o.id)}
                    className="flex w-full items-center gap-2 rounded px-2.5 py-2 text-left text-[12.5px] text-mist-300 hover:bg-ink-700 hover:text-mist-100">
                    <IcFile size={13} className="text-mint-500" /> {o.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
      </div>

      {/* --------------------------- settings drawer -------------------------- */}
      {app.settingsOpen && <SettingsDrawer app={app} />}
    </div>
  );
}

function SettingsDrawer({ app }: { app: AppCtx }) {
  const [apiCopied, setApiCopied] = useState(false);
  let keySeed = "writeos";
  try { keySeed = btoa(unescape(encodeURIComponent(app.title))); } catch { /* non-encodable title */ }
  const apiKey = "wos_live_" + keySeed.replace(/[^a-zA-Z0-9]/g, "").slice(0, 18).toLowerCase() + "x7q2";
  const s = app.settings;

  return (
    <div className="fixed inset-0 z-[80] flex justify-end bg-ink-950/60 backdrop-blur-[2px]" onClick={() => app.setSettingsOpen(false)}>
      <div className="anim-rise flex h-full w-[400px] max-w-[92vw] flex-col border-l border-ink-700 bg-ink-900" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-ink-700 px-5 py-4">
          <div>
            <h2 className="font-display text-[15px] font-bold text-mist-100">Settings</h2>
            <p className="font-mono text-[10px] uppercase tracking-wider text-mist-500">Institution profile · audit log</p>
          </div>
          <button onClick={() => app.setSettingsOpen(false)} className="rounded p-1.5 text-mist-400 hover:bg-ink-800 hover:text-mist-100"><IcX size={16} /></button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          <section>
            <p className="overline-label mb-2">Originality threshold</p>
            <div className="rounded-md border border-ink-700 bg-ink-850 p-3.5">
              <div className="mb-2 flex items-baseline justify-between">
                <span className="text-[12.5px] text-mist-300">Flag documents above</span>
                <span className="font-display text-[18px] font-bold text-mint-400">{s.threshold}%</span>
              </div>
              <input type="range" min={5} max={60} value={s.threshold} className="w-full"
                onChange={(e) => app.setSettings({ ...s, threshold: parseInt(e.target.value) })} />
              <p className="mt-2 text-[11px] leading-relaxed text-mist-500">
                Institutional policy setting. The current document scores {app.analysis.similarity.score}% — {app.analysis.similarity.score >= s.threshold ? "it would be flagged for review." : "below the flag line."}
              </p>
            </div>
          </section>

          <section>
            <p className="overline-label mb-2">English variety</p>
            <div className="grid grid-cols-2 gap-2">
              {(["british", "american"] as const).map((d) => (
                <button key={d} onClick={() => { app.setSettings({ ...s, dialect: d }); app.log("user", "Dialect set to " + d); }}
                  className={"rounded-md border px-3 py-2.5 text-left transition-all " + (s.dialect === d ? "border-mint-600/70 bg-mint-900/50 text-mint-300" : "border-ink-600 bg-ink-850 text-mist-400 hover:border-ink-500")}>
                  <p className="text-[12.5px] font-medium capitalize">{d} English</p>
                  <p className="text-[10.5px] text-mist-500">{d === "british" ? "-ise, colour, centre" : "-ize, color, center"}</p>
                </button>
              ))}
            </div>
          </section>

          <section>
            <label className="flex cursor-pointer items-center justify-between rounded-md border border-ink-700 bg-ink-850 px-3.5 py-3">
              <div>
                <p className="text-[12.5px] text-mist-200">Show uncertainty ranges</p>
                <p className="text-[10.5px] text-mist-500">Confidence intervals on the AI-risk panel</p>
              </div>
              <input type="checkbox" checked={s.showCI} onChange={(e) => app.setSettings({ ...s, showCI: e.target.checked })} className="h-4 w-4 accent-[#34c986]" />
            </label>
          </section>

          <section>
            <p className="overline-label mb-2">API access</p>
            <div className="rounded-md border border-ink-700 bg-ink-850 p-3.5">
              <p className="font-mono text-[11px] text-mint-300">{apiKey}</p>
              <div className="mt-2 flex gap-2">
                <button
                  className="btn-ghost px-2 py-1 text-[11px]"
                  onClick={() => { navigator.clipboard?.writeText(apiKey).catch(() => {}); setApiCopied(true); setTimeout(() => setApiCopied(false), 1600); app.log("user", "API key copied"); }}
                >
                  {apiCopied ? <IcCheck size={12} /> : <IcCopy size={12} />} {apiCopied ? "Copied" : "Copy key"}
                </button>
              </div>
              <p className="mt-2 font-mono text-[10px] leading-relaxed text-mist-500">curl -X POST api.writeos.dev/v1/scan \<br /> -H "Authorization: Bearer {apiKey.slice(0, 14)}…"</p>
            </div>
          </section>

          <section>
            <p className="overline-label mb-2">Audit log · {app.audit.length} events</p>
            <ul className="space-y-1.5">
              {app.audit.length === 0 && <li className="rounded-md border border-dashed border-ink-600 px-3 py-4 text-center text-[11.5px] text-mist-500">No events yet — actions are recorded here.</li>}
              {app.audit.slice(0, 30).map((e, i) => (
                <li key={i} className="flex gap-2.5 rounded-md border border-ink-700/70 bg-ink-850 px-3 py-2">
                  <span className={"mt-1 h-1.5 w-1.5 shrink-0 rounded-full " + (e.actor === "engine" ? "bg-cyan-400" : e.actor === "system" ? "bg-amber-400" : "bg-mint-500")} />
                  <div className="min-w-0">
                    <p className="truncate text-[11.5px] text-mist-200">{e.text}</p>
                    <p className="font-mono text-[9.5px] uppercase tracking-wider text-mist-500">{e.actor} · {timeAgo(e.at)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <p className="border-t border-ink-700 pt-4 text-[10.5px] leading-relaxed text-mist-600">
            WriteOS 0.9.4 · Local model: writeos-local-3.1B · Engines run on-device; remote indexes are queried only while online.
          </p>
        </div>
      </div>
    </div>
  );
}
