import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TalkingHead } from "../Nad/scenes";
import { Sfx } from "../Testosterone/primitives";
import { FPS, sec } from "../Testosterone/theme";
import { ColorBars, Grain, mont, ref, Room, Vignette } from "../IvTherapy/fx";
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

const TONES = {
  light: { bg: "#FFFFFF", fg: "#141416", sub: "#5A5A60" },
  yellow: { bg: ref.yellow, fg: "#141416", sub: "#3A3200" },
  red: { bg: ref.red, fg: "#FFFFFF", sub: "#FFE3E3" },
  dark: { bg: "#141416", fg: "#FFFFFF", sub: "#C9C9CF" },
};

const Sticker: React.FC<StickerProps> = ({ emoji, text, sub, subAt, at, until, x, y, rot = -4, tone = "light", size = 64 }) => {
  const frame = useCurrentFrame(); // relative to `at`
  const { fps, width, height } = useVideoConfig();
  const dur = sec(until - at);
  const s = spring({ frame, fps, config: { damping: 11, mass: 0.55 } });
  const out = interpolate(frame, [dur - 6, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const wob = Math.sin(frame / 18) * 1.2;
  const subF = subAt !== undefined ? frame - sec(subAt - at) : 9999;
  const subK = spring({ frame: subF, fps, config: { damping: 14, mass: 0.5 } });
  const c = TONES[tone];
  return (
    <div
      style={{
        position: "absolute",
        left: width * x,
        top: height * y,
        transform: `translate(-50%,-50%) rotate(${rot + wob}deg) scale(${s * (0.6 + 0.4 * out)})`,
        opacity: out,
        background: c.bg,
        color: c.fg,
        borderRadius: 30,
        border: "6px solid #fff",
        boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
        padding: `${size * 0.22}px ${size * 0.5}px ${size * 0.28}px`,
        display: "flex",
        alignItems: "center",
        gap: size * 0.3,
        whiteSpace: "nowrap",
      }}
    >
      {emoji ? <div style={{ fontSize: size * 1.25, lineHeight: 1 }}>{emoji}</div> : null}
      <div>
        <div style={{ fontFamily: mont, fontWeight: 900, fontStyle: "italic", fontSize: size, lineHeight: 1, letterSpacing: "-0.01em" }}>{text}</div>
        {sub ? (
          <div
            style={{
              fontFamily: mont,
              fontWeight: 800,
              fontSize: size * 0.62,
              color: c.sub,
              marginTop: size * 0.12,
              maxHeight: subK * size,
              opacity: subK,
              overflow: "hidden",
            }}
          >
            {sub}
          </div>
        ) : null}
      </div>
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
        <Grain opacity={0.05} />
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
