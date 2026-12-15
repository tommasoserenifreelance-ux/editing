import React from "react";
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";

// Zymerex event recap, Quadri Bistrot, Milan, 10 Dec 2026.
// Audio: the opening sound effect of the Vogue reference (0-2.3 s), then an
// elegant chill lounge bed (scripts/make_zym_music.py, 96 BPM) from the drop.
// Intro: Duomo rooftop (client clip) with title, half a second of very fast
// cars, white flash into the drop. After that every cut sits on the beat of
// the bed and is a short soft dissolve with a gentle push-in.
// All in colour; footage colour-corrected per shot.
// Every clip is used once; no source moment repeats.

export const ZYM_FPS = 30;
export const ZYM_DURATION = 1464; // 48.8 s
const FPS = ZYM_FPS;
const fr = (s: number) => Math.round(s * FPS);

// ---------- font (stand-in for Halden: Fraunces, OFL) ----------
const DISPLAY = "Fraunces";
const fontHandle = delayRender("Loading Fraunces");
new FontFace(
  DISPLAY,
  `url(${staticFile("fonts/fraunces-latin-full-normal.woff2")})`,
  { weight: "100 900" },
)
  .load()
  .then((f) => document.fonts.add(f))
  .then(() => continueRender(fontHandle));

// ---------- timeline ----------
type Src = "evento" | "duomo" | "macchine";
type Fx = "fadeIn" | "flash" | "streak" | "soft";
type Shot = {
  t0: number; // s, in the edit
  t1: number;
  src: Src;
  at: number; // s, in the source
  rate?: number;
  fx?: Fx;
  zoom?: [number, number];
};

const FILES: Record<Src, string> = {
  evento: "zym/evento.mp4", // colour-corrected per shot
  duomo: "zym/duomo.mp4", // client's Duomo rooftop clip
  macchine: "zym/macchine_fast.mp4", // pre-cut: cars only, no buses
};

const DROP = 2.28; // s: flash + first downbeat of the bed
const BEAT = 60 / 96;
const SOFT_FRAMES = 4; // cross-dissolve length on soft cuts

const INTRO: Shot[] = [
  // Duomo rooftop, sped up; title over the skyline
  {
    t0: 0,
    t1: 1.76,
    src: "duomo",
    at: 1.5,
    rate: 3.5,
    fx: "fadeIn",
    zoom: [1.06, 1.12],
  },
  // cars: 16 frames, very fast, motion-blurred
  {
    t0: 1.76,
    t1: DROP,
    src: "macchine",
    at: 0,
    fx: "streak",
    zoom: [1.3, 1.3],
  },
];

// [source second, beats, rate?, zoom?] in edit order
type Row = [number, number, number?, [number, number]?];
const EVENT: Row[] = [
  [0.0, 2, 0.8, [1.12, 1.03]], // QUADRI (on the drop)
  [1.25, 2, 1, [1.03, 1.08]], // BISTROT
  [2.72, 1], // bar
  [3.85, 2], // dining room
  [52.35, 2, 0.85, [1.05, 1.12]], // pink brochure
  [29.75, 3, 1, [1.04, 1.16]], // products close-up
  [32.3, 2, 1, [1.06, 1.12]], // Linea Collagene
  [69.2, 2, 1, [1.05, 1.1]], // box
  [21.2, 2], // room + screen: speeches
  [11.5, 2],
  [8.5, 2],
  [26.5, 2],
  [17.5, 2],
  [5.4, 2],
  [24.0, 2],
  [34.8, 1],
  [38.05, 2, 1, [1.03, 1.1]], // audience
  [36.1, 2],
  [57.2, 2],
  [40.0, 2], // people talking
  [42.3, 2],
  [45.5, 2],
  [48.3, 2],
  [65.25, 3, 0.8, [1.03, 1.12]], // brindisi
  [62.1, 2], // aperitivo
  [71.3, 2],
  [75.4, 2],
  [51.45, 1], // conversation at the table
  [53.7, 2],
  [67.2, 2],
  [79.2, 2],
  [84.45, 2],
  [82.95, 2],
  [76.95, 3, 0.8, [1.1, 1.02]], // last wide of the table
];

const EDIT: Shot[] = [...INTRO];
{
  let beats = 0;
  for (const [at, n, rate, zoom] of EVENT) {
    const t0 = DROP + beats * BEAT;
    beats += n;
    EDIT.push({
      t0,
      t1: DROP + beats * BEAT,
      src: "evento",
      at,
      rate,
      zoom,
      fx: EDIT.length === INTRO.length ? "flash" : "soft",
    });
  }
}
export const LOGO_AT = EDIT[EDIT.length - 1].t1; // black from here (logo)

// ---------- shot renderer ----------
const HBlurDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id="streak" x="-20%" y="0" width="140%" height="100%">
        <feGaussianBlur stdDeviation="38 0" />
      </filter>
    </defs>
  </svg>
);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

const ShotView: React.FC<{ s: Shot; len: number }> = ({ s, len }) => {
  const f = useCurrentFrame();
  const t = Math.min(1, f / Math.max(1, len - 1));
  const [z0, z1] = s.zoom ?? [1.03, 1.08];
  let scale = z0 + (z1 - z0) * easeOut(t);
  let tx = 0;
  let opacity = 1;
  let filter: string | undefined;

  switch (s.fx) {
    case "fadeIn":
      opacity = interpolate(f, [0, 8], [0, 1], clamp);
      break;
    case "streak":
      filter = "url(#streak)";
      tx = Math.sin(f * 1.7) * 30;
      break;
    case "soft":
      opacity = interpolate(f, [0, SOFT_FRAMES], [0, 1], clamp);
      scale *= 1 + 0.025 * interpolate(f, [0, 8], [1, 0], clamp);
      break;
    default:
      break;
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity }}>
      <AbsoluteFill
        style={{
          transform: `translateX(${tx}px) scale(${scale})`,
          filter,
        }}
      >
        <OffthreadVideo
          src={staticFile(FILES[s.src])}
          startFrom={Math.round(s.at * FPS)}
          playbackRate={s.rate ?? 1}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- title ----------
const titleStyle: React.CSSProperties = {
  fontFamily: DISPLAY,
  fontWeight: 600,
  fontVariationSettings: '"opsz" 144, "SOFT" 0, "WONK" 0',
  color: "#fff",
  textAlign: "center",
  textShadow: "0 4px 40px rgba(0,0,0,0.45)",
};

const Title: React.FC<{ exitAt: number }> = ({ exitAt }) => {
  const f = useCurrentFrame();
  const inP = (d: number) => interpolate(f, [d, d + 8], [0, 1], clamp);
  const out = interpolate(f, [exitAt, exitAt + 6], [0, 1], clamp);
  const a = inP(0);
  const b = inP(6);
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        opacity: 1 - out,
        filter: `blur(${out * 14}px)`,
        transform: `scale(${1 + out * 0.08})`,
      }}
    >
      <div
        style={{
          ...titleStyle,
          fontSize: 260,
          lineHeight: 0.9,
          letterSpacing: `${-0.055 + (1 - easeOut(a)) * 0.12}em`,
          opacity: a,
          filter: `blur(${(1 - a) * 18}px)`,
        }}
      >
        milan
      </div>
      <div
        style={{
          ...titleStyle,
          fontSize: 58,
          fontWeight: 500,
          letterSpacing: "-0.02em",
          marginTop: 18,
          opacity: b,
          filter: `blur(${(1 - b) * 10}px)`,
          transform: `translateY(${(1 - easeOut(b)) * 20}px)`,
        }}
      >
        10 dicembre 2026
      </div>
    </AbsoluteFill>
  );
};

// ---------- finishing ----------
const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: 0.12, mixBlendMode: "overlay" }}>
      <svg width="100%" height="100%">
        <filter id="grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves={2}
            seed={f % 24}
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

// White flash frames: only where a shot asks for one, plus into the drop.
const FLASH_AT = EDIT.filter((s) => s.fx === "flash").map((s) => fr(s.t0));
const Flash: React.FC = () => {
  const f = useCurrentFrame();
  let o = 0;
  for (const at of FLASH_AT) {
    o = Math.max(o, interpolate(f, [at - 1, at, at + 4], [0, 0.9, 0], clamp));
  }
  return <AbsoluteFill style={{ background: "#fff", opacity: o }} />;
};

// Soft fade to black after the last shot: the rest is left for the logo.
const EndBlack: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [fr(LOGO_AT) - 12, fr(LOGO_AT)], [0, 1], clamp);
  return <AbsoluteFill style={{ background: "#000", opacity: o }} />;
};

export const ZymMilan: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <HBlurDefs />
      {EDIT.map((s, i) => {
        const from = fr(s.t0);
        // overlap into the next shot when that one dissolves in
        const next = EDIT[i + 1];
        const len =
          fr(s.t1) - from + (next && next.fx === "soft" ? SOFT_FRAMES : 0);
        return (
          <Sequence key={i} from={from} durationInFrames={len} layout="none">
            <ShotView s={s} len={len} />
          </Sequence>
        );
      })}

      {/* vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(0,0,0,0.5) 100%)",
        }}
      />

      <Sequence from={fr(0.35)} durationInFrames={fr(1.82) - fr(0.35)}>
        <Title exitAt={fr(1.62) - fr(0.35)} />
      </Sequence>

      <Flash />
      <EndBlack />
      <Grain />

      <Audio src={staticFile("zym/audio.wav")} />
    </AbsoluteFill>
  );
};
