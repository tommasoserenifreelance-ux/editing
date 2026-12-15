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
// Soundtrack + sound design: the Vogue reference, untouched.
// Edit: cut points copied from the Vogue reference, so its sound design
// hits the cuts. Flashy moves only in the intro (Duomo rooftop, title,
// 1.4 s of very fast cars, flash into the drop); after that every cut is a
// short soft dissolve on the beat, with gentle push-ins and, from 22.7 s, a
// light handheld sway. All in colour (no B&W for this event).
// Every clip is used once; no source moment repeats.

export const ZYM_FPS = 30;
export const ZYM_DURATION = 1136; // 37.87 s = reference audio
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
  handheld?: boolean;
};

const FILES: Record<Src, string> = {
  evento: "zym/evento.mp4", // colour-corrected per shot
  duomo: "zym/duomo.mp4", // client's Duomo rooftop clip
  macchine: "zym/macchine_fast.mp4", // pre-cut: cars only, no buses
};

const HANDHELD_FROM = 22.68;
const SOFT_FRAMES = 4; // cross-dissolve length on soft cuts

// Intro is the only place with hard, flashy moves. From the drop on, every
// cut lands on the reference's cut points but dissolves softly.
const INTRO: Shot[] = [
  // Duomo rooftop, sped up; title over the skyline
  {
    t0: 0,
    t1: 4.57,
    src: "duomo",
    at: 0,
    rate: 2.4,
    fx: "fadeIn",
    zoom: [1.06, 1.14],
  },
  // cars: 42 frames, very fast, motion-blurred
  {
    t0: 4.57,
    t1: 5.97,
    src: "macchine",
    at: 0,
    fx: "streak",
    zoom: [1.3, 1.3],
  },
  // drop
  {
    t0: 5.97,
    t1: 6.72,
    src: "evento",
    at: 0.0,
    fx: "flash",
    zoom: [1.14, 1.04],
  }, // QUADRI
];

// [t0, t1, source second, rate?, zoom?]
type Row = [number, number, number, number?, [number, number]?];
const EVENT: Row[] = [
  [6.72, 7.32, 1.25, 1, [1.04, 1.1]], // BISTROT
  [7.32, 8.08, 2.72], // bar
  [8.08, 8.48, 3.9], // dining room
  [8.48, 9.24, 52.35, 1, [1.06, 1.14]], // pink brochure
  [9.24, 10.8, 29.75, 1, [1.04, 1.2]], // products close-up
  [10.8, 11.28, 32.3, 1, [1.08, 1.14]], // Linea Collagene
  [11.28, 11.92, 69.2, 1, [1.06, 1.12]], // box
  [11.92, 12.52, 21.2], // room + screen: speeches
  [12.52, 12.92, 11.5],
  [12.92, 13.56, 8.5],
  [13.56, 14.4, 26.5],
  [14.4, 14.88, 17.5],
  [14.88, 15.44, 5.4],
  [15.44, 16.24, 24.0],
  [16.24, 16.56, 34.8],
  [16.56, 17.68, 38.05, 1, [1.04, 1.12]], // audience
  [17.68, 18.4, 36.1], // people talking
  [18.4, 18.96, 57.2],
  [18.96, 19.52, 40.0],
  [19.52, 20.28, 42.3],
  [20.28, 20.76, 45.5],
  [20.76, 21.44, 48.3],
  [21.44, 22.68, 65.25, 0.75, [1.04, 1.16]], // brindisi
  [22.68, 23.08, 62.1], // aperitivo
  [23.08, 24.04, 71.3],
  [24.04, 24.56, 74.3],
  [24.56, 26.8, 75.4, 0.62, [1.06, 1.16]],
  [26.8, 27.4, 51.45], // conversation
  [27.4, 27.96, 53.7],
  [27.96, 28.64, 67.2],
  [28.64, 29.52, 82.0, 0.8], // risotto
  [29.52, 30.44, 79.2],
  [30.44, 31.56, 84.45],
  [31.56, 32.68, 82.95],
  [32.68, 36.1, 76.95, 0.57, [1.12, 1.02]], // last wide, then black for the logo
];

const EDIT: Shot[] = [
  ...INTRO,
  ...EVENT.map(
    ([t0, t1, at, rate, zoom]): Shot => ({
      t0,
      t1,
      src: "evento",
      at,
      rate,
      zoom,
      fx: "soft",
      handheld: t0 >= HANDHELD_FROM,
    }),
  ),
];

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

// gentle deterministic sway for the handheld part
const noise = (x: number, seed: number) =>
  Math.sin(x * 0.9 + seed) * 0.6 + Math.sin(x * 2.3 + seed * 1.7) * 0.4;

const ShotView: React.FC<{ s: Shot; len: number; index: number }> = ({
  s,
  len,
  index,
}) => {
  const f = useCurrentFrame();
  const t = Math.min(1, f / Math.max(1, len - 1));
  const [z0, z1] = s.zoom ?? [1.03, 1.08];
  let scale = z0 + (z1 - z0) * easeOut(t);
  let tx = 0;
  let ty = 0;
  let rot = 0;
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
  if (s.handheld) {
    tx += noise(f * 0.2, index * 3.1) * 5;
    ty += noise(f * 0.17, index * 5.7) * 5;
    rot += noise(f * 0.15, index * 2.3) * 0.25;
    scale *= 1.02;
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity }}>
      <AbsoluteFill
        style={{
          transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${scale})`,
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
  const inP = (d: number) => interpolate(f, [d, d + 12], [0, 1], clamp);
  const out = interpolate(f, [exitAt, exitAt + 6], [0, 1], clamp);
  const a = inP(0);
  const b = inP(13);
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

// Soft fade to black at 36.1 s: the rest is left for the client's logo.
const EndBlack: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [fr(35.5), fr(36.1)], [0, 1], clamp);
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
            <ShotView s={s} len={len} index={i} />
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

      <Sequence from={fr(2.1)} durationInFrames={fr(4.45) - fr(2.1)}>
        <Title exitAt={fr(4.2) - fr(2.1)} />
      </Sequence>

      <Flash />
      <EndBlack />
      <Grain />

      <Audio src={staticFile("zym/musica.wav")} />
    </AbsoluteFill>
  );
};
