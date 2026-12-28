import React, { useMemo, useState } from "react";
import type { AppCtx } from "../state";
import { buildBibliography, formatRef, stubEntry, findSources, IDENTIFIER_META, type CitationStyle, type RefEntryIssue, type RefEntry } from "../lib/research";
import { searchLivePapers, classifyCitationPosture, type LivePaper } from "../lib/liveResearch";
import { auditHallucinationsLocal, runLiveAntiHallucinationCheck, type HallucinationReport } from "../lib/antiHallucination";
import { buildBibtex, buildRis } from "../lib/exports";
import { splitBodyReferences, downloadFile, slug } from "../lib/data";
import { splitSentences } from "../lib/analysis";
import { PanelHead, IcBook, IcCheck, IcX, IcCopy, IcAlert, IcInfo, IcDownload, IcZap } from "./ui";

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
  const [liveTruth, setLiveTruth] = useState<HallucinationReport | null>(null);
  const [checkingTruth, setCheckingTruth] = useState(false);
  const r = app.research;
  const truth = liveTruth ?? auditHallucinationsLocal(app.doc);

  const runDoiAudit = async () => {
    if (checkingTruth) return;
    setCheckingTruth(true);
    const res = await runLiveAntiHallucinationCheck(app.doc);
    setLiveTruth(res);
    setCheckingTruth(false);
    app.log("engine", `Anti-hallucination DOI check: ${res.doisVerified} verified, ${res.doisFailed} failed`);
    app.toast(`Audited ${res.audits.length} claim(s) · ${res.doisVerified} DOI(s) confirmed in CrossRef`);
  };

  // Live Scite-style claim posture scan over sentences containing citations
  const claimPostures = useMemo(() => {
    const { body } = splitBodyReferences(app.doc);
    const sents = splitSentences(body);
    return sents
      .filter((s) => /\(\s*[A-Z][a-z]+.*?\d{4}\s*\)|doi:|arXiv:/i.test(s))
      .map((s) => ({ sentence: s, posture: classifyCitationPosture(s) }));
  }, [app.doc]);

  const fabricatedCount = r.refs.reduce((n, ref) => n + ref.issues.filter((i) => i.kind === "fabricated").length, 0);
  const predatoryCount = r.refs.reduce((n, ref) => n + ref.issues.filter((i) => i.kind === "predatory").length, 0);
  const duplicateCount = r.refs.reduce((n, ref) => n + ref.issues.filter((i) => i.kind === "duplicate").length, 0);
  const badDoiCount = r.identifiers.filter((i) => i.status === "unresolvable").length;
  const hasFunderNote = /\b(fund(ed|ing)|grant|supported by|acknowledged|acknowledgment|acknowledgement)\b/i.test(app.doc);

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

  const exportBib = (fmt: "bib" | "ris") => {
    const name = slug(app.title);
    if (fmt === "bib") downloadFile(name + ".bib", buildBibtex(r.refs), "application/x-bibtex");
    else downloadFile(name + ".ris", buildRis(r.refs), "application/x-research-info-systems");
    app.toast("Exported " + name + "." + fmt);
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-4 p-4 lg:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="overline-label">Research intelligence · Scispace / Scite / Jenni-grade</p>
          <h1 className="font-display text-[24px] font-bold tracking-tight text-mist-100">Citations &amp; reference forensics</h1>
          <p className="mt-0.5 text-[12.5px] text-mist-500">
            {app.analysis.words === 0
              ? "No document loaded — add text to check citations and references"
              : `${r.refs.length} references parsed · ${r.identifiers.length} identifiers · ${r.issueCount} integrity issues · ${claimPostures.length} cited claims`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-md border border-ink-600 bg-ink-800 p-0.5">
            {STYLES.map((s) => (
              <button key={s} onClick={() => { setStyle(s); app.log("user", "Citation style set to " + s); }}
                className={"rounded px-2 py-1 font-mono text-[10px] uppercase tracking-wider transition-all " + (style === s ? "bg-mint-900 text-mint-300 shadow-[inset_0_0_0_1px_rgba(85, 179, 136, 0.45)]" : "text-mist-500 hover:text-mist-200")}>
                {s}
              </button>
            ))}
          </div>
          <button onClick={() => exportBib("bib")} className="btn-ghost px-2.5 py-1.5 text-[11px]"><IcDownload size={12} /> .bib</button>
          <button onClick={() => exportBib("ris")} className="btn-ghost px-2.5 py-1.5 text-[11px]"><IcDownload size={12} /> .ris</button>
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

      {/* Live Citation Finder (OpenAlex + CrossRef + Local fallback) */}
      <CitationFinder app={app} style={style} />

      {/* Anti-Hallucination & Live DOI Verification Engine */}
      <div className="panel border-amber-500/30">
        <PanelHead
          icon={<IcAlert size={14} />}
          title="Anti-hallucination &amp; fact-integrity audit"
          right={
            <div className="flex items-center gap-2">
              <span className={"chip " + (truth.band === "high" ? "border-coral-500/40 text-coral-300" : truth.band === "moderate" ? "border-amber-500/40 text-amber-300" : "border-mint-600/40 text-mint-300")}>
                risk {truth.riskScore}/100 ({truth.band})
              </span>
              <button onClick={runDoiAudit} disabled={checkingTruth || !app.online} className="btn-primary px-3 py-1.5 text-[11px] disabled:opacity-50">
                <IcZap size={12} /> {checkingTruth ? "Verifying DOIs…" : "Verify DOIs live"}
              </button>
            </div>
          }
        />
        <div className="p-3.5">
          {liveTruth && (
            <p className="mb-3 rounded border border-mint-600/30 bg-mint-900/20 px-3 py-2 font-mono text-[10.5px] text-mint-300">
              CrossRef live check: {liveTruth.doisChecked} DOI(s) inspected · {liveTruth.doisVerified} confirmed · {liveTruth.doisFailed} flagged
            </p>
          )}
          {truth.audits.length === 0 ? (
            <p className="py-5 text-center text-[12px] text-mint-300">No suspicious dates, unresolvable DOIs, or uncited statistics detected.</p>
          ) : (
            <ul className="grid gap-2 md:grid-cols-2">
              {truth.audits.map((a) => (
                <li key={a.id} className={"rounded-md border p-3 " + (a.status === "verified" ? "border-mint-600/35 bg-mint-900/15" : a.status === "suspect" ? "border-coral-500/35 bg-coral-900/15" : "border-amber-500/30 bg-amber-900/15")}>
                  <div className="flex items-center gap-2">
                    <span className={"rounded-full px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-wider " + (a.status === "verified" ? "bg-mint-900 text-mint-300" : a.status === "suspect" ? "bg-coral-900 text-coral-300" : "bg-amber-900 text-amber-300")}>
                      {a.kind} · {a.status}
                    </span>
                  </div>
                  <p className="mt-1.5 font-mono text-[10.5px] text-mist-200 truncate">{a.excerpt}</p>
                  <p className="mt-1 text-[11px] leading-snug text-mist-300">{a.reason}</p>
                  <p className="mt-1 text-[10px] text-mist-500">Fix: {a.fixHint}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* citation integrity */}
        <div className="col-span-12 lg:col-span-5 space-y-4">
          <div className="panel">
            <PanelHead title="Citation integrity cross-check" right={<span className="chip">{r.inTextCitations.length} in-text</span>} />
            <div className="space-y-4 p-4">
              <div>
                <p className="overline-label mb-2">In-text citations</p>
                <ul className="space-y-1">
                  {r.inTextCitations.length === 0 && <li className="text-[12px] text-mist-500">No parenthetical or narrative citations detected yet.</li>}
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
            </div>
          </div>

          {/* Scite-style claim posture */}
          {claimPostures.length > 0 && (
            <div className="panel">
              <PanelHead title="Smart citation posture (Scite-style)" right={<span className="chip">{claimPostures.length} claims</span>} />
              <ul className="space-y-2 p-3.5">
                {claimPostures.map((cp, idx) => (
                  <li key={idx} className="rounded-md border border-ink-700 bg-ink-850 p-2.5">
                    <span className={"rounded-full px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-wider " + (cp.posture === "supporting" ? "bg-mint-900 text-mint-300" : cp.posture === "contrasting" ? "bg-coral-900 text-coral-300" : "bg-cyan-900 text-cyan-300")}>
                      {cp.posture}
                    </span>
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-mist-300">{cp.sentence}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* reference table */}
        <div className="col-span-12 lg:col-span-7">
          <div className="panel">
            <PanelHead title="Reference forensics" right={
              <button onClick={copyBib} className="btn-ghost px-2.5 py-1.5 text-[11px]"><IcCopy size={12} /> Copy bibliography ({style})</button>
            } />
            <ul className="space-y-2 p-3.5">
              {r.refs.length === 0 && <li className="py-8 text-center text-[12px] text-mist-500">Add a “References” heading in your document to audit citations automatically.</li>}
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

      {/* Live computed research forensics feed */}
      <div className="panel">
        <PanelHead title="Live forensics feed" right={
          <span className={"chip " + (app.online ? "text-mint-300 border-mint-600/40" : "text-amber-300 border-amber-500/40")}>{app.online ? "OpenAlex · CrossRef ready" : "offline — cached checks"}</span>
        } />
        <ul className="grid gap-2 p-3.5 md:grid-cols-3">
          {[
            { t: "Fabrication guard", d: fabricatedCount ? `${fabricatedCount} reference${fabricatedCount === 1 ? "" : "s"} flagged for implausible authorship or hallucinated pairing.` : "No implausible authorship timelines detected in the current list.", ok: fabricatedCount === 0 },
            { t: "Predatory venue watch", d: predatoryCount ? `${predatoryCount} venue${predatoryCount === 1 ? "" : "s"} matched watchlist patterns — inspect before submitting.` : "No cited venues matched predatory-watch patterns.", ok: predatoryCount === 0 },
            { t: "Duplicate detection", d: duplicateCount ? `${duplicateCount} duplicate reference${duplicateCount === 1 ? "" : "s"} detected via normalised title comparison.` : "No duplicate references detected in the bibliography.", ok: duplicateCount === 0 },
            { t: "DOI resolution guard", d: badDoiCount ? `${badDoiCount} unassigned/unresolvable DOI prefix detected (e.g. 10.9999).` : "All detected DOI prefixes are syntactically valid.", ok: badDoiCount === 0 },
            { t: "Funder compliance", d: hasFunderNote ? "Funding / acknowledgement language found in manuscript." : "No funder acknowledgements detected — add one if this work is grant-funded.", ok: hasFunderNote },
            { t: "Open-access lookup", d: app.online ? "Use Citation Finder above to pull live OpenAlex OA badges & citation counts." : "OpenAlex OA lookup paused while offline.", ok: app.online },
          ].map((f) => (
            <li key={f.t} className="rounded-md border border-ink-700 bg-ink-800/60 p-3">
              <p className="flex items-center gap-1.5 text-[12px] font-medium text-mist-200">
                <span className={"h-1.5 w-1.5 rounded-full " + (f.ok ? "bg-mint-500" : "bg-amber-400")} /> {f.t}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-mist-400">{f.d}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function CitationFinder({ app, style }: { app: AppCtx; style: CitationStyle }) {
  const [claim, setClaim] = useState("Statistical detection of machine-written text produces false positives and false negatives.");
  const [busy, setBusy] = useState(false);
  const [liveResults, setLiveResults] = useState<LivePaper[] | null>(null);
  const [fallbackOut, setFallbackOut] = useState<{ results: ReturnType<typeof findSources>["results"]; note: string } | null>(null);
  const [note, setNote] = useState<string>("");

  const find = async (useLive: boolean) => {
    if (!claim.trim() || busy) return;
    setBusy(true);
    setLiveResults(null);
    setFallbackOut(null);
    setNote("");
    app.log("engine", `Citation search (${useLive ? "OpenAlex/CrossRef live" : "local index"}): ` + claim.slice(0, 60));

    if (useLive && app.online) {
      const { papers, error } = await searchLivePapers(claim, 6);
      if (papers.length) {
        setLiveResults(papers);
        setNote(`Showing ${papers.length} live scholarly works from ${papers[0].source === "openalex" ? "OpenAlex" : "CrossRef"}. Verify before submission.`);
        setBusy(false);
        return;
      }
      const local = findSources(claim, app.online);
      setFallbackOut(local);
      setNote((error ? `Live lookup unavailable (${error}). ` : "No live matches. ") + local.note);
      setBusy(false);
      return;
    }

    setTimeout(() => {
      setFallbackOut(findSources(claim, app.online));
      setBusy(false);
    }, 320);
  };

  const toEntry = (s: { id: string; authors: string; year: string; title: string; venue: string; doi?: string; arxiv?: string }): RefEntry => ({
    id: s.id, raw: "", authors: s.authors, surname: s.authors.split(",")[0], year: s.year,
    title: s.title, venue: s.venue, doi: s.doi, arxiv: s.arxiv, orcid: undefined, issues: [], citedInText: false,
  });

  const renderCard = (s: { id: string; authors: string; year: string; title: string; venue: string; doi?: string; arxiv?: string; kind: string; citedBy?: number; openAccess?: boolean; url?: string }) => (
    <div key={s.id} className="anim-rise rounded-md border border-ink-700 bg-ink-800/60 p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="text-[12.5px] font-medium text-mist-100 flex-1">{s.title}</p>
        <div className="flex gap-1">
          {typeof s.citedBy === "number" && <span className="chip text-[9px] tabular-nums">{s.citedBy.toLocaleString()} cites</span>}
          {s.openAccess && <span className="chip border-mint-600/40 text-mint-300 text-[9px]">OA</span>}
        </div>
      </div>
      <p className="mt-0.5 text-[11px] text-mist-500">
        {s.authors} · {s.venue} · {s.year} · <span className="font-mono text-[10px]">{s.doi ? "doi:" + s.doi : s.arxiv || s.kind}</span>
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button className="btn-ghost px-2 py-1 text-[10.5px]" onClick={() => { navigator.clipboard?.writeText(formatRef(toEntry(s), style)).catch(() => {}); app.toast("Citation copied as " + style); }}>Copy as {style}</button>
        <button className="btn-ghost px-2 py-1 text-[10.5px]" onClick={() => {
          const { body, references } = splitBodyReferences(app.doc);
          const next = references ? body + "\n\n" + references + "\n\n" + formatRef(toEntry(s), style) : body + "\n\nReferences\n\n" + formatRef(toEntry(s), style);
          app.setDoc(next, "Inserted citation: " + s.title.slice(0, 40));
          app.toast("Reference appended in " + style);
        }}>Insert into document</button>
        {s.url && (
          <a href={s.url} target="_blank" rel="noreferrer" className="btn-ghost px-2 py-1 text-[10.5px] text-cyan-300">Open paper ↗</a>
        )}
      </div>
    </div>
  );

  return (
    <div className="panel border-cyan-500/25">
      <PanelHead title="Live paper &amp; citation finder" right={
        <span className={"chip " + (app.online ? "text-mint-300 border-mint-600/40" : "text-amber-300 border-amber-500/40")}>
          {app.online ? "OpenAlex · CrossRef live" : "cached index · offline"}
        </span>
      } />
      <div className="grid gap-4 p-4 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <p className="overline-label mb-1.5">Claim or topic to research</p>
          <textarea value={claim} onChange={(e) => setClaim(e.target.value)} rows={3}
            className="input-dark resize-none" placeholder="Paste a claim, topic, or author name…" />
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <button onClick={() => find(true)} disabled={busy || !app.online} className="btn-primary justify-center disabled:opacity-50">
              <IcZap size={13} /> {busy ? "Searching…" : "Search live"}
            </button>
            <button onClick={() => find(false)} disabled={busy} className="btn-ghost justify-center disabled:opacity-50">
              <IcBook size={13} /> Local index
            </button>
          </div>
          <p className="mt-2 text-[10.5px] leading-relaxed text-mist-600">
            Live search queries OpenAlex (254M+ works) with CrossRef fallback directly from your browser. SCRIPTA never invents citations.
          </p>
        </div>
        <div className="lg:col-span-3">
          {!liveResults && !fallbackOut && !busy && (
            <p className="rounded-md border border-dashed border-ink-600 px-4 py-8 text-center text-[12px] text-mist-500">
              Search a claim to retrieve real scholarly papers with DOIs, citation counts, and open-access status, formatted in {style}.
            </p>
          )}
          {busy && (
            <div className="flex h-36 flex-col items-center justify-center gap-3">
              <div className="h-1 w-40 overflow-hidden rounded-full bg-ink-700"><div className="progress-stripes h-full w-2/3" /></div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-cyan-300">querying OpenAlex · CrossRef…</p>
            </div>
          )}
          {!busy && liveResults && (
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {liveResults.map(renderCard)}
              <p className="rounded-md border border-ink-700 bg-ink-850 px-3 py-2 text-[10.5px] text-mist-500">{note}</p>
            </div>
          )}
          {!busy && fallbackOut && (
            <div className="space-y-2">
              {fallbackOut.results.map(renderCard)}
              <p className="rounded-md border border-ink-700 bg-ink-850 px-3 py-2 text-[10.5px] text-mist-500">{note || fallbackOut.note}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
