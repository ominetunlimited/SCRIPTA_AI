import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AppCtx, AuditEntry, ModuleId, ScanState, Settings, ToastMsg, Version } from "./state";
import { ENGINE_NAMES } from "./state";
import { analyze, withResearchScores, wordTokens } from "./lib/analysis";
import { analyzeResearch } from "./lib/research";
import { SAMPLE_DOC, SAMPLE_TITLE } from "./lib/data";
import { ToastHost, IcLogo, IcCheck } from "./components/ui";
import Shell from "./components/Shell";
import Dashboard from "./components/Dashboard";
import Editor from "./components/Editor";
import RiskPanel from "./components/RiskPanel";
import Originality from "./components/Originality";
import ResearchPanel from "./components/ResearchPanel";
import FingerprintPanel from "./components/Fingerprint";
import Paraphrase from "./components/Paraphrase";
import AssistantPanel from "./components/Assistant";
import Anywhere from "./components/Anywhere";

let toastId = 1;
let versionId = 1;

const LANG_KEY = "scripta.variant.v1";

export default function App() {
  const [doc, setDocState] = useState(SAMPLE_DOC);
  const [title, setTitle] = useState(SAMPLE_TITLE);
  const [module, setModule] = useState<ModuleId>("dashboard");
  const [online, setOnline] = useState(true);
  const [settings, setSettings] = useState<Settings>({ threshold: 20, dialect: "british", showCI: true, writingMode: "academic" });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [langOpen, setLangOpen] = useState<boolean>(() => {
    try { return localStorage.getItem(LANG_KEY) === null; } catch { return true; }
  });
  const [versions, setVersions] = useState<Version[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const [scan, setScan] = useState<ScanState>({ running: false, step: 0, lastRun: null });
  const scanTimer = useRef<number | null>(null);

  const log = useCallback((actor: AuditEntry["actor"], text: string) => {
    setAudit((a) => [{ at: Date.now(), actor, text }, ...a].slice(0, 120));
  }, []);

  const toast = useCallback((msg: string, kind: ToastMsg["kind"] = "ok") => {
    const id = toastId++;
    setToasts((t) => [...t, { id, msg, kind }]);
  }, []);

  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const setDoc = useCallback((next: string, auditMsg?: string) => {
    setDocState(next);
    if (auditMsg) log("user", auditMsg);
  }, [log]);

  const snapshot = useCallback((label: string) => {
    setDocState((current) => {
      setVersions((v) => [{ id: versionId++, label, at: Date.now(), words: wordTokens(current).length, text: current }, ...v].slice(0, 24));
      return current;
    });
  }, []);

  const restore = useCallback((v: Version) => {
    setDocState(v.text);
    log("user", "Restored version “" + v.label + "”");
    toast("Restored: " + v.label);
  }, [log, toast]);

  const runScan = useCallback(() => {
    if (scanTimer.current !== null) return;
    setScan({ running: true, step: 0, lastRun: null });
    log("engine", "SCRIPTA Scan started — " + ENGINE_NAMES.length + " passes");
    let step = 0;
    scanTimer.current = window.setInterval(() => {
      step += 1;
      if (step >= ENGINE_NAMES.length) {
        if (scanTimer.current) window.clearInterval(scanTimer.current);
        scanTimer.current = null;
        setScan({ running: false, step: ENGINE_NAMES.length, lastRun: Date.now() });
        setDocState((current) => {
          setVersions((v) => [{ id: versionId++, label: "Post-scan checkpoint", at: Date.now(), words: wordTokens(current).length, text: current }, ...v].slice(0, 24));
          return current;
        });
        log("engine", "SCRIPTA Scan complete — unified report refreshed");
        const id = toastId++;
        setToasts((t) => [...t, { id, msg: "Scan complete — all thirteen passes reported", kind: "ok" }]);
      } else {
        setScan((s) => ({ ...s, step }));
      }
    }, 240);
  }, [log]);

  useEffect(() => {
    const t = setTimeout(runScan, 900);
    log("system", "Session opened — document loaded from workspace");
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chooseVariant = (d: "british" | "american") => {
    setSettings((s) => ({ ...s, dialect: d }));
    try { localStorage.setItem(LANG_KEY, d); } catch { /* private mode */ }
    setLangOpen(false);
    log("user", "English variant chosen: " + d);
    toast(d === "british" ? "British English active: organisation, analyse, colour" : "American English active: organization, analyze, color");
  };

  const analysis = useMemo(() => analyze(doc, settings.writingMode), [doc, settings.writingMode]);
  const research = useMemo(() => analyzeResearch(doc), [doc]);
  const scores = useMemo(
    () => withResearchScores(analysis, research.issueCount, research.identifiersBad, research.uncitedRefs.length, research.missingEntries.length),
    [analysis, research],
  );
  const fullAnalysis = useMemo(() => ({ ...analysis, scores }), [analysis, scores]);

  const nav = useCallback((m: ModuleId) => setModule(m), []);

  const app: AppCtx = {
    doc, setDoc, title, setTitle, module, nav, online, setOnline,
    settings, setSettings, versions, snapshot, restore, audit, log,
    toasts, toast, dismissToast, scan, runScan,
    analysis: fullAnalysis, research, settingsOpen, setSettingsOpen,
  };

  return (
    <div className="h-full font-sans text-mist-200">
      <Shell app={app}>
        <div key={module} className="anim-fade h-full">
          {module === "dashboard" && <Dashboard app={app} />}
          {module === "editor" && <Editor app={app} />}
          {module === "risk" && <RiskPanel app={app} />}
          {module === "originality" && <Originality app={app} />}
          {module === "research" && <ResearchPanel app={app} />}
          {module === "fingerprint" && <FingerprintPanel app={app} />}
          {module === "paraphrase" && <Paraphrase app={app} />}
          {module === "assistant" && <AssistantPanel app={app} />}
          {module === "anywhere" && <Anywhere app={app} />}
        </div>
      </Shell>

      {langOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-ink-950/80 p-4 backdrop-blur-sm">
          <div className="anim-rise w-full max-w-[520px] rounded-xl border border-ink-600 bg-ink-900 p-6 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]">
            <div className="flex items-center gap-3">
              <IcLogo size={38} />
              <div>
                <p className="font-display text-[20px] font-bold tracking-tight text-mist-100">SCRIPTA</p>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-mist-500">writing, checked · meaning, preserved</p>
              </div>
            </div>
            <h2 className="mt-5 font-display text-[17px] font-bold text-mist-100">Before you write: choose your English variant</h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-mist-400">
              This session's spelling, vocabulary, punctuation conventions, quotation style and rewrite suggestions will follow it. You can switch later in Settings without touching the document.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button onClick={() => chooseVariant("british")}
                className="group rounded-lg border border-ink-600 bg-ink-850 p-4 text-left transition-all duration-150 hover:border-mint-600/70 hover:bg-mint-900/40 hover:shadow-[0_0_28px_-12px_rgba(52,201,134,0.9)]">
                <p className="font-display text-[15px] font-bold text-mist-100 group-hover:text-mint-300">British English</p>
                <p className="mt-1.5 font-mono text-[10.5px] leading-relaxed text-mist-500">organisation · analyse · behaviour · colour · programme</p>
              </button>
              <button onClick={() => chooseVariant("american")}
                className="group rounded-lg border border-ink-600 bg-ink-850 p-4 text-left transition-all duration-150 hover:border-cyan-500/70 hover:bg-cyan-900/40 hover:shadow-[0_0_28px_-12px_rgba(66,184,214,0.9)]">
                <p className="font-display text-[15px] font-bold text-mist-100 group-hover:text-cyan-300">American English</p>
                <p className="mt-1.5 font-mono text-[10.5px] leading-relaxed text-mist-500">organization · analyze · behavior · color · program</p>
              </button>
            </div>
            <p className="mt-4 flex items-center gap-1.5 text-[10.5px] text-mist-600">
              <IcCheck size={11} className="text-mint-500" /> Applies to proofreading, AI writing analysis and every rewrite. Additional languages are on the architecture roadmap.
            </p>
          </div>
        </div>
      )}

      <ToastHost toasts={toasts} dismiss={dismissToast} />
    </div>
  );
}
