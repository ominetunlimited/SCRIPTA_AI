import React, { useEffect, useMemo, useRef, useState } from "react";
import type { AppCtx, ModuleId } from "../state";
import { downloadDocx } from "../lib/docx";
import { buildMarkdown, buildHtml, buildLatex, downloadFile, slug } from "../lib/data";
import { buildBibtex, buildRis, buildAuditJson, buildAnnotatedHtml, openPrintablePdfReport } from "../lib/exports";
import { downloadBrowserExtensionZip } from "../lib/extensionKit";
import { IcSearch, IcZap, IcDownload, IcGlobe, IcBook, IcPen, IcShield, IcRadar, IcShuffle, IcSpark, IcAlign, IcLayers, IcDashboard, IcGear } from "./ui";

interface CmdItem {
  id: string;
  group: string;
  label: string;
  hint: string;
  icon: React.ReactNode;
  run: () => void;
}

export default function CommandPalette({ app }: { app: AppCtx }) {
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (app.paletteOpen) {
      setQ("");
      setIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [app.paletteOpen]);

  const go = (m: ModuleId) => () => {
    app.nav(m);
    app.setPaletteOpen(false);
  };

  const items = useMemo<CmdItem[]>(() => {
    const name = slug(app.title);
    return [
      { id: "scan", group: "Actions", label: "Run full 13-pass scan", hint: "Grammar · Originality · AI Risk · Research", icon: <IcZap size={14} />, run: () => { app.runScan(); app.setPaletteOpen(false); } },
      { id: "docs", group: "Actions", label: "Switch or create document", hint: "Multi-document workspace", icon: <IcPen size={14} />, run: () => { app.setPaletteOpen(false); app.setDocsOpen(true); } },
      { id: "dialect", group: "Actions", label: `Switch English to ${app.settings.dialect === "british" ? "American (en-US)" : "British (en-GB)"}`, hint: "Updates spelling & rewrite rules", icon: <IcGlobe size={14} />, run: () => { const next = app.settings.dialect === "british" ? "american" : "british"; app.setSettings({ ...app.settings, dialect: next }); app.toast("Switched to " + (next === "british" ? "British" : "American") + " English"); app.setPaletteOpen(false); } },
      { id: "settings", group: "Actions", label: "Open Settings & AI Provider Gateway", hint: "API keys · privacy · audit log", icon: <IcGear size={14} />, run: () => { app.setPaletteOpen(false); app.setSettingsOpen(true); } },
      { id: "ext", group: "Actions", label: "Download Browser Extension (Chrome/Edge MV3)", hint: "Works in Google Docs, Word Online, Gmail", icon: <IcDownload size={14} />, run: () => { downloadBrowserExtensionZip(window.location.origin); app.toast("Extension ZIP downloaded"); app.setPaletteOpen(false); } },

      { id: "nav-dash", group: "Navigate", label: "Scan Dashboard", hint: "Composite health & telemetry", icon: <IcDashboard size={14} />, run: go("dashboard") },
      { id: "nav-ed", group: "Navigate", label: "Document Editor", hint: "Live checks, reading view, undo/redo", icon: <IcPen size={14} />, run: go("editor") },
      { id: "nav-lex", group: "Navigate", label: "Lexicon & Usage Studio", hint: "Dictionary, thesaurus, spell check", icon: <IcBook size={14} />, run: go("lexicon") },
      { id: "nav-para", group: "Navigate", label: "Paraphrase & Humanize Studio", hint: "20 rewrite modes + validation", icon: <IcShuffle size={14} />, run: go("paraphrase") },
      { id: "nav-risk", group: "Navigate", label: "AI Writing Risk", hint: "Probabilistic signals & CI", icon: <IcShield size={14} />, run: go("risk") },
      { id: "nav-orig", group: "Navigate", label: "Originality & Plagiarism", hint: "Exact, near & semantic matches", icon: <IcRadar size={14} />, run: go("originality") },
      { id: "nav-res", group: "Navigate", label: "Research & Citations", hint: "CrossRef, OpenAlex, BibTeX, forensics", icon: <IcBook size={14} />, run: go("research") },
      { id: "nav-fp", group: "Navigate", label: "Authorship Fingerprint", hint: "Stylometric voice profiles", icon: <IcLayers size={14} />, run: go("fingerprint") },
      { id: "nav-sent", group: "Navigate", label: "Sentence Intelligence", hint: "Rhythm, openers, splitting", icon: <IcAlign size={14} />, run: go("sentences") },
      { id: "nav-asst", group: "Navigate", label: "AI Assistant Console", hint: "20 local actions + BYO LLM", icon: <IcSpark size={14} />, run: go("assistant") },
      { id: "nav-any", group: "Navigate", label: "SCRIPTA Anywhere", hint: "Extension, bookmarklet & add-in kit", icon: <IcGlobe size={14} />, run: go("anywhere") },
      { id: "nav-core", group: "Navigate", label: "Language Core Pipeline", hint: "7-level linguistic architecture", icon: <IcZap size={14} />, run: go("languagecore") },

      { id: "exp-pdf", group: "Export", label: "Export Integrity Report (PDF / Print)", hint: "Printable manuscript & scores", icon: <IcDownload size={14} />, run: () => { const ok = openPrintablePdfReport(app.title, app.doc, app.settings.dialect, app.analysis, app.research); if (!ok) app.toast("Allow pop-ups to open the printable PDF report", "warn"); app.setPaletteOpen(false); } },
      { id: "exp-docx", group: "Export", label: "Export Word Document (.docx)", hint: "Office Open XML", icon: <IcDownload size={14} />, run: () => { downloadDocx(app.title, app.doc); app.toast("Exported " + name + ".docx"); app.setPaletteOpen(false); } },
      { id: "exp-bib", group: "Export", label: "Export Bibliography (.bib / BibTeX)", hint: "LaTeX & Zotero ready", icon: <IcDownload size={14} />, run: () => { downloadFile(name + ".bib", buildBibtex(app.research.refs), "application/x-bibtex"); app.toast("Exported " + name + ".bib"); app.setPaletteOpen(false); } },
      { id: "exp-ris", group: "Export", label: "Export Bibliography (.ris / EndNote)", hint: "Zotero, Mendeley, EndNote", icon: <IcDownload size={14} />, run: () => { downloadFile(name + ".ris", buildRis(app.research.refs), "application/x-research-info-systems"); app.toast("Exported " + name + ".ris"); app.setPaletteOpen(false); } },
      { id: "exp-ann", group: "Export", label: "Export Annotated Review (.html)", hint: "Inline highlights & issue table", icon: <IcDownload size={14} />, run: () => { downloadFile(name + "-annotated.html", buildAnnotatedHtml(app.title, app.doc, app.analysis), "text/html"); app.toast("Exported annotated HTML"); app.setPaletteOpen(false); } },
      { id: "exp-json", group: "Export", label: "Export Integrity Audit (.json)", hint: "Machine-readable LMS payload", icon: <IcDownload size={14} />, run: () => { downloadFile(name + "-audit.json", buildAuditJson(app.title, app.doc, app.settings.dialect, app.settings.writingMode, app.analysis, app.research), "application/json"); app.toast("Exported audit JSON"); app.setPaletteOpen(false); } },
      { id: "exp-md", group: "Export", label: "Export Markdown (.md)", hint: "Clean plain-text markup", icon: <IcDownload size={14} />, run: () => { downloadFile(name + ".md", buildMarkdown(app.title, app.doc), "text/markdown"); app.toast("Exported " + name + ".md"); app.setPaletteOpen(false); } },
      { id: "exp-tex", group: "Export", label: "Export LaTeX (.tex)", hint: "Academic article template", icon: <IcDownload size={14} />, run: () => { downloadFile(name + ".tex", buildLatex(app.title, app.doc), "application/x-tex"); app.toast("Exported " + name + ".tex"); app.setPaletteOpen(false); } },
      { id: "exp-html", group: "Export", label: "Export Styled HTML (.html)", hint: "Standalone reader document", icon: <IcDownload size={14} />, run: () => { downloadFile(name + ".html", buildHtml(app.title, app.doc), "text/html"); app.toast("Exported " + name + ".html"); app.setPaletteOpen(false); } },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app.title, app.doc, app.settings, app.analysis, app.research]);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return items;
    return items.filter((i) => i.label.toLowerCase().includes(t) || i.hint.toLowerCase().includes(t) || i.group.toLowerCase().includes(t));
  }, [items, q]);

  if (!app.paletteOpen) return null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") app.setPaletteOpen(false);
    if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(filtered.length - 1, i + 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); }
    if (e.key === "Enter" && filtered[idx]) { e.preventDefault(); filtered[idx].run(); }
  };

  return (
    <div className="fixed inset-0 z-[95] flex items-start justify-center bg-ink-950/70 px-4 pt-[12vh] backdrop-blur-[3px]" onClick={() => app.setPaletteOpen(false)}>
      <div className="anim-rise w-full max-w-[600px] overflow-hidden rounded-xl border border-ink-600 bg-ink-900 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.9)]" onClick={(e) => e.stopPropagation()} onKeyDown={onKeyDown}>
        <div className="flex items-center gap-2.5 border-b border-ink-700 px-4 py-3">
          <IcSearch size={16} className="text-mint-400" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => { setQ(e.target.value); setIdx(0); }}
            placeholder="Jump to a tool, run a scan, export PDF/DOCX/BibTeX…"
            className="flex-1 bg-transparent text-[14px] text-mist-100 outline-none placeholder:text-mist-500"
          />
          <kbd className="rounded border border-ink-600 bg-ink-800 px-1.5 py-0.5 font-mono text-[10px] text-mist-400">ESC</kbd>
        </div>

        <ul className="max-h-[380px] overflow-y-auto p-2">
          {filtered.length === 0 && (
            <li className="px-4 py-8 text-center text-[12.5px] text-mist-500">No matching command or tool.</li>
          )}
          {filtered.map((item, i) => (
            <li key={item.id}>
              <button
                onMouseEnter={() => setIdx(i)}
                onClick={item.run}
                className={"flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors " + (i === idx ? "bg-mint-900/60 text-mist-100 shadow-[inset_2px_0_0_#34c986]" : "text-mist-300 hover:bg-ink-800/70")}
              >
                <span className={i === idx ? "text-mint-400" : "text-mist-500"}>{item.icon}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium">{item.label}</p>
                  <p className="truncate text-[11px] text-mist-500">{item.hint}</p>
                </div>
                <span className="font-mono text-[9.5px] uppercase tracking-wider text-mist-500">{item.group}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between border-t border-ink-700 bg-ink-950/50 px-4 py-2 font-mono text-[9.5px] uppercase tracking-wider text-mist-500">
          <span>↑↓ navigate · ↵ execute</span>
          <span>SCRIPTA Command</span>
        </div>
      </div>
    </div>
  );
}
