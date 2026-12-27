// Enhanced export builders: BibTeX, RIS, Integrity Audit JSON, Annotated HTML,
// and print-ready PDF Integrity & Manuscript Report.

import type { Analysis } from "./analysis";
import type { ResearchReport, RefEntry } from "./research";
import { splitBodyReferences } from "./data";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function citeKey(r: RefEntry, i: number): string {
  const s = (r.surname || "ref" + (i + 1)).toLowerCase().replace(/[^a-z0-9]/g, "");
  return `${s}${r.year || "nd"}`;
}

export function buildBibtex(refs: RefEntry[]): string {
  if (!refs.length) return "% No references parsed in this document.\n";
  return refs
    .map((r, i) => {
      const type = r.arxiv && !r.venue ? "misc" : /book|press/i.test(r.venue) ? "book" : "article";
      const lines = [
        `@${type}{${citeKey(r, i)},`,
        `  author  = {${r.authors || "Unknown"}},`,
        `  title   = {${r.title || "Untitled"}},`,
        r.venue ? `  ${type === "book" ? "publisher" : "journal"} = {${r.venue}},` : "",
        `  year    = {${r.year || "n.d."}},`,
        r.doi ? `  doi     = {${r.doi}},` : "",
        r.arxiv ? `  eprint  = {${r.arxiv.replace(/^arXiv:/i, "")}},` : "",
        `}`,
      ].filter(Boolean);
      return lines.join("\n");
    })
    .join("\n\n");
}

export function buildRis(refs: RefEntry[]): string {
  if (!refs.length) return "";
  return refs
    .map((r) => {
      const lines = [
        "TY  - " + (/book|press/i.test(r.venue) ? "BOOK" : "JOUR"),
        r.title ? `TI  - ${r.title}` : "",
        r.authors ? `AU  - ${r.authors}` : "",
        r.year ? `PY  - ${r.year}` : "",
        r.venue ? `JO  - ${r.venue}` : "",
        r.doi ? `DO  - ${r.doi}` : "",
        "ER  - ",
      ].filter(Boolean);
      return lines.join("\n");
    })
    .join("\n\n");
}

export function buildAuditJson(
  title: string,
  doc: string,
  dialect: string,
  writingMode: string,
  a: Analysis,
  r: ResearchReport,
): string {
  return JSON.stringify(
    {
      platform: "SCRIPTA Writing Intelligence",
      generatedAt: new Date().toISOString(),
      document: {
        title,
        dialect,
        writingMode,
        words: a.words,
        sentences: a.sentences,
        paragraphs: a.paragraphs,
        readingTimeMin: a.readingTimeMin,
      },
      scores: a.scores,
      aiWritingRisk: {
        probability: a.risk.probability,
        band: a.risk.band,
        confidence: a.risk.confidence,
        interval90: [a.risk.lo, a.risk.hi],
        grade: a.aiGrade,
        indicators: a.risk.indicators,
      },
      originality: {
        similarityScore: a.similarity.score,
        matchedWords: a.similarity.matchedWords,
        byType: a.similarity.byType,
      },
      linguistics: {
        flesch: a.flesch,
        grade: a.grade,
        burstiness: a.burstiness,
        passivePct: a.passivePct,
        ttr: a.ttr,
        formality: a.formality,
        issueCount: a.issues.length,
        issues: a.issues.slice(0, 120),
      },
      research: {
        identifiers: r.identifiers,
        referenceCount: r.refs.length,
        missingEntries: r.missingEntries,
        uncitedRefs: r.uncitedRefs.map((u) => `${u.surname} (${u.year})`),
        issueCount: r.issueCount,
      },
      textPreview: doc.slice(0, 400),
    },
    null,
    2,
  );
}

export function buildAnnotatedHtml(title: string, doc: string, a: Analysis): string {
  const { body, references } = splitBodyReferences(doc);
  const located = a.issues
    .filter((i) => i.match && i.match.length > 0)
    .map((i) => {
      const at = body.indexOf(i.match, Math.max(0, i.index - 40));
      return at === -1 ? null : { at, len: i.match.length, issue: i };
    })
    .filter((x): x is { at: number; len: number; issue: Analysis["issues"][number] } => x !== null)
    .sort((x, y) => x.at - y.at);

  let html = "";
  let pos = 0;
  for (const s of located) {
    if (s.at < pos) continue;
    html += esc(body.slice(pos, s.at)).replace(/\n{2,}/g, "</p><p>");
    const cls = s.issue.severity === "high" ? "sev-high" : s.issue.severity === "medium" ? "sev-med" : "sev-low";
    html += `<mark class="${cls}" title="${esc(s.issue.kind + ": " + s.issue.message + (s.issue.replacement ? " → " + s.issue.replacement : ""))}">${esc(body.slice(s.at, s.at + s.len))}</mark>`;
    pos = s.at + s.len;
  }
  html += esc(body.slice(pos)).replace(/\n{2,}/g, "</p><p>");

  const issueRows = a.issues
    .slice(0, 80)
    .map(
      (i) =>
        `<tr><td>${esc(i.kind)}</td><td>${esc(i.severity)}</td><td><code>${esc(i.match)}</code></td><td>${esc(i.message)}</td><td>${esc(i.replacement || "—")}</td></tr>`,
    )
    .join("");

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)} — SCRIPTA Annotated Review</title>
<style>
  body{font-family:Georgia,serif;max-width:52rem;margin:2.5rem auto;padding:0 1.25rem;color:#1d2621;line-height:1.75;background:#faf9f4}
  h1{font-family:system-ui,sans-serif;font-size:1.65rem;line-height:1.25;margin-bottom:.25rem}
  .meta{font-family:ui-monospace,monospace;font-size:.75rem;color:#5a6b62;margin-bottom:2rem;border-bottom:1px solid #d9d8ce;padding-bottom:1rem}
  mark{border-radius:3px;padding:0 2px}
  .sev-high{background:#fde2de;border-bottom:2px solid #d14d3d}
  .sev-med{background:#fcf0d2;border-bottom:2px solid #c98c24}
  .sev-low{background:#ddf1f7;border-bottom:2px solid #2b92ae}
  table{width:100%;border-collapse:collapse;font-family:system-ui,sans-serif;font-size:.82rem;margin-top:2rem}
  th,td{border:1px solid #d9d8ce;padding:.45rem .6rem;text-align:left;vertical-align:top}
  th{background:#efeee5;font-size:.72rem;text-transform:uppercase;letter-spacing:.06em}
</style></head><body>
<h1>${esc(title)}</h1>
<div class="meta">SCRIPTA Annotated Review · ${a.words} words · Health ${a.scores.document}/100 · AI Risk ${a.risk.probability}% (90% CI ${a.risk.lo}–${a.risk.hi}%) · Similarity ${a.similarity.score}% · ${a.issues.length} findings</div>
<p>${html}</p>
${references ? `<hr style="margin:2rem 0;border:none;border-top:1px solid #d9d8ce"><pre style="white-space:pre-wrap;font-family:Georgia,serif">${esc(references)}</pre>` : ""}
<h2 style="font-family:system-ui,sans-serif;margin-top:2.5rem">Issue Register (${a.issues.length})</h2>
<table><thead><tr><th>Kind</th><th>Severity</th><th>Match</th><th>Message</th><th>Suggested Fix</th></tr></thead><tbody>${issueRows}</tbody></table>
</body></html>`;
}

export function openPrintablePdfReport(
  title: string,
  doc: string,
  dialect: string,
  a: Analysis,
  r: ResearchReport,
): boolean {
  const win = window.open("", "_blank", "width=960,height=800");
  if (!win) return false;
  const { body, references } = splitBodyReferences(doc);
  const paras = body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${esc(p)}</p>`)
    .join("");
  const refs = references
    .replace(/^References\s*/m, "")
    .split(/\n{2,}/)
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => `<li>${esc(x)}</li>`)
    .join("");

  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)} — Integrity Report</title>
<style>
  @page { margin: 18mm; }
  body{font-family:Georgia,serif;color:#17201c;line-height:1.65;max-width:740px;margin:0 auto;padding:24px}
  h1,h2,h3,.ui{font-family:"IBM Plex Sans",system-ui,sans-serif}
  .banner{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #10201a;padding-bottom:14px;margin-bottom:20px}
  .brand{font-family:system-ui,sans-serif;font-weight:800;letter-spacing:.08em;font-size:13px;color:#187c53}
  .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:18px 0 24px}
  .card{border:1px solid #d5dcd8;border-radius:6px;padding:10px 12px;background:#f7f9f8}
  .k{font-family:ui-monospace,monospace;font-size:9px;text-transform:uppercase;letter-spacing:.12em;color:#5a6d63}
  .v{font-family:system-ui,sans-serif;font-size:22px;font-weight:700;margin-top:2px;color:#10201a}
  .note{background:#fdf6e7;border:1px solid #e6cb8a;padding:10px 12px;border-radius:6px;font-family:system-ui,sans-serif;font-size:11px;color:#5a4310;margin-bottom:22px}
  p{margin:0 0 12px;font-size:13.5px}
  li{margin:0 0 8px;font-size:12.5px}
  @media print { .no-print { display: none; } }
</style></head><body>
<div class="no-print" style="margin-bottom:16px;display:flex;justify-content:flex-end;gap:8px">
  <button onclick="window.print()" style="background:#187c53;color:#fff;border:none;padding:8px 16px;border-radius:6px;font-weight:600;cursor:pointer">Save as PDF / Print</button>
</div>
<div class="banner">
  <div><div class="brand">SCRIPTA · INTEGRITY &amp; WRITING REPORT</div><h1 style="margin:6px 0 2px;font-size:22px">${esc(title)}</h1><div class="ui" style="font-size:11px;color:#5a6d63">${new Date().toLocaleString()} · ${esc(dialect === "british" ? "en-GB" : "en-US")} · ${a.words} words · ${a.sentences} sentences</div></div>
  <div style="text-align:right"><div class="k">Composite Health</div><div class="v">${a.scores.document}/100</div></div>
</div>
<div class="grid">
  <div class="card"><div class="k">AI Risk Est.</div><div class="v">${a.risk.probability}%</div><div class="ui" style="font-size:10px;color:#5a6d63">CI ${a.risk.lo}–${a.risk.hi}% · Grade ${a.aiGrade.letter}</div></div>
  <div class="card"><div class="k">Similarity</div><div class="v">${a.similarity.score}%</div><div class="ui" style="font-size:10px;color:#5a6d63">${a.similarity.matchedWords} matched tokens</div></div>
  <div class="card"><div class="k">Readability</div><div class="v">${a.flesch.toFixed(0)}</div><div class="ui" style="font-size:10px;color:#5a6d63">Flesch ease · Grade ${a.grade.toFixed(1)}</div></div>
  <div class="card"><div class="k">Findings</div><div class="v">${a.issues.length}</div><div class="ui" style="font-size:10px;color:#5a6d63">${r.issueCount} citation issues</div></div>
</div>
<div class="note"><strong>Method note:</strong> Probabilistic AI-risk and similarity metrics are analytical indicators, not verdicts. Review alongside draft history, citations, and author judgement.</div>
<h2 style="font-size:15px;border-bottom:1px solid #d5dcd8;padding-bottom:6px">Manuscript</h2>
${paras}
${refs ? `<h2 style="font-size:15px;border-bottom:1px solid #d5dcd8;padding-bottom:6px;margin-top:24px">References (${r.refs.length})</h2><ul>${refs}</ul>` : ""}
<script>setTimeout(()=>window.print(),350);</script>
</body></html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
  return true;
}
