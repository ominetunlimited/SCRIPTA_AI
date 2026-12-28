import React, { useMemo, useState } from "react";
import type { AppCtx } from "../state";
import { splitSentences, wordTokens } from "../lib/analysis";
import { splitBodyReferences } from "../lib/data";
import { splitLong, varyOpener } from "../lib/paraphrase";
import { PanelHead, IcCheck, IcX, IcZap, IcLayers, EmptyDoc } from "./ui";

const CONNECTIVES = ["however", "moreover", "furthermore", "therefore", "thus", "consequently", "nevertheless", "additionally", "meanwhile", "in contrast", "in addition", "for instance", "for example", "specifically", "notably"];

interface Finding { id: string; label: string; detail: string; action: string; sentences: string[] }

export default function Sentences({ app }: { app: AppCtx }) {
  const [ignored, setIgnored] = useState<Set<string>>(new Set());

  const { body } = useMemo(() => splitBodyReferences(app.doc), [app.doc]);
  const sentences = useMemo(() => splitSentences(body), [body]);
  const lens = sentences.map((s) => wordTokens(s).length);

  const buckets = useMemo(() => {
    const b = [0, 0, 0, 0, 0];
    for (const l of lens) {
      if (l <= 10) b[0]++;
      else if (l <= 20) b[1]++;
      else if (l <= 30) b[2]++;
      else if (l <= 40) b[3]++;
      else b[4]++;
    }
    return b;
  }, [lens]);
  const maxBucket = Math.max(1, ...buckets);

  // ---- pattern detection ---------------------------------------------------
  const openerRuns = useMemo(() => {
    const runs: { start: number; len: number; word: string }[] = [];
    const openers = sentences.map((s) => s.split(" ")[0]?.toLowerCase().replace(/[^a-z]/g, "") ?? "");
    let i = 0;
    while (i < openers.length) {
      let j = i;
      while (j + 1 < openers.length && openers[j + 1] === openers[i] && openers[i]) j++;
      if (j - i + 1 >= 3 && openers[i].length > 2) runs.push({ start: i, len: j - i + 1, word: openers[i] });
      i = j + 1;
    }
    return runs;
  }, [sentences]);

  const structureRuns = useMemo(() => {
    const runs: { start: number; len: number }[] = [];
    const code = sentences.map((s) => {
      const first = s.split(" ")[0]?.toLowerCase() ?? "";
      const c = CONNECTIVES.includes(first) ? "C" : /^[A-Z]/.test(s) ? "S" : "O";
      const l = wordTokens(s).length;
      return c + (l <= 12 ? "s" : l <= 25 ? "m" : "L");
    });
    let i = 0;
    while (i < code.length) {
      let j = i;
      while (j + 1 < code.length && code[j + 1] === code[i]) j++;
      if (j - i + 1 >= 4) runs.push({ start: i, len: j - i + 1 });
      i = j + 1;
    }
    return runs;
  }, [sentences]);

  const overloaded = useMemo(
    () => sentences
      .map((s, i) => ({ s, i, wc: wordTokens(s).length, clauses: (s.toLowerCase().match(/\b(and|but|while|which|because|although|whereas)\b/g) ?? []).length }))
      .filter((x) => x.wc > 30 && x.clauses >= 2),
    [sentences],
  );

  const splitCandidates = useMemo(() => {
    const paras = body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    return paras
      .map((p, pi) => {
        const wc = wordTokens(p).length;
        const sents = splitSentences(p);
        const markers = sents.filter((s) => CONNECTIVES.includes((s.split(" ")[0] ?? "").toLowerCase())).length;
        return { p, pi, wc, markers, count: sents.length };
      })
      .filter((x) => x.wc > 90 && x.markers >= 2);
  }, [body]);

  // ---- actions -------------------------------------------------------------
  const replaceSentence = (original: string, replacement: string, op: string) => {
    const idx = app.doc.indexOf(original);
    if (idx === -1) { app.toast("Text moved since analysis. Re-run the panel.", "warn"); return; }
    app.recordChange({ engine: "writing", operation: op, reason: "Sentence-level improvement", before: app.doc, after: app.doc.slice(0, idx) + replacement + app.doc.slice(idx + original.length) });
    app.setDoc(app.doc.slice(0, idx) + replacement + app.doc.slice(idx + original.length), op);
    app.toast(op + " applied");
  };

  const applyVary = (s: string, i: number) => replaceSentence(s, varyOpener(s, i), "Varied sentence opener");
  const applySplit = (s: string) => {
    const parts = splitLong(s, 22);
    if (parts.length < 2) { app.toast("No clean split point found in this sentence.", "warn"); return; }
    replaceSentence(s, parts.join(" "), "Split overloaded sentence");
  };
  const applySplitPara = (p: string) => {
    const sents = splitSentences(p);
    let splitAt = -1;
    for (let k = 1; k < sents.length; k++) {
      if (CONNECTIVES.includes((sents[k].split(" ")[0] ?? "").toLowerCase())) { splitAt = k; break; }
    }
    if (splitAt === -1) { app.toast("No clear boundary found.", "warn"); return; }
    const next = sents.slice(0, splitAt).join(" ") + "\n\n" + sents.slice(splitAt).join(" ");
    replaceSentence(p, next, "Split multi-idea paragraph");
  };

  const findings: Finding[] = [
    ...openerRuns.map((r) => ({
      id: "op-" + r.start, label: "Repetitive opening",
      detail: r.len + " consecutive sentences begin with “" + r.word + "”. Vary the entry point of the second or third.",
      action: "Vary opener", sentences: [sentences[r.start + 1]],
    })),
    ...structureRuns.map((r) => ({
      id: "st-" + r.start, label: "Uniform structure",
      detail: r.len + " sentences in a row share the same opening type and length band. The rhythm reads as mechanical.",
      action: "Vary opener", sentences: [sentences[r.start + 2]],
    })),
  ];

  return (
    <div className="mx-auto max-w-[1100px] space-y-4 p-4 lg:p-5">
      <div>
        <p className="overline-label">Writing intelligence</p>
        <h1 className="font-display text-[24px] font-bold tracking-tight text-mist-100">Sentence intelligence</h1>
        <p className="mt-0.5 max-w-2xl text-[12.5px] text-mist-500">
          Rhythm, variation and load at the sentence and paragraph level. Every finding has an execute button.
        </p>
      </div>
      {sentences.length === 0 && (
        <EmptyDoc onOpenEditor={() => app.nav("editor")} sub="Sentence rhythm, variation and load are computed from your text. Write, paste or import a document to see them." />
      )}
      {sentences.length > 0 && (<>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* rhythm histogram */}
        <div className="panel">
          <PanelHead title="Length distribution" right={<span className="chip">{sentences.length} sentences</span>} />
          <div className="flex h-32 items-end gap-2.5 px-5 pb-2 pt-4">
            {buckets.map((v, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="font-mono text-[10px] text-mist-400">{v}</span>
                <div className="w-full rounded-t-sm bg-mint-600/70 transition-all duration-500" style={{ height: Math.max(4, (v / maxBucket) * 84) + "px" }} />
                <span className="font-mono text-[8.5px] uppercase text-mist-600">{["≤10", "11–20", "21–30", "31–40", "41+"][i]}</span>
              </div>
            ))}
          </div>
          <p className="border-t border-ink-700/70 px-4 py-2.5 text-[10.5px] leading-relaxed text-mist-500">
            A healthy academic rhythm spreads across buckets. One dominant bar usually means monotony.
          </p>
        </div>

        {/* variation findings */}
        <div className="panel lg:col-span-2">
          <PanelHead title="Variation detector" right={<span className="chip">{findings.length} patterns</span>} />
          <div className="space-y-2.5 p-3.5">
            {findings.length === 0 && (
              <p className="rounded-md border border-dashed border-ink-600 px-4 py-6 text-center text-[12px] text-mist-500">
                No excessive repetition of openings or structure detected.
              </p>
            )}
            {findings.filter((f) => !ignored.has(f.id)).map((f) => (
              <div key={f.id} className="anim-rise rounded-md border border-ink-700 bg-ink-800/60 p-3">
                <p className="text-[12.5px] font-medium text-mist-100">{f.label}</p>
                <p className="mt-0.5 text-[11.5px] text-mist-400">{f.detail}</p>
                {f.sentences[0] && <p className="mt-1.5 truncate rounded bg-ink-900 px-2 py-1 font-mono text-[10.5px] text-mist-500">{f.sentences[0]}</p>}
                <div className="mt-2 flex gap-2">
                  <button className="btn-ghost px-2.5 py-1 text-[11px]" onClick={() => applyVary(f.sentences[0], f.id.length)}><IcZap size={11} /> {f.action}</button>
                  <button className="btn-ghost px-2.5 py-1 text-[11px]" onClick={() => setIgnored((s) => new Set(s).add(f.id))}><IcX size={11} /> Ignore</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* overloaded sentences */}
      <div className="panel">
        <PanelHead title="Overloaded sentences" right={<span className="chip">{overloaded.length} found</span>} />
        <div className="space-y-2.5 p-3.5">
          {overloaded.length === 0 && <p className="rounded-md border border-dashed border-ink-600 px-4 py-6 text-center text-[12px] text-mist-500">No overloaded sentences. Long sentences are only flagged when they carry multiple clauses.</p>}
          {overloaded.filter((o) => !ignored.has("ov-" + o.i)).map((o) => (
            <div key={o.i} className="rounded-md border border-ink-700 bg-ink-800/60 p-3">
              <p className="font-mono text-[9.5px] uppercase tracking-wider text-mist-500">{o.wc} words · {o.clauses + 1} clauses</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-mist-300">{o.s}</p>
              <div className="mt-2 flex gap-2">
                <button className="btn-ghost px-2.5 py-1 text-[11px]" onClick={() => applySplit(o.s)}><IcZap size={11} /> Split sentence</button>
                <button className="btn-ghost px-2.5 py-1 text-[11px]" onClick={() => setIgnored((s) => new Set(s).add("ov-" + o.i))}><IcX size={11} /> Keep as is</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* paragraph splitting */}
      <div className="panel">
        <PanelHead icon={<IcLayers size={14} />} title="Paragraph detector" right={<span className="chip">{splitCandidates.length} candidates</span>} />
        <div className="space-y-2.5 p-3.5">
          {splitCandidates.length === 0 && <p className="rounded-md border border-dashed border-ink-600 px-4 py-6 text-center text-[12px] text-mist-500">No long multi-idea blocks detected.</p>}
          {splitCandidates.filter((c) => !ignored.has("sp-" + c.pi)).map((c) => (
            <div key={c.pi} className="rounded-md border border-amber-500/25 bg-amber-900/15 p-3">
              <p className="text-[12.5px] font-medium text-amber-300">Paragraph {c.pi + 1} carries {c.markers}+ idea shifts across {c.count} sentences.</p>
              <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-mist-400">{c.p}</p>
              <div className="mt-2 flex gap-2">
                <button className="btn-ghost px-2.5 py-1 text-[11px]" onClick={() => applySplitPara(c.p)}><IcZap size={11} /> Split paragraph</button>
                <button className="btn-ghost px-2.5 py-1 text-[11px]" onClick={() => setIgnored((s) => new Set(s).add("sp-" + c.pi))}><IcX size={11} /> Keep as is</button>
              </div>
            </div>
          ))}
        </div>
        <p className="border-t border-ink-700/70 px-4 py-2.5 text-[10.5px] leading-relaxed text-mist-500">
          Splitting is only ever suggested, never automatic. Repetition that serves a rhetorical purpose is yours to keep.
        </p>
      </div>

      <div className="flex items-center gap-2 px-1 text-[11px] text-mist-500">
        <IcCheck size={13} className="text-mint-500" />
        All actions write through the same change tracker as the editor, so every split or variation is reversible from the Changes tab.
      </div>
      </>)}
    </div>
  );
}
