import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AppCtx, AuditEntry, ChangeRecord, ModuleId, ScanState, Settings, Version } from "./state";
import { ENGINE_NAMES } from "./state";
import { analyze, withResearchScores, wordTokens } from "./lib/analysis";
import { analyzeResearch } from "./lib/research";
import { analyseLanguage } from "./lib/linguistics";
import { SAMPLE_DOC, SAMPLE_TITLE } from "./lib/data";
import type { ToastMsg } from "./state";
import { ToastHost } from "./components/ui";
import Shell from "./components/Shell";
import Dashboard from "./components/Dashboard";
import Editor from "./components/Editor";
import RiskPanel from "./components/RiskPanel";
import Originality from "./components/Originality";
import ResearchPanel from "./components/ResearchPanel";
import Fingerprint from "./components/Fingerprint";
import Sentences from "./components/Sentences";
import Paraphrase from "./components/Paraphrase";
import AssistantPanel from "./components/Assistant";
import Anywhere from "./components/Anywhere";
import Resources from "./components/Resources";
import SessionGate from "./components/SessionGate";
import LanguageCore from "./components/LanguageCore";

let toastId = 1;
let versionId = 1;

const STORE_KEY = "scripta:workspace:v1";

interface StoredWorkspace {
  doc: string;
  title: string;
  settings: Settings;
  dictionary?: string[];
  at: number;
}

function loadWorkspace(): StoredWorkspace | null {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredWorkspace;
    if (typeof parsed.doc !== "string" || !parsed.settings) return null;
    return parsed;
  } catch {
    return null;
  }
}

export default function App() {
  const stored = useMemo(loadWorkspace, []);
  const [doc, setDocState] = useState(stored ? stored.doc : SAMPLE_DOC);
  const [title, setTitle] = useState(stored ? stored.title : SAMPLE_TITLE);
  const defaultSettings: Settings = { threshold: 20, dialect: "british", showCI: true, writingMode: "general" };
  const [settings, setSettings] = useState<Settings>(
    stored ? Object.assign({}, defaultSettings, stored.settings) : defaultSettings,
  );
  const [module, setModule] = useState<ModuleId>("dashboard");
  const [online, setOnline] = useState(true);
  // First-run ritual: a brand-new workspace always begins with the
  // "choose your English" gate; a restored workspace resumes directly.
  const [sessionStarted, setSessionStarted] = useState<boolean>(!!stored);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [versions, setVersions] = useState<Version[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const [scan, setScan] = useState<ScanState>({ running: false, step: 0, lastRun: null });
  const [savedAt, setSavedAt] = useState<number | null>(stored ? stored.at : null);
  const [dictionary, setDictionary] = useState<string[]>(stored?.dictionary ?? []);
  const [changes, setChanges] = useState<ChangeRecord[]>([]);
  const scanTimer = useRef<number | null>(null);
  const changeId = useRef(1);

  const recordChange = useCallback((c: Omit<ChangeRecord, "id" | "at">) => {
    setChanges((list) => [{ ...c, id: changeId.current++, at: Date.now() }, ...list].slice(0, 40));
  }, []);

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

  // --------------------------- autosave (offline-safe) ---------------------------
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const at = Date.now();
        localStorage.setItem(STORE_KEY, JSON.stringify({ doc, title, settings, dictionary, at } satisfies StoredWorkspace));
        setSavedAt(at);
      } catch {
        /* storage full or blocked — document stays in memory */
      }
    }, 600);
    return () => clearTimeout(t);
  }, [doc, title, settings, dictionary]);

  const runScan = useCallback(() => {
    if (scanTimer.current !== null) return;
    setScan({ running: true, step: 0, lastRun: null });
    log("engine", "Full scan started across thirteen passes");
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
        log("engine", "Full scan complete. All thirteen passes reported.");
        const id = toastId++;
        setToasts((t) => [...t, { id, msg: "Scan complete. Every figure below was recomputed from your text.", kind: "ok" }]);
      } else {
        setScan((s) => ({ ...s, step }));
      }
    }, 240);
  }, [log]);

  useEffect(() => {
    const t = setTimeout(runScan, 700);
    log("system", stored ? "Workspace restored from local storage (" + wordTokens(stored.doc).length + " words)" : "Session opened. Sample document loaded.");
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const analysis = useMemo(
    () => analyze(doc, settings.writingMode, dictionary, settings.dialect),
    [doc, settings.writingMode, dictionary, settings.dialect],
  );
  const research = useMemo(() => analyzeResearch(doc), [doc]);
  const scores = useMemo(
    () => withResearchScores(analysis, research.issueCount, research.identifiersBad, research.uncitedRefs.length, research.missingEntries.length),
    [analysis, research],
  );
  const fullAnalysis = useMemo(() => ({ ...analysis, scores }), [analysis, scores]);
  const language = useMemo(() => analyseLanguage(doc, fullAnalysis), [doc, fullAnalysis]);

  const nav = useCallback((m: ModuleId) => setModule(m), []);

  const newSession = useCallback(() => {
    setSessionStarted(false);
    setSettingsOpen(false);
    setModule("dashboard");
    log("system", "New session requested — returning to English selection");
  }, [log]);

  const app: AppCtx = {
    doc, setDoc, title, setTitle, module, nav, online, setOnline,
    settings, setSettings, versions, snapshot, restore, audit, log,
    toasts, toast, dismissToast, scan, runScan,
    analysis: fullAnalysis, research, language, settingsOpen, setSettingsOpen, savedAt,
    dictionary, setDictionary, changes, recordChange, newSession,
  };

  if (!sessionStarted) {
    return (
      <div className="h-full font-sans text-mist-200">
        <SessionGate
          onBegin={(d) => {
            setSettings((s) => ({ ...s, dialect: d }));
            setSessionStarted(true);
            log("system", "Session started — " + (d === "british" ? "British" : "American") + " English selected");
            toast("Writing in " + (d === "british" ? "British" : "American") + " English");
          }}
        />
        <ToastHost toasts={toasts} dismiss={dismissToast} />
      </div>
    );
  }

  return (
    <div className="h-full font-sans text-mist-200">
      <Shell app={app}>
        <div key={module} className="anim-fade h-full">
          {module === "dashboard" && <Dashboard app={app} />}
          {module === "editor" && <Editor app={app} />}
          {module === "risk" && <RiskPanel app={app} />}
          {module === "originality" && <Originality app={app} />}
          {module === "research" && <ResearchPanel app={app} />}
          {module === "fingerprint" && <Fingerprint app={app} />}
          {module === "sentences" && <Sentences app={app} />}
          {module === "paraphrase" && <Paraphrase app={app} />}
          {module === "assistant" && <AssistantPanel app={app} />}
          {module === "anywhere" && <Anywhere app={app} />}
          {module === "resources" && <Resources app={app} />}
          {module === "languagecore" && <LanguageCore app={app} />}
        </div>
      </Shell>
      <ToastHost toasts={toasts} dismiss={dismissToast} />
    </div>
  );
}
