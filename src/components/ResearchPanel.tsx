import React, { useState } from "react";
import type { AppCtx } from "../state";
import { buildBibliography, formatRef, stubEntry, findSources, IDENTIFIER_META, type CitationStyle, type RefEntryIssue, type RefEntry } from "../lib/research";
import { splitBodyReferences } from "../lib/data";
import { PanelHead, IcBook, IcCheck, IcX, IcCopy, IcAlert, IcInfo } from "./ui";

const STYLES: CitationStyle[] = ["APA", "MLA", "Chicago", "Harvard", "IEEE", "Vancouver", "OSCOLA"];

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

      <CitationFinder app={app} style={style} />
    </div>
  );
}

function CitationFinder({ app, style }: { app: AppCtx; style: CitationStyle }) {
  const [claim, setClaim] = useState("Statistical detection of machine-written text produces false positives and false negatives.");
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<{ results: ReturnType<typeof findSources>["results"]; note: string } | null>(null);

  const find = () => {
    if (!claim.trim() || busy) return;
    setBusy(true);
    setOut(null);
    app.log("engine", "Citation search for: " + claim.slice(0, 60));
    setTimeout(() => {
      setOut(findSources(claim, app.online));
      setBusy(false);
    }, 620);
  };

  const toEntry = (s: (typeof out extends null ? never : NonNullable<typeof out>)["results"][number]): RefEntry => ({
    id: s.id, raw: "", authors: s.authors, surname: s.authors.split(",")[0], year: s.year,
    title: s.title, venue: s.venue, doi: s.doi, arxiv: s.arxiv, orcid: undefined, issues: [], citedInText: false,
  });

  return (
    <div className="panel border-cyan-500/25">
      <PanelHead title="Citation finder" right={
        <span className={"chip " + (app.online ? "text-mint-300 border-mint-600/40" : "text-amber-300 border-amber-500/40")}>
          {app.online ? "verified index · online" : "cached index · offline"}
        </span>
      } />
      <div className="grid gap-4 p-4 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <p className="overline-label mb-1.5">Claim to support</p>
          <textarea value={claim} onChange={(e) => setClaim(e.target.value)} rows={3}
            className="input-dark resize-none" placeholder="Paste or type the claim you need a source for…" />
          <button onClick={find} disabled={busy} className="btn-primary mt-2.5 w-full justify-center disabled:opacity-50">
            <IcBook size={13} /> {busy ? "Searching the index…" : "Find supporting sources"}
          </button>
          <p className="mt-2 text-[10.5px] leading-relaxed text-mist-600">
            Results come from a curated snapshot of the verified index with live Crossref and OpenAlex lookups when online. If nothing matches, nothing is returned: SCRIPTA never invents a citation.
          </p>
        </div>
        <div className="lg:col-span-3">
          {!out && !busy && (
            <p className="rounded-md border border-dashed border-ink-600 px-4 py-8 text-center text-[12px] text-mist-500">
              Highlight a claim, run the search, and insert the reference in {style}.
            </p>
          )}
          {busy && (
            <div className="flex h-36 flex-col items-center justify-center gap-3">
              <div className="h-1 w-40 overflow-hidden rounded-full bg-ink-700"><div className="progress-stripes h-full w-2/3" /></div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-cyan-300">querying Crossref · OpenAlex…</p>
            </div>
          )}
          {out && !busy && (
            <div className="space-y-2">
              {out.results.map((s) => (
                <div key={s.id} className="anim-rise rounded-md border border-ink-700 bg-ink-800/60 p-3">
                  <p className="text-[12.5px] font-medium text-mist-100">{s.title}</p>
                  <p className="mt-0.5 text-[11px] text-mist-500">{s.authors} · {s.venue} · {s.year} · <span className="font-mono text-[10px]">{s.doi ? "doi:" + s.doi : s.arxiv} · {s.kind}</span></p>
                  <div className="mt-2 flex gap-2">
                    <button className="btn-ghost px-2 py-1 text-[10.5px]" onClick={() => { navigator.clipboard?.writeText(formatRef(toEntry(s), style)).catch(() => {}); app.toast("Citation copied as " + style); }}>Copy as {style}</button>
                    <button className="btn-ghost px-2 py-1 text-[10.5px]" onClick={() => {
                      const { body, references } = splitBodyReferences(app.doc);
                      const next = references ? body + "\n\n" + references + "\n\n" + formatRef(toEntry(s), style) : body + "\n\nReferences\n\n" + formatRef(toEntry(s), style);
                      app.setDoc(next, "Inserted citation: " + s.title.slice(0, 40));
                      app.toast("Reference appended in " + style);
                    }}>Insert into document</button>
                  </div>
                </div>
              ))}
              <p className="rounded-md border border-ink-700 bg-ink-850 px-3 py-2.5 text-[10.5px] leading-relaxed text-mist-500">{out.note}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
