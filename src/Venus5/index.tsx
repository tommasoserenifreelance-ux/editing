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
  RISE,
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
const easeInOut = { ...clamp, easing: Easing.inOut(Easing.cubic) };

// The clips' own colour, a little livelier.
const GRADE = "contrast(1.08) saturate(1.15)";
const fill = { width: "100%", height: "100%", objectFit: "cover" } as const;

const Video: React.FC<{
  clip: keyof typeof CLIPS;
  at: number;
  // Frames earlier than `at`, for echo trails and for rising in early.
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
const ShotFilters: React.FC<{
  id: string;
  split: number;
  smear: number;
  lift: number;
}> = ({ id, split, smear, lift }) => (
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
    {/* An upward smear, as a shot rises into the picture. */}
    <filter id={`${id}-rise`} y="-20%" height="140%">
      <feGaussianBlur stdDeviation={`0 ${lift}`} />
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
  if (entry === "rise") {
    return [
      "brightness(1.8) contrast(0.6) saturate(0.75) blur(3px)",
      "brightness(1.5) contrast(0.72) saturate(0.85) blur(2px)",
      "brightness(1.2) contrast(0.9) blur(1px)",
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

// The camera punches in on the entry and keeps creeping forward.
const shotScale = (cut: Cut, local: number) => {
  const punch =
    cut.entry === "rgb"
      ? interpolate(local, [0, 9], [1.1, 1], easeOut)
      : interpolate(local, [0, 6], [1.12, 1], easeOut);
  return punch * (1 + Math.max(0, local) * 0.0015);
};

// Frames a shot starts before its cut.
const lead = (cut: Cut) => (cut.entry === "rise" ? RISE : 0);

const Shot: React.FC<{ cut: Cut; length: number; whipOut: boolean }> = ({
  cut,
  length,
  whipOut,
}) => {
  // Frames from the cut; negative while the shot is still rising in.
  const local = useCurrentFrame() - lead(cut);
  const frame = cut.from + local;
  const id = `venus5-${cut.from}`;

  // Smeared over the last two frames into a whip pan, and the first two out.
  let smear = 0;
  if (whipOut && local >= length - 2) {
    smear = (local - (length - 3)) * 28;
  }
  if (cut.entry === "whip" && local >= 0 && local < 2) {
    smear = (2 - local) * 28;
  }
  const split =
    cut.entry === "rgb" ? interpolate(local, [0, 9], [38, 0], easeOut) : 0;

  // Rising from below over the last shot, see-through and smeared upwards,
  // then settling the last few pixels after the cut.
  const rising = local < 0;
  const lift = rising ? interpolate(local, [-RISE, -1], [22, 10], clamp) : 0;
  const riseY =
    cut.entry === "rise"
      ? interpolate(local, [-RISE, -1, 0, 1], [0.4, 0.08, 0.03, 0], easeOut) *
        1920
      : 0;
  const opacity = rising
    ? interpolate(local, [-RISE, -1], [0.35, 0.8], clamp)
    : 1;

  const scale = shotScale(cut, local);
  const shift = smear ? (whipOut && local >= length - 2 ? -1 : 1) * smear : 0;

  const filter = [
    GRADE,
    cut.brighten ? `brightness(${cut.brighten})` : "",
    split > 0.5 ? `url(#${id}-rgb)` : "",
    smear ? `url(#${id}-whip)` : "",
    lift ? `url(#${id}-rise) brightness(1.25)` : "",
    local >= 0 ? (entryLook(cut.entry, local) ?? "") : "",
  ].join(" ");

  // Echo trails after the held logo has flashed away.
  const echo = cut.clip === "drink" && frame >= HELD_LOGO.flash + 2;
  // The crowd zooming behind the big logo, hardest as it flies.
  const zoom =
    cut.clip === "crowd2" && frame >= BIG_LOGO.from
      ? interpolate(
          frame,
          [
            BIG_LOGO.from,
            BIG_LOGO.settle,
            BIG_LOGO.lift,
            BIG_LOGO.land - 3,
            BIG_LOGO.land + 4,
          ],
          [0.6, 0.2, 0.25, 0.7, 0],
          clamp,
        )
      : 0;

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity }}>
      <ShotFilters id={id} split={split} smear={smear} lift={lift} />
      <AbsoluteFill
        style={{
          filter,
          transform: `translate(${shift}px, ${riseY}px) scale(${scale})`,
        }}
      >
        <Video clip={cut.clip} at={cut.at} behind={lead(cut)} />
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

// Where the club's neon sign is on screen at a frame: its centre and width,
// through the camera's creep on the crowd shot.
const signAt = (frame: number) => {
  const cut = CUTS.find((c) => c.clip === "crowd2")!;
  const { sign } = BIG_LOGO;
  const t = cut.at + (frame - cut.from) / VENUS5_FPS;
  const index = Math.min(
    sign.points.length - 1,
    Math.max(0, Math.round((t - sign.from) * sign.fps)),
  );
  const [x, y, width] = sign.points[index];
  const s = shotScale(cut, frame - cut.from);
  return { x: (x - 540) * s, y: (y - 960) * s, width: width * s };
};

// The chrome logo's width as drawn, and the width of its lettering.
const BIG_WIDTH = 900;
const BIG_TEXT = 875;

// The chrome logo flying in big over the zooming crowd, settling, then
// flying up onto the neon sign and staying on it.
const BigLogo: React.FC = () => {
  const frame = useCurrentFrame();
  const { from, settle, flash, lift, land, to } = BIG_LOGO;
  if (frame < from || frame >= to) {
    return null;
  }
  // In from the lower right, turning, and drifting while it hangs there.
  const flying = {
    x: interpolate(frame, [from, settle, lift], [380, 0, -12], easeOut),
    y: interpolate(frame, [from, settle, lift], [860, 160, 140], easeOut),
    scale: interpolate(frame, [from, settle, lift], [3.4, 1, 1.06], easeOut),
    rotX: interpolate(frame, [from, settle, lift], [24, 8, 5], easeOut),
    rotY: interpolate(frame, [from, settle, lift], [-48, 14, 4], easeOut),
    rotZ: interpolate(frame, [from, settle, lift], [-28, -9, -6], easeOut),
  };
  // Then up onto the sign, flat to the camera and its size.
  const sign = signAt(frame);
  const onSign = {
    x: sign.x,
    y: sign.y,
    scale: sign.width / BIG_TEXT,
    rotX: 0,
    rotY: 0,
    rotZ: 0,
  };
  const k = interpolate(frame, [lift, land], [0, 1], easeInOut);
  const pose = Object.fromEntries(
    Object.entries(flying).map(([key, v]) => [
      key,
      v + (onSign[key as keyof typeof onSign] - v) * k,
    ]),
  ) as typeof flying;
  // One more turn on the way up, so it spins into place.
  const spin = interpolate(frame, [lift, land], [0, 360], easeInOut);

  const blur =
    interpolate(frame, [from, from + 4], [10, 0], clamp) +
    interpolate(frame, [lift, lift + 6, land - 1, land], [0, 5, 3, 0], clamp);
  // A glint as it lands, and the sign's glow around it after.
  const glint = interpolate(frame, [land, land + 5], [1.7, 1], clamp);
  const glow = interpolate(frame, [land, land + 6], [0, 1], clamp);
  // Covered with the crowd shot as the next shot rises in.
  const opacity = interpolate(frame, [to - RISE, to], [0.65, 0.2], clamp);
  return (
    <AbsoluteFill style={{ opacity: frame >= to - RISE ? opacity : 1 }}>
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
            transform: `translate(${pose.x}px, ${pose.y}px) rotateX(${pose.rotX}deg) rotateY(${pose.rotY + spin}deg) rotateZ(${pose.rotZ}deg) scale(${pose.scale})`,
            filter: [
              `drop-shadow(0 0 ${28 * glow}px rgba(255, 90, 210, ${0.75 * glow}))`,
              `drop-shadow(0 18px 30px rgba(0,0,0,${0.6 * (1 - glow)}))`,
              glint > 1 ? `brightness(${glint})` : "",
              blur > 0.2 ? `blur(${blur}px)` : "",
            ].join(" "),
          }}
        >
          <ChromeLogo width={BIG_WIDTH} depth={60} />
        </div>
      </AbsoluteFill>
      {/* A white flash on the beat after it settles. */}
      <AbsoluteFill
        style={{
          background: "white",
          opacity: [0.85, 0.5, 0.2][frame - flash] ?? 0,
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
          from={cut.from - lead(cut)}
          durationInFrames={to - cut.from + lead(cut)}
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
