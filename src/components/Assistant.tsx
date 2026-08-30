import React, { useEffect, useRef, useState } from "react";
import type { AppCtx } from "../state";
import { ASSISTANT_GROUPS, runAction } from "../lib/assistant";
import { PanelHead, IcSpark, IcCopy, IcCheck, IcSend, IcShield } from "./ui";

interface Msg {
  id: number;
  role: "user" | "assistant";
  title?: string;
  body: string;
}

let mid = 1;

export default function AssistantPanel({ app }: { app: AppCtx }) {
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: 0, role: "assistant", title: "WriteOS Assistant · local model 3.1B",
      body: "I run on-device, so everything I produce is computed from your actual document. No round-trips, no training on your text.\n\nChoose an action on the left: I can summarise, generate an abstract, hunt unsupported claims, or draft peer-review comments from your live metrics. " + (app.online ? "Fact-checking is available while you stay online." : "You are offline, so fact-checking is paused, but every local action still works."),
    },
  ]);
  const [busy, setBusy] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  const fire = (id: string, label: string) => {
    if (busy) return;
    setBusy(label);
    setMessages((m) => [...m, { id: mid++, role: "user", body: label }]);
    setTimeout(() => {
      const raw = runAction(id, app.doc, app.analysis, app.online);
      // The default writing system never emits em dashes; colons carry the break.
      const res = { title: raw.title.replace(/ — /g, ": "), body: raw.body.replace(/ — /g, ": ") };
      setMessages((m) => [...m, { id: mid++, role: "assistant", title: res.title, body: res.body }]);
      setBusy(null);
      app.log("engine", "Assistant action: " + label);
    }, 420);
  };

  const send = () => {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    setBusy("thinking");
    setMessages((m) => [...m, { id: mid++, role: "user", body: text }]);
    setTimeout(() => {
      setMessages((m) => [...m, {
        id: mid++, role: "assistant", title: "Local assistant",
        body: "I answer through structured actions so every output is verifiable against your document. Based on what I can see right now:\n\n• Your document has " + app.analysis.issues.length + " open writing findings and a " + app.analysis.risk.probability + "% risk estimate.\n• Try “Unsupported claims” if you are prepping for review, or “Condense” if the draft is running long.\n• “Peer-review comments” reads oddly well on this draft.",
      }]);
      setBusy(null);
    }, 500);
  };

  const copyMsg = (m: Msg) => {
    navigator.clipboard?.writeText(m.body).catch(() => {});
    setCopiedId(m.id);
    setTimeout(() => setCopiedId(null), 1400);
  };

  return (
    <div className="flex h-full min-h-0">
      {/* actions */}
      <aside className="flex w-[280px] shrink-0 flex-col overflow-y-auto border-r border-ink-700 bg-ink-900/60 p-3.5">
        <p className="overline-label mb-2 px-1">Actions · all computed locally</p>
        {ASSISTANT_GROUPS.map((g) => (
          <div key={g.label} className="mb-4">
            <p className="px-1 pb-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-cyan-400/80">{g.label}</p>
            <div className="grid grid-cols-1 gap-1">
              {g.actions.map((a) => {
                const disabled = a.id === "factcheck" && !app.online;
                return (
                  <button key={a.id} onClick={() => fire(a.id, a.label)} disabled={busy !== null}
                    className={
                      "rounded-md border px-2.5 py-2 text-left text-[12.5px] transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 " +
                      (busy === a.label
                        ? "border-cyan-500/60 bg-cyan-900/50 text-cyan-300"
                        : disabled
                          ? "border-ink-700 bg-ink-850 text-mist-600"
                          : "border-ink-700 bg-ink-850 text-mist-300 hover:border-cyan-500/40 hover:bg-ink-800 hover:text-mist-100")
                    }>
                    {a.label}
                    {a.id === "factcheck" && !app.online && <span className="ml-1.5 font-mono text-[9px] uppercase text-amber-400">offline</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <div className="mt-auto rounded-md border border-ink-700 bg-ink-850 p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-mist-300"><IcShield size={12} className="text-mint-500" /> Provenance note</p>
          <p className="mt-1 text-[10.5px] leading-relaxed text-mist-500">
            Outputs are deterministic transforms of your text. Nothing leaves this device unless fact-checking is run online.
          </p>
        </div>
      </aside>

      {/* conversation */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="border-b border-ink-700 bg-ink-900/40 px-4 py-3">
          <PanelHead icon={<IcSpark size={14} />} title="Assistant console" right={
            <span className="chip text-cyan-300 border-cyan-500/30">{app.online ? "local + online tools" : "local tools only"}</span>
          } />
        </div>

        <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
          {messages.map((m) =>
            m.role === "user" ? (
              <div key={m.id} className="anim-fade flex justify-end">
                <p className="max-w-[75%] rounded-lg rounded-tr-sm border border-mint-600/30 bg-mint-900/50 px-3.5 py-2.5 text-[13px] text-mist-100">{m.body}</p>
              </div>
            ) : (
              <div key={m.id} className="anim-rise flex max-w-[88%] gap-2.5">
                <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-ink-600 bg-ink-800 text-cyan-400"><IcSpark size={14} /></span>
                <div className="min-w-0 flex-1 rounded-lg rounded-tl-sm border border-ink-700 bg-ink-850 p-3.5">
                  {m.title && <p className="mb-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-cyan-400">{m.title}</p>}
                  <p className="whitespace-pre-line text-[13px] leading-relaxed text-mist-200">{m.body}</p>
                  <button onClick={() => copyMsg(m)} className="mt-2.5 inline-flex items-center gap-1.5 rounded border border-ink-600 px-2 py-1 text-[10.5px] text-mist-400 transition-colors hover:border-cyan-500/50 hover:text-cyan-300">
                    {copiedId === m.id ? <IcCheck size={11} /> : <IcCopy size={11} />} {copiedId === m.id ? "Copied" : "Copy result"}
                  </button>
                </div>
              </div>
            ),
          )}
          {busy && (
            <div className="flex items-center gap-2.5">
              <span className="mt-1 flex h-7 w-7 items-center justify-center rounded-md border border-ink-600 bg-ink-800 text-cyan-400"><IcSpark size={14} /></span>
              <div className="flex gap-1 rounded-lg border border-ink-700 bg-ink-850 px-3.5 py-3">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-1.5 w-1.5 rounded-full bg-cyan-400" style={{ animation: "tickblink 1s infinite", animationDelay: i * 0.18 + "s" }} />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-ink-700 p-3">
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Ask for a recommendation — the assistant routes you to the right action…"
              className="input-dark flex-1"
            />
            <button onClick={send} disabled={!input.trim() || busy !== null} className="btn-primary disabled:opacity-50">
              <IcSend size={13} /> Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
