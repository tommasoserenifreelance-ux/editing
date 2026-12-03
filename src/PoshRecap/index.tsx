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

// "Previously on" recap of the Posh 28.11 night, cut vertical frame-for-frame on
// the series-trailer reference: its own soundtrack, its cut points, the 3-frame
// flash montage cold open, hard-cut "Previously on" title over an aerial, black
// title card, one-frame white flashes and the dialogue subtitles where the lines
// are spoken. Proxies come from scripts/posh_cuts.sh.

export const POSH_FPS = 25;
export const POSH_DURATION = 689; // = reference length (27.56 s)

// Drop the Posh logo at public/posh/logo.png and set this to true.
const HAS_LOGO = true;
const BRAND = "Posh";
const serif = "Cinzel";

const fontHandle = delayRender("Loading Cinzel");
Promise.all(
  [
    ["400", "cinzel-latin-400-normal"],
    ["600", "cinzel-latin-600-normal"],
  ].map(([weight, file]) =>
    new FontFace(serif, `url(${staticFile(`fonts/${file}.woff2`)})`, {
      weight,
    })
      .load()
      .then((f) => document.fonts.add(f)),
  ),
).then(() => continueRender(fontHandle));

type Src = "night" | "arno" | "ponte" | "duomo" | "black" | "white";
// [start frame, source, source second, options]
type Slot = [number, Src, number, { blur?: boolean }?];

// Start frames are the reference's cut points; each slot runs to the next one.
const SLOTS: Slot[] = [
  // cold open: 3-frame flash montage
  [0, "night", 36.4],
  [3, "arno", 1.0],
  [6, "night", 97.1],
  [9, "night", 29.3],
  [12, "night", 15.3],
  [15, "night", 46.2],
  [18, "night", 65.7],
  [20, "night", 91.6, { blur: true }],
  [24, "black", 0],
  // "Previously on" + brand over the aerial, then the black card
  [26, "arno", 1.6],
  [68, "black", 0],
  // Florence + venue
  [81, "ponte", 6.0],
  [93, "duomo", 4.0],
  [105, "night", 0.3],
  [116, "night", 32.0],
  [126, "night", 4.3],
  [139, "night", 10.1], // "Let the games begin."
  [170, "night", 8.0],
  [188, "night", 43.3],
  [200, "night", 85.3],
  [212, "white", 0],
  [213, "night", 73.0],
  [224, "night", 40.4],
  [235, "night", 101.3],
  [246, "night", 88.8],
  [256, "night", 51.2],
  [268, "night", 61.5], // "Let's make things interesting."
  [303, "night", 103.9],
  [315, "night", 94.3],
  [329, "night", 71.3],
  [336, "night", 26.3],
  [343, "night", 16.2],
  [347, "night", 86.5],
  [352, "night", 90.0],
  [356, "night", 58.0],
  [379, "night", 76.4], // "Careful what you wish for."
  [407, "night", 97.6],
  [415, "night", 106.75],
  [428, "night", 52.6],
  [439, "night", 66.5],
  [451, "night", 6.0],
  [463, "night", 33.0],
  [475, "night", 82.5],
  [487, "night", 37.3],
  [499, "night", 30.5],
  [508, "white", 0],
  [509, "night", 11.0],
  [511, "night", 56.3],
  [523, "night", 41.5],
  [536, "night", 92.3],
  [541, "night", 15.8],
  [546, "night", 95.3],
  [553, "night", 100.0],
  [559, "night", 62.6],
  [571, "night", 80.0],
  [584, "night", 87.3],
  [595, "night", 102.3],
  [607, "night", 104.5],
  [618, "night", 89.0],
  [619, "white", 0],
  [621, "night", 89.5],
  [626, "night", 108.2],
  [632, "night", 98.0],
  [644, "night", 109.5],
  // aerial outro, fades out with the music
  [656, "arno", 9.0],
];

// Same lines, same frames as the reference (they're spoken in its audio).
const SUBS: [number, number, string][] = [
  [144, 170, "- Let the games begin."],
  [271, 303, "- Let's make things interesting."],
  [379, 407, "- Careful what you wish for."],
];

const Brand: React.FC<{ size: number }> = ({ size }) =>
  HAS_LOGO ? (
    <Img
      src={staticFile("posh/logo.png")}
      style={{
        width: size * 4.6,
        objectFit: "contain",
        filter: "drop-shadow(0 2px 14px rgba(0,0,0,0.5))",
      }}
    />
  ) : (
    <div
      style={{
        fontSize: size,
        letterSpacing: "0.16em",
        paddingLeft: "0.16em",
        lineHeight: 1,
      }}
    >
      {BRAND}
    </div>
  );

// Reference: "Previously on" pops in, the brand pops in under it ~0.5 s later,
// no fades. On the black card the brand sits alone.
const TitleOverAerial: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        color: "white",
        fontFamily: serif,
        textShadow: "0 2px 16px rgba(0,0,0,0.5)",
        paddingBottom: 260,
      }}
    >
      <div style={{ fontSize: 44, letterSpacing: "0.06em", marginBottom: 26 }}>
        Previously on
      </div>
      <div style={{ opacity: f >= 12 ? 1 : 0 }}>
        <Brand size={112} />
      </div>
    </AbsoluteFill>
  );
};

const TitleCard: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "black",
      alignItems: "center",
      justifyContent: "center",
      color: "white",
      fontFamily: serif,
    }}
  >
    <Brand size={104} />
  </AbsoluteFill>
);

const Subtitle: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      bottom: 420,
      width: "100%",
      textAlign: "center",
      fontFamily: "Helvetica, Arial, sans-serif",
      fontSize: 36,
      color: "white",
      textShadow: "0 1px 4px rgba(0,0,0,0.9)",
    }}
  >
    {text}
  </div>
);

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,0.5) 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          opacity: 0.08,
          mixBlendMode: "overlay",
          backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' seed='${f % 12}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`,
        }}
      />
    </>
  );
};

const Clip: React.FC<{ src: Src; at: number; frames: number; blur?: boolean }> = ({
  src,
  at,
  frames,
  blur,
}) => {
  const f = useCurrentFrame();
  if (src === "black") return <AbsoluteFill style={{ background: "black" }} />;
  if (src === "white") return <AbsoluteFill style={{ background: "#fff8ee" }} />;
  const stock = src !== "night";
  // slow drone push on the aerials, slight drift on the party shots
  const zoom = interpolate(f, [0, frames], [1, stock ? 1.08 : 1.03]);
  const smear = blur ? interpolate(f, [0, frames - 1], [14, 2]) : 0;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${zoom + (blur ? 0.06 : 0)}) translateX(${smear * 2}px)`,
          filter: blur ? `blur(${smear}px)` : undefined,
        }}
      >
        <OffthreadVideo
          muted
          src={staticFile(`posh/proxy/${src}.mp4`)}
          startFrom={Math.round(at * POSH_FPS)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: stock
              ? "contrast(1.08) saturate(0.9) sepia(0.15) brightness(0.92)"
              : "contrast(1.12) saturate(1.05) sepia(0.14) brightness(0.96)",
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const PoshRecap: React.FC = () => {
  const frame = useCurrentFrame();
  const endFade = interpolate(frame, [668, 684], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {SLOTS.map(([from, src, at, opt], i) => {
        const to = i + 1 < SLOTS.length ? SLOTS[i + 1][0] : POSH_DURATION;
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <Clip src={src} at={at} frames={to - from} blur={opt?.blur} />
          </Sequence>
        );
      })}
      <Grain />
      {/* one-frame flashes sit above the vignette, like the reference */}
      {SLOTS.filter(([, src]) => src === "white").map(([from]) => (
        <Sequence key={`w${from}`} from={from} durationInFrames={from === 619 ? 2 : 1}>
          <AbsoluteFill style={{ background: "#fff8ee" }} />
        </Sequence>
      ))}
      <Sequence from={26} durationInFrames={42}>
        <TitleOverAerial />
      </Sequence>
      <Sequence from={68} durationInFrames={13}>
        <TitleCard />
      </Sequence>
      {SUBS.map(([a, b, text]) => (
        <Sequence key={a} from={a} durationInFrames={b - a}>
          <Subtitle text={text} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ background: "black", opacity: endFade }} />
      <Audio src={staticFile("posh/ref_audio.wav")} />
    </AbsoluteFill>
  );
};
