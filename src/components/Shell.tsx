import React, { useEffect, useRef, useState } from "react";
import type { AppCtx, ModuleId, WritingMode } from "../state";
import { ENGINE_NAMES, timeAgo } from "../state";
import {
  IcLogo, IcDashboard, IcPen, IcShield, IcRadar, IcBook, IcShuffle, IcSpark, IcAlign,
  IcGear, IcDownload, IcWifi, IcWifiOff, IcChevron, IcX, IcClock, IcFile, IcZap, IcCheck, IcCopy,
  IcGlobe, IcLayers, IcMenu, IcUpload, IcRestore, IcFolder, IcSearch,
} from "./ui";
import { buildMarkdown, buildHtml, buildLatex, downloadFile, slug } from "../lib/data";
import { downloadDocx } from "../lib/docx";
import { buildBibtex, buildRis, buildAuditJson, buildAnnotatedHtml, openPrintablePdfReport } from "../lib/exports";
import { AI_PROVIDER_META, type AIProviderId } from "../lib/aiGateway";

const NAV: { group: string; items: { id: ModuleId; label: string; icon: React.ReactNode }[] }[] = [
  {
    group: "Engine",
    items: [
      { id: "languagecore", label: "Language Core", icon: <IcZap size={15} /> },
    ],
  },
  {
    group: "Analyse",
    items: [
      { id: "dashboard", label: "Scan Dashboard", icon: <IcDashboard size={15} /> },
      { id: "editor", label: "Document Editor", icon: <IcPen size={15} /> },
      { id: "lexicon", label: "Dictionary & Spell", icon: <IcSearch size={15} /> },
      { id: "risk", label: "AI Writing Risk", icon: <IcShield size={15} /> },
      { id: "originality", label: "Originality", icon: <IcRadar size={15} /> },
      { id: "research", label: "Research & Citations", icon: <IcBook size={15} /> },
      { id: "fingerprint", label: "Authorship", icon: <IcLayers size={15} /> },
      { id: "sentences", label: "Sentence Intelligence", icon: <IcAlign size={15} /> },
    ],
  },
  {
    group: "Create",
    items: [
      { id: "paraphrase", label: "Paraphrase Studio", icon: <IcShuffle size={15} /> },
      { id: "assistant", label: "Assistant", icon: <IcSpark size={15} /> },
    ],
  },
  {
    group: "Everywhere",
    items: [
      { id: "anywhere", label: "SCRIPTA Anywhere", icon: <IcGlobe size={15} /> },
    ],
  },
  {
    group: "System",
    items: [
      { id: "resources", label: "Linguistic Resources", icon: <IcGear size={15} /> },
    ],
  },
];

const MODES: { id: WritingMode; label: string }[] = [
  { id: "general", label: "General" },
  { id: "academic", label: "Academic" },
  { id: "creative", label: "Creative" },
  { id: "journalist", label: "Journalist" },
];

export default function Shell({ app, children }: { app: AppCtx; children: React.ReactNode }) {
  const { scan, analysis } = app;
  const [exportOpen, setExportOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) setExportOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const doExport = (fmt: "pdf" | "docx" | "md" | "html" | "annotated" | "latex" | "bib" | "ris" | "json" | "txt") => {
    const name = slug(app.title);
    if (fmt === "pdf") {
      const ok = openPrintablePdfReport(app.title, app.doc, app.settings.dialect, app.analysis, app.research);
      if (!ok) {
        app.toast("Allow pop-ups to open the printable PDF report", "warn");
        setExportOpen(false);
        return;
      }
    }
    if (fmt === "docx") downloadDocx(app.title, app.doc);
    if (fmt === "md") downloadFile(name + ".md", buildMarkdown(app.title, app.doc), "text/markdown");
    if (fmt === "html") downloadFile(name + ".html", buildHtml(app.title, app.doc), "text/html");
    if (fmt === "annotated") downloadFile(name + "-annotated.html", buildAnnotatedHtml(app.title, app.doc, app.analysis), "text/html");
    if (fmt === "latex") downloadFile(name + ".tex", buildLatex(app.title, app.doc), "application/x-tex");
    if (fmt === "bib") downloadFile(name + ".bib", buildBibtex(app.research.refs), "application/x-bibtex");
    if (fmt === "ris") downloadFile(name + ".ris", buildRis(app.research.refs), "application/x-research-info-systems");
    if (fmt === "json") downloadFile(name + "-audit.json", buildAuditJson(app.title, app.doc, app.settings.dialect, app.settings.writingMode, app.analysis, app.research), "application/json");
    if (fmt === "txt") downloadFile(name + ".txt", app.doc, "text/plain");
    app.log("user", "Exported document as " + fmt.toUpperCase());
    app.toast("Exported " + name + "." + (fmt === "latex" ? "tex" : fmt === "annotated" ? "html" : fmt));
    setExportOpen(false);
  };

  const onImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
    if (["docx", "pdf", "epub"].includes(ext)) {
      app.log("system", "Import queued: " + f.name + " (binary extraction runs in the desktop companion)");
      app.toast(ext.toUpperCase() + " queued — binary extraction syncs via the desktop companion", "warn");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      let raw = String(reader.result ?? "");
      if (ext === "html" || ext === "htm") {
        const dom = new DOMParser().parseFromString(raw, "text/html");
        raw = (dom.body.textContent ?? "").replace(/\n{3,}/g, "\n\n").trim();
      }
      if (ext === "rtf") raw = raw.replace(/\\[a-z]+-?\d*\s?/g, "").replace(/[{}]/g, "").trim();
      app.snapshot("Before import");
      app.setDoc(raw, "Imported " + f.name);
      app.toast("Imported " + f.name + " — previous version checkpointed");
    };
    reader.readAsText(f);
    e.target.value = "";
  };

  const engineState = (i: number) =>
    scan.running ? (scan.step > i ? "done" : scan.step === i ? "active" : "wait") : "done";

  const navBody = (
    <nav className="flex-1 overflow-y-auto px-2.5">
      {NAV.map((g) => (
        <div key={g.group} className="mb-3">
          <p className="overline-label px-2 pb-1.5 pt-2">{g.group}</p>
          {g.items.map((it) => {
            const active = app.module === it.id;
            return (
              <button
                key={it.id}
                onClick={() => { app.nav(it.id); setNavOpen(false); }}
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
        <p className="overline-label mb-2">SCRIPTA Scan · 13 passes</p>
        <ul className="grid grid-cols-2 gap-x-2 gap-y-1.5">
          {ENGINE_NAMES.map((e, i) => {
            const st = engineState(i);
            return (
              <li key={e} className="flex items-center gap-1.5 text-[9.5px] text-mist-400">
                <span
                  className={"h-1.5 w-1.5 shrink-0 rounded-full " + (st === "active" ? "bg-mint-400" : st === "done" ? "bg-mint-700" : "bg-ink-600")}
                  style={st === "active" ? { animation: "tickblink 0.8s infinite" } : st === "wait" ? { opacity: 0.35 } : undefined}
                />
                <span className={st === "active" ? "text-mint-300" : ""}>{e}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );

  return (
    <div className="flex h-full">
      {/* ------------------------------ sidebar ------------------------------ */}
      <aside className="hidden w-[228px] shrink-0 flex-col border-r border-ink-700 bg-ink-900/80 lg:flex">
        <div className="flex items-center gap-2.5 px-4 pb-4 pt-4">
          <IcLogo size={30} />
          <div>
            <p className="font-display text-[16px] font-bold leading-none tracking-tight text-mist-100">SCRIPTA</p>
            <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.14em] text-mist-500">writing intelligence</p>
          </div>
        </div>
        {navBody}
        <SidebarFooter app={app} />
      </aside>

      {/* mobile drawer */}
      {navOpen && (
        <div className="fixed inset-0 z-[70] flex lg:hidden" onClick={() => setNavOpen(false)}>
          <div className="anim-rise flex h-full w-[248px] flex-col border-r border-ink-700 bg-ink-900" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 pb-3 pt-4">
              <p className="font-display text-[16px] font-bold text-mist-100">SCRIPTA</p>
              <button onClick={() => setNavOpen(false)} className="rounded p-1.5 text-mist-400 hover:bg-ink-800"><IcX size={16} /></button>
            </div>
            {navBody}
            <SidebarFooter app={app} />
          </div>
          <div className="flex-1 bg-ink-950/60" />
        </div>
      )}

      {/* ------------------------------- main -------------------------------- */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[54px] shrink-0 items-center gap-2.5 border-b border-ink-700 bg-ink-900/60 px-3 lg:px-4">
          <button className="rounded-md border border-ink-600 p-1.5 text-mist-300 lg:hidden" onClick={() => setNavOpen(true)} aria-label="Open navigation">
            <IcMenu size={15} />
          </button>

          <button onClick={() => app.setDocsOpen(true)} className="rounded-md border border-ink-600 bg-ink-800/60 p-1.5 text-mist-300 transition-colors hover:border-mint-600/60 hover:text-mint-300" title="Documents & templates" aria-label="Open documents">
            <IcFolder size={15} />
          </button>

          <input
            value={app.title}
            onChange={(e) => app.setTitle(e.target.value)}
            onBlur={() => app.title.trim() === "" && app.setTitle("Untitled document")}
            className="min-w-0 max-w-[200px] flex-1 truncate rounded-md border border-transparent bg-transparent px-2 py-1.5 font-display text-[14px] font-semibold text-mist-100 outline-none transition-colors hover:border-ink-600 focus:border-mint-600/60 focus:bg-ink-800/60 md:max-w-none"
            aria-label="Document title"
          />

          <div className="hidden items-center gap-1 rounded-md border border-ink-600 bg-ink-800 p-0.5 xl:flex" role="tablist" aria-label="Writing mode">
            {MODES.map((m) => (
              <button key={m.id} onClick={() => { app.setSettings({ ...app.settings, writingMode: m.id }); app.log("user", "Writing mode: " + m.label); }}
                className={"rounded px-2 py-1 font-mono text-[9.5px] uppercase tracking-wider transition-all " +
                  (app.settings.writingMode === m.id ? "bg-mint-900 text-mint-300 shadow-[inset_0_0_0_1px_rgba(85, 179, 136, 0.45)]" : "text-mist-500 hover:text-mist-200")}>
                {m.label}
              </button>
            ))}
          </div>

          <div className="hidden items-center gap-1.5 lg:flex">
            <button onClick={() => app.setPaletteOpen(true)} className="chip cursor-pointer hover:border-mint-600/60 hover:text-mint-300" title="Open command palette (Ctrl+K / Cmd+K)">
              <IcSearch size={11} /> ⌘K
            </button>
            <span className="chip" title="Workspace autosaves to this browser and survives refresh">
              <span className="led" />{app.savedAt ? "autosaved " + timeAgo(app.savedAt) : "autosave on"}
            </span>
            <span className="chip tabular-nums"><IcFile size={11} />{analysis.words} words</span>
            {analysis.words > 0 && (
              <>
                <span className="chip tabular-nums"><IcClock size={11} />{analysis.readingTimeMin}m</span>
                <span className="chip tabular-nums" style={{ color: analysis.risk.probability < 30 ? "#a3d9bd" : "#c9a45c" }}>
                  risk {analysis.risk.probability}%
                </span>
              </>
            )}
          </div>

          <div className="ml-auto flex items-center gap-2">
            {scan.running && (
              <div className="hidden items-center gap-2 rounded-md border border-mint-600/40 bg-mint-900/50 px-2.5 py-1.5 md:flex">
                <div className="h-1.5 w-20 overflow-hidden rounded-full bg-ink-700">
                  <div className="progress-stripes h-full rounded-full" style={{ width: (scan.step / ENGINE_NAMES.length) * 100 + "%", transition: "width .25s" }} />
                </div>
                <span className="font-mono text-[9.5px] uppercase tracking-wider text-mint-300">
                  {ENGINE_NAMES[Math.min(scan.step, ENGINE_NAMES.length - 1)]}
                </span>
              </div>
            )}

            <button onClick={app.runScan} disabled={scan.running || analysis.words === 0}
              title={analysis.words === 0 ? "Write or paste a document first" : "Run a full scan of the current document"}
              className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
              <IcZap size={14} /> {scan.running ? "Scanning…" : "Scan document"}
            </button>

            <button className="btn-ghost hidden sm:inline-flex" onClick={() => fileRef.current?.click()}>
              <IcUpload size={14} /> Import
            </button>
            <input ref={fileRef} type="file" accept=".txt,.md,.markdown,.html,.htm,.rtf,.docx,.pdf,.epub" className="hidden" onChange={onImport} />

            <div className="relative" ref={exportRef}>
              <button onClick={() => setExportOpen(!exportOpen)} className="btn-ghost">
                <IcDownload size={14} /> <span className="hidden md:inline">Export</span> <IcChevron size={12} className={"transition-transform " + (exportOpen ? "rotate-180" : "")} />
              </button>
              {exportOpen && (
                <div className="anim-rise absolute right-0 top-[calc(100%+6px)] z-50 w-60 rounded-md border border-ink-600 bg-ink-800 p-1 shadow-2xl">
                {[
                  { id: "pdf" as const, label: "Integrity report (PDF / Print)" },
                  { id: "docx" as const, label: "Word document (.docx)" },
                  { id: "annotated" as const, label: "Annotated review (.html)" },
                  { id: "md" as const, label: "Markdown (.md)" },
                  { id: "latex" as const, label: "LaTeX article (.tex)" },
                  { id: "bib" as const, label: "BibTeX bibliography (.bib)" },
                  { id: "ris" as const, label: "RIS / EndNote / Zotero (.ris)" },
                  { id: "json" as const, label: "Audit telemetry (.json)" },
                  { id: "html" as const, label: "Styled HTML (.html)" },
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
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
      </div>

      {app.settingsOpen && <SettingsDrawer app={app} />}
    </div>
  );
}

function SidebarFooter({ app }: { app: AppCtx }) {
  return (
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
      <p className="mt-2 text-center font-mono text-[8.5px] uppercase tracking-[0.16em] text-mist-600">writing, checked · meaning, preserved</p>
    </div>
  );
}

function SettingsDrawer({ app }: { app: AppCtx }) {
  const [apiCopied, setApiCopied] = useState(false);
  let keySeed = "scripta";
  try { keySeed = btoa(unescape(encodeURIComponent(app.title))); } catch { /* non-encodable title */ }
  const apiKey = "scr_live_" + keySeed.replace(/[^a-zA-Z0-9]/g, "").slice(0, 18).toLowerCase() + "x7q2";
  const s = app.settings;

  return (
    <div className="fixed inset-0 z-[80] flex justify-end bg-ink-950/60 backdrop-blur-[2px]" onClick={() => app.setSettingsOpen(false)}>
      <div className="anim-rise flex h-full w-[400px] max-w-[92vw] flex-col border-l border-ink-700 bg-ink-900" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-ink-700 px-5 py-4">
          <div>
            <h2 className="font-display text-[15px] font-bold text-mist-100">Settings</h2>
            <p className="font-mono text-[10px] uppercase tracking-wider text-mist-500">session · privacy · audit</p>
          </div>
          <button onClick={() => app.setSettingsOpen(false)} className="rounded p-1.5 text-mist-400 hover:bg-ink-800 hover:text-mist-100"><IcX size={16} /></button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          <section>
            <p className="overline-label mb-2">English variant</p>
            <div className="grid grid-cols-2 gap-2">
              {(["british", "american"] as const).map((d) => (
                <button key={d} onClick={() => { app.setSettings({ ...s, dialect: d }); app.log("user", "English variant set to " + d); app.toast("Variant: " + (d === "british" ? "British" : "American") + " English"); }}
                  className={"rounded-md border px-3 py-2.5 text-left transition-all " + (s.dialect === d ? "border-mint-600/70 bg-mint-900/50 text-mint-300" : "border-ink-600 bg-ink-850 text-mist-400 hover:border-ink-500")}>
                  <p className="text-[12.5px] font-medium capitalize">{d} English</p>
                  <p className="text-[10.5px] text-mist-500">{d === "british" ? "-ise · colour · centre" : "-ize · color · center"}</p>
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-mist-600">
              Applies to spelling, vocabulary, punctuation conventions and rewrite suggestions. Changing it never alters your document.
            </p>
          </section>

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
                Institutional policy setting. Current document: {app.analysis.similarity.score}% — {app.analysis.similarity.score >= s.threshold ? "flagged for review." : "below the flag line."}
              </p>
            </div>
          </section>

          <section>
            <label className="flex cursor-pointer items-center justify-between rounded-md border border-ink-700 bg-ink-850 px-3.5 py-3">
              <div>
                <p className="text-[12.5px] text-mist-200">Show uncertainty ranges</p>
                <p className="text-[10.5px] text-mist-500">Confidence intervals on the AI-risk panel</p>
              </div>
              <input type="checkbox" checked={s.showCI} onChange={(e) => app.setSettings({ ...s, showCI: e.target.checked })} className="h-4 w-4 accent-[#55b388]" />
            </label>
          </section>

          <section>
            <p className="overline-label mb-2">Privacy</p>
            <div className="rounded-md border border-ink-700 bg-ink-850 p-3.5 text-[11px] leading-relaxed text-mist-400">
              <p className="flex justify-between"><span>Documents</span><span className="font-mono text-[10px] text-mint-400">local · this browser</span></p>
              <p className="mt-1 flex justify-between"><span>Temporary analysis</span><span className="font-mono text-[10px] text-mint-400">discarded on close</span></p>
              <p className="mt-1 flex justify-between"><span>Cloud processing</span><span className="font-mono text-[10px] text-amber-400">{app.online ? "indexes only, never text" : "disabled (offline)"}</span></p>
              <p className="mt-1 flex justify-between"><span>Training on your writing</span><span className="font-mono text-[10px] text-mint-400">never</span></p>
            </div>
          </section>

          <section>
            <p className="overline-label mb-2">Personal dictionary · {app.dictionary.length} word{app.dictionary.length === 1 ? "" : "s"}</p>
            {app.dictionary.length === 0 ? (
              <p className="rounded-md border border-dashed border-ink-600 px-3 py-3 text-[11px] leading-relaxed text-mist-500">
                Nothing saved yet. Right-click any word in the editor and choose “Add to dictionary”; it will stop being flagged and survives restarts.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5 rounded-md border border-ink-700 bg-ink-850 p-3">
                {app.dictionary.map((w) => (
                  <span key={w} className="flex items-center gap-1.5 rounded-full border border-ink-600 bg-ink-800 py-0.5 pl-2.5 pr-1 text-[11px] text-mist-300">
                    {w}
                    <button
                      onClick={() => { app.setDictionary(app.dictionary.filter((x) => x !== w)); app.log("user", "Removed “" + w + "” from personal dictionary"); app.toast("Removed “" + w + "” from dictionary"); }}
                      aria-label={"Remove " + w + " from dictionary"}
                      className="rounded-full p-0.5 text-mist-500 transition-colors hover:bg-ink-700 hover:text-coral-300">
                      <IcX size={10} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </section>

          <section>
            <p className="overline-label mb-2">AI Provider Gateway (Optional BYO Key)</p>
            <div className="space-y-2.5 rounded-md border border-ink-700 bg-ink-850 p-3.5">
              <select
                value={app.aiConfig.provider}
                onChange={(e) => {
                  const provider = e.target.value as AIProviderId;
                  const meta = AI_PROVIDER_META[provider];
                  app.setAiConfig({ ...app.aiConfig, provider, model: meta.defaultModel, endpoint: meta.defaultEndpoint });
                  app.toast("AI provider: " + meta.label);
                }}
                className="input-dark text-[12px]"
              >
                {(Object.keys(AI_PROVIDER_META) as AIProviderId[]).map((id) => (
                  <option key={id} value={id}>{AI_PROVIDER_META[id].label}</option>
                ))}
              </select>
              {app.aiConfig.provider !== "local" && (
                <>
                  <input
                    value={app.aiConfig.model}
                    onChange={(e) => app.setAiConfig({ ...app.aiConfig, model: e.target.value })}
                    placeholder="Model ID"
                    className="input-dark font-mono text-[11.5px]"
                  />
                  {(app.aiConfig.provider === "ollama" || app.aiConfig.provider === "openai") && (
                    <input
                      value={app.aiConfig.endpoint}
                      onChange={(e) => app.setAiConfig({ ...app.aiConfig, endpoint: e.target.value })}
                      placeholder="Endpoint URL"
                      className="input-dark font-mono text-[11px]"
                    />
                  )}
                  <input
                    type="password"
                    value={app.aiConfig.apiKey}
                    onChange={(e) => app.setAiConfig({ ...app.aiConfig, apiKey: e.target.value })}
                    placeholder={AI_PROVIDER_META[app.aiConfig.provider].keyHint}
                    className="input-dark font-mono text-[11.5px]"
                  />
                </>
              )}
              <p className="text-[10.5px] leading-relaxed text-mist-500">
                Stored strictly in this browser. When set to On-Device, zero text leaves your machine. Switch to OpenAI, Gemini, Anthropic, or local Ollama to power live Assistant generation.
              </p>
            </div>
          </section>

          <section>
            <p className="overline-label mb-2">API access</p>
            <div className="rounded-md border border-ink-700 bg-ink-850 p-3.5">
              <p className="break-all font-mono text-[11px] text-mint-300">{apiKey}</p>
              <button
                className="btn-ghost mt-2 px-2 py-1 text-[11px]"
                onClick={() => { navigator.clipboard?.writeText(apiKey).catch(() => {}); setApiCopied(true); setTimeout(() => setApiCopied(false), 1600); app.log("user", "API key copied"); }}
              >
                {apiCopied ? <IcCheck size={12} /> : <IcCopy size={12} />} {apiCopied ? "Copied" : "Copy key"}
              </button>
              <p className="mt-2 font-mono text-[10px] leading-relaxed text-mist-500">curl -X POST api.scripta.dev/v1/scan \<br /> -H "Authorization: Bearer {apiKey.slice(0, 14)}…"</p>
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

          <button
            onClick={app.newSession}
            className="btn-ghost w-full justify-center py-2 text-[12.5px]"
          >
            <IcRestore size={13} /> Start a new session (choose English again)
          </button>

          <p className="border-t border-ink-700 pt-4 text-[10.5px] leading-relaxed text-mist-600">
            SCRIPTA 1.0 · Local model: scripta-local-3.1B · Engines run on-device; remote indexes are queried only while online, and text never leaves the browser for them.
          </p>
        </div>
      </div>
    </div>
  );
}
