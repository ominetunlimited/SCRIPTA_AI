// Human Writing Style, Voice, Emotion, Culture, Tempo & Rhythm Engine
// Profiles the emotional tone, reading tempo, rhythmic arc, and human-style
// benchmark similarity of any draft or paragraph.

import { splitSentences, wordTokens } from "./analysis";
import { countSyllables } from "./sentenceStructuring";
import type { RewriteMode } from "./paraphrase";

export interface EmotionAxis {
  label: string;
  score: number; // 0..100
  cue: string;
}

export interface TempoProfile {
  readingWpmEstimate: number;
  breathability: number; // 0..100 (punctuated pauses + clause balance)
  pattern: string; // e.g. "S · M · L · S · M"
  patternHint: string;
  sentenceBeats: { idx: number; words: number; syllables: number; band: "S" | "M" | "L" }[];
}

export interface HumanStyleMatch {
  id: string;
  label: string;
  fitPct: number;
  description: string;
}

export interface VoiceProfileReport {
  emotions: EmotionAxis[];
  dominantEmotion: string;
  tempo: TempoProfile;
  cultureLabel: string;
  pronounStance: "Personal (I/me)" | "Collective (we/our)" | "Direct (you/your)" | "Impersonal / Objective";
  styleMatches: HumanStyleMatch[];
  voiceVerdict: string;
}

export interface EditorVoicePreset {
  id: string;
  label: string;
  mode: RewriteMode;
  hint: string;
  tone: string;
}

// One-click voice presets right inside the Editor toolbar!
export const EDITOR_VOICE_PRESETS: EditorVoicePreset[] = [
  { id: "human", label: "Human", mode: "natural", hint: "Varied cadence, natural contractions, zero robotic stiffness", tone: "#55b388" },
  { id: "smooth", label: "Smooth", mode: "standard", hint: "Fluid transitions, trimmed filler, crisp readability", tone: "#7ab8c8" },
  { id: "literary", label: "Literary", mode: "literary", hint: "Cadence, texture, stronger verbs, joined rhythm", tone: "#a58fc4" },
  { id: "technical", label: "Technical", mode: "technical", hint: "Precise terminology, expanded forms, analytical clarity", tone: "#7ab8c8" },
  { id: "official", label: "Official", mode: "legal", hint: "Formal, authoritative, unambiguous institutional register", tone: "#b08a4a" },
  { id: "academic", label: "Academic", mode: "academic", hint: "Scholarly lexicon, hedged claims, formal connectors", tone: "#79c9a1" },
  { id: "journalistic", label: "Journalistic", mode: "journalistic", hint: "Punchy leads, active verbs, tight newsroom pacing", tone: "#c98f5a" },
  { id: "lyrical", label: "Lyrical", mode: "lyrical", hint: "Warm sensory vocabulary, musical flow", tone: "#d28578" },
  { id: "concise", label: "Concise", mode: "concise", hint: "Cut every redundant word without losing meaning", tone: "#a3d9bd" },
  { id: "nigerian", label: "Nigerian Acad.", mode: "nigerian", hint: "British academic base with respectful formal connectors", tone: "#c9a45c" },
];

const LEX = {
  warmth: ["care", "trust", "hope", "kind", "human", "owe", "help", "support", "warm", "welcome", "share", "story", "heart", "empathy", "together", "friend", "community"],
  authority: ["must", "require", "policy", "institution", "standard", "evidence", "framework", "govern", "enforce", "mandate", "rule", "regime", "principle", "rigour", "rigor", "criteria"],
  urgency: ["urgent", "critical", "now", "immediately", "risk", "danger", "alarm", "crisis", "warning", "consequence", "threat", "deadline", "quickly", "rapid", "wrongly"],
  analytical: ["analysis", "data", "model", "measure", "metric", "probability", "statistical", "study", "method", "variable", "estimate", "ratio", "empirical", "hypothesis", "corpus", "index"],
  reflection: ["perhaps", "wonder", "question", "reflect", "meaning", "remember", "quiet", "honest", "doubt", "uncertain", "thought", "consider", "weigh", "judgement", "judgment"],
  tension: ["but", "however", "yet", "conflict", "dispute", "fail", "wrong", "trap", "penalty", "punish", "ban", "restrict", "false", "flaw", "problem", "cannot", "never"],
};

function countHits(words: string[], bank: string[]): number {
  const s = new Set(bank);
  let n = 0;
  for (const w of words) if (s.has(w)) n++;
  return n;
}

export function analyzeVoiceProfile(text: string): VoiceProfileReport {
  const words = wordTokens(text);
  const sents = splitSentences(text).map((s) => s.trim()).filter(Boolean);
  const n = Math.max(1, words.length);
  const lower = text.toLowerCase();

  const scale = (hits: number) => (words.length === 0 ? 0 : Math.min(100, Math.round(14 + (hits / n) * 950)));
  const emotions: EmotionAxis[] = [
    { label: "Warmth", score: scale(countHits(words, LEX.warmth)), cue: "Human-centred & empathetic diction" },
    { label: "Authority", score: scale(countHits(words, LEX.authority)), cue: "Decisive, institutional framing" },
    { label: "Urgency", score: scale(countHits(words, LEX.urgency)), cue: "Stakes, immediacy & consequence" },
    { label: "Analytical", score: scale(countHits(words, LEX.analytical)), cue: "Measured, evidence-oriented language" },
    { label: "Reflection", score: scale(countHits(words, LEX.reflection)), cue: "Nuanced, questioning voice" },
    { label: "Tension", score: scale(countHits(words, LEX.tension)), cue: "Contrast, friction & counter-pressure" },
  ];

  const dominantEmotion = [...emotions].sort((a, b) => b.score - a.score)[0]?.label ?? "Balanced";

  // Tempo & Rhythm
  const beats = sents.map((s, idx) => {
    const t = wordTokens(s);
    const syl = t.reduce((sum, w) => sum + countSyllables(w), 0);
    const band: "S" | "M" | "L" = t.length <= 12 ? "S" : t.length <= 24 ? "M" : "L";
    return { idx: idx + 1, words: t.length, syllables: syl, band };
  });

  const pauses = (text.match(/[,;:—–()]/g) ?? []).length;
  const avgLen = beats.length ? beats.reduce((a, b) => a + b.words, 0) / beats.length : 0;
  const variance = beats.length > 1 ? beats.reduce((a, b) => a + Math.pow(b.words - avgLen, 2), 0) / beats.length : 0;
  const sd = Math.sqrt(variance);

  const avgSyl = words.length ? words.reduce((a, w) => a + countSyllables(w), 0) / words.length : 1.4;
  const readingWpmEstimate = Math.round(Math.max(115, Math.min(235, 250 - avgSyl * 52)));
  const breathability = Math.min(100, Math.max(18, Math.round(78 - Math.abs(avgLen - 17) * 2.2 + Math.min(20, (pauses / Math.max(1, sents.length)) * 11))));
  const pattern = beats.slice(0, 10).map((b) => b.band).join(" · ") || "—";
  const transitions = beats.slice(1).filter((b, i) => b.band !== beats[i].band).length;
  const patternHint =
    beats.length < 3
      ? "Write 3+ sentences to profile cadence."
      : transitions >= Math.floor(beats.length * 0.5)
        ? "Musical alternation — feels genuinely human-edited."
        : sd < 4.5
          ? "Flat beat pattern — mix short punches (≤10w) with longer flowing lines."
          : "Measured steady tempo suitable for formal reading.";

  // Pronoun stance
  const firstS = (lower.match(/\b(i|me|my|mine)\b/g) ?? []).length;
  const firstP = (lower.match(/\b(we|us|our|ours)\b/g) ?? []).length;
  const second = (lower.match(/\b(you|your|yours)\b/g) ?? []).length;
  let pronounStance: VoiceProfileReport["pronounStance"] = "Impersonal / Objective";
  if (firstS >= 2 && firstS >= firstP) pronounStance = "Personal (I/me)";
  else if (firstP >= 2) pronounStance = "Collective (we/our)";
  else if (second >= 2) pronounStance = "Direct (you/your)";

  // Culture lens
  const gbHits = (lower.match(/\b(colour|behaviour|analyse|organisation|programme|centre|judgement|defence|whilst|amongst)\b/g) ?? []).length;
  const usHits = (lower.match(/\b(color|behavior|analyze|organization|program|center|judgment|defense)\b/g) ?? []).length;
  const waHits = (lower.match(/\b(nigerian|lagos|abuja|west africa|africa|okada|danfo|ubuntu|harambee|griot|severally|gist|naira|harmattan)\b/g) ?? []).length;
  let cultureLabel = "International / Neutral English";
  if (waHits >= 1 && gbHits >= usHits) cultureLabel = "West African / Commonwealth Academic";
  else if (waHits >= 1) cultureLabel = "African / Multicultural Context";
  else if (gbHits > usHits) cultureLabel = "British / Commonwealth Register";
  else if (usHits > gbHits) cultureLabel = "American Editorial Register";

  // Canonical human writing style proximity benchmarks
  const fit = (targetAvg: number, targetSd: number, targetSyl: number) => {
    const d = Math.abs(avgLen - targetAvg) * 2.2 + Math.abs(sd - targetSd) * 3.1 + Math.abs(avgSyl - targetSyl) * 28;
    return Math.max(12, Math.min(98, Math.round(100 - d)));
  };

  const styleMatches: HumanStyleMatch[] = [
    { id: "essayist", label: "Editorial Essayist", fitPct: fit(19, 8.5, 1.55), description: "Confident rhythm, personal stake, crisp turns." },
    { id: "academic", label: "Peer-Reviewed Research", fitPct: fit(23, 6.5, 1.82), description: "Dense precision, measured qualification." },
    { id: "journalist", label: "Investigative Journalism", fitPct: fit(15, 7.2, 1.48), description: "Short leads, concrete actors, momentum." },
    { id: "literary", label: "Literary Narrative", fitPct: fit(18, 10.5, 1.45), description: "Wide rhythmic swing, sensory texture." },
    { id: "official", label: "Official / Policy Brief", fitPct: fit(25, 5.5, 1.76), description: "Authoritative structure, unambiguous scope." },
    { id: "technical", label: "Technical Spec", fitPct: fit(16, 4.8, 1.68), description: "Direct declarative clarity, low flourish." },
  ].sort((a, b) => b.fitPct - a.fitPct);

  const top = styleMatches[0];
  const voiceVerdict = `Reads closest to ${top.label} (${top.fitPct}% fit) with a ${dominantEmotion.toLowerCase()} undertone at ~${readingWpmEstimate} WPM.`;

  return {
    emotions,
    dominantEmotion,
    tempo: { readingWpmEstimate, breathability, pattern, patternHint, sentenceBeats: beats },
    cultureLabel,
    pronounStance,
    styleMatches,
    voiceVerdict,
  };
}
