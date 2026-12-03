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

// "Previously on" recap of the Posh 28.11 night, cut vertical in the style of the
// series-trailer reference: cold open, title over an aerial, black title card,
// Florence establishing shots, then fast party cuts on a 125 BPM grid (12 frames
// per beat), subtitle-style lines on the held shots, and an aerial outro.
// Shots come from scripts/posh_cuts.sh, music from scripts/make_posh_music.py.

export const POSH_FPS = 25;
export const POSH_DURATION = 675;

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

type Shot = { src: string | null; frames: number; sub?: string };

const SHOTS: Shot[] = [
  // cold open
  { src: "face_blonde", frames: 12 },
  { src: "face_turban", frames: 12 },
  // title over aerial, then black card
  { src: "arno_aerial", frames: 48 },
  { src: null, frames: 24 },
  // Florence + venue
  { src: "ponte_vecchio", frames: 24 },
  { src: "duomo", frames: 24 },
  { src: "sign", frames: 24 },
  // the night
  { src: "singer_wide", frames: 12 },
  { src: "singer_angle", frames: 12 },
  { src: "tux_guys", frames: 36, sub: "- Welcome back." },
  { src: "toast", frames: 12 },
  { src: "piano", frames: 12 },
  { src: "turban", frames: 12 },
  { src: "gold_singer", frames: 12 },
  { src: "bass", frames: 12 },
  { src: "silhouettes", frames: 12 },
  { src: "girls_dance", frames: 12 },
  { src: "arm_up", frames: 12 },
  { src: "brunette", frames: 36, sub: "- Tonight, anything can happen." },
  { src: "drinking", frames: 12 },
  { src: "pouring", frames: 12 },
  { src: "strainer", frames: 12 },
  { src: "girl_drink", frames: 12 },
  { src: "red_crowd", frames: 12 },
  { src: "purple_crowd", frames: 12 },
  { src: "dj", frames: 24 },
  { src: "crop_top", frames: 12 },
  { src: "grey_sweater", frames: 12 },
  { src: "tux_purple", frames: 12 },
  { src: "hands_up", frames: 12 },
  { src: "black_dress", frames: 12 },
  { src: "dancing_two", frames: 12 },
  { src: "crowd_dance", frames: 12 },
  { src: "pool", frames: 48, sub: "- See you Friday." },
  // outro
  { src: "arno_end", frames: 87 },
];

const Subtitle: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      bottom: 430,
      width: "100%",
      textAlign: "center",
      fontFamily: "Helvetica, Arial, sans-serif",
      fontSize: 38,
      color: "white",
      textShadow: "0 2px 6px rgba(0,0,0,0.85)",
    }}
  >
    {text}
  </div>
);

const Title: React.FC<{
  kicker?: string;
  start: number;
  kickerAt?: number;
  out?: number;
}> = ({ kicker, start, kickerAt = 0, out }) => {
  const f = useCurrentFrame();
  const fadeOut = out ? interpolate(f, [out - 8, out], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const k = interpolate(f, [kickerAt, kickerAt + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const main = interpolate(f, [start, start + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const spread = interpolate(f, [start, start + 60], [0.18, 0.26], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        color: "white",
        fontFamily: serif,
        textShadow: "0 2px 18px rgba(0,0,0,0.55)",
        opacity: fadeOut,
      }}
    >
      {kicker ? (
        <div style={{ fontSize: 46, letterSpacing: "0.12em", opacity: k, marginBottom: 6 }}>
          {kicker}
        </div>
      ) : null}
      <div
        style={{
          fontSize: 132,
          fontWeight: 400,
          letterSpacing: `${spread}em`,
          paddingLeft: `${spread}em`,
          opacity: main,
        }}
      >
        {BRAND}
      </div>
    </AbsoluteFill>
  );
};

// warm, slightly crushed "series" grade + vignette + grain
const Grade: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          opacity: 0.07,
          mixBlendMode: "overlay",
          backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' seed='${f % 12}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`,
        }}
      />
    </>
  );
};

const Shot: React.FC<{ shot: Shot; index: number }> = ({ shot, index }) => {
  const f = useCurrentFrame();
  // slow push-in on held shots, a touch of drift on fast ones
  const zoom = interpolate(f, [0, shot.frames], [1.0, shot.frames > 24 ? 1.06 : 1.03]);
  if (!shot.src) return <AbsoluteFill style={{ background: "black" }} />;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <OffthreadVideo
          muted
          src={staticFile(`posh/cuts/${shot.src}.mp4`)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter:
              index < 6 && index > 1
                ? "contrast(1.08) saturate(0.95) brightness(0.95)"
                : "contrast(1.1) saturate(1.06) sepia(0.12) brightness(0.97)",
          }}
        />
      </AbsoluteFill>
      {shot.sub ? <Subtitle text={shot.sub} /> : null}
    </AbsoluteFill>
  );
};

export const PoshRecap: React.FC = () => {
  const frame = useCurrentFrame();
  let at = 0;
  const seqs = SHOTS.map((s, i) => {
    const from = at;
    at += s.frames;
    return (
      <Sequence key={i} from={from} durationInFrames={s.frames}>
        <Shot shot={s} index={i} />
      </Sequence>
    );
  });
  const endFade = interpolate(frame, [POSH_DURATION - 30, POSH_DURATION - 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {seqs}
      <Grade />
      {/* "Previously on / Posh" over the aerial (frames 24-72) */}
      <Sequence from={24} durationInFrames={48}>
        <Title kicker="Previously on" kickerAt={2} start={14} />
      </Sequence>
      {/* black title card */}
      <Sequence from={72} durationInFrames={24}>
        <Title start={0} />
      </Sequence>
      {/* outro title */}
      <Sequence from={600} durationInFrames={75}>
        <Title start={4} />
      </Sequence>
      <AbsoluteFill style={{ background: "black", opacity: endFade }} />
      <Audio src={staticFile("posh/posh_music.wav")} />
    </AbsoluteFill>
  );
};
