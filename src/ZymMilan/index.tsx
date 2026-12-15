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

// Event recap for Zymerex at Quadri Bistrot, Milan, 10 Dec 2026.
// Cut to the soundtrack of the Vogue reference (music + sound design),
// ~129 BPM: the drop lands at 5.97 s, then a cut every 1-3 beats.

export const ZYM_FPS = 30;
export const ZYM_DURATION = 1136; // 37.87 s, length of the reference audio

const FPS = ZYM_FPS;
const DROP = 5.97; // first downbeat (s)
const BEAT = 0.4639; // s
const beatFrame = (n: number) => Math.round((DROP + n * BEAT) * FPS);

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
type Shot = {
  src: Src;
  at: number; // seconds into the source file
  from: number; // composition frame
  len: number; // frames
  rate?: number;
  zoom?: [number, number]; // scale over the shot
  flip?: boolean;
  whip?: number; // whip-in strength 0..1 (0 = hard cut)
  dir?: 1 | -1;
};

const shots: Shot[] = [];
const add = (s: Omit<Shot, "dir"> & { dir?: 1 | -1 }) =>
  shots.push({ dir: shots.length % 2 ? -1 : 1, ...s });

// --- Intro: Milan aerials, title, cars ---
add({ src: "milano", at: 0.0, from: 0, len: 46, zoom: [1.18, 1.06], whip: 0.6 });
add({ src: "milano", at: 2.9, from: 46, len: 13, zoom: [1.12, 1.06], whip: 1 });
add({ src: "milano", at: 5.2, from: 59, len: 70, zoom: [1.04, 1.16], whip: 1 });

// Cars passing, sped right up so it reads as a blur. Only the stretches
// with cars/taxis: every red London bus is left out.
// Windows picked frame by frame: a car crossing and no red pixels at all.
const CAR_BITS: [number, number][] = [
  [4.07, 4.63],
  [7.23, 7.7],
  [10.0, 10.3],
  [2.67, 2.92],
  [8.1, 8.6],
  [4.77, 5.0],
  [11.7, 11.97],
  [5.47, 5.75],
  [9.07, 9.45],
];
{
  const start = 129;
  const end = beatFrame(0);
  const rate = 3.2;
  let f = start;
  let i = 0;
  while (f < end) {
    const [a, b] = CAR_BITS[i % CAR_BITS.length];
    const len = Math.min(
      Math.max(2, Math.floor(((b - a) / rate) * FPS)),
      end - f,
    );
    shots.push({
      src: "macchine",
      at: a,
      from: f,
      len,
      rate,
      zoom: [1.35, 1.3],
      flip: Math.floor(i / CAR_BITS.length) % 2 === 1,
      whip: 0.5,
      dir: i % 2 ? -1 : 1,
    });
    f += len;
    i++;
  }
}

// --- Event: beat-locked edit ---
// [source second, beats] in order; "burst" = rapid flash cuts.
type Ev = { at: number; beats?: number; frames?: number; rate?: number; zoom?: [number, number] };
const EVENT: Ev[] = [
  { at: 0.0, beats: 2, zoom: [1.2, 1.05] }, // QUADRI sign — on the drop
  { at: 1.2, beats: 2, zoom: [1.05, 1.15] }, // BISTROT
  { at: 2.7, beats: 2 }, // bar
  { at: 29.8, beats: 2, zoom: [1.05, 1.22] }, // Zymerex products close-up
  { at: 32.3, beats: 2, zoom: [1.1, 1.25] }, // brochure Linea Collagene
  { at: 52.3, beats: 1, zoom: [1.15, 1.25] }, // pink brochure
  { at: 69.3, beats: 1, zoom: [1.1, 1.2] }, // Zymerex box
  { at: 21.2, beats: 2 }, // room, screen, speech starts
  { at: 12.0, beats: 2 }, // speaker
  { at: 26.5, beats: 2 },
  { at: 17.5, beats: 2 },
  { at: 34.8, beats: 2 },
  { at: 38.0, beats: 2 }, // audience
  { at: 24.0, beats: 2 },
  { at: 57.5, beats: 2 },
  { at: 40.0, beats: 2 }, // people talking
  { at: 42.4, beats: 2 },
  { at: 48.5, beats: 2 },
  { at: 67.3, beats: 2 },
  { at: 45.6, frames: 5, zoom: [1.15, 1.15] }, // burst
  { at: 54.0, frames: 5, zoom: [1.15, 1.15] },
  { at: 51.5, frames: 5, zoom: [1.15, 1.15] },
  { at: 65.3, beats: 2, rate: 0.75, zoom: [1.05, 1.2] }, // brindisi
  { at: 62.2, beats: 2 }, // aperitivo
  { at: 71.3, beats: 2 },
  { at: 75.4, beats: 2, zoom: [1.1, 1.2] },
  { at: 82.1, beats: 2, rate: 0.8, zoom: [1.05, 1.2] }, // pranzo: risotto
  { at: 77.2, frames: 5, zoom: [1.15, 1.15] }, // burst
  { at: 79.4, frames: 5, zoom: [1.15, 1.15] },
  { at: 84.8, frames: 5, zoom: [1.15, 1.15] },
  { at: 79.6, beats: 2 },
  { at: 83.0, beats: 2 },
  { at: 84.5, beats: 3, rate: 0.9 },
  { at: 0.5, frames: 5, zoom: [1.2, 1.2] }, // recap burst
  { at: 30.5, frames: 5, zoom: [1.3, 1.3] },
  { at: 66.0, frames: 4, zoom: [1.2, 1.2] },
  { at: 77.0, beats: 3, rate: 0.85, zoom: [1.15, 1.03] },
  { at: 49.6, beats: 2, rate: 0.8 },
];
export const END_CARD = beatFrame(61);
{
  let beats = 0;
  let f = beatFrame(0);
  for (const e of EVENT) {
    let len: number;
    if (e.beats) {
      beats += e.beats;
      len = beatFrame(beats) - f;
    } else {
      len = e.frames!;
      // keep the beat counter roughly in step after a burst
      beats = Math.round((f + len) / FPS / BEAT - DROP / BEAT);
    }
    add({
      src: "evento",
      at: e.at,
      from: f,
      len,
      rate: e.rate,
      zoom: e.zoom ?? [1.03, 1.12],
      whip: e.frames ? 0.3 : 1,
    });
    f += len;
  }
  if (f !== END_CARD) {
    // stretch/trim last shot so the end card lands on beat 61
    shots[shots.length - 1].len += END_CARD - f;
  }
}

const FILES: Record<Src, string> = {
  evento: "zym/evento.mp4",
  milano: "zym/milano.mp4",
  macchine: "zym/macchine.mp4",
};

// ---------- shot renderer ----------
const WHIP_FRAMES = 6;

const ShotView: React.FC<{ s: Shot }> = ({ s }) => {
  const f = useCurrentFrame();
  const t = f / Math.max(1, s.len - 1);
  const [z0, z1] = s.zoom ?? [1, 1];
  const ease = (x: number) => 1 - Math.pow(1 - x, 3);
  let scale = z0 + (z1 - z0) * ease(Math.min(1, t));

  // whip-in: slide + horizontal motion blur that resolves in a few frames
  const w = s.whip ?? 0;
  const p = interpolate(f, [0, WHIP_FRAMES], [1, 0], {
    extrapolateRight: "clamp",
  });
  const k = w * p * p;
  const tx = (s.dir ?? 1) * k * 260;
  const blur = k * 60;
  scale *= 1 + k * 0.12;

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill
        style={{
          transform: `translateX(${tx}px) scale(${scale}) ${s.flip ? "scaleX(-1)" : ""}`,
          filter: blur > 0.5 ? `url(#hblur-${Math.round(blur)})` : undefined,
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

// Horizontal-only gaussian blur filters (CSS blur() is isotropic).
const BlurDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      {Array.from({ length: 61 }, (_, i) => (
        <filter
          key={i}
          id={`hblur-${i}`}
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

// ---------- titles ----------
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
  const inP = (d: number) =>
    interpolate(f, [d, d + 12], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  const out = interpolate(f, [exitAt, exitAt + 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const a = inP(0);
  const b = inP(13);
  const ease = (x: number) => 1 - Math.pow(1 - x, 3);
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
          letterSpacing: `${-0.055 + (1 - ease(a)) * 0.12}em`,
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
          transform: `translateY(${(1 - ease(b)) * 20}px)`,
        }}
      >
        10 dicembre 2026
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const fade = interpolate(f, [62, 80], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        background: "#000",
        justifyContent: "center",
        alignItems: "center",
        opacity: fade,
      }}
    >
      <div
        style={{
          ...titleStyle,
          fontSize: 190,
          lineHeight: 0.9,
          letterSpacing: "-0.055em",
          opacity: a,
          filter: `blur(${(1 - a) * 16}px)`,
        }}
      >
        zymerex
      </div>
      <div
        style={{
          ...titleStyle,
          fontSize: 50,
          fontWeight: 500,
          letterSpacing: "-0.02em",
          marginTop: 22,
          opacity: a,
        }}
      >
        milan · 10 dicembre 2026
      </div>
    </AbsoluteFill>
  );
};

// ---------- finishing: grade, vignette, grain, flashes ----------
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

// White flash frames on the big hits of the soundtrack.
const FLASHES = [beatFrame(0), beatFrame(6), beatFrame(12), beatFrame(37)];
const Flash: React.FC = () => {
  const f = useCurrentFrame();
  let o = 0;
  for (const at of FLASHES) {
    o = Math.max(
      o,
      interpolate(f, [at - 1, at, at + 5], [0, 0.85, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
    );
  }
  return <AbsoluteFill style={{ background: "#fff", opacity: o }} />;
};

export const ZymMilan: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <BlurDefs />
      <AbsoluteFill style={{ filter: "contrast(1.08) saturate(1.06)" }}>
        {shots.map((s, i) => (
          <Sequence key={i} from={s.from} durationInFrames={s.len} layout="none">
            <ShotView s={s} />
          </Sequence>
        ))}
      </AbsoluteFill>

      {/* warm film tone + vignette */}
      <AbsoluteFill
        style={{
          background: "rgba(255, 150, 70, 0.06)",
          mixBlendMode: "soft-light",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)",
        }}
      />

      <Sequence from={64} durationInFrames={129 - 64 + 4}>
        <Title exitAt={56} />
      </Sequence>

      <Sequence from={END_CARD}>
        <EndCard />
      </Sequence>

      <Flash />
      <Grain />

      <Audio src={staticFile("zym/musica.wav")} />
    </AbsoluteFill>
  );
};
