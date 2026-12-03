import {
  AbsoluteFill,
  Audio,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { VenusLogo } from "../Nightlife";
import {
  CLIPS,
  CUTS,
  Cut,
  DARK,
  END_CARD,
  END_LOGO,
  OVERLAYS,
  VENUS4_DURATION,
  VENUS4_FPS,
} from "./timeline";

export { VENUS4_DURATION, VENUS4_FPS } from "./timeline";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// The clips' own colour, lightly corrected as in the other Venus reels.
const NATURAL = "url(#venus4-lift) contrast(1.06) saturate(1.05)";

const Clip: React.FC<{ clip: keyof typeof CLIPS; at: number }> = ({
  clip,
  at,
}) => (
  <OffthreadVideo
    src={staticFile(CLIPS[clip])}
    trimBefore={Math.round(at * VENUS4_FPS)}
    muted
    style={{ width: "100%", height: "100%", objectFit: "cover" }}
  />
);

const Shot: React.FC<{ cut: Cut; length: number; blurIn: boolean }> = ({
  cut,
  length,
  blurIn,
}) => {
  const local = useCurrentFrame();
  // Whips: smeared sideways for a couple of frames either side of the cut.
  let blur = 0;
  if (cut.blurOut && local >= length - 2) {
    blur = (local - (length - 3)) * 14;
  }
  if (blurIn && local < 2) {
    blur = (2 - local) * 14;
  }
  return (
    <AbsoluteFill
      style={{
        filter: `${NATURAL}${blur ? ` blur(${blur}px)` : ""}`,
        transform: blur ? `scaleX(${1 + blur / 100})` : undefined,
      }}
    >
      <Clip clip={cut.clip} at={cut.at} />
    </AbsoluteFill>
  );
};

const Overlays: React.FC = () => (
  <>
    {OVERLAYS.map(([from, to, at]) => (
      <Sequence key={from} from={from} durationInFrames={to - from}>
        <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.85 }}>
          <Clip clip="streaks" at={at} />
        </AbsoluteFill>
      </Sequence>
    ))}
  </>
);

const Dark: React.FC = () => {
  const frame = useCurrentFrame();
  return DARK.some(([a, b]) => frame >= a && frame < b) ? (
    <AbsoluteFill style={{ background: "black", opacity: 0.92 }} />
  ) : null;
};

const EndLogo: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < END_CARD) {
    return null;
  }
  const logo = interpolate(frame, [END_CARD, END_LOGO.in], [0, 1], clamp);
  const out = interpolate(
    frame,
    [END_LOGO.fadeFrom, VENUS4_DURATION],
    [0, 1],
    clamp,
  );
  return (
    <>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          opacity: logo,
        }}
      >
        <div style={{ filter: "drop-shadow(0 0 18px rgba(255,255,255,0.45))" }}>
          <VenusLogo />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "black", opacity: out }} />
    </>
  );
};

export const Venus4: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <svg width={0} height={0} style={{ position: "absolute" }}>
      <filter id="venus4-lift" colorInterpolationFilters="sRGB">
        <feComponentTransfer>
          <feFuncR type="gamma" amplitude={1} exponent={0.85} offset={0} />
          <feFuncG type="gamma" amplitude={1} exponent={0.85} offset={0} />
          <feFuncB type="gamma" amplitude={1} exponent={0.85} offset={0} />
        </feComponentTransfer>
      </filter>
    </svg>
    {CUTS.map((cut, i) => {
      const to = CUTS[i + 1]?.from ?? VENUS4_DURATION;
      return (
        <Sequence
          key={cut.from}
          from={cut.from}
          durationInFrames={to - cut.from}
          premountFor={30}
        >
          <Shot
            cut={cut}
            length={to - cut.from}
            blurIn={Boolean(CUTS[i - 1]?.blurOut)}
          />
        </Sequence>
      );
    })}
    <Overlays />
    <Dark />
    <EndLogo />
    <Audio src={staticFile("venus4/music.m4a")} />
  </AbsoluteFill>
);
