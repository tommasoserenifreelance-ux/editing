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
export const POSH_DURATION = 740; // reference (27.56 s) + end logo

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
// Every one of the 43 clips in Posh 28.11 and each stock shot is used exactly
// once; where there are more reference cuts than clips, a clip spans two cuts.
const SLOTS: Slot[] = [
  // cold open: 3-frame flash montage
  [0, "night", 36.5], // gold singer close-up
  [3, "night", 70.9], // golden dress with drink (sharp frames)
  [6, "night", 97.2], // blonde smiling
  [9, "night", 29.4], // turban laughing
  [15, "night", 46.2], // two girls dancing
  [18, "night", 80.0], // girl with choker
  [20, "night", 91.64], // DJ
  [24, "black", 0],
  // "Previously on" + logo over the aerial, then the black card
  [26, "arno", 1.6],
  [68, "black", 0],
  [81, "ponte", 6.0],
  [93, "night", 0.3], // Daisy's sign
  [105, "night", 108.3], // pool (skips the soft focus at the start)
  [126, "night", 4.3], // singer on stage
  [139, "night", 10.1], // tux guys - "Let the games begin."
  [170, "night", 20.3], // gold dress + sax
  [188, "night", 43.3], // silhouettes
  [200, "night", 85.3], // purple room
  [212, "white", 0],
  [213, "night", 73.0], // strainer
  [224, "night", 40.3], // bass
  [246, "night", 88.8], // red room
  [256, "night", 51.3], // girls dancing
  [268, "night", 61.5], // brunette laughing - "Let's make things interesting."
  [303, "night", 103.8], // hands up
  [315, "night", 94.3], // crop top
  [336, "night", 71.3], // pouring
  [343, "night", 26.3], // piano hands
  [352, "night", 57.6], // brunette dancing
  [379, "night", 101.2], // tux guys purple - "Careful what you wish for."
  [407, "night", 93.2], // girl smiling
  [415, "night", 15.6], // toast with glasses
  [439, "night", 65.6], // girl drinking
  [451, "night", 18.0], // stage wide
  [475, "night", 82.3], // crowd
  [487, "night", 38.6], // turban at piano wide
  [499, "night", 23.6], // turban + guitarist
  [508, "white", 0],
  [509, "night", 56.25], // arm up
  [523, "night", 33.2], // stage from the crowd
  [536, "night", 2.8], // dinner table
  [546, "night", 12.2], // dining room
  [559, "night", 99.0], // grey sweater
  [584, "night", 54.8], // girl dancing
  [607, "night", 63.7], // bar
  [619, "white", 0],
  [621, "night", 105.3], // red crowd
  [632, "night", 106.7], // black dress
  // outro on the Duomo, dissolves to black, then the Posh logo
  [656, "duomo", 2.0],
  [684, "black", 0],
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

// after the Duomo dissolves to black: Posh logo fades in on the low hit
const EndLogo: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 14, 42, 54], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const z = interpolate(f, [0, 54], [0.97, 1.02]);
  return (
    <AbsoluteFill
      style={{ alignItems: "center", justifyContent: "center", opacity: o, transform: `scale(${z})` }}
    >
      <Brand size={120} />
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
      <Sequence from={686} durationInFrames={POSH_DURATION - 686}>
        <EndLogo />
      </Sequence>
      <Audio src={staticFile("posh/posh_soundtrack.wav")} />
    </AbsoluteFill>
  );
};
