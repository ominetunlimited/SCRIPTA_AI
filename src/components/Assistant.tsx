import React, { useEffect, useRef, useState } from "react";
import type { AppCtx } from "../state";
import { ASSISTANT_GROUPS, runAction } from "../lib/assistant";
import { AI_PROVIDER_META, callAIProvider, isLiveAIReady } from "../lib/aiGateway";
import { PanelHead, IcSpark, IcCopy, IcCheck, IcSend, IcShield, IcPlus } from "./ui";

interface Msg {
  id: number;
  role: "user" | "assistant";
  title?: string;
  body: string;
  live?: boolean;
}

let mid = 1;

export default function AssistantPanel({ app }: { app: AppCtx }) {
  const liveReady = isLiveAIReady(app.aiConfig, app.online);
  const providerLabel = AI_PROVIDER_META[app.aiConfig.provider].label;

  const [messages, setMessages] = useState<Msg[]>([
    {
      id: 0,
      role: "assistant",
      title: liveReady ? `SCRIPTA Assistant · ${providerLabel}` : "SCRIPTA Assistant · on-device engines",
      body: liveReady
        ? `Connected to ${providerLabel} (${app.aiConfig.model}). Free-form prompts use your configured provider with your active document as context, while the action buttons on the left run deterministically on-device unless you toggle Live AI.`
        : "I run on-device by default, so everything computed from your document stays private. Pick an action on the left to summarise, draft an abstract, hunt unsupported claims, or generate peer-review comments.\n\nWant full generative ChatGPT / Gemini / Claude / Ollama writing? Open Settings → AI Provider Gateway to plug in your own key.",
    },
  ]);
  const [useLiveForActions, setUseLiveForActions] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  const systemPrompt =
    "You are SCRIPTA, an expert academic and editorial writing assistant. " +
    `Respond in ${app.settings.dialect === "british" ? "British" : "American"} English. ` +
    "Write clearly with zero fluff, preserve citations and numbers verbatim, and avoid generic AI clichés.";

  const fire = async (id: string, label: string) => {
    if (busy) return;
    setBusy(label);
    setMessages((m) => [...m, { id: mid++, role: "user", body: label }]);

    if (liveReady && useLiveForActions) {
      try {
        const ai = await callAIProvider(
          app.aiConfig,
          systemPrompt,
          `Task: ${label}\n\nDocument (${app.title}):\n${app.doc.slice(0, 12000)}`,
        );
        setMessages((m) => [
          ...m,
          { id: mid++, role: "assistant", title: `${providerLabel} · ${ai.model}`, body: ai.text, live: true },
        ]);
        app.log("engine", `Live AI action (${label}) via ${providerLabel}`);
      } catch (err) {
        const fallback = runAction(id, app.doc, app.analysis, app.online);
        setMessages((m) => [
          ...m,
          {
            id: mid++,
            role: "assistant",
            title: "Fallback (on-device) · live call failed",
            body: `Provider error: ${err instanceof Error ? err.message : "Unknown error"}\n\n${fallback.body}`,
          },
        ]);
      }
      setBusy(null);
      return;
    }

    setTimeout(() => {
      const raw = runAction(id, app.doc, app.analysis, app.online);
      const res = { title: raw.title.replace(/ — /g, ": "), body: raw.body.replace(/ — /g, ": ") };
      setMessages((m) => [...m, { id: mid++, role: "assistant", title: res.title, body: res.body }]);
      setBusy(null);
      app.log("engine", "Assistant action: " + label);
    }, 320);
  };

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    setBusy("thinking");
    setMessages((m) => [...m, { id: mid++, role: "user", body: text }]);

    if (liveReady) {
      try {
        const ai = await callAIProvider(
          app.aiConfig,
          systemPrompt,
          `Active document title: ${app.title}\nDocument excerpt:\n${app.doc.slice(0, 10000)}\n\nUser request:\n${text}`,
        );
        setMessages((m) => [
          ...m,
          { id: mid++, role: "assistant", title: `${providerLabel} · ${ai.model}`, body: ai.text, live: true },
        ]);
        app.log("engine", `Assistant prompt via ${providerLabel}`);
      } catch (err) {
        setMessages((m) => [
          ...m,
          {
            id: mid++,
            role: "assistant",
            title: "AI Provider Error",
            body: `${err instanceof Error ? err.message : "Request failed."}\n\nVerify your API key, model ID, and CORS/network access in Settings → AI Provider Gateway.`,
          },
        ]);
      }
      setBusy(null);
      return;
    }

    setTimeout(() => {
      setMessages((m) => [
        ...m,
        {
          id: mid++,
          role: "assistant",
          title: "On-device assistant (configure BYO key for free-form chat)",
          body:
            `Here is a live diagnostic snapshot for “${app.title}”:\n\n` +
            `• Health score: ${app.analysis.scores.document}/100 (${app.analysis.words} words, ${app.analysis.issues.length} open findings)\n` +
            `• AI risk estimate: ${app.analysis.risk.probability}% (90% CI ${app.analysis.risk.lo}–${app.analysis.risk.hi}%)\n` +
            `• Originality similarity: ${app.analysis.similarity.score}%\n` +
            `• Citations: ${app.research.refs.length} parsed, ${app.research.issueCount} issues\n\n` +
            "Use the structured actions on the left for instant offline analysis, or open Settings → AI Provider Gateway to connect OpenAI, Gemini, Anthropic Claude, or local Ollama for full generative drafting.",
        },
      ]);
      setBusy(null);
    }, 380);
  };

  const copyMsg = (m: Msg) => {
    navigator.clipboard?.writeText(m.body).catch(() => {});
    setCopiedId(m.id);
    setTimeout(() => setCopiedId(null), 1400);
  };

  const appendMsg = (m: Msg) => {
    app.setDoc(app.doc.trimEnd() + "\n\n" + m.body, "Inserted Assistant output into document");
    app.toast("Appended to document");
  };

  return (
    <div className="flex h-full min-h-0 flex-col md:flex-row">
      {/* actions */}
      <aside className="flex w-full shrink-0 flex-col overflow-y-auto border-b border-ink-700 bg-ink-900/60 p-3.5 md:w-[280px] md:border-b-0 md:border-r">
        <div className="mb-3 flex items-center justify-between px-1">
          <p className="overline-label">Actions</p>
          {liveReady ? (
            <label className="flex cursor-pointer items-center gap-1.5 font-mono text-[9.5px] text-mint-300">
              <input type="checkbox" checked={useLiveForActions} onChange={(e) => setUseLiveForActions(e.target.checked)} className="accent-[#34c986]" />
              use live AI
            </label>
          ) : (
            <button onClick={() => app.setSettingsOpen(true)} className="font-mono text-[9.5px] uppercase tracking-wider text-cyan-400 hover:underline">
              + connect AI key
            </button>
          )}
        </div>

        {ASSISTANT_GROUPS.map((g) => (
          <div key={g.label} className="mb-4">
            <p className="px-1 pb-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-cyan-400/80">{g.label}</p>
            <div className="grid grid-cols-2 gap-1 md:grid-cols-1">
              {g.actions.map((a) => {
                const disabled = a.id === "factcheck" && !app.online;
                return (
                  <button key={a.id} onClick={() => fire(a.id, a.label)} disabled={busy !== null}
                    className={
                      "rounded-md border px-2.5 py-2 text-left text-[12px] transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 " +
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
        <div className="mt-auto hidden rounded-md border border-ink-700 bg-ink-850 p-3 md:block">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-mist-300"><IcShield size={12} className="text-mint-500" /> Privacy posture</p>
          <p className="mt-1 text-[10.5px] leading-relaxed text-mist-500">
            {liveReady
              ? `Live prompts go directly from your browser to ${providerLabel} using your own key.`
              : "100% on-device. Nothing leaves this browser unless you configure an AI provider in Settings."}
          </p>
        </div>
      </aside>

      {/* conversation */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="border-b border-ink-700 bg-ink-900/40 px-4 py-3">
          <PanelHead icon={<IcSpark size={14} />} title="AI writing &amp; review console" right={
            <span className={"chip " + (liveReady ? "border-mint-600/40 text-mint-300" : "border-cyan-500/30 text-cyan-300")}>
              {liveReady ? `${providerLabel} live` : "on-device engines"}
            </span>
          } />
        </div>

        <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
          {messages.map((m) =>
            m.role === "user" ? (
              <div key={m.id} className="anim-fade flex justify-end">
                <p className="max-w-[75%] rounded-lg rounded-tr-sm border border-mint-600/30 bg-mint-900/50 px-3.5 py-2.5 text-[13px] text-mist-100">{m.body}</p>
              </div>
            ) : (
              <div key={m.id} className="anim-rise flex max-w-[90%] gap-2.5">
                <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-ink-600 bg-ink-800 text-cyan-400"><IcSpark size={14} /></span>
                <div className="min-w-0 flex-1 rounded-lg rounded-tl-sm border border-ink-700 bg-ink-850 p-3.5">
                  {m.title && <p className="mb-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-cyan-400">{m.title}</p>}
                  <p className="whitespace-pre-line text-[13px] leading-relaxed text-mist-200">{m.body}</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button onClick={() => copyMsg(m)} className="inline-flex items-center gap-1.5 rounded border border-ink-600 px-2 py-1 text-[10.5px] text-mist-400 transition-colors hover:border-cyan-500/50 hover:text-cyan-300">
                      {copiedId === m.id ? <IcCheck size={11} /> : <IcCopy size={11} />} {copiedId === m.id ? "Copied" : "Copy result"}
                    </button>
                    {m.id > 0 && (
                      <button onClick={() => appendMsg(m)} className="inline-flex items-center gap-1.5 rounded border border-ink-600 px-2 py-1 text-[10.5px] text-mist-400 transition-colors hover:border-mint-600/50 hover:text-mint-300">
                        <IcPlus size={11} /> Append to doc
                      </button>
                    )}
                  </div>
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
              placeholder={liveReady ? `Ask ${providerLabel} anything about your draft…` : "Type a prompt (configure an AI provider in Settings for generative responses)…"}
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
