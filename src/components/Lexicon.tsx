import React, { useMemo, useState } from "react";
import type { AppCtx } from "../state";
import { lookupLocal, rankSenses, wordForms, PHRASE_ALTS, ANTONYMS } from "../lib/dictionary";
import { classifyToken, suggestFor, lexiconStats } from "../lib/spell";
import { GB_TO_US, US_TO_GB, SYN_FORMAL, SYN_PLAIN } from "../lib/data";
import { lookupLiveDictionary, type LiveLexiconResult } from "../lib/liveResearch";
import { PanelHead, IcSearch, IcBook, IcCheck, IcCopy, IcZap, IcX, IcPlus } from "./ui";

const QUICK_WORDS = ["paradigm", "heuristic", "stylometry", "bank", "mitigate", "salient", "nuance", "empirical", "analyse", "colour", "recieve", "seperate"];

export default function Lexicon({ app }: { app: AppCtx }) {
  const [query, setQuery] = useState("paradigm");
  const [context, setContext] = useState("The study challenges the prevailing paradigm of automated detection.");
  const [live, setLive] = useState<LiveLexiconResult | null>(null);
  const [loadingLive, setLoadingLive] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [newWord, setNewWord] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const stats = useMemo(() => lexiconStats(), []);
  const word = query.trim().split(/\s+/)[0]?.replace(/[^a-zA-Z'-]/g, "") ?? "";
  const lower = word.toLowerCase();

  const localDef = useMemo(() => (lower ? lookupLocal(lower) : null), [lower]);
  const senses = useMemo(() => (lower ? rankSenses(lower, context) : []), [lower, context]);
  const forms = useMemo(() => (lower ? wordForms(lower) : []), [lower]);
  const spellAssessment = useMemo(
    () =>
      word
        ? classifyToken(word, {
            dialect: app.settings.dialect,
            userDict: new Set(app.dictionary.map((d) => d.toLowerCase())),
            original: word,
          })
        : null,
    [word, app.settings.dialect, app.dictionary],
  );
  const spellClass = spellAssessment?.category ?? null;
  const suggestions = useMemo(() => {
    if (!word || !spellAssessment) return [];
    if (["known", "user-approved", "proper-noun", "technical-term", "local-word"].includes(spellAssessment.category)) return [];
    return spellAssessment.suggestions.length
      ? spellAssessment.suggestions
      : suggestFor(word, 8, app.settings.dialect);
  }, [word, spellAssessment, app.settings.dialect]);

  const variantHint = useMemo(() => {
    if (GB_TO_US[lower]) return { other: GB_TO_US[lower], from: "British (en-GB)", to: "American (en-US)" };
    if (US_TO_GB[lower]) return { other: US_TO_GB[lower], from: "American (en-US)", to: "British (en-GB)" };
    return null;
  }, [lower]);

  const localSyns = useMemo(() => {
    const out = new Set<string>();
    for (const s of SYN_FORMAL[lower] ?? []) out.add(s);
    for (const s of SYN_PLAIN[lower] ?? []) out.add(s);
    return [...out];
  }, [lower]);

  const localAnts = useMemo(() => ANTONYMS[lower] ?? [], [lower]);

  const phraseMatches = useMemo(() => {
    const qLow = query.trim().toLowerCase();
    if (!qLow) return Object.entries(PHRASE_ALTS).slice(0, 8);
    return Object.entries(PHRASE_ALTS).filter(([k, v]) => k.includes(qLow) || v.some((x) => x.includes(qLow)));
  }, [query]);

  const runLiveLookup = async (target?: string) => {
    const w = (target ?? word).trim();
    if (!w) return;
    if (!app.online) {
      setLiveError("Offline mode is active — showing local lexicon only.");
      return;
    }
    setLoadingLive(true);
    setLiveError(null);
    const res = await lookupLiveDictionary(w);
    setLoadingLive(false);
    if (res) {
      setLive(res);
      app.log("engine", "Lexicon live lookup: " + w);
    } else {
      setLive(null);
      setLiveError("No live entry returned for “" + w + "”. Showing local intelligence.");
    }
  };

  const copy = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(text);
    setTimeout(() => setCopied(null), 1300);
    app.toast("Copied “" + text + "”");
  };

  const insertWord = (text: string) => {
    const sep = app.doc.endsWith(" ") || app.doc.endsWith("\n") ? "" : " ";
    app.setDoc(app.doc + sep + text, "Inserted from Lexicon: " + text);
    app.toast("Appended “" + text + "” to document");
  };

  const addPersonal = () => {
    const w = newWord.trim();
    if (!w) return;
    if (app.dictionary.some((x) => x.toLowerCase() === w.toLowerCase())) {
      app.toast("“" + w + "” is already in your personal dictionary", "warn");
      return;
    }
    app.setDictionary([...app.dictionary, w]);
    app.log("user", "Added “" + w + "” to personal dictionary");
    app.toast("Added “" + w + "” to personal dictionary");
    setNewWord("");
  };

  const statusTone =
    spellClass === "known" || spellClass === "user-approved" || spellClass === "proper-noun" || spellClass === "local-word"
      ? "border-mint-600/40 text-mint-300 bg-mint-900/35"
      : spellClass === "technical-term"
        ? "border-cyan-500/40 text-cyan-300 bg-cyan-900/35"
        : "border-coral-500/40 text-coral-300 bg-coral-900/35";

  return (
    <div className="mx-auto max-w-[1200px] space-y-4 p-4 lg:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="overline-label">Dictionary · Thesaurus · Spell check</p>
          <h1 className="font-display text-[24px] font-bold tracking-tight text-mist-100">Lexicon &amp; usage studio</h1>
          <p className="mt-0.5 max-w-2xl text-[12.5px] text-mist-500">
            {stats.total.toLocaleString()} local entries, morphology, word-sense disambiguation, dialect variant checks, and optional live Free Dictionary / Datamuse enrichment.
          </p>
        </div>
        <span className="chip border-mint-600/40 text-mint-300">
          {app.settings.dialect === "british" ? "en-GB rules active" : "en-US rules active"}
        </span>
      </div>

      {/* search console */}
      <div className="panel">
        <PanelHead icon={<IcSearch size={14} />} title="Lookup word or phrase" right={
          <span className="chip">{app.online ? "local + live APIs" : "offline local"}</span>
        } />
        <div className="space-y-3 p-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setLive(null); setLiveError(null); }}
              onKeyDown={(e) => e.key === "Enter" && runLiveLookup()}
              placeholder="Type any word, typo, or wordy phrase…"
              className="input-dark flex-1 text-[14px]"
            />
            <button onClick={() => runLiveLookup()} disabled={loadingLive || !word} className="btn-primary justify-center disabled:opacity-50">
              <IcZap size={14} /> {loadingLive ? "Looking up…" : "Enrich online"}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[9.5px] uppercase tracking-wider text-mist-500 mr-1">Try:</span>
            {QUICK_WORDS.map((w) => (
              <button
                key={w}
                onClick={() => { setQuery(w); setLive(null); setLiveError(null); }}
                className={"rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] transition-colors " + (lower === w ? "border-mint-500/60 bg-mint-900/50 text-mint-300" : "border-ink-600 bg-ink-800/50 text-mist-400 hover:border-ink-500 hover:text-mist-100")}
              >
                {w}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* left: definitions, spell check, WSD */}
        <div className="col-span-12 space-y-4 lg:col-span-7">
          <div className="panel">
            <PanelHead icon={<IcBook size={14} />} title={word ? `Entry · “${word}”` : "Entry"} right={
              spellAssessment && <span className={"chip " + statusTone} title={spellAssessment.why}>{spellAssessment.category}</span>
            } />
            <div className="space-y-4 p-4">
              {spellAssessment?.why && (
                <p className="rounded-md border border-ink-700 bg-ink-800/50 px-3 py-2 text-[11.5px] text-mist-300">
                  <span className="font-mono text-[9.5px] uppercase tracking-wider text-mist-500 mr-2">Spell engine</span>
                  {spellAssessment.why}
                </p>
              )}
              {liveError && (
                <p className="rounded-md border border-amber-500/30 bg-amber-900/30 px-3 py-2 text-[11.5px] text-amber-300">{liveError}</p>
              )}

              {variantHint && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-cyan-500/35 bg-cyan-900/25 px-3.5 py-2.5">
                  <p className="text-[12px] text-mist-200">
                    <span className="font-semibold text-cyan-300">Dialect pair:</span> “{word}” is {variantHint.from}; the {variantHint.to} form is <span className="font-mono text-cyan-200">{variantHint.other}</span>.
                  </p>
                  <button className="btn-ghost px-2 py-1 text-[11px]" onClick={() => copy(variantHint.other)}>Copy {variantHint.other}</button>
                </div>
              )}

              {suggestions.length > 0 && (
                <div className="rounded-md border border-coral-500/30 bg-coral-900/20 p-3.5">
                  <p className="overline-label mb-2 text-coral-300">Spell-check suggestions (edit distance + frequency)</p>
                  <div className="flex flex-wrap gap-1.5">
                    {suggestions.map((s) => (
                      <button
                        key={s}
                        onClick={() => { setQuery(s); setLive(null); }}
                        className="rounded-md border border-coral-500/35 bg-ink-850 px-2.5 py-1 font-mono text-[12px] text-mist-100 hover:border-mint-500/60 hover:text-mint-300"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {localDef && (
                <div className="paper-sheet rounded-lg border border-ink-600 p-4 text-paperink">
                  <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-paperink/55">Local academic lexicon</p>
                  <p className="mt-1 font-serif text-[16px] leading-relaxed">{localDef.def}</p>
                  <p className="mt-2 border-t border-dashed border-paperink/20 pt-2 font-serif text-[13.5px] italic text-paperink/80">
                    “{localDef.example}”
                  </p>
                </div>
              )}

              {live && live.meanings.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between">
                    <p className="overline-label text-mint-400">Live dictionary {live.phonetic ? `· ${live.phonetic}` : ""}</p>
                    <span className="font-mono text-[9.5px] text-mist-500">dictionaryapi.dev</span>
                  </div>
                  {live.meanings.map((m, idx) => (
                    <div key={idx} className="rounded-md border border-ink-700 bg-ink-800/50 p-3">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-cyan-400">{m.partOfSpeech}</p>
                      <ol className="mt-1.5 list-decimal space-y-1.5 pl-4 text-[12.5px] text-mist-200">
                        {m.definitions.map((d, j) => (
                          <li key={j}>
                            {d.definition}
                            {d.example && <p className="mt-0.5 font-serif text-[12px] italic text-mist-400">“{d.example}”</p>}
                          </li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </div>
              )}

              {!localDef && !live && suggestions.length === 0 && (
                <p className="rounded-md border border-dashed border-ink-600 px-4 py-6 text-center text-[12px] text-mist-500">
                  {word ? "Click “Enrich online” to pull full definitions and phonetic transcription for “" + word + "”." : "Enter a word above to inspect it."}
                </p>
              )}

              {/* Contextual sense ranking */}
              {senses.length > 0 && (
                <div className="space-y-2 border-t border-ink-700 pt-3">
                  <p className="overline-label">Word-sense disambiguation (context-ranked)</p>
                  <input value={context} onChange={(e) => setContext(e.target.value)} className="input-dark text-[12px]" placeholder="Edit surrounding sentence to test sense ranking…" />
                  <ul className="space-y-1.5">
                    {senses.map((s) => (
                      <li key={s.sense} className={"rounded-md border p-2.5 " + (s.likely ? "border-mint-600/50 bg-mint-900/25" : "border-ink-700 bg-ink-850")}>
                        <div className="flex items-center justify-between">
                          <span className="text-[12.5px] font-medium text-mist-100">{s.sense}</span>
                          {s.likely && <span className="chip border-mint-600/40 text-mint-300">likely sense</span>}
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {s.alts.map((a) => (
                            <button key={a} onClick={() => copy(a)} className="rounded border border-ink-600 bg-ink-800 px-2 py-0.5 text-[11px] text-mist-300 hover:border-mint-600/50 hover:text-mint-300">
                              {a}
                            </button>
                          ))}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Synonyms & Antonyms */}
              {(localSyns.length > 0 || (live?.datamuseSynonyms.length ?? 0) > 0 || localAnts.length > 0 || (live?.datamuseAntonyms.length ?? 0) > 0) && (
                <div className="grid gap-3 border-t border-ink-700 pt-3 sm:grid-cols-2">
                  <div>
                    <p className="overline-label mb-1.5">Synonyms &amp; alternatives</p>
                    <div className="flex flex-wrap gap-1.5">
                      {[...new Set([...localSyns, ...(live?.datamuseSynonyms ?? [])])].slice(0, 16).map((s) => (
                        <button key={s} onClick={() => insertWord(s)} title="Click to append to document"
                          className="rounded-md border border-mint-600/30 bg-mint-900/20 px-2 py-1 text-[11.5px] text-mint-300 hover:border-mint-500">
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="overline-label mb-1.5">Antonyms</p>
                    <div className="flex flex-wrap gap-1.5">
                      {[...new Set([...localAnts, ...(live?.datamuseAntonyms ?? [])])].slice(0, 12).map((s) => (
                        <button key={s} onClick={() => copy(s)}
                          className="rounded-md border border-ink-600 bg-ink-800 px-2 py-1 text-[11.5px] text-mist-300 hover:border-coral-500/40 hover:text-coral-300">
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Morphological forms */}
              {forms.length > 0 && (
                <div className="border-t border-ink-700 pt-3">
                  <p className="overline-label mb-1.5">Inflections &amp; morphological forms</p>
                  <div className="flex flex-wrap gap-1.5">
                    {forms.map((f) => (
                      <span key={f} className="rounded border border-ink-700 bg-ink-800/60 px-2 py-0.5 font-mono text-[11px] text-mist-300">{f}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* right: phrase concise alternatives + personal dictionary */}
        <div className="col-span-12 space-y-4 lg:col-span-5">
          <div className="panel">
            <PanelHead title="Wordy phrase → concise alternative" right={<span className="chip">{phraseMatches.length}</span>} />
            <ul className="divide-y divide-ink-700/70 p-2">
              {phraseMatches.slice(0, 9).map(([phrase, alts]) => (
                <li key={phrase} className="flex items-center justify-between gap-2 px-2 py-2">
                  <span className="text-[12px] text-mist-400 line-through decoration-coral-500/60">{phrase}</span>
                  <div className="flex items-center gap-1">
                    {alts.map((alt) => (
                      <button key={alt} onClick={() => copy(alt)}
                        className="inline-flex items-center gap-1 rounded border border-mint-600/35 bg-mint-900/25 px-2 py-0.5 font-mono text-[10.5px] text-mint-300 hover:border-mint-500">
                        {copied === alt ? <IcCheck size={10} /> : <IcCopy size={10} />} {alt}
                      </button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="panel">
            <PanelHead title={`Personal dictionary · ${app.dictionary.length}`} right={<span className="chip">persisted</span>} />
            <div className="space-y-3 p-4">
              <div className="flex gap-2">
                <input
                  value={newWord}
                  onChange={(e) => setNewWord(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addPersonal()}
                  placeholder="Protect a name, term, or acronym…"
                  className="input-dark flex-1"
                />
                <button onClick={addPersonal} className="btn-primary px-3"><IcPlus size={14} /> Add</button>
              </div>
              {app.dictionary.length === 0 ? (
                <p className="rounded-md border border-dashed border-ink-600 px-3 py-4 text-center text-[11.5px] text-mist-500">
                  Add domain terms, surnames, or brands so the spell checker never flags them.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {app.dictionary.map((w) => (
                    <span key={w} className="inline-flex items-center gap-1.5 rounded-full border border-ink-600 bg-ink-800 py-0.5 pl-2.5 pr-1 text-[11.5px] text-mist-200">
                      {w}
                      <button onClick={() => app.setDictionary(app.dictionary.filter((x) => x !== w))}
                        className="rounded-full p-0.5 text-mist-500 hover:bg-ink-700 hover:text-coral-300" aria-label={`Remove ${w}`}>
                        <IcX size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
