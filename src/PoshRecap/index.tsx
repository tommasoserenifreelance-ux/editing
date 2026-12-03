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
export const POSH_DURATION = 645; // reference minus 2 bars (23.6 s) + end logo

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

// decode the logo once per render tab before any frame is captured
const logoHandle = delayRender("Loading logo");
const logoImg = new Image();
logoImg.src = staticFile("posh/logo.png");
logoImg
  .decode()
  .then(() => continueRender(logoHandle))
  .catch(() => continueRender(logoHandle));

type Src = "night" | "arno" | "ponte" | "duomo" | "black" | "white";
// [start frame, source, source second, options]
type Slot = [number, Src, number, { rate?: number }?];

// proxies are frame-exact conforms of the sources (scripts/posh_cuts.sh)
const SOURCE_FPS: Record<string, number> = {
  night: 24,
  arno: 30000 / 1001,
  ponte: 25,
  duomo: 2997 / 125,
};

// Start frames follow the reference's cut points. Story order: Florence ->
// dinner -> band -> party. Two bars of the music groove (18.58-22.41 s of the
// reference) are cut out, so reference cuts after frame 465 sit 96 frames
// earlier. No clip is used twice.
const SLOTS: Slot[] = [
  // cold open: flash montage
  [0, "night", 36.5], // gold singer close-up
  [3, "night", 70.9], // golden dress with drink
  [6, "night", 97.2], // blonde smiling
  [9, "night", 29.4], // turban laughing
  [15, "night", 46.2], // two girls dancing
  [18, "night", 91.62, { rate: 0.5 }], // DJ, sharpest frames, slowed
  [24, "black", 0],
  // "Previously on" + logo over the aerial, then the black card
  [26, "arno", 1.6],
  [68, "black", 0],
  [81, "ponte", 6.0],
  [93, "night", 0.3], // Daisy's sign
  [105, "night", 108.3], // pool
  // dinner
  [126, "night", 2.7], // dinner table
  [139, "night", 10.1], // tux guys at the table - "Let the games begin."
  [170, "night", 12.2], // dining room
  [188, "night", 15.05], // toast, short
  // band
  [200, "night", 4.3], // singer on stage
  [212, "white", 0],
  [213, "night", 20.3], // gold dress + sax
  [224, "night", 40.3], // bass
  [235, "night", 26.3], // piano hands
  [246, "night", 38.6], // turban at the piano
  [256, "night", 23.6], // turban + guitarist
  // party
  [268, "night", 61.5], // brunette laughing - "Let's make things interesting."
  [303, "night", 103.8], // hands up
  [315, "night", 94.3], // crop top
  [336, "night", 71.3], // pouring
  [347, "night", 63.7], // bar
  [356, "night", 51.3], // girls dancing
  [379, "night", 101.2], // tux guys purple - "Careful what you wish for."
  [407, "night", 73.0], // strainer
  [428, "night", 65.6], // girl drinking
  [451, "night", 85.3], // purple room (music splice at 465 underneath)
  [475, "night", 54.8], // girl dancing
  [499, "night", 82.3], // crowd
  [511, "night", 56.25], // arm up
  [523, "white", 0],
  [525, "night", 99.2], // grey sweater
  [536, "night", 106.7], // black dress
  // outro on the Duomo, dissolves to black, then the Posh logo
  [560, "duomo", 2.0],
  [588, "black", 0],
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

const Clip: React.FC<{ src: Src; at: number; frames: number; rate?: number }> = ({
  src,
  at,
  frames,
  rate = 1,
}) => {
  const f = useCurrentFrame();
  if (src === "black") return <AbsoluteFill style={{ background: "black" }} />;
  if (src === "white") return <AbsoluteFill style={{ background: "#fff8ee" }} />;
  const stock = src !== "night";
  // slow drone push on the aerials, slight drift on the party shots
  const zoom = interpolate(f, [0, frames], [1, stock ? 1.08 : 1.03]);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${zoom})`,
        }}
      >
        <OffthreadVideo
          muted
          src={staticFile(`posh/proxy/${src}.mp4`)}
          startFrom={Math.round(at * SOURCE_FPS[src])}
          playbackRate={rate}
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
  const endFade = interpolate(frame, [572, 588], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {SLOTS.map(([from, src, at, opt], i) => {
        const to = i + 1 < SLOTS.length ? SLOTS[i + 1][0] : POSH_DURATION;
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <Clip src={src} at={at} frames={to - from} rate={opt?.rate} />
          </Sequence>
        );
      })}
      <Grain />
      {/* one-frame flashes sit above the vignette, like the reference */}
      {SLOTS.filter(([, src]) => src === "white").map(([from]) => (
        <Sequence key={`w${from}`} from={from} durationInFrames={from === 523 ? 2 : 1}>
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
      <Sequence from={590} durationInFrames={POSH_DURATION - 590}>
        <EndLogo />
      </Sequence>
      <Audio src={staticFile("posh/posh_soundtrack.wav")} />
    </AbsoluteFill>
  );
};
