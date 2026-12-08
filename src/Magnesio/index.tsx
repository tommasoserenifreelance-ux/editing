import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TalkingHead } from "../Nad/scenes";
import { Sfx } from "../Testosterone/primitives";
import { FPS, sec } from "../Testosterone/theme";
import { ColorBars, Room, Vignette } from "../IvTherapy/fx";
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
  emoji: string;
  at: number; // seconds (absolute)
  until: number; // seconds (absolute)
  x: number;
  y: number;
  rot?: number;
  size?: number;
};

/** A bare emoji (no box) that pops in with a little bounce and floats. */
const Sticker: React.FC<StickerProps> = ({ emoji, at, until, x, y, rot = -6, size = 170 }) => {
  const frame = useCurrentFrame(); // relative to `at`
  const { fps, width, height } = useVideoConfig();
  const dur = sec(until - at);
  const s = spring({ frame, fps, config: { damping: 9, mass: 0.5 } });
  const out = interpolate(frame, [dur - 6, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bob = Math.sin(frame / 14 + x * 9) * 8;
  const wob = Math.sin(frame / 20 + y * 7) * 4;
  return (
    <div
      style={{
        position: "absolute",
        left: width * x,
        top: height * y + bob,
        transform: `translate(-50%,-50%) rotate(${rot + wob}deg) scale(${s * (0.4 + 0.6 * out)})`,
        opacity: out,
        fontSize: size,
        lineHeight: 1,
        filter: "drop-shadow(0 12px 18px rgba(0,0,0,0.45))",
      }}
    >
      {emoji}
    </div>
  );
};

// emojis sit beside the head / on the shoulders, never on the face or the captions
const L = 0.17;
const R = 0.83;
const STICKERS: StickerProps[] = (() => {
  const t = (w: string, after: number) => wt(w, after) - 0.05;
  const list: StickerProps[] = [];
  list.push({ emoji: "🤔", at: 0.15, until: t("300", 2), x: R, y: 0.3, rot: 8 });
  list.push({ emoji: "🧬", at: t("300", 2), until: t("Tradotto", 4), x: L, y: 0.47, rot: -8 });
  list.push({ emoji: "⚙️", at: t("inceppano", 7), until: t("Per", 8.8), x: R, y: 0.34, rot: 10, size: 150 });
  // symptoms, one per word
  const sy = t("Crampi", 11);
  const end = t("Ma", 15);
  list.push({ emoji: "🦵", at: sy, until: end, x: R, y: 0.2, rot: -10, size: 140 });
  list.push({ emoji: "🥱", at: t("stanchezza", sy), until: end, x: R, y: 0.34, rot: 8, size: 140 });
  list.push({ emoji: "😴", at: t("sonno", sy), until: end, x: L, y: 0.47, rot: 6, size: 140 });
  list.push({ emoji: "⚡", at: t("tensione", sy), until: end, x: R, y: 0.48, rot: -8, size: 140 });
  // the forms: one emoji on the use, alternating sides
  const forms: [string, number, string][] = [
    ["pigro", 23.5, "🚽"],
    ["sonno", 29, "😴"],
    ["energia", 36, "⚡"],
    ["lassativo", 41, "🧻"],
    ["cervello", 52, "🧠"],
    ["cardiovascolare", 63.5, "❤️"],
  ];
  forms.forEach(([w, after, emoji], i) => {
    const at = t(w, after);
    const until = Math.min(at + 3.2, i < forms.length - 1 ? t(forms[i + 1][0], forms[i + 1][1]) : 99);
    list.push({ emoji, at, until, x: i % 2 ? L : R, y: i % 2 ? 0.47 : 0.32, rot: i % 2 ? -8 : 8 });
  });
  // the twist on oxide
  list.push({ emoji: "❌", at: t("Poco", 43.5), until: t("generale", 46.8) + 0.6, x: L, y: 0.47, rot: -6, size: 150 });
  // the plate
  list.push({ emoji: "🥬", at: t("verdura", 68.8), until: t("Non", 70.4), x: R, y: 0.32, rot: 8 });
  // the close
  list.push({ emoji: "🎯", at: t("forma", 73), until: END - 1.2, x: L, y: 0.47, rot: -8 });
  return list;
})();

/* ------------------------------------------------------------------ */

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
      <Kinetic chunks={CHUNKS} visible={() => ({ on: true, end: VOICE_END + 0.05 })} />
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
