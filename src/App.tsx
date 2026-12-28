import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AppCtx, AuditEntry, ChangeRecord, DocumentRecord, ModuleId, ScanState, Settings, Version, ToastMsg } from "./state";
import { ENGINE_NAMES } from "./state";
import { analyze, withResearchScores, wordTokens } from "./lib/analysis";
import { analyzeResearch } from "./lib/research";
import { analyseLanguage } from "./lib/linguistics";
import { loadAIConfig, saveAIConfig, type AIConfig } from "./lib/aiGateway";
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
import Lexicon from "./components/Lexicon";
import CommandPalette from "./components/CommandPalette";
import WorkspaceDrawer from "./components/WorkspaceDrawer";

let toastId = 1;
let versionId = 1;

const STORE_KEY = "scripta:workspace:v1";

interface StoredWorkspace {
  doc: string;
  title: string;
  documents?: DocumentRecord[];
  activeDocId?: string;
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
    // Drop a stale workspace that still carries the retired built-in demo
    // manuscript (old title / old sample opener), so no one is served the
    // example document after the purge. A writer's own text is never touched.
    const isDemoTitle = /^Machine-Assisted Authorship: Integrity, Detection/.test(parsed.title || "");
    const isDemoBody = /^Universities have spent the last three years reacting to a problem they could not name\./.test(parsed.doc || "");
    if (isDemoTitle || isDemoBody) {
      localStorage.removeItem(STORE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export default function App() {
  const stored = useMemo(loadWorkspace, []);
  const initialDocs = useMemo<DocumentRecord[]>(() => {
    // Also strip the retired demo manuscript out of any stored document list.
    const storedDocs = (stored?.documents ?? []).filter((d) =>
      !(/^Machine-Assisted Authorship: Integrity, Detection/.test(d.title || "") ||
        /^Universities have spent the last three years reacting to a problem they could not name\./.test(d.body || "")),
    );
    if (storedDocs.length) return storedDocs;
    return [
      {
        id: "doc-initial",
        title: stored ? stored.title : "Untitled document",
        body: stored ? stored.doc : "",
        updatedAt: stored ? stored.at : Date.now(),
      },
    ];
  }, [stored]);

  const [documents, setDocuments] = useState<DocumentRecord[]>(initialDocs);
  const [activeDocId, setActiveDocId] = useState<string>(stored?.activeDocId || initialDocs[0].id);
  const [doc, setDocState] = useState(stored ? stored.doc : "");
  const [title, setTitleState] = useState(stored ? stored.title : "Untitled document");
  const defaultSettings: Settings = { threshold: 20, dialect: "british", showCI: true, writingMode: "general" };
  const [settings, setSettings] = useState<Settings>(
    stored ? Object.assign({}, defaultSettings, stored.settings) : defaultSettings,
  );
  const [aiConfig, setAiConfigState] = useState<AIConfig>(() => loadAIConfig());
  const [module, setModule] = useState<ModuleId>("dashboard");
  const [online, setOnline] = useState(true);
  const [sessionStarted, setSessionStarted] = useState<boolean>(!!stored || window.location.hash.startsWith("#capture="));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [versions, setVersions] = useState<Version[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const [scan, setScan] = useState<ScanState>({ running: false, step: 0, lastRun: null });
  const [savedAt, setSavedAt] = useState<number | null>(stored ? stored.at : null);
  const [dictionary, setDictionary] = useState<string[]>(stored?.dictionary ?? []);
  const [changes, setChanges] = useState<ChangeRecord[]>([]);
  const scanTimer = useRef<number | null>(null);
  const changeId = useRef(1);

  const setAiConfig = useCallback((cfg: AIConfig) => {
    setAiConfigState(cfg);
    saveAIConfig(cfg);
  }, []);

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

  const syncActiveDoc = useCallback((id: string, nextTitle: string, nextBody: string) => {
    setDocuments((list) =>
      list.map((d) => (d.id === id ? { ...d, title: nextTitle, body: nextBody, updatedAt: Date.now() } : d)),
    );
  }, []);

  const setDoc = useCallback((next: string, auditMsg?: string) => {
    setDocState(next);
    setDocuments((list) =>
      list.map((d) => (d.id === activeDocId ? { ...d, body: next, updatedAt: Date.now() } : d)),
    );
    if (auditMsg) log("user", auditMsg);
  }, [activeDocId, log]);

  const setTitle = useCallback((nextTitle: string) => {
    setTitleState(nextTitle);
    setDocuments((list) =>
      list.map((d) => (d.id === activeDocId ? { ...d, title: nextTitle, updatedAt: Date.now() } : d)),
    );
  }, [activeDocId]);

  const createDocument = useCallback((newTitle: string, body: string) => {
    const id = "doc-" + Date.now();
    const record: DocumentRecord = { id, title: newTitle, body, updatedAt: Date.now() };
    setDocuments((list) => [record, ...list]);
    setActiveDocId(id);
    setTitleState(newTitle);
    setDocState(body);
    log("user", "Created document “" + newTitle + "”");
    toast("Created “" + newTitle + "”");
  }, [log, toast]);

  const switchDocument = useCallback((id: string) => {
    const found = documents.find((d) => d.id === id);
    if (!found) return;
    syncActiveDoc(activeDocId, title, doc);
    setActiveDocId(found.id);
    setTitleState(found.title);
    setDocState(found.body);
    log("user", "Opened document “" + found.title + "”");
    toast("Switched to “" + found.title + "”");
  }, [activeDocId, doc, documents, log, syncActiveDoc, title, toast]);

  const deleteDocument = useCallback((id: string) => {
    setDocuments((list) => {
      if (list.length <= 1) return list;
      const remaining = list.filter((d) => d.id !== id);
      if (id === activeDocId && remaining[0]) {
        setActiveDocId(remaining[0].id);
        setTitleState(remaining[0].title);
        setDocState(remaining[0].body);
      }
      return remaining;
    });
    log("user", "Deleted document");
    toast("Document deleted", "warn");
  }, [activeDocId, log, toast]);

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

  // --------------------------- capture handoff from Extension/Bookmarklet ---------------------------
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith("#capture=")) {
      try {
        const text = decodeURIComponent(hash.slice("#capture=".length)).trim();
        if (text) {
          const id = "doc-cap-" + Date.now();
          const capTitle = "Captured excerpt";
          setDocuments((list) => [{ id, title: capTitle, body: text, updatedAt: Date.now() }, ...list]);
          setActiveDocId(id);
          setTitleState(capTitle);
          setDocState(text);
          setModule("editor");
          setSessionStarted(true);
          toast("Captured excerpt loaded from SCRIPTA Anywhere");
          window.history.replaceState(null, "", window.location.pathname + window.location.search);
        }
      } catch {
        /* ignore malformed hash */
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --------------------------- global Ctrl+K / Cmd+K command palette ---------------------------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // --------------------------- PWA service worker registration ---------------------------
  useEffect(() => {
    if ("serviceWorker" in navigator && import.meta.env.PROD) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  // --------------------------- autosave (offline-safe) ---------------------------
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const at = Date.now();
        localStorage.setItem(
          STORE_KEY,
          JSON.stringify({ doc, title, documents, activeDocId, settings, dictionary, at } satisfies StoredWorkspace),
        );
        setSavedAt(at);
      } catch {
        /* storage full or blocked — document stays in memory */
      }
    }, 600);
    return () => clearTimeout(t);
  }, [doc, title, documents, activeDocId, settings, dictionary]);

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
    log("system", stored ? "Workspace restored from local storage (" + wordTokens(stored.doc).length + " words)" : "Session opened with a blank document.");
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
    doc, setDoc, title, setTitle,
    documents, activeDocId, createDocument, switchDocument, deleteDocument,
    docsOpen, setDocsOpen, paletteOpen, setPaletteOpen,
    aiConfig, setAiConfig,
    module, nav, online, setOnline,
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
          {module === "lexicon" && <Lexicon app={app} />}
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
      <CommandPalette app={app} />
      <WorkspaceDrawer app={app} />
      <ToastHost toasts={toasts} dismiss={dismissToast} />
    </div>
  );
}
