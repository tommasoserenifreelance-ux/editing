import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TalkingHead } from "../Nad/scenes";
import { Sfx } from "../Testosterone/primitives";
import { FPS, sec } from "../Testosterone/theme";
import { ColorBars, mont, ref, Room, Vignette } from "../IvTherapy/fx";
import { chunksOf, Kinetic, Word } from "../IvTherapy/kinetic";
import words from "./words.json";

/*
 * "Magnesio: le forme" — vertical IG reel (~77 s). Speaker only (no B-roll):
 * the usual kinetic captions plus stickers that pop on the chest area,
 * between the face and the captions, and never repeat the caption keywords.
 */

const W = words as Word[];
const norm = (w: string) => w.replace(/[.,?:!]/g, "").toLowerCase();
const wt = (text: string, after = 0) => {
  const hit = W.find((x) => x.s >= after - 0.01 && norm(x.w) === norm(text));
  if (!hit) throw new Error(`word not found: ${text} after ${after}`);
  return hit.s;
};
const VOICE_END = 75.35;
const END = VOICE_END + 1.8;
export const MAG_FPS = FPS;
export const MAG_IG_DURATION = sec(END);

/* ------------------------------------------------------------------ */
/* Stickers                                                             */
/* ------------------------------------------------------------------ */

type StickerProps = {
  emoji?: string;
  text: string;
  sub?: string;
  subAt?: number; // seconds (absolute)
  at: number; // seconds (absolute)
  until: number; // seconds (absolute)
  x: number;
  y: number;
  rot?: number;
  tone?: "light" | "yellow" | "red" | "dark";
  size?: number;
};

// CapCut-style text boxes: flat colour, tight corners, upright heavy type,
// each line its own box, emoji stuck on the corner. No glow, no glass.
const TONES = {
  light: { bg: "#FFFFFF", fg: "#111111" },
  yellow: { bg: "#FFD60A", fg: "#111111" },
  red: { bg: "#FF3B30", fg: "#FFFFFF" },
  dark: { bg: "#111111", fg: "#FFFFFF" },
};

const Box: React.FC<{ text: string; bg: string; fg: string; size: number; k: number; rot: number }> = ({ text, bg, fg, size, k, rot }) => (
  <div
    style={{
      display: "inline-block",
      background: bg,
      color: fg,
      fontFamily: mont,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1.05,
      letterSpacing: "-0.015em",
      padding: `${size * 0.1}px ${size * 0.28}px ${size * 0.14}px`,
      borderRadius: size * 0.16,
      whiteSpace: "nowrap",
      transform: `rotate(${rot}deg) scale(${k})`,
    }}
  >
    {text}
  </div>
);

const Sticker: React.FC<StickerProps> = ({ emoji, text, sub, subAt, at, until, x, y, rot = -4, tone = "light", size = 64 }) => {
  const frame = useCurrentFrame(); // relative to `at`
  const { fps, width, height } = useVideoConfig();
  const dur = sec(until - at);
  // CapCut "pop": quick overshoot, then it just sits there
  const s = spring({ frame, fps, config: { damping: 8, mass: 0.4, stiffness: 220 } });
  const out = interpolate(frame, [dur - 4, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const e = spring({ frame: frame - 3, fps, config: { damping: 7, mass: 0.4, stiffness: 200 } });
  const subK = subAt !== undefined ? spring({ frame: frame - sec(subAt - at), fps, config: { damping: 8, mass: 0.4, stiffness: 220 } }) : 0;
  const c = TONES[tone];
  return (
    <div
      style={{
        position: "absolute",
        left: width * x,
        top: height * y,
        transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s * out})`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: size * 0.08,
      }}
    >
      <div style={{ position: "relative" }}>
        <Box text={text} bg={c.bg} fg={c.fg} size={size} k={1} rot={0} />
        {emoji ? (
          <div
            style={{
              position: "absolute",
              left: -size * 1.05,
              top: -size * 0.62,
              fontSize: size * 1.15,
              lineHeight: 1,
              transform: `rotate(-14deg) scale(${e})`,
            }}
          >
            {emoji}
          </div>
        ) : null}
      </div>
      {sub && subK > 0.01 ? <Box text={sub} bg="#FFFFFF" fg="#111111" size={size * 0.6} k={subK} rot={-rot * 0.6} /> : null}
    </div>
  );
};

const STICKERS: (StickerProps & { sfx?: "pop1" | "pop2" | "pop3" })[] = (() => {
  const t = (w: string, after: number) => wt(w, after) - 0.05;
  const list: (StickerProps & { sfx?: "pop1" | "pop2" | "pop3" })[] = [];
  // hook
  list.push({ emoji: "🤔", text: "Quale magnesio?", at: 0.15, until: t("300", 2), x: 0.5, y: 0.505, rot: -3, tone: "yellow", size: 70 });
  list.push({ emoji: "🧬", text: "300+ reazioni", at: t("300", 2), until: t("Tradotto", 4), x: 0.5, y: 0.505, rot: 3 });
  // symptoms, one per word, around the chest
  const sy = t("Crampi", 11);
  const end = t("Ma", 15);
  list.push({ emoji: "🦵", text: "Crampi", at: sy, until: end, x: 0.3, y: 0.55, rot: -6, size: 60 });
  list.push({ emoji: "🥱", text: "Stanchezza", at: t("stanchezza", sy), until: end, x: 0.68, y: 0.6, rot: 5, size: 60 });
  list.push({ emoji: "🌙", text: "Sonno", at: t("sonno", sy), until: end, x: 0.3, y: 0.67, rot: 4, size: 60 });
  list.push({ emoji: "⚡", text: "Tensione", at: t("tensione", sy), until: end, x: 0.68, y: 0.72, rot: -5, size: 60 });
  // the forms
  const forms: [string, number, string, string, string, number][] = [
    ["citrato", 19, "🌀", "Citrato", "intestino pigro", 0],
    ["bisglicinato", 25, "😴", "Bisglicinato", "sonno · stomaco", 0],
    ["malato", 31, "⚡", "Malato", "energia", 0],
    ["L'ossido", 37.5, "🚽", "Ossido", "lassativo", 0],
    ["L-treonato", 47.5, "🧠", "L-treonato", "cervello · memoria", 0],
    ["taurato", 58.5, "❤️", "Taurato", "cuore", 0],
  ];
  const subWord: Record<string, [string, number]> = {
    citrato: ["l'intestino", 22],
    bisglicinato: ["sonno", 29],
    malato: ["energia", 36],
    "L'ossido": ["lassativo", 41],
    "L-treonato": ["cervello", 52],
    taurato: ["cardiovascolare", 63.5],
  };
  forms.forEach(([w, after, emoji, name, sub], i) => {
    const at = t(w, after);
    const until = i < forms.length - 1 ? t(forms[i + 1][0], forms[i + 1][1]) : t("E", 65);
    const [sw, sa] = subWord[w];
    list.push({ emoji, text: name, sub, subAt: t(sw, sa), at, until, x: 0.5, y: 0.505, rot: i % 2 ? 3 : -3, tone: w === "L'ossido" ? "light" : "yellow", size: 70 });
  });
  // the twist on oxide
  list.push({ emoji: "❌", text: "per la carenza", at: t("Poco", 43.5), until: t("L-treonato", 47.5), x: 0.74, y: 0.45, rot: 8, tone: "red", size: 46 });
  // the plate
  list.push({ emoji: "🥬", text: "Foglia verde", at: t("verdura", 68.8), until: t("Non", 70.4), x: 0.5, y: 0.505, rot: -3, size: 64 });
  // the close
  list.push({ emoji: "🎯", text: "La forma giusta", at: t("forma", 73), until: END - 1.2, x: 0.5, y: 0.505, rot: 3, tone: "yellow", size: 70 });
  return list;
})();

// the symptom list lives in the stickers: no captions over it
const SYM_FROM = wt("Crampi", 11) - 0.05;
const SYM_TO = wt("Ma", 15) - 0.05;

const CHUNKS = chunksOf(
  W.filter((w) => w.s < VOICE_END),
  [],
  { yellow: ["inceppano", "differenza", "carenza", "efficiente", "obiettivo", "piatto"], red: ["generico", "male"] },
);

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [2, 12], [0, 1], { extrapolateRight: "clamp" });
  return (
    <Room>
      <Img
        src={staticFile("nadig/logo-white.png")}
        style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: k, transform: `scale(${1.5 + 0.25 * k})` }}
      />
    </Room>
  );
};

export const MagnesioIG: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Sequence durationInFrames={sec(VOICE_END + 0.05)}>
      <AbsoluteFill>
        {/* steady framing: the pre-edit changes framing only between topics, no punch-ins */}
        <TalkingHead start={0} framing="wide" src="mag/clip.mp4" anchor="50% 0%" />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.5))" }} />
        <Vignette strength={0.4} />
      </AbsoluteFill>
      {STICKERS.map((s, i) => (
        <Sequence key={i} from={sec(s.at)} durationInFrames={Math.max(2, sec(s.until - s.at))} layout="none">
          <Sticker {...s} />
          <Sfx at={0} name={(["pop1", "pop2", "pop3"] as const)[i % 3]} volume={0.16} />
        </Sequence>
      ))}
      <Kinetic chunks={CHUNKS} visible={(t) => (t >= SYM_FROM && t < SYM_TO ? { on: false, end: SYM_TO } : { on: true, end: t < SYM_FROM ? SYM_FROM : VOICE_END + 0.05 })} />
    </Sequence>
    <Sequence from={sec(VOICE_END + 0.05)}>
      <EndCard />
      <ColorBars at={0} dur={5} />
    </Sequence>
    <Sequence durationInFrames={sec(VOICE_END + 0.3)} layout="none">
      <Audio src={staticFile("mag/voice.m4a")} volume={0.95} />
    </Sequence>
    <Audio src={staticFile("mag/music.m4a")} volume={0.55} />
  </AbsoluteFill>
);
