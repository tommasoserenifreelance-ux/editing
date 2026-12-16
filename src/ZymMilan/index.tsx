import React from "react";
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";

// Zymerex event recap, Quadri Bistrot, Milan, 10 Dec 2026.
// Audio: the opening sound effect of the Vogue reference (0-2.3 s), then an
// elegant chill lounge bed (scripts/make_zym_music.py, 96 BPM) from the drop.
// Intro (fast, up to BISTROT): 1 s of Duomo rooftop with the title, a
// 6-frame blur of cars, white flash, Quadri and Bistrot one beat each.
// Then the pace of the sneaker reference: slow, elegant, clean hard cuts
// every two beats with a slow push or lateral slide.
// Natural camera colour: footage only stabilised, light contrast, a little
// more light on Santarelli. No vignette.
// Every clip is used once; no source moment repeats.

export const ZYM_FPS = 30;
export const ZYM_DURATION = 1180; // 39.3 s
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
type Src = "evento" | "duomo" | "macchine" | "prodotti";
type Fx =
  | "fadeIn"
  | "flash"
  | "streak"
  | "punch"
  | "calm"
  | "glide"
  | "whipL"
  | "whipR"
  | "zoomIn"
  | "pinLeft";
type Shot = {
  t0: number; // s, in the edit
  t1: number;
  src: Src;
  at: number; // s, in the source
  rate?: number;
  fx?: Fx;
  zoom?: [number, number];
  drift?: number;
};

const FILES: Record<Src, string> = {
  evento: "zym/evento.mp4", // colour-corrected per shot
  duomo: "zym/duomo.mp4", // client's Duomo rooftop clip
  macchine: "zym/macchine_fast.mp4", // pre-cut: cars only, no buses
  prodotti: "zym/prodotti.mp4", // client's close-up of the Collagene display
};

const DROP = 2.28; // s: flash + first downbeat of the bed
const BEAT = 0.58496; // the client's CapCut track (102.6 BPM)

const INTRO: Shot[] = [
  // Duomo rooftop, fast; "milan" then "press day" over it
  {
    t0: 0,
    t1: 2.08,
    src: "duomo",
    at: 2.0,
    rate: 4,
    fx: "fadeIn",
    zoom: [1.06, 1.14],
  },
  // cars: a 6-frame blur flash
  {
    t0: 2.08,
    t1: DROP,
    src: "macchine",
    at: 0.2,
    rate: 2,
    fx: "streak",
    zoom: [1.3, 1.3],
  },
];

// [source second, beats, rate?, zoom?, fx?] in edit order
type Row = [number, number, number?, [number, number]?, Fx?, Src?];
const EVENT: Row[] = [
  [0.0, 1, 1, [1.12, 1.03], "flash"], // QUADRI (on the drop) - still fast
  [1.25, 1, 1, [1.03, 1.12], "punch"], // BISTROT - still fast
  // from here: slow, elegant, clean cuts (sneaker reference)
  [2.69, 2, 0.75], // bar
  [3.8, 2], // dining room
  // products, then brochures: quick, one beat each
  [29.75, 1, 1, [1.06, 1.12], "glide"], // Zymerex products
  [32.3, 1, 1, [1.08, 1.13], "glide"], // Linea Collagene brochure
  [52.35, 1, 1, [1.06, 1.12], "glide"], // pink brochure
  [69.2, 1, 1, [1.05, 1.1], "glide"], // box
  [11.5, 2],
  [8.5, 2],
  [26.5, 2],
  [1.2, 2, 0.9, [1.02, 1.08], "calm", "prodotti"], // Collagene display close-up, ~6 s after the products wide
  [17.5, 4], // Santarelli (longer: the room/TV shot was removed)
  [5.4, 2],
  [24.0, 2],
  // beats 24-32: faster, one beat per shot (music: 16th hats)
  [34.8, 1, 1, undefined, "punch"],
  [36.1, 1, 1, undefined, "punch"],
  [57.2, 1, 1, undefined, "punch"],
  [40.0, 1, 1, undefined, "punch"],
  [42.3, 1, 1, undefined, "punch"],
  [45.5, 1, 1, undefined, "punch"],
  [48.3, 1, 1, undefined, "punch"],
  [53.7, 1, 1, undefined, "punch"],
  [38.05, 4, 0.7, [1.03, 1.1]], // audience: calm again
  [65.25, 4, 0.6, [1.03, 1.14]], // BRINDISI (music breakdown + riser)
  // after the toast: livelier, with a few different effects
  [62.1, 2, 1, [1.12, 1.02]], // aperitivo
  [71.3, 1, 1, [1.1, 1.1], "calm"],
  [75.4, 1, 1, [1.08, 1.08], "calm"],
  [51.45, 1, 1, [1.1, 1.1], "calm"],
  [67.2, 2, 1, [1.04, 1.12], "punch"],
  [79.2, 2, 1, [1.1, 1.1], "calm"],
  [84.45, 1, 1, [1.08, 1.08], "calm"],
  [82.95, 2, 1, [1.1, 1.1], "calm"],
  [76.95, 4, 0.6, [1.1, 1.02]], // last wide of the table: calm close
];

const EDIT: Shot[] = [...INTRO];
{
  let beats = 0;
  for (const [at, n, rate, zoom, fx, src] of EVENT) {
    EDIT.push({
      t0: DROP + beats * BEAT,
      t1: DROP + (beats + n) * BEAT,
      src: src ?? "evento",
      at,
      rate,
      zoom,
      fx: fx ?? "calm",
      drift: (EDIT.length % 3) - 1, // -1/0/1: slide left, push, slide right
    });
    beats += n;
  }
}
// Dissolve into each shot after the intro (fluid changes): a short one on
// one-beat shots, a longer one on the calm shots. The outgoing shot keeps
// playing underneath for the length of the dissolve.
const XF = EDIT.map((s, i) => {
  if (i < INTRO.length + 2) return 0; // intro, Quadri, Bistrot: clean cuts
  return s.t1 - s.t0 < BEAT * 1.5 ? 4 : 8;
});

export const LOGO_AT = EDIT[EDIT.length - 1].t1; // logo card from here

// ---------- shot renderer ----------
const HBlurDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id="streak" x="-20%" y="0" width="140%" height="100%">
        <feGaussianBlur stdDeviation="38 0" />
      </filter>
      <filter id="whip" x="-20%" y="0" width="140%" height="100%">
        <feGaussianBlur stdDeviation="24 0" />
      </filter>
    </defs>
  </svg>
);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

const ShotView: React.FC<{ s: Shot; len: number; xf: number }> = ({
  s,
  len,
  xf,
}) => {
  const f = useCurrentFrame();
  const t = Math.min(1, f / Math.max(1, len - 1));
  const [z0, z1] = s.zoom ?? [1.03, 1.08];
  let scale = z0 + (z1 - z0) * easeOut(t);
  let tx = 0;
  let opacity = xf > 0 ? interpolate(f, [0, xf], [0, 1], clamp) : 1;
  let filter: string | undefined;

  switch (s.fx) {
    case "fadeIn":
      opacity = interpolate(f, [0, 8], [0, 1], clamp);
      break;
    case "streak":
      filter = "url(#streak)";
      tx = Math.sin(f * 1.7) * 30;
      break;
    case "punch":
      // quick settle on the cut: snappy without blur
      scale *= 1 + 0.025 * Math.pow(interpolate(f, [0, 6], [1, 0], clamp), 2);
      break;
    case "glide":
      // products: a short, gentle settle (still elegant, just quicker)
      tx = 0;
      scale *= 1 + 0.03 * (1 - easeOut(interpolate(f, [0, 8], [0, 1], clamp)));
      break;
    case "whipL":
    case "whipR": {
      // whip-pan in: arrives from the side with motion blur, settles in 5 frames
      const k = Math.pow(interpolate(f, [0, 5], [1, 0], clamp), 2);
      tx = (s.fx === "whipL" ? 1 : -1) * 260 * k;
      filter = k > 0.02 ? "url(#whip)" : undefined;
      break;
    }
    case "zoomIn": {
      // quick zoom punch-in with a touch of blur
      const k = Math.pow(interpolate(f, [0, 6], [1, 0], clamp), 2);
      scale *= 1 + 0.22 * k;
      filter = k > 0.02 ? `blur(${k * 6}px)` : undefined;
      break;
    }
    case "pinLeft":
      // zoom anchored to the left edge (keeps the first letter of the sign)
      scale *= 1 + 0.05 * Math.pow(interpolate(f, [0, 5], [1, 0], clamp), 2);
      break;
    case "calm":
      // slow camera-like move, hard cut in (no dissolve)
      tx = (s.drift ?? 0) * 36 * (t - 0.5);
      scale *= 1.02;
      break;
    default:
      break;
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity }}>
      <AbsoluteFill
        style={{
          transform: `translateX(${tx}px) scale(${scale})`,
          transformOrigin: s.fx === "pinLeft" ? "left center" : "center",
          filter,
        }}
      >
        <OffthreadVideo
          src={staticFile(FILES[s.src])}
          startFrom={Math.round(s.at * FPS)}
          playbackRate={s.rate ?? 1}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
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
        paddingBottom: 520, // sit in the clean sky above the skyline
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

// Second intro card: what the day was.
const PressDay: React.FC<{ exitAt: number }> = ({ exitAt }) => {
  const f = useCurrentFrame();
  const inP = (d: number) => interpolate(f, [d, d + 7], [0, 1], clamp);
  const out = interpolate(f, [exitAt, exitAt + 5], [0, 1], clamp);
  const line = (d: number): React.CSSProperties => {
    const p = inP(d);
    return {
      opacity: p,
      filter: `blur(${(1 - p) * 10}px)`,
      transform: `translateY(${(1 - easeOut(p)) * 16}px)`,
    };
  };
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: 520, // sit in the clean sky above the skyline
        opacity: 1 - out,
        filter: `blur(${out * 12}px)`,
      }}
    >
      <div
        style={{
          ...titleStyle,
          fontSize: 170,
          lineHeight: 0.9,
          letterSpacing: "-0.05em",
          ...line(0),
        }}
      >
        press day
      </div>
      <div
        style={{
          ...titleStyle,
          fontSize: 50,
          fontWeight: 500,
          letterSpacing: "-0.015em",
          marginTop: 26,
          ...line(4),
        }}
      >
        Zymerex per Santa Longevity
      </div>
      <div
        style={{
          ...titleStyle,
          fontSize: 50,
          fontWeight: 400,
          fontStyle: "italic",
          letterSpacing: "-0.015em",
          marginTop: 6,
          ...line(7),
        }}
      >
        linea collagene
      </div>
    </AbsoluteFill>
  );
};

// End card: the last shot dissolves into the Zymerex blue gradient (the
// brand's own profile background, rebuilt for 9:16), then the white logo.
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const bg = interpolate(f, [0, 14], [0, 1], clamp);
  const p = interpolate(f, [18, 36], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: bg }}>
      <Img
        src={staticFile("zym/endbg.png")}
        style={{
          width: "100%",
          height: "100%",
          transform: `scale(${1.05 - 0.05 * easeOut(Math.min(1, f / 90))})`,
        }}
      />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <Img
          src={staticFile("zym/logo.png")}
          style={{
            width: 640,
            opacity: p,
            transform: `scale(${1.03 - 0.03 * easeOut(p)})`,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const ZymMilan: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <HBlurDefs />
      {EDIT.map((s, i) => {
        const from = fr(s.t0);
        const len = fr(s.t1) - from;
        const tail = XF[i + 1] ?? 0; // keep playing under the next dissolve
        return (
          <Sequence
            key={i}
            from={from}
            durationInFrames={len + tail}
            layout="none"
          >
            <ShotView s={s} len={len} xf={XF[i]} />
          </Sequence>
        );
      })}

      <Sequence from={fr(0.1)} durationInFrames={fr(1.0) - fr(0.1)}>
        <Title exitAt={fr(0.86) - fr(0.1)} />
      </Sequence>
      <Sequence from={fr(1.0)} durationInFrames={fr(2.08) - fr(1.0)}>
        <PressDay exitAt={fr(1.92) - fr(1.0)} />
      </Sequence>

      <Flash />
      <Sequence from={fr(LOGO_AT) - 14}>
        <EndCard />
      </Sequence>
      <Grain />

      <Audio src={staticFile("zym/audio.wav")} />
    </AbsoluteFill>
  );
};
