import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { VenusLogo } from "../Nightlife";
import {
  BIG_LOGO,
  CLIPS,
  CUTS,
  Cut,
  END,
  Entry,
  HELD_LOGO,
  SFX,
  VENUS5_FPS,
  WHITE,
} from "./timeline";

export { VENUS5_DURATION, VENUS5_FPS } from "./timeline";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const easeOut = { ...clamp, easing: Easing.out(Easing.cubic) };
const easeIn = { ...clamp, easing: Easing.in(Easing.cubic) };

// The clips' own colour, a little livelier.
const GRADE = "contrast(1.08) saturate(1.15)";
const fill = { width: "100%", height: "100%", objectFit: "cover" } as const;

const Video: React.FC<{
  clip: keyof typeof CLIPS;
  at: number;
  // Frames earlier than `at`, for echo trails.
  behind?: number;
}> = ({ clip, at, behind = 0 }) => (
  <OffthreadVideo
    src={staticFile(CLIPS[clip])}
    trimBefore={Math.max(0, Math.round(at * VENUS5_FPS) - behind)}
    muted
    style={fill}
  />
);

// Filters whose settings change from frame to frame, drawn per shot.
const ShotFilters: React.FC<{ id: string; split: number; smear: number }> = ({
  id,
  split,
  smear,
}) => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    {/* Red, green and blue pulled apart sideways and added back together. */}
    <filter id={`${id}-rgb`} colorInterpolationFilters="sRGB">
      <feColorMatrix
        in="SourceGraphic"
        values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
        result="r"
      />
      <feOffset in="r" dx={split} dy={split * 0.3} result="r2" />
      <feColorMatrix
        in="SourceGraphic"
        values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
        result="g"
      />
      <feColorMatrix
        in="SourceGraphic"
        values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
        result="b"
      />
      <feOffset in="b" dx={-split} dy={-split * 0.3} result="b2" />
      <feBlend in="r2" in2="g" mode="screen" result="rg" />
      <feBlend in="rg" in2="b2" mode="screen" />
    </filter>
    {/* A sideways smear, as a whip pan leaves. */}
    <filter id={`${id}-whip`} x="-20%" width="140%">
      <feGaussianBlur stdDeviation={`${smear} 0`} />
    </filter>
  </svg>
);

// The look of a shot's first frames, by how it comes in.
const entryLook = (entry: Entry, local: number) => {
  if (entry === "flash") {
    return [
      "brightness(2.1) contrast(0.55) saturate(0.6) blur(6px)",
      "brightness(1.8) contrast(0.6) saturate(0.7) blur(5px)",
      "brightness(1.3) contrast(0.85) blur(2px)",
    ][local];
  }
  if (entry === "negative") {
    return [
      "invert(1)",
      "invert(1)",
      "invert(1) brightness(1.7) contrast(0.7) blur(2px)",
      "brightness(1.4) contrast(0.85) blur(1px)",
    ][local];
  }
  return undefined;
};

const Shot: React.FC<{ cut: Cut; length: number; whipOut: boolean }> = ({
  cut,
  length,
  whipOut,
}) => {
  const local = useCurrentFrame();
  const frame = cut.from + local;
  const id = `venus5-${cut.from}`;

  // Smeared over the last two frames into a whip pan, and the first two out.
  let smear = 0;
  if (whipOut && local >= length - 2) {
    smear = (local - (length - 3)) * 28;
  }
  if (cut.entry === "whip" && local < 2) {
    smear = (2 - local) * 28;
  }
  const split =
    cut.entry === "rgb" ? interpolate(local, [0, 9], [38, 0], easeOut) : 0;

  // The camera punches in on the entry and keeps creeping forward.
  const punch =
    cut.entry === "rgb"
      ? interpolate(local, [0, 9], [1.1, 1], easeOut)
      : interpolate(local, [0, 6], [1.12, 1], easeOut);
  const scale = punch * (1 + local * 0.0015);
  const shift = smear ? (whipOut && local >= length - 2 ? -1 : 1) * smear : 0;

  const filter = [
    GRADE,
    cut.brighten ? `brightness(${cut.brighten})` : "",
    split > 0.5 ? `url(#${id}-rgb)` : "",
    smear ? `url(#${id}-whip)` : "",
    entryLook(cut.entry, local) ?? "",
  ].join(" ");

  // Echo trails after the held logo has flashed away.
  const echo = cut.clip === "drink" && frame >= HELD_LOGO.flash + 2;
  // The crowd zooming behind the big logo.
  const zoom =
    cut.clip === "crowd1" && frame >= BIG_LOGO.from
      ? interpolate(
          frame,
          [BIG_LOGO.from, BIG_LOGO.settle, BIG_LOGO.exit, BIG_LOGO.to],
          [0.5, 0.25, 0.3, 1],
          clamp,
        )
      : 0;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ShotFilters id={id} split={split} smear={smear} />
      <AbsoluteFill
        style={{
          filter,
          transform: `translateX(${shift}px) scale(${scale})`,
        }}
      >
        <Video clip={cut.clip} at={cut.at} />
        {echo
          ? [2, 4, 6, 8].map((behind, i) => (
              <AbsoluteFill
                key={behind}
                style={{
                  opacity: 0.42 - i * 0.09,
                  mixBlendMode: "screen",
                  transform: `translateX(${(i + 1) * 14}px)`,
                }}
              >
                <Video clip={cut.clip} at={cut.at} behind={behind * 2} />
              </AbsoluteFill>
            ))
          : null}
        {zoom
          ? // A radial zoom blur: the picture scaled up in steps, laid over
            // itself thinner each time.
            [1, 2, 3, 4, 5].map((k) => (
              <AbsoluteFill
                key={k}
                style={{
                  opacity: 0.5 - k * 0.07,
                  transform: `scale(${1 + k * 0.045 * zoom})`,
                  filter: `blur(${k * zoom * 1.5}px)`,
                }}
              >
                <Video clip={cut.clip} at={cut.at} />
              </AbsoluteFill>
            ))
          : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// The chrome logo with its thickness: dark steel layers stacked behind the
// polished face, so it reads as solid when it turns.
const ChromeLogo: React.FC<{ width: number; depth: number }> = ({
  width,
  depth,
}) => {
  const layers = 10;
  return (
    <div
      style={{
        position: "relative",
        width,
        height: (width * 453) / 1716,
        transformStyle: "preserve-3d",
      }}
    >
      {Array.from({ length: layers }, (_, i) => (
        <Img
          key={i}
          src={staticFile("venus5/venus-side.png")}
          style={{
            position: "absolute",
            width,
            transform: `translateZ(${-((layers - i) * depth) / layers}px)`,
          }}
        />
      ))}
      <Img
        src={staticFile("venus5/venus-chrome.png")}
        style={{ position: "absolute", width }}
      />
    </div>
  );
};

// The logo in the girl's hands, riding on her cup.
const HeldLogo: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < HELD_LOGO.from + 1 || frame >= HELD_LOGO.flash) {
    return null;
  }
  const cut = CUTS.find((c) => c.from === HELD_LOGO.from)!;
  const { track } = HELD_LOGO;
  const t = cut.at + (frame - cut.from) / VENUS5_FPS;
  const index = Math.min(
    track.points.length - 1,
    Math.max(0, Math.round((t - track.from) * track.fps)),
  );
  const [x, y] = track.points[index];
  const width = 560;
  // It pops in over two frames with the whip pan.
  const pop = interpolate(
    frame,
    [HELD_LOGO.from + 1, HELD_LOGO.from + 3],
    [1.3, 1],
    easeOut,
  );
  return (
    <AbsoluteFill style={{ perspective: 1400 }}>
      <div
        style={{
          position: "absolute",
          // Centred between her hands, just left of the cup she holds.
          left: x - 190 - width / 2,
          top: y + 70 - (width * 453) / 1716 / 2,
          transformStyle: "preserve-3d",
          transform: `rotateY(-16deg) rotateZ(-7deg) scale(${pop})`,
          filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.55))",
        }}
      >
        <ChromeLogo width={width} depth={26} />
      </div>
    </AbsoluteFill>
  );
};

// The chrome logo flying in over the zooming crowd, then out to the camera.
const BigLogo: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < BIG_LOGO.from || frame >= BIG_LOGO.to) {
    return null;
  }
  const { from, settle, exit, to } = BIG_LOGO;
  const keys = [from, settle, exit, to];
  const scale =
    frame < settle
      ? interpolate(frame, [from, settle], [3.4, 1], easeOut)
      : frame < exit
        ? interpolate(frame, [settle, exit], [1, 1.12], clamp)
        : interpolate(frame, [exit, to], [1.12, 3.2], easeIn);
  const x = interpolate(frame, keys, [380, 0, -10, 0], easeOut);
  // Settles below the neon sign in the background, not over it.
  const y = interpolate(frame, keys, [860, 260, 240, 300], easeOut);
  const rotY = interpolate(frame, keys, [-48, 14, -8, -20], easeOut);
  const rotX = interpolate(frame, keys, [24, 8, 4, 10], easeOut);
  const rotZ = interpolate(frame, keys, [-28, -9, -5, -12], easeOut);
  const blur =
    interpolate(frame, [from, from + 4], [10, 0], clamp) +
    interpolate(frame, [exit, to], [0, 14], easeIn);
  const gold = interpolate(frame, [exit, to], [0, 0.65], clamp);
  return (
    <AbsoluteFill>
      {/* The golden glow of the exit, over the crowd. */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 50%, #ffe7a0 0%, #c99520 45%, #3a2600 100%)",
          mixBlendMode: "overlay",
          opacity: gold,
        }}
      />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          perspective: 1600,
        }}
      >
        <div
          style={{
            transformStyle: "preserve-3d",
            transform: `translate(${x}px, ${y}px) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg) scale(${scale})`,
            filter: `drop-shadow(0 18px 30px rgba(0,0,0,0.6)) ${blur ? `blur(${blur}px)` : ""}`,
          }}
        >
          <ChromeLogo width={900} depth={60} />
        </div>
      </AbsoluteFill>
      {/* A white flash on the beat after it lands. */}
      <AbsoluteFill
        style={{
          background: "white",
          opacity: [0.85, 0.5, 0.2][frame - BIG_LOGO.flash] ?? 0,
        }}
      />
    </AbsoluteFill>
  );
};

const White: React.FC = () => {
  const frame = useCurrentFrame();
  const flash = WHITE.find(([a, b]) => frame >= a && frame < b);
  if (!flash) {
    return null;
  }
  return (
    <AbsoluteFill
      style={{ background: "white", opacity: frame - flash[0] < 2 ? 1 : 0.5 }}
    />
  );
};

// The end: the logo, crisp white on black.
const EndLogo: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < END) {
    return null;
  }
  return (
    <AbsoluteFill
      style={{
        background: "black",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <VenusLogo />
    </AbsoluteFill>
  );
};

export const Venus5: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    {CUTS.map((cut, i) => {
      const to = CUTS[i + 1]?.from ?? END;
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
            whipOut={CUTS[i + 1]?.entry === "whip"}
          />
        </Sequence>
      );
    })}
    <HeldLogo />
    <BigLogo />
    <EndLogo />
    <White />
    <Audio src={staticFile("venus5/music.m4a")} volume={0.7} />
    {SFX.map((sfx, i) => (
      <Sequence key={i} from={sfx.from} name={`SFX ${sfx.file}`}>
        <Audio
          src={staticFile(`venus5/sfx/${sfx.file}.wav`)}
          volume={sfx.volume}
        />
      </Sequence>
    ))}
  </AbsoluteFill>
);
