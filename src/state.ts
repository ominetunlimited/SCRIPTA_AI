import type { Analysis } from "./lib/analysis";
import type { ResearchReport } from "./lib/research";
import type { LanguageAnalysis } from "./lib/linguistics";
import type { AIConfig } from "./lib/aiGateway";

export type ModuleId =
  | "dashboard" | "editor" | "risk" | "originality" | "research"
  | "fingerprint" | "sentences" | "paraphrase" | "assistant" | "anywhere"
  | "resources" | "languagecore" | "lexicon";

export type WritingMode = "general" | "academic" | "creative" | "journalist";

export interface Settings {
  threshold: number;
  dialect: "british" | "american";
  showCI: boolean;
  writingMode: WritingMode;
}

export interface DocumentRecord {
  id: string;
  title: string;
  body: string;
  updatedAt: number;
}

export interface Version { id: number; label: string; at: number; words: number; text: string }
export interface AuditEntry { at: number; actor: "user" | "engine" | "system"; text: string }

export interface ChangeRecord {
  id: number;
  at: number;
  engine: "writing" | "voice" | "risk" | "originality" | "research" | "assistant";
  operation: string;
  reason: string;
  before: string; // full document state, for undo
  after: string;
}

export interface ScanState { running: boolean; step: number; lastRun: number | null }

export interface AppCtx {
  doc: string;
  setDoc: (next: string, auditMsg?: string) => void;
  title: string;
  setTitle: (t: string) => void;
  documents: DocumentRecord[];
  activeDocId: string;
  createDocument: (title: string, body: string) => void;
  switchDocument: (id: string) => void;
  deleteDocument: (id: string) => void;
  docsOpen: boolean;
  setDocsOpen: (b: boolean) => void;
  paletteOpen: boolean;
  setPaletteOpen: (b: boolean) => void;
  aiConfig: AIConfig;
  setAiConfig: (cfg: AIConfig) => void;
  module: ModuleId;
  nav: (m: ModuleId) => void;
  online: boolean;
  setOnline: (b: boolean) => void;
  settings: Settings;
  setSettings: (s: Settings) => void;
  versions: Version[];
  snapshot: (label: string) => void;
  restore: (v: Version) => void;
  audit: AuditEntry[];
  log: (actor: AuditEntry["actor"], text: string) => void;
  toasts: ToastMsg[];
  toast: (msg: string, kind?: ToastMsg["kind"]) => void;
  dismissToast: (id: number) => void;
  scan: ScanState;
  runScan: () => void;
  analysis: Analysis;
  research: ResearchReport;
  language: LanguageAnalysis;
  settingsOpen: boolean;
  setSettingsOpen: (b: boolean) => void;
  savedAt: number | null;
  dictionary: string[];
  setDictionary: (d: string[]) => void;
  changes: ChangeRecord[];
  recordChange: (c: Omit<ChangeRecord, "id" | "at">) => void;
  newSession: () => void;
}

export interface ToastMsg { id: number; msg: string; kind: "ok" | "warn" | "err" }

// The thirteen scan passes of a unified SCRIPTA SCAN.
export const ENGINE_NAMES = [
  "Grammar", "Syntax", "Clarity", "Readability", "Originality", "AI Risk",
  "Authorship", "Citations", "References", "Style", "Repetition", "Fact-check", "Research",
];

export function timeAgo(ts: number): string {
  const d = Date.now() - ts;
  if (d < 8_000) return "just now";
  if (d < 60_000) return Math.floor(d / 1000) + "s ago";
  if (d < 3_600_000) return Math.floor(d / 60_000) + "m ago";
  if (d < 86_400_000) return Math.floor(d / 3_600_000) + "h ago";
  return Math.floor(d / 86_400_000) + "d ago";
}
