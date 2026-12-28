import React, { useMemo, useState } from "react";
import type { AppCtx } from "../state";
import { computeFingerprint, compareWith, styleShifts, SEED_PROFILES, DIMENSION_LABELS, type Profile } from "../lib/fingerprint";
import { Gauge, Meter, PanelHead, IcShield, IcZap, IcAlert, IcCheck, EmptyDoc } from "./ui";

const fmt = (v: number) => (v >= 10 ? v.toFixed(0) : v.toFixed(2));

export default function FingerprintPanel({ app }: { app: AppCtx }) {
  const [profiles, setProfiles] = useState<Profile[]>(SEED_PROFILES);
  const [selectedId, setSelectedId] = useState("academic");

  const docVector = useMemo(() => computeFingerprint(app.doc), [app.doc]);
  const shifts = useMemo(() => styleShifts(app.doc), [app.doc]);
  const selected = profiles.find((p) => p.id === selectedId) ?? profiles[0];
  const { pct, deltas } = useMemo(() => compareWith(docVector, selected), [docVector, selected]);

  const train = () => {
    setProfiles((ps) => ps.map((p) =>
      p.id === selectedId
        ? { ...p, vector: docVector, custom: true, builtFrom: "current document", samples: p.samples + 1 }
        : p,
    ));
    app.log("user", "Fingerprint profile “" + selected.label + "” trained on the current document");
    app.toast("“" + selected.label + "” profile now reflects this document");
  };

  const consistencyColor = pct >= 80 ? "#55b388" : pct >= 62 ? "#b08a4a" : "#c45a4e";

  if (app.analysis.words === 0) {
    return (
      <div className="mx-auto max-w-[1200px] space-y-4 p-4 lg:p-5">
        <div>
          <p className="overline-label">Authorship</p>
          <h1 className="font-display text-[24px] font-bold tracking-tight text-mist-100">Writing fingerprint</h1>
        </div>
        <EmptyDoc onOpenEditor={() => app.nav("editor")} sub="Your stylometric fingerprint is built from your document. Write, paste or import a document to compare it against the reference profiles." />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] space-y-4 p-4 lg:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="overline-label">Authorship engine</p>
          <h1 className="font-display text-[24px] font-bold tracking-tight text-mist-100">Writing fingerprint</h1>
          <p className="mt-0.5 max-w-2xl text-[12.5px] text-mist-500">
            A private stylometric profile of how you write. Consistency scores measure stylistic distance only. They never claim forensic proof of authorship.
          </p>
        </div>
        <span className="chip border-mint-600/40 text-mint-300"><IcShield size={11} /> private by default · stored on this device</span>
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* profiles */}
        <div className="col-span-12 lg:col-span-4">
          <div className="panel h-full">
            <PanelHead title="Voice profiles" right={<span className="chip">{profiles.length}</span>} />
            <ul className="space-y-2 p-3">
              {profiles.map((p) => {
                const active = p.id === selectedId;
                return (
                  <li key={p.id}>
                    <button
                      onClick={() => { setSelectedId(p.id); app.log("user", "Fingerprint profile selected: " + p.label); }}
                      className={
                        "w-full rounded-md border p-3 text-left transition-all duration-150 " +
                        (active
                          ? "border-mint-600/70 bg-mint-900/50"
                          : "border-ink-700 bg-ink-850 hover:border-ink-500 hover:bg-ink-800")
                      }
                    >
                      <div className="flex items-center justify-between">
                        <p className={"text-[13px] font-semibold " + (active ? "text-mint-300" : "text-mist-200")}>{p.label}</p>
                        {p.custom
                          ? <span className="rounded-full bg-mint-900 px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-wider text-mint-300">trained · yours</span>
                          : <span className="rounded-full bg-ink-700 px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-wider text-mist-400">seed profile</span>}
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-mist-500">{p.description}</p>
                      <p className="mt-1.5 font-mono text-[9px] uppercase tracking-wider text-mist-600">
                        {p.samples} samples · built from {p.builtFrom}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-ink-700 p-3">
              <button onClick={train} className="btn-primary w-full justify-center">
                <IcZap size={13} /> Train “{selected.label}” on this document
              </button>
              <p className="mt-2 text-center text-[10px] text-mist-600">
                The profile vector stays in this browser session. Nothing is uploaded.
              </p>
            </div>
          </div>
        </div>

        {/* consistency */}
        <div className="col-span-12 lg:col-span-8">
          <div className="grid gap-4 md:grid-cols-5">
            <div className="panel md:col-span-2">
              <PanelHead title="Profile consistency" />
              <div className="flex flex-col items-center p-5">
                <Gauge value={pct} size={150} stroke={11} color={consistencyColor}>
                  <span className="font-display text-[34px] font-bold text-mist-100">{pct}%</span>
                  <span className="font-mono text-[8.5px] uppercase tracking-wider text-mist-500">consistency</span>
                </Gauge>
                <p className="mt-3 text-center text-[11px] leading-relaxed text-mist-500">
                  {pct >= 80
                    ? "This document reads close to your " + selected.label.toLowerCase() + " fingerprint."
                    : pct >= 62
                      ? "Partial alignment. Some dimensions drift from the " + selected.label.toLowerCase() + " profile."
                      : "Stylistically far from the " + selected.label.toLowerCase() + " profile. Different register, ghostwriting, or heavy editing are all possible explanations."}
                </p>
              </div>
            </div>

            <div className="panel md:col-span-3">
              <PanelHead title="Dimension deltas" right={<span className="chip">document vs profile</span>} />
              <ul className="space-y-2.5 p-4">
                {deltas.slice(0, 6).map((d) => {
                  const max = Math.max(d.doc, d.profile, 0.001);
                  return (
                    <li key={d.key}>
                      <div className="mb-1 flex items-baseline justify-between text-[11px]">
                        <span className="text-mist-300">{DIMENSION_LABELS[d.key]}</span>
                        <span className="font-mono text-[9.5px] text-mist-500">
                          doc <span className="text-mint-400">{fmt(d.doc)}</span> · profile <span className="text-cyan-400">{fmt(d.profile)}</span>
                        </span>
                      </div>
                      <div className="relative">
                        <Meter value={(d.profile / max) * 100} color="#7ab8c8" />
                        <div className="mt-1"><Meter value={(d.doc / max) * 100} color="#55b388" /></div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="panel">
              <PanelHead title="Abrupt style shifts" />
              <ul className="space-y-2 p-3.5">
                {shifts.length === 0 && (
                  <li className="flex items-center gap-2 rounded-md border border-ink-700 bg-ink-850 px-3 py-2.5 text-[12px] text-mist-300">
                    <IcCheck size={13} className="text-mint-500" /> No paragraphs deviate sharply from the document's own fingerprint.
                  </li>
                )}
                {shifts.map((s) => (
                  <li key={s.paragraph} className="rounded-md border border-amber-500/25 bg-amber-900/20 px-3 py-2.5">
                    <p className="flex items-center gap-1.5 text-[12px] text-amber-300"><IcAlert size={12} /> Paragraph {s.paragraph} · {s.pct}% consistent</p>
                    <p className="mt-0.5 text-[10.5px] text-mist-500">Could be a deliberate register change, an inserted quotation block, or pasted material. Worth a look.</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="panel">
              <PanelHead title="What this is not" />
              <div className="space-y-2 p-3.5 text-[11.5px] leading-relaxed text-mist-400">
                <p><span className="text-mist-200">Not a verdict.</span> Two writers can share a register; one writer can shift registers deliberately.</p>
                <p><span className="text-mist-200">Not admissible evidence.</span> Stylometry supports investigation. It does not replace it.</p>
                <p><span className="text-mist-200">Not trained on you.</span> The fingerprint is a feature vector computed locally and discarded when the session ends unless you export it.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
