import type { Analysis } from "./lib/analysis";
import type { ResearchReport } from "./lib/research";
import type { Toast } from "./components/ui";

export type ModuleId =
  | "dashboard" | "editor" | "risk" | "originality"
  | "research" | "paraphrase" | "assistant";

export interface Version {
  id: number;
  label: string;
  at: number;
  words: number;
  text: string;
}

export interface AuditEntry {
  at: number;
  actor: "user" | "engine" | "system";
  text: string;
}

export interface ScanState {
  running: boolean;
  step: number; // 0..6
  lastRun: number | null;
}

export const ENGINE_NAMES = [
  "Writing Intelligence",
  "AI Risk Analysis",
  "Plagiarism Intelligence",
  "Research Intelligence",
  "Natural Human Writing",
  "Assistant Index",
];

export interface Settings {
  threshold: number;       // originality flag threshold (%)
  dialect: "british" | "american";
  showCI: boolean;         // show confidence intervals on risk panel
}

export interface AppCtx {
  doc: string;
  setDoc: (next: string, audit?: string) => void;
  title: string;
  setTitle: (t: string) => void;
  module: ModuleId;
  nav: (m: ModuleId) => void;
  online: boolean;
  setOnline: (v: boolean) => void;
  settings: Settings;
  setSettings: (s: Settings) => void;
  versions: Version[];
  snapshot: (label: string) => void;
  restore: (v: Version) => void;
  audit: AuditEntry[];
  log: (actor: AuditEntry["actor"], text: string) => void;
  toasts: Toast[];
  toast: (msg: string, kind?: Toast["kind"]) => void;
  dismissToast: (id: number) => void;
  scan: ScanState;
  runScan: () => void;
  analysis: Analysis;
  research: ResearchReport;
  settingsOpen: boolean;
  setSettingsOpen: (v: boolean) => void;
}

export function timeAgo(ts: number): string {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 5) return "just now";
  if (s < 60) return s + "s ago";
  const m = Math.floor(s / 60);
  if (m < 60) return m + "m ago";
  const h = Math.floor(m / 60);
  if (h < 24) return h + "h ago";
  return Math.floor(h / 24) + "d ago";
}
