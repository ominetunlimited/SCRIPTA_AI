import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AppCtx, AuditEntry, ModuleId, ScanState, Settings, Version } from "./state";
import { ENGINE_NAMES } from "./state";
import { analyze, withResearchScores, wordTokens } from "./lib/analysis";
import { analyzeResearch } from "./lib/research";
import { SAMPLE_DOC, SAMPLE_TITLE } from "./lib/data";
import type { Toast } from "./components/ui";
import { ToastHost } from "./components/ui";
import Shell from "./components/Shell";
import Dashboard from "./components/Dashboard";
import Editor from "./components/Editor";
import RiskPanel from "./components/RiskPanel";
import Originality from "./components/Originality";
import ResearchPanel from "./components/ResearchPanel";
import Paraphrase from "./components/Paraphrase";
import AssistantPanel from "./components/Assistant";

let toastId = 1;
let versionId = 1;

export default function App() {
  const [doc, setDocState] = useState(SAMPLE_DOC);
  const [title, setTitle] = useState(SAMPLE_TITLE);
  const [module, setModule] = useState<ModuleId>("dashboard");
  const [online, setOnline] = useState(true);
  const [settings, setSettings] = useState<Settings>({ threshold: 20, dialect: "british", showCI: true });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [versions, setVersions] = useState<Version[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [scan, setScan] = useState<ScanState>({ running: false, step: 0, lastRun: null });
  const scanTimer = useRef<number | null>(null);

  const log = useCallback((actor: AuditEntry["actor"], text: string) => {
    setAudit((a) => [{ at: Date.now(), actor, text }, ...a].slice(0, 120));
  }, []);

  const toast = useCallback((msg: string, kind: Toast["kind"] = "ok") => {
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
    log("engine", "Full scan started across six engines");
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
        log("engine", "Full scan complete — reports refreshed");
        const id = toastId++;
        setToasts((t) => [...t, { id, msg: "Full scan complete — all six engines reported", kind: "ok" }]);
      } else {
        setScan((s) => ({ ...s, step }));
      }
    }, 420);
  }, [log]);

  useEffect(() => {
    const t = setTimeout(runScan, 700);
    log("system", "Session opened — document loaded from workspace");
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const analysis = useMemo(() => analyze(doc), [doc]);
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
          {module === "paraphrase" && <Paraphrase app={app} />}
          {module === "assistant" && <AssistantPanel app={app} />}
        </div>
      </Shell>
      <ToastHost toasts={toasts} dismiss={dismissToast} />
    </div>
  );
}
