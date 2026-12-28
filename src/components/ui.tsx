import React, { useEffect, useRef, useState } from "react";

// --------------------------------- icons ----------------------------------

type IconProps = { size?: number; className?: string; strokeWidth?: number };
const base = (p: IconProps) => ({
  width: p.size ?? 16, height: p.size ?? 16, viewBox: "0 0 24 24", fill: "none",
  stroke: "currentColor", strokeWidth: p.strokeWidth ?? 1.8,
  strokeLinecap: "round" as const, strokeLinejoin: "round" as const,
  className: p.className,
});

export const IcDashboard = (p: IconProps) => (
  <svg {...base(p)}><rect x="3" y="3" width="8" height="10" rx="1.5" /><rect x="13" y="3" width="8" height="6" rx="1.5" /><rect x="13" y="11" width="8" height="10" rx="1.5" /><rect x="3" y="15" width="8" height="6" rx="1.5" /></svg>
);
export const IcPen = (p: IconProps) => (
  <svg {...base(p)}><path d="M14.5 4.5l5 5L8 21H3v-5L14.5 4.5z" /><path d="M12.5 6.5l5 5" /></svg>
);
export const IcShield = (p: IconProps) => (
  <svg {...base(p)}><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6l7-3z" /><path d="M9 12l2 2 4-4.5" /></svg>
);
export const IcRadar = (p: IconProps) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4.5" /><path d="M12 12l6.5-6.5" /><circle cx="12" cy="12" r="0.5" fill="currentColor" /></svg>
);
export const IcBook = (p: IconProps) => (
  <svg {...base(p)}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15z" /><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20" /><path d="M9 8h7M9 12h5" /></svg>
);
export const IcShuffle = (p: IconProps) => (
  <svg {...base(p)}><path d="M3 7h4l10 10h4" /><path d="M3 17h4l2.5-2.5M14 9.5L17 7h4" /><path d="M18 4l3 3-3 3M18 14l3 3-3 3" /></svg>
);
export const IcSpark = (p: IconProps) => (
  <svg {...base(p)}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" /><path d="M19 15l.9 2.6L22.5 18.5l-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9L19 15z" /></svg>
);
export const IcGear = (p: IconProps) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="3.2" /><path d="M12 2.8l1.2 2.6 2.8-.6 1 2.7 2.8.7-.6 2.8 2 2-2 2 .6 2.8-2.8.7-1 2.7-2.8-.6L12 21.2l-1.2-2.6-2.8.6-1-2.7-2.8-.7.6-2.8-2-2 2-2-.6-2.8 2.8-.7 1-2.7 2.8.6L12 2.8z" /></svg>
);
export const IcDownload = (p: IconProps) => (
  <svg {...base(p)}><path d="M12 4v11M7.5 11l4.5 4.5L16.5 11" /><path d="M4 19h16" /></svg>
);
export const IcWifi = (p: IconProps) => (
  <svg {...base(p)}><path d="M4 9.5a12 12 0 0 1 16 0M6.8 12.8a8 8 0 0 1 10.4 0M9.6 16a4 4 0 0 1 4.8 0" /><circle cx="12" cy="19" r="1" fill="currentColor" /></svg>
);
export const IcWifiOff = (p: IconProps) => (
  <svg {...base(p)}><path d="M4 9.5a12 12 0 0 1 6.4-3.2M14 6.5a12 12 0 0 1 6 3M6.8 12.8a8 8 0 0 1 4-2M13.5 11a8 8 0 0 1 3.7 1.8M9.6 16a4 4 0 0 1 4.8 0" /><circle cx="12" cy="19" r="1" fill="currentColor" /><path d="M3 3l18 18" /></svg>
);
export const IcCheck = (p: IconProps) => (<svg {...base(p)}><path d="M4.5 12.5l5 5L19.5 7" /></svg>);
export const IcAlert = (p: IconProps) => (<svg {...base(p)}><path d="M12 3.5L22 20H2L12 3.5z" /><path d="M12 10v4.5" /><circle cx="12" cy="17.2" r="0.4" fill="currentColor" /></svg>);
export const IcInfo = (p: IconProps) => (<svg {...base(p)}><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><circle cx="12" cy="8" r="0.5" fill="currentColor" /></svg>);
export const IcX = (p: IconProps) => (<svg {...base(p)}><path d="M6 6l12 12M18 6L6 18" /></svg>);
export const IcCopy = (p: IconProps) => (<svg {...base(p)}><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></svg>);
export const IcRestore = (p: IconProps) => (<svg {...base(p)}><path d="M4 10a8 8 0 1 1 2 5.5" /><path d="M4 4v6h6" /></svg>);
export const IcChevron = (p: IconProps) => (<svg {...base(p)}><path d="M6 9l6 6 6-6" /></svg>);
export const IcSend = (p: IconProps) => (<svg {...base(p)}><path d="M21 3L10.5 13.5M21 3l-7 18-3.5-7.5L3 10l18-7z" /></svg>);
export const IcClock = (p: IconProps) => (<svg {...base(p)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></svg>);
export const IcFile = (p: IconProps) => (<svg {...base(p)}><path d="M6 3h8l4 4v14H6V3z" /><path d="M14 3v4h4" /><path d="M9 12h6M9 16h6" /></svg>);
export const IcZap = (p: IconProps) => (<svg {...base(p)}><path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" /></svg>);
export const IcMenu = (p: IconProps) => (<svg {...base(p)}><path d="M4 7h16M4 12h16M4 17h16" /></svg>);
export const IcUpload = (p: IconProps) => (<svg {...base(p)}><path d="M12 16V4m0 0L7 9m5-5l5 5" /><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /></svg>);
export const IcSearch = (p: IconProps) => (<svg {...base(p)}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>);
export const IcAlign = (p: IconProps) => (<svg {...base(p)}><path d="M4 6h16M4 12h10M4 18h13" /></svg>);
export const IcGlobe = (p: IconProps) => (<svg {...base(p)}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.8 2.6 4 5.7 4 9s-1.2 6.4-4 9c-2.8-2.6-4-5.7-4-9s1.2-6.4 4-9z" /></svg>);
export const IcLayers = (p: IconProps) => (<svg {...base(p)}><path d="M12 3l9 5-9 5-9-5 9-5z" /><path d="M3 13l9 5 9-5" /><path d="M3 17.5l9 5 9-5" strokeOpacity="0.45" /></svg>);
export const IcPlus = (p: IconProps) => (<svg {...base(p)}><path d="M12 5v14M5 12h14" /></svg>);
export const IcFolder = (p: IconProps) => (<svg {...base(p)}><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" /></svg>);
export const IcLogo = (p: IconProps) => (
  <svg width={p.size ?? 26} height={p.size ?? 26} viewBox="0 0 32 32" className={p.className}>
    <rect width="32" height="32" rx="5" fill="#1d1c1a" />
    <rect x="0.5" y="0.5" width="31" height="31" rx="4.5" stroke="#35322d" strokeWidth="1" fill="none" />
    <path d="M8 21.5c2.2 1.4 4.6 1.6 6.2.4 1.4-1 1.2-2.4-.4-3.2-1.2-.6-3.4-1-3.8-2.6-.4-1.6 1.2-2.8 3.4-3.2 1.6-.3 3.2-.1 4.6.6" stroke="#79C9A1" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M8 10.5h16" stroke="#4b4741" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export function EmptyDoc({ onOpenEditor, title, sub }: { onOpenEditor?: () => void; title?: string; sub?: string }) {
  return (
    <div className="panel flex flex-col items-center gap-3 px-6 py-20 text-center">
      <p className="font-display text-[18px] font-semibold text-mist-100">{title ?? "No document loaded"}</p>
      <p className="max-w-md text-[12.5px] leading-relaxed text-mist-500">
        {sub ?? "Every figure on this panel is computed from the text you supply. Write, paste or import a document and the analysis will run on it."}
      </p>
      {onOpenEditor && (
        <button className="btn-primary" onClick={onOpenEditor}><IcPen size={13} /> Open editor</button>
      )}
    </div>
  );
}

// -------------------------------- gauge ----------------------------------

export function Gauge({ value, size = 92, stroke = 7, color, track = "#282622", children, }: {
  value: number; size?: number; stroke?: number; color: string; track?: string;
  children?: React.ReactNode; glow?: boolean;
}) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setV(Math.max(0, Math.min(100, value))), 40);
    return () => clearTimeout(t);
  }, [value]);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeLinecap="round" strokeDasharray={c}
          strokeDashoffset={c * (1 - v / 100)}
          style={{ transition: "stroke-dashoffset .7s cubic-bezier(.22,.9,.3,1), stroke .3s" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

// --------------------------------- meter ----------------------------------

export function Meter({ value, color, className = "" }: { value: number; color: string; className?: string }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setV(Math.max(0, Math.min(100, value))), 40);
    return () => clearTimeout(t);
  }, [value]);
  return (
    <div className={"h-1.5 w-full overflow-hidden rounded-full bg-ink-700 " + className}>
      <div className="h-full rounded-full" style={{ width: v + "%", background: color, transition: "width .8s cubic-bezier(.22,.9,.3,1), background .4s" }} />
    </div>
  );
}

// -------------------------------- count-up ---------------------------------

export function useCountUp(target: number, dur = 850): number {
  const [v, setV] = useState(0);
  const fromRef = useRef(0);
  useEffect(() => {
    const from = fromRef.current;
    if (from === target) { setV(target); return; }
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      setV(Math.round(from + (target - from) * e));
      if (p < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); fromRef.current = target; };
  }, [target, dur]);
  return v;
}

// ------------------------------ small pieces -------------------------------

export function PanelHead({ icon, title, right }: { icon?: React.ReactNode; title: string; right?: React.ReactNode }) {
  return (
    <div className="panel-head">
      <div className="flex items-center gap-2 min-w-0">
        {icon && <span className="text-mint-500">{icon}</span>}
        <h3 className="font-display text-[13px] font-semibold tracking-wide text-mist-100 truncate">{title}</h3>
      </div>
      {right}
    </div>
  );
}

export function SevDot({ sev }: { sev: "high" | "medium" | "low" }) {
  const c = sev === "high" ? "bg-coral-400" : sev === "medium" ? "bg-amber-400" : "bg-mist-500";
  return <span className={"inline-block h-1.5 w-1.5 rounded-full " + c} />;
}

export function Bar({ data, color = "#55b388", height = 44 }: { data: number[]; color?: string; height?: number }) {
  const max = Math.max(1, ...data);
  return (
    <div className="flex items-end gap-[3px]" style={{ height }}>
      {data.map((d, i) => (
        <div key={i} className="flex-1 min-w-[3px] rounded-t-[2px] transition-all duration-500"
          style={{ height: Math.max(8, (d / max) * 100) + "%", background: color, opacity: 0.35 + 0.65 * (d / max) }} />
      ))}
    </div>
  );
}

// --------------------------------- toasts ----------------------------------

export interface Toast { id: number; msg: string; kind: "ok" | "warn" | "err" }

export function ToastHost({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id: number) => void }) {
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[90] flex w-72 flex-col gap-2">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} dismiss={dismiss} />
      ))}
    </div>
  );
}

function ToastItem({ toast, dismiss }: { toast: Toast; dismiss: (id: number) => void }) {
  const ref = useRef<number | undefined>(undefined);
  useEffect(() => {
    ref.current = window.setTimeout(() => dismiss(toast.id), 3400);
    return () => clearTimeout(ref.current);
  }, [toast.id, dismiss]);
  const color = toast.kind === "ok" ? "border-mint-600/60 text-mint-300" : toast.kind === "warn" ? "border-amber-500/60 text-amber-300" : "border-coral-500/60 text-coral-300";
  const Icon = toast.kind === "ok" ? IcCheck : toast.kind === "warn" ? IcAlert : IcX;
  return (
    <div className={"anim-toast pointer-events-auto flex items-center gap-2.5 rounded-md border bg-ink-800/95 px-3 py-2.5 shadow-xl backdrop-blur " + color}>
      <Icon size={14} />
      <p className="flex-1 text-[12.5px] leading-snug text-mist-100">{toast.msg}</p>
      <button onClick={() => dismiss(toast.id)} className="text-mist-500 hover:text-mist-200"><IcX size={12} /></button>
    </div>
  );
}

// ------------------------------- count-up ----------------------------------

export function Num({ value, decimals = 0, suffix = "" }: { value: number; decimals?: number; suffix?: string }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const from = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 700);
      const e = 1 - Math.pow(1 - k, 3);
      setV(from + (value - from) * e);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{v.toFixed(decimals)}{suffix}</>;
}
