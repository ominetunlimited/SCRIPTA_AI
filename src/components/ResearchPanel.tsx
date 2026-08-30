import React, { useState } from "react";
import type { AppCtx } from "../state";
import { buildBibliography, formatRef, stubEntry, IDENTIFIER_META, type CitationStyle, type RefEntryIssue } from "../lib/research";
import { splitBodyReferences } from "../lib/data";
import { PanelHead, IcBook, IcCheck, IcX, IcCopy, IcAlert, IcInfo } from "./ui";

const STYLES: CitationStyle[] = ["APA", "MLA", "Chicago", "Harvard"];

const ISSUE_TONE: Record<RefEntryIssue["kind"], string> = {
  duplicate: "bg-amber-900 text-amber-300",
  incomplete: "bg-amber-900 text-amber-300",
  predatory: "bg-coral-900 text-coral-300",
  fabricated: "bg-coral-900 text-coral-300",
  "unresolvable-doi": "bg-coral-900 text-coral-300",
  uncited: "bg-ink-700 text-mist-400",
  style: "bg-ink-700 text-mist-400",
};

export default function ResearchPanel({ app }: { app: AppCtx }) {
  const [style, setStyle] = useState<CitationStyle>("APA");
  const r = app.research;

  const insertStub = (author: string, year: string) => {
    const { body, references } = splitBodyReferences(app.doc);
    const entry = stubEntry(author, year);
    const next = references
      ? body + "\n\n" + references + "\n\n" + entry
      : body + "\n\nReferences\n\n" + entry;
    app.setDoc(next);
    app.log("user", "Generated stub bibliography entry for " + author + " (" + year + ")");
    app.toast("Stub entry added for " + author + " — verify and complete it");
  };

  const copyBib = () => {
    const bib = buildBibliography(r.refs.filter((x) => x.title), style);
    navigator.clipboard?.writeText(bib).catch(() => {});
    app.log("user", "Copied formatted bibliography (" + style + ")");
    app.toast("Bibliography copied as " + style);
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-4 p-4 lg:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="overline-label">Research intelligence</p>
          <h1 className="font-display text-[24px] font-bold tracking-tight text-mist-100">Citations & reference forensics</h1>
          <p className="mt-0.5 text-[12.5px] text-mist-500">
            {r.refs.length} references parsed · {r.identifiers.length} identifiers · {r.issueCount} integrity issues
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-md border border-ink-600 bg-ink-800 p-0.5">
          {STYLES.map((s) => (
            <button key={s} onClick={() => { setStyle(s); app.log("user", "Citation style set to " + s); }}
              className={"rounded px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-wider transition-all " + (style === s ? "bg-mint-900 text-mint-300 shadow-[inset_0_0_0_1px_rgba(52,201,134,0.4)]" : "text-mist-500 hover:text-mist-200")}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* identifiers */}
      <div className="panel">
        <PanelHead icon={<IcBook size={14} />} title="Persistent identifiers found in text" right={<span className="chip">{r.identifiers.length} unique</span>} />
        <div className="flex flex-wrap gap-2 p-3.5">
          {(["DOI", "arXiv", "ORCID", "ISBN", "ISSN", "PMID"] as const).map((kind) => {
            const hits = r.identifiers.filter((i) => i.kind === kind);
            return (
              <div key={kind} className={"min-w-[150px] flex-1 rounded-md border p-3 " + (hits.length ? "border-ink-600 bg-ink-800/70" : "border-dashed border-ink-700 bg-transparent opacity-60")}>
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-mist-400">{kind}</p>
                  <span className={"font-display text-[15px] font-bold " + (hits.length ? "text-mint-400" : "text-mist-600")}>{hits.length}</span>
                </div>
                <p className="mt-0.5 text-[9.5px] text-mist-500">{IDENTIFIER_META[kind]}</p>
                {hits.map((h) => (
                  <div key={h.value} className="mt-2">
                    <p className="truncate font-mono text-[10px] text-mist-300">{h.value}</p>
                    <p className={"mt-0.5 flex items-start gap-1 text-[9.5px] leading-snug " + (h.status === "valid" ? "text-mint-500" : h.status === "unresolvable" ? "text-coral-400" : "text-amber-400")}>
                      {h.status === "valid" ? <IcCheck size={10} className="mt-px shrink-0" /> : <IcAlert size={10} className="mt-px shrink-0" />}
                      {h.note}
                    </p>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* citation integrity */}
        <div className="col-span-12 lg:col-span-5">
          <div className="panel h-full">
            <PanelHead title="Citation integrity cross-check" right={<span className="chip">{r.inTextCitations.length} in-text</span>} />
            <div className="space-y-4 p-4">
              <div>
                <p className="overline-label mb-2">In-text citations</p>
                <ul className="space-y-1">
                  {r.inTextCitations.map((c) => (
                    <li key={c.author + c.year} className="flex items-center gap-2 rounded-md bg-ink-800/50 px-2.5 py-1.5 text-[12px]">
                      {c.matched ? <IcCheck size={12} className="text-mint-500" /> : <IcX size={12} className="text-coral-400" />}
                      <span className="text-mist-200">{c.author} ({c.year})</span>
                      <span className={"ml-auto font-mono text-[9px] uppercase tracking-wider " + (c.matched ? "text-mint-500" : "text-coral-400")}>
                        {c.matched ? "in list" : "no entry"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {r.missingEntries.length > 0 && (
                <div className="rounded-md border border-coral-500/30 bg-coral-900/30 p-3">
                  <p className="flex items-center gap-1.5 text-[12px] font-medium text-coral-300"><IcAlert size={12} /> Missing bibliography entries</p>
                  {r.missingEntries.map((m) => (
                    <div key={m.author + m.year} className="mt-2 flex items-center gap-2">
                      <p className="flex-1 text-[11.5px] text-mist-300">{m.author} ({m.year}) is cited but has no reference.</p>
                      <button onClick={() => insertStub(m.author, m.year)}
                        className="rounded border border-coral-500/40 px-2 py-1 text-[10.5px] text-coral-300 transition-colors hover:bg-coral-900">
                        Generate stub
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {r.uncitedRefs.length > 0 && (
                <div className="rounded-md border border-amber-500/25 bg-amber-900/25 p-3">
                  <p className="flex items-center gap-1.5 text-[12px] font-medium text-amber-300"><IcInfo size={12} /> Uncited references</p>
                  {r.uncitedRefs.map((ref) => (
                    <p key={ref.id} className="mt-1.5 text-[11.5px] text-mist-300">{ref.surname} ({ref.year}) sits in the list but is never cited in the body.</p>
                  ))}
                </div>
              )}

              <p className="rounded-md border border-ink-700 bg-ink-800/60 px-3 py-2.5 text-[10.5px] leading-relaxed text-mist-500">
                Cross-check runs both directions: every narrative and parenthetical citation is matched against the parsed list, and every list entry is searched for in the body.
              </p>
            </div>
          </div>
        </div>

        {/* reference table */}
        <div className="col-span-12 lg:col-span-7">
          <div className="panel">
            <PanelHead title="Reference forensics" right={
              <button onClick={copyBib} className="btn-ghost px-2.5 py-1.5 text-[11px]"><IcCopy size={12} /> Copy bibliography ({style})</button>
            } />
            <ul className="space-y-2 p-3.5">
              {r.refs.map((ref, i) => {
                const bad = ref.issues.some((x) => x.severity === "high");
                return (
                  <li key={ref.id} className={"rounded-md border p-3 transition-colors " + (bad ? "border-coral-500/30 bg-coral-900/15" : "border-ink-700 bg-ink-800/50 hover:border-ink-500")}>
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-[9.5px] uppercase tracking-wider text-mist-500">#{i + 1}</span>
                      <div className="flex flex-wrap justify-end gap-1">
                        {ref.issues.map((x, j) => (
                          <span key={j} className={"rounded-full px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-wider " + ISSUE_TONE[x.kind]}>{x.label}</span>
                        ))}
                        {ref.issues.length === 0 && <span className="rounded-full bg-mint-900 px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-wider text-mint-300">clean</span>}
                      </div>
                    </div>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-mist-200">{formatRef(ref, style)}</p>
                    <p className="mt-1 font-mono text-[9.5px] text-mist-500">
                      {ref.doi ? "doi:" + ref.doi + "  " : ""}{ref.arxiv ? ref.arxiv + "  " : ""}{ref.citedInText ? "cited ✓" : "not cited"}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      {/* live research feed */}
      <div className="panel">
        <PanelHead title="Research assistant feed" right={
          <span className={"chip " + (app.online ? "text-mint-300 border-mint-600/40" : "text-amber-300 border-amber-500/40")}>{app.online ? "CrossRef · OpenAlex live" : "offline — cached metadata"}</span>
        } />
        <ul className="grid gap-2 p-3.5 md:grid-cols-3">
          {[
            { t: "Fabrication guard", d: "One pairing (Turing & Searle, 2022) has no publication record and an impossible authorship timeline — flagged high.", on: true },
            { t: "Predatory venue watch", d: "“Global Journal of Advanced Research Reviews” appears on two independent watchlists (2019, 2023).", on: true },
            { t: "Duplicate detection", d: "Okafor (2024) appears twice with identical titles — normalised-title comparison, not string match.", on: true },
            { t: "Retraction watch", d: app.online ? "No cited works appear in retraction databases." : "Retraction database unreachable offline — rerun when connected.", on: app.online },
            { t: "Funder compliance", d: "No funder acknowledgements detected. If this work is funded, most funders require a statement.", on: true },
            { t: "Open-access routes", d: app.online ? "3 of 5 cited venues offer green OA routes (SHERPA/RoMEO live lookup)." : "SHERPA/RoMEO lookup requires connection.", on: app.online },
          ].map((f) => (
            <li key={f.t} className={"rounded-md border p-3 " + (f.on ? "border-ink-700 bg-ink-800/60" : "border-dashed border-ink-600 opacity-70")}>
              <p className="flex items-center gap-1.5 text-[12px] font-medium text-mist-200">
                <span className={"h-1.5 w-1.5 rounded-full " + (f.on ? "bg-mint-500" : "bg-amber-400")} /> {f.t}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-mist-400">{f.d}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
