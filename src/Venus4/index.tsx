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
  END_LOGO,
  LOGO,
  VENUS4_DURATION,
  VENUS4_FPS,
} from "./timeline";

export { VENUS4_DURATION, VENUS4_FPS } from "./timeline";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// The clips' own colour, lifted out of the dark and made livelier.
const COLOUR = "url(#venus4-lift) contrast(1.1) saturate(1.4) brightness(1.04)";
const BLACK_AND_WHITE =
  "url(#venus4-lift) grayscale(1) contrast(1.25) brightness(1.04)";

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

const Shot: React.FC<{ cut: Cut }> = ({ cut }) => (
  // The reference's own frames are left as they are.
  <AbsoluteFill
    style={{
      filter:
        cut.clip === "ref" ? undefined : cut.bw ? BLACK_AND_WHITE : COLOUR,
    }}
  >
    <Clip clip={cut.clip} at={cut.at} />
  </AbsoluteFill>
);

const EndLogo: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < LOGO) {
    return null;
  }
  const logo = interpolate(frame, [LOGO, END_LOGO.in], [0, 1], clamp);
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
          <feFuncR type="gamma" amplitude={1} exponent={0.8} offset={0} />
          <feFuncG type="gamma" amplitude={1} exponent={0.8} offset={0} />
          <feFuncB type="gamma" amplitude={1} exponent={0.8} offset={0} />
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
          <Shot cut={cut} />
        </Sequence>
      );
    })}
    <EndLogo />
    <Audio src={staticFile("venus4/music.m4a")} />
  </AbsoluteFill>
);
