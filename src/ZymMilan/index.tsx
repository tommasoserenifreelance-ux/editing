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
// Edit: cut points copied from the Vogue reference, so every hit of its
// sound design lands on a cut. Effects follow its sections:
//   0-6 s     intro (camera moves of the Convivio reference): Milan + title
//   6-13.5    clean hard cuts, a couple of white flash frames
//   13.5-17.7 quick inserts with a zoom punch
//   17.7-22.7 spin / whip / zoom-blur transitions
//   22.7-end  black & white, handheld, black frame + flash, whip out,
//             static exterior, then black (space for the client logo)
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
type Src = "evento" | "milano" | "macchine";
type Fx = "cut" | "fadeIn" | "flash" | "punch" | "spin" | "whip" | "zoomBlur";
type Shot = {
  t0: number; // s, in the edit
  t1: number;
  src: Src;
  at: number; // s, in the source
  rate?: number;
  fx?: Fx;
  zoom?: [number, number];
  panX?: [number, number]; // px, lateral dolly
  bw?: boolean;
  shake?: boolean;
};

const FILES: Record<Src, string> = {
  evento: "zym/evento.mp4", // colour-corrected per shot
  milano: "zym/milano.mp4",
  macchine: "zym/macchine.mp4",
};

const BW_FROM = 22.68;

const EDIT: Shot[] = (
  [
    // --- intro: Milan (Convivio-style lateral moves) ---
    {
      t0: 0,
      t1: 1.96,
      src: "milano",
      at: 0.2,
      rate: 1.2,
      fx: "fadeIn",
      zoom: [1.16, 1.08],
      panX: [50, -50],
    }, // Duomo
    {
      t0: 1.96,
      t1: 4.28,
      src: "milano",
      at: 5.17,
      rate: 0.95,
      fx: "flash",
      zoom: [1.06, 1.14],
      panX: [-40, 40],
    }, // Bosco Verticale + title
    // cars: added below (one pass, ~0.6 s)
    {
      t0: 4.88,
      t1: 6.0,
      src: "milano",
      at: 2.72,
      rate: 1.2,
      fx: "whip",
      zoom: [1.08, 1.3],
    }, // Galleria, push in to the drop

    // --- drop: clean hard cuts ---
    {
      t0: 6.0,
      t1: 6.72,
      src: "evento",
      at: 0.0,
      fx: "flash",
      zoom: [1.14, 1.04],
    }, // QUADRI
    { t0: 6.72, t1: 7.32, src: "evento", at: 1.25, zoom: [1.04, 1.1] }, // BISTROT
    { t0: 7.32, t1: 8.08, src: "evento", at: 2.72 }, // bar
    { t0: 8.08, t1: 8.48, src: "evento", at: 3.9 }, // dining room
    { t0: 8.48, t1: 9.24, src: "evento", at: 52.35, zoom: [1.06, 1.14] }, // pink brochure
    { t0: 9.24, t1: 10.8, src: "evento", at: 29.75, zoom: [1.04, 1.22] }, // products close-up
    { t0: 10.8, t1: 11.28, src: "evento", at: 32.3, zoom: [1.1, 1.16] }, // Linea Collagene
    {
      t0: 11.28,
      t1: 11.92,
      src: "evento",
      at: 69.2,
      fx: "flash",
      zoom: [1.06, 1.12],
    }, // box
    { t0: 11.92, t1: 12.52, src: "evento", at: 21.2 }, // room + screen
    { t0: 12.52, t1: 12.92, src: "evento", at: 11.5 }, // speaker
    { t0: 12.92, t1: 13.56, src: "evento", at: 8.5 },
    // --- quick inserts with a zoom punch ---
    { t0: 13.56, t1: 14.4, src: "evento", at: 26.5, fx: "punch" },
    { t0: 14.4, t1: 14.88, src: "evento", at: 17.5, fx: "punch" },
    { t0: 14.88, t1: 15.44, src: "evento", at: 5.4 },
    { t0: 15.44, t1: 16.24, src: "evento", at: 24.0, fx: "punch" },
    { t0: 16.24, t1: 16.56, src: "evento", at: 34.8 },
    { t0: 16.56, t1: 17.68, src: "evento", at: 38.05, zoom: [1.04, 1.14] }, // audience
    // --- spin / whip / zoom-blur ---
    { t0: 17.68, t1: 18.4, src: "evento", at: 36.1, fx: "spin" },
    { t0: 18.4, t1: 18.96, src: "evento", at: 57.2 },
    { t0: 18.96, t1: 19.52, src: "evento", at: 40.0 },
    { t0: 19.52, t1: 20.28, src: "evento", at: 42.3, fx: "whip" },
    { t0: 20.28, t1: 20.76, src: "evento", at: 45.5 },
    { t0: 20.76, t1: 21.44, src: "evento", at: 48.3, fx: "spin" },
    {
      t0: 21.44,
      t1: 22.68,
      src: "evento",
      at: 65.25,
      rate: 0.75,
      fx: "zoomBlur",
      zoom: [1.04, 1.2],
    }, // brindisi
    // --- black & white, handheld ---
    { t0: 22.68, t1: 23.08, src: "evento", at: 62.1, fx: "whip" }, // aperitivo
    { t0: 23.08, t1: 24.04, src: "evento", at: 71.3 },
    { t0: 24.04, t1: 24.56, src: "evento", at: 74.3 },
    {
      t0: 24.56,
      t1: 26.8,
      src: "evento",
      at: 75.4,
      rate: 0.65,
      fx: "whip",
      zoom: [1.06, 1.18],
    },
    { t0: 26.8, t1: 27.4, src: "evento", at: 51.45 },
    { t0: 27.4, t1: 27.96, src: "evento", at: 53.7, fx: "punch" },
    { t0: 27.96, t1: 28.64, src: "evento", at: 67.2 },
    { t0: 28.64, t1: 29.52, src: "evento", at: 82.0, rate: 0.8, fx: "spin" }, // risotto
    { t0: 29.52, t1: 30.44, src: "evento", at: 79.2 },
    // 30.44-30.60 black
    { t0: 30.6, t1: 31.56, src: "evento", at: 84.45, fx: "flash" },
    { t0: 31.56, t1: 32.68, src: "evento", at: 82.95 },
    { t0: 32.68, t1: 34.32, src: "evento", at: 76.95, zoom: [1.12, 1.04] },
    // whip out into a static exterior, like the reference's last shot
    {
      t0: 34.32,
      t1: 36.1,
      src: "milano",
      at: 7.45,
      rate: 0.9,
      fx: "whip",
      zoom: [1.06, 1.06],
    }, // Castello
    // 36.1 -> end: black, space for the logo
  ] as Shot[]
).map((s) =>
  s.t0 >= BW_FROM ? { ...s, bw: true, shake: s.src === "evento" } : s,
);

// Cars: a single sped-up pass. Windows checked frame by frame: cars only,
// no red pixels (no London buses).
const CAR_BITS: [number, number][] = [
  [4.27, 4.63],
  [7.23, 7.7],
  [8.1, 8.6],
  [9.07, 9.45],
];
{
  const rate = 2.6; // 4+5+5+4 frames = 0.6 s exactly
  let t = 4.28;
  for (const [a, b] of CAR_BITS) {
    const n = Math.max(2, Math.floor(((b - a) / rate) * FPS));
    const t1 = Math.min(4.88, t + n / FPS);
    EDIT.push({
      t0: t,
      t1,
      src: "macchine",
      at: a,
      rate,
      fx: "whip",
      zoom: [1.3, 1.3],
    });
    t = t1;
    if (t >= 4.88) break;
  }
}

// ---------- shot renderer ----------
const HBlurDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      {Array.from({ length: 81 }, (_, i) => (
        <filter
          key={i}
          id={`hb-${i}`}
          x="-20%"
          y="0"
          width="140%"
          height="100%"
        >
          <feGaussianBlur stdDeviation={`${i} 0`} />
        </filter>
      ))}
    </defs>
  </svg>
);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

// cheap deterministic noise for the handheld shake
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
  let tx = s.panX ? s.panX[0] + (s.panX[1] - s.panX[0]) * t : 0;
  let ty = 0;
  let rot = 0;
  let hblur = 0;
  let blur = 0;
  let opacity = 1;
  const dir = index % 2 ? -1 : 1;

  const p = (n: number) => interpolate(f, [0, n], [1, 0], clamp); // 1 -> 0
  switch (s.fx) {
    case "fadeIn":
      opacity = 1 - p(8);
      break;
    case "punch": {
      const k = p(4);
      scale *= 1 + 0.16 * k * k;
      break;
    }
    case "spin": {
      const k = Math.pow(p(7), 2);
      rot = dir * 14 * k;
      scale *= 1 + 0.25 * k;
      blur = 14 * k;
      break;
    }
    case "whip": {
      const k = s.src === "macchine" ? 0.8 : Math.pow(p(6), 2);
      tx += dir * 300 * k;
      hblur = 70 * k;
      scale *= 1 + 0.1 * k;
      break;
    }
    case "zoomBlur": {
      const k = Math.pow(p(8), 2);
      scale *= 1 + 0.45 * k;
      blur = 10 * k;
      break;
    }
    default:
      break;
  }
  if (s.shake) {
    tx += noise(f * 0.35, index * 3.1) * 10;
    ty += noise(f * 0.3, index * 5.7) * 10;
    rot += noise(f * 0.25, index * 2.3) * 0.6;
    scale *= 1.05;
  }

  const filters: string[] = [];
  if (hblur > 0.5) filters.push(`url(#hb-${Math.min(80, Math.round(hblur))})`);
  if (blur > 0.3) filters.push(`blur(${blur.toFixed(1)}px)`);
  if (s.bw) filters.push("grayscale(1) contrast(1.35) brightness(0.96)");

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000", opacity }}>
      <AbsoluteFill
        style={{
          transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${scale})`,
          filter: filters.length ? filters.join(" ") : undefined,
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
const FLASH_AT = [
  fr(5.9),
  ...EDIT.filter((s) => s.fx === "flash").map((s) => fr(s.t0)),
];
const Flash: React.FC = () => {
  const f = useCurrentFrame();
  let o = 0;
  for (const at of FLASH_AT) {
    o = Math.max(o, interpolate(f, [at - 1, at, at + 4], [0, 0.9, 0], clamp));
  }
  return <AbsoluteFill style={{ background: "#fff", opacity: o }} />;
};

// Black from 36.1 s (logo goes here later); short dip at 30.44-30.6.
const Blacks: React.FC = () => {
  const f = useCurrentFrame();
  const end = interpolate(f, [fr(35.95), fr(36.1)], [0, 1], clamp);
  const dip = f >= fr(30.44) && f < fr(30.6) ? 1 : 0;
  return (
    <AbsoluteFill style={{ background: "#000", opacity: Math.max(end, dip) }} />
  );
};

export const ZymMilan: React.FC = () => {
  const f = useCurrentFrame();
  const bw = f >= fr(BW_FROM);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <HBlurDefs />
      {EDIT.map((s, i) => {
        const from = fr(s.t0);
        const len = fr(s.t1) - from;
        return (
          <Sequence key={i} from={from} durationInFrames={len} layout="none">
            <ShotView s={s} len={len} index={i} />
          </Sequence>
        );
      })}

      {/* vignette, heavier in the black & white part */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at center, rgba(0,0,0,0) ${bw ? 45 : 58}%, rgba(0,0,0,${bw ? 0.75 : 0.5}) 100%)`,
        }}
      />

      <Sequence from={fr(2.2)} durationInFrames={fr(4.28) - fr(2.2)}>
        <Title exitAt={fr(4.05) - fr(2.2)} />
      </Sequence>

      <Flash />
      <Blacks />
      <Grain />

      <Audio src={staticFile("zym/musica.wav")} />
    </AbsoluteFill>
  );
};
