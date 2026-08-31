import React, { useEffect, useMemo, useState } from "react";

type Dialect = "british" | "american";

const PAIRS: [string, string][] = [
  ["organisation", "organization"],
  ["analyse", "analyze"],
  ["colour", "color"],
  ["centre", "center"],
  ["behaviour", "behavior"],
  ["programme", "program"],
];

// Sentence with slots; slot index maps into PAIRS.
const SENTENCE: (string | number)[] = [
  "The ", 0, " will ", 1, " the ", 2, " and ", 4, " of every ", 5, " on the register.",
];

function Specimen({ dialect }: { dialect: Dialect }) {
  const col = dialect === "british" ? 0 : 1;
  return (
    <p className="font-serif text-[15px] leading-[1.9] text-mist-300">
      {SENTENCE.map((part, i) =>
        typeof part === "string" ? (
          <span key={i}>{part}</span>
        ) : (
          <mark
            key={i}
            className="mx-0.5 rounded-sm bg-mint-900/70 px-1 py-0.5 font-medium text-mint-300 transition-colors duration-300"
            style={{ textDecoration: "underline", textDecorationStyle: "wavy", textDecorationColor: "rgba(52,201,134,0.5)", textUnderlineOffset: 4 }}
          >
            {PAIRS[part][col]}
          </mark>
        ),
      )}
      <span className="ml-1 inline-block h-[1.1em] w-[2px] translate-y-[3px] bg-mint-400" style={{ animation: "caret-blink 1.1s steps(1) infinite" }} />
    </p>
  );
}

function ProofRing() {
  return (
    <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 opacity-40">
      <svg viewBox="0 0 200 200" className="h-full w-full" style={{ animation: "spin-slow 40s linear infinite" }}>
        <circle cx="100" cy="100" r="86" fill="none" stroke="rgba(52,201,134,0.28)" strokeWidth="1" strokeDasharray="4 9" style={{ animation: "ring-dash 12s linear infinite" }} />
        <circle cx="100" cy="100" r="64" fill="none" stroke="rgba(66,184,214,0.22)" strokeWidth="1" strokeDasharray="2 7" />
        <circle cx="100" cy="100" r="40" fill="none" stroke="rgba(229,166,60,0.18)" strokeWidth="1" strokeDasharray="3 8" />
      </svg>
    </div>
  );
}

export default function SessionGate({ onBegin }: { onBegin: (d: Dialect) => void }) {
  const [dialect, setDialect] = useState<Dialect>("british");
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Enter" && !starting) begin();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [starting, dialect]);

  const begin = () => {
    if (starting) return;
    setStarting(true);
    setTimeout(() => onBegin(dialect), 420);
  };

  const cards = useMemo(
    () =>
      [
        { id: "british" as Dialect, title: "British English", tag: "en-GB", sample: "organisation · analyse · colour" },
        { id: "american" as Dialect, title: "American English", tag: "en-US", sample: "organization · analyze · color" },
      ],
    [],
  );

  return (
    <div className="relative flex min-h-full items-center justify-center overflow-hidden px-4 py-10">
      <ProofRing />

      <div className="relative z-10 grid w-full max-w-4xl gap-10 lg:grid-cols-[1.1fr_1fr]" style={{ animation: "drift-up .6s cubic-bezier(.22,.9,.3,1) both" }}>
        {/* ------------------------------ left: the manuscript ------------------------------ */}
        <div className="flex flex-col justify-center">
          <p className="overline-label mb-3">A new writing session</p>
          <h1 className="font-display text-[56px] font-bold leading-[0.95] tracking-tight text-mist-100 sm:text-[68px]">
            SCRIPT<span className="text-mint-400">A</span>
          </h1>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-mist-400">
            Writing intelligence, originality &amp; authorship. Before you begin, choose the
            English your document is written in — it sets the dictionary, spelling rules,
            grammar checks and rewrite behaviour for the whole session.
          </p>

          <div className="paper-sheet mt-8 rounded-lg border border-ink-600 px-6 py-5 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.85)]">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-paperink/50">Live specimen · {dialect === "british" ? "en-GB" : "en-US"}</span>
              <span className="led text-mint-500" />
            </div>
            <div style={{ color: "var(--color-paperink)" }}>
              <Specimen dialect={dialect} />
            </div>
            <p className="mt-3 border-t border-dashed border-paperink/20 pt-2.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-paperink/50">
              6 variant words detected · both spellings are correct, only one is yours
            </p>
          </div>
        </div>

        {/* ------------------------------ right: the choice ------------------------------ */}
        <div className="flex flex-col justify-center">
          <p className="overline-label mb-3">01 · Choose your English</p>
          <div className="space-y-3">
            {cards.map((c) => {
              const active = dialect === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setDialect(c.id)}
                  className={
                    "group w-full rounded-lg border p-5 text-left transition-all duration-200 " +
                    (active
                      ? "border-mint-500/70 bg-mint-900/40 shadow-[0_0_32px_-10px_rgba(52,201,134,0.55)]"
                      : "border-ink-600 bg-ink-850/70 hover:border-ink-500 hover:bg-ink-800/70")
                  }
                >
                  <div className="flex items-center justify-between">
                    <span className={"font-display text-[19px] font-semibold " + (active ? "text-mint-300" : "text-mist-100")}>{c.title}</span>
                    <span
                      className={
                        "flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors " +
                        (active ? "border-mint-400 bg-mint-400" : "border-ink-500 bg-transparent")
                      }
                    >
                      {active && <span className="h-1.5 w-1.5 rounded-full bg-ink-950" />}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] tracking-wide text-mist-500">
                    <span className="mr-2 rounded-sm border border-ink-600 bg-ink-800 px-1.5 py-0.5 text-[9.5px] uppercase text-mist-400">{c.tag}</span>
                    {c.sample}
                  </p>
                </button>
              );
            })}
          </div>

          <button
            onClick={begin}
            disabled={starting}
            className="btn-primary mt-6 w-full justify-center py-3.5 text-[15px] disabled:opacity-70"
          >
            {starting ? "Preparing your session…" : "Begin writing in " + (dialect === "british" ? "British" : "American") + " English"}
          </button>

          <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-mist-600">
            You can change this at any time in Settings without losing your document
          </p>
        </div>
      </div>
    </div>
  );
}
