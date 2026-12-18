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
import { captionFont, yellow } from "../Nightlife/fonts";
import {
  BIG_LOGO,
  CLIPS,
  CUTS,
  Cut,
  END,
  END_LOGO,
  END_TEXT,
  FADE,
  Entry,
  CUTOUT,
  ECHO,
  RISE,
  SFX,
  VOICE,
  VENUS5_FPS,
  WHITE,
} from "./timeline";

export { VENUS5_DURATION, VENUS5_FPS } from "./timeline";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const easeOut = { ...clamp, easing: Easing.out(Easing.cubic) };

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
      "brightness(2) contrast(0.55) saturate(0.7) blur(4px)",
      "brightness(1.6) contrast(0.7) saturate(0.85) blur(2px)",
      "brightness(1.2) contrast(0.9) blur(1px)",
    ][local];
  }
  if (entry === "cutout") {
    return [
      "invert(1) hue-rotate(140deg) saturate(2.5) brightness(1.3)",
      "invert(1)",
      "invert(1)",
      "invert(1) brightness(1.6) contrast(0.7) blur(2px)",
      "brightness(1.3) contrast(0.85) blur(1px)",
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

// The camera punches in on the entry and keeps creeping forward; harder
// when the shot crashes in.
const shotScale = (cut: Cut, local: number) => {
  const crash = cut.entry === "rise" || cut.entry === "cutout";
  const punch =
    cut.entry === "rgb"
      ? interpolate(local, [0, 9], [1.1, 1], easeOut)
      : interpolate(
          local,
          [0, crash ? 8 : 6],
          [crash ? 1.2 : 1.12, 1],
          easeOut,
        );
  return punch * (1 + Math.max(0, local) * 0.0015);
};

// The jolt of a shot crashing in: the picture shaking, dying away.
const SHAKE = [
  [0, -34],
  [14, 22],
  [-10, -14],
  [6, 8],
  [-3, -4],
];

// Frames a shot starts before its cut.
const lead = (cut: Cut) =>
  cut.entry === "rise" ? RISE : cut.entry === "cutout" ? CUTOUT : 0;

// How the cut-out girl flashes over the last shot, by frames before her cut:
// in negative, in white, or not at all.
const CUTOUT_LOOK: Record<number, string> = {
  8: "invert(1) contrast(1.2)",
  6: "brightness(0) invert(1)",
  4: "invert(1) contrast(1.2)",
};

const Shot: React.FC<{ cut: Cut; length: number; whipOut: boolean }> = ({
  cut,
  length,
  whipOut,
}) => {
  // Frames from the cut; negative before it, while the shot is coming in.
  const local = useCurrentFrame() - lead(cut);
  const frame = cut.from + local;
  const id = `venus5-${cut.from}`;
  const scale = shotScale(cut, local);

  if (cut.entry === "cutout" && local < 0) {
    const look = CUTOUT_LOOK[-local];
    if (!look) {
      return null;
    }
    return (
      <AbsoluteFill style={{ transform: `scale(${scale})` }}>
        <Img
          src={staticFile(`venus5/cutouts/${cut.clip}-${-local}.png`)}
          style={{ ...fill, filter: look }}
        />
      </AbsoluteFill>
    );
  }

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

  // Rising fast from below over the last shot, smeared upwards, then
  // crashing down onto the picture with a jolt.
  const rising = local < 0;
  const lift = rising ? interpolate(local, [-RISE, -1], [42, 20], clamp) : 0;
  const riseY = rising
    ? interpolate(local, [-RISE, -1], [0.62, 0.12], easeOut) * 1920
    : 0;
  const opacity = rising
    ? interpolate(local, [-RISE, -1], [0.6, 0.95], clamp)
    : 1;
  const crash = cut.entry === "rise" || cut.entry === "cutout";
  const [shakeX, shakeY] = (crash && local >= 0 && SHAKE[local]) || [0, 0];

  const shift = smear ? (whipOut && local >= length - 2 ? -1 : 1) * smear : 0;
  const filter = [
    GRADE,
    cut.brighten ? `brightness(${cut.brighten})` : "",
    cut.bw ? "grayscale(1) contrast(1.3) brightness(1.05)" : "",
    split > 0.5 ? `url(#${id}-rgb)` : "",
    smear ? `url(#${id}-whip)` : "",
    lift ? `url(#${id}-rise) brightness(1.3)` : "",
    local >= 0 ? (entryLook(cut.entry, local) ?? "") : "",
  ].join(" ");

  // Echo trails after the white flash on the girl with the cup.
  const echo = cut.clip === "drink" && frame >= ECHO + 2;
  // The crowd zooming behind the big logo, hardest as it flies in.
  const zoom =
    cut.clip === "crowd2" && frame >= BIG_LOGO.from
      ? interpolate(
          frame,
          [BIG_LOGO.from, BIG_LOGO.land - 2, BIG_LOGO.land + 5],
          [0.5, 0.8, 0],
          clamp,
        )
      : 0;

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity }}>
      <ShotFilters id={id} split={split} smear={smear} lift={lift} />
      <AbsoluteFill
        style={{
          filter,
          transform: `translate(${shift + shakeX}px, ${riseY + shakeY}px) scale(${scale})`,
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

// The logo image's size, and the middle of its lettering.
const LOGO_W = 1716;
const LOGO_H = 453;

// The matrix taking the logo image exactly onto the neon sign on screen at a
// frame, through the camera's creep on the crowd shot.
const signMatrix = (frame: number) => {
  const cut = CUTS.find((c) => c.clip === "crowd2")!;
  const { sign } = BIG_LOGO;
  const t = cut.at + (frame - cut.from) / VENUS5_FPS;
  const index = Math.min(
    sign.matrices.length - 1,
    Math.max(0, Math.round((t - sign.from) * sign.fps)),
  );
  const [a, b, c, d, tx, ty] = sign.matrices[index];
  const s = shotScale(cut, frame - cut.from);
  return [
    a * s,
    b * s,
    c * s,
    d * s,
    (tx - 540) * s + 540,
    (ty - 960) * s + 960,
  ];
};

// The chrome logo flying in big from the lower right over the zooming
// crowd, turning, and crashing down exactly onto the neon sign on the beat,
// then staying on it, lit by it.
const BigLogo: React.FC = () => {
  const frame = useCurrentFrame();
  const { from, land, to } = BIG_LOGO;
  if (frame < from || frame >= to) {
    return null;
  }
  // Everything here is in the logo image's own pixels, about its middle,
  // and comes to nothing on landing: then only the sign's matrix is left.
  const k = interpolate(frame, [from, land], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const away = 1 - k;
  const size = 1 + 2.4 * away;
  const dx = 450 * away;
  const dy = 1000 * away;
  const rotX = 20 * away;
  const rotY = -32 * away;
  const rotZ = -18 * away;
  const blur =
    frame < land ? interpolate(frame, [from, land], [12, 4], clamp) : 0;
  // A glint as it lands, and the sign's glow around it after.
  const glint = interpolate(frame, [land, land + 6], [2, 1], clamp);
  const glow = interpolate(frame, [land, land + 8], [0, 1], clamp);
  // The jolt of landing, with the crowd shot.
  const [shakeX, shakeY] = SHAKE[frame - land] ?? [0, 0];
  // Covered with the crowd shot as the next shot rises in.
  const opacity = interpolate(frame, [to - RISE, to], [0.6, 0.1], clamp);
  const [a, b, c, d, tx, ty] = signMatrix(frame);
  return (
    <AbsoluteFill style={{ opacity: frame >= to - RISE ? opacity : 1 }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: LOGO_W,
          height: LOGO_H,
          transformOrigin: "0 0",
          transformStyle: "preserve-3d",
          transform: [
            `translate(${shakeX}px, ${shakeY}px)`,
            `matrix(${a}, ${b}, ${c}, ${d}, ${tx}, ${ty})`,
            `translate(${LOGO_W / 2 + dx}px, ${LOGO_H / 2 + dy}px)`,
            "perspective(4000px)",
            `rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`,
            `scale(${size})`,
            `translate(${-LOGO_W / 2}px, ${-LOGO_H / 2}px)`,
          ].join(" "),
          filter: [
            `drop-shadow(0 0 ${40 * glow}px rgba(220, 80, 255, ${0.8 * glow}))`,
            `drop-shadow(0 30px 50px rgba(0,0,0,${0.6 * away}))`,
            `brightness(${1.12 * glint})`,
            blur > 0.2 ? `blur(${blur}px)` : "",
          ].join(" "),
        }}
      >
        <ChromeLogo width={LOGO_W} depth={120} />
      </div>
      {/* A white flash as it lands. */}
      <AbsoluteFill
        style={{
          background: "white",
          opacity: [0.9, 0.55, 0.25][frame - land] ?? 0,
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

const Caption: React.FC<{ text: string; opacity: number; top?: string }> = ({
  text,
  opacity,
  top = "62%",
}) => (
  <AbsoluteFill>
    <div
      style={{
        position: "absolute",
        // Voice-over captions sit below the neon sign the logo lands on.
        top,
        width: "100%",
        transform: "translateY(-50%)",
        textAlign: "center",
        opacity,
        fontFamily: captionFont,
        fontStyle: "italic",
        fontSize: 66,
        color: yellow,
        textShadow: "0 2px 10px rgba(0, 0, 0, 0.55)",
      }}
    >
      {text}
    </div>
  </AbsoluteFill>
);

// A caption for each voice-over phrase, fading out over its last frames.
const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  for (const voice of VOICE) {
    const local = frame - voice.from;
    const caption = voice.captions.find((c) => local >= c.from && local < c.to);
    if (caption) {
      return (
        <Caption
          text={caption.text}
          opacity={interpolate(
            local,
            [caption.to - 5, caption.to],
            [1, 0.15],
            clamp,
          )}
        />
      );
    }
  }
  return null;
};

// The close: the last shot fading to black, "See you Friday", then the logo,
// crisp white on black.
const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < FADE) {
    return null;
  }
  return (
    <AbsoluteFill
      style={{
        background: "black",
        opacity: interpolate(frame, [FADE, END], [0, 1], clamp),
      }}
    >
      {frame >= END_TEXT.from && frame < END_TEXT.to ? (
        <Caption
          text="See you Friday"
          top="50%"
          opacity={interpolate(
            frame,
            [END_TEXT.from, END_TEXT.in, END_TEXT.out, END_TEXT.to],
            [0, 1, 1, 0],
            clamp,
          )}
        />
      ) : null}
      {frame >= END_LOGO.from ? (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            opacity: interpolate(
              frame,
              [END_LOGO.from, END_LOGO.in],
              [0, 1],
              clamp,
            ),
          }}
        >
          <VenusLogo />
        </AbsoluteFill>
      ) : null}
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
    <BigLogo />
    <White />
    <Ending />
    <Captions />
    {/* The music dips under the voice-over. */}
    <Audio
      src={staticFile("venus5/music.m4a")}
      volume={(f) =>
        0.6 -
        0.3 *
          Math.max(
            ...VOICE.map((v) =>
              interpolate(
                f,
                [
                  v.from - 4,
                  v.from + 4,
                  v.from + v.captions[v.captions.length - 1].to,
                  v.from + v.captions[v.captions.length - 1].to + 10,
                ],
                [0, 1, 1, 0],
                clamp,
              ),
            ),
          )
      }
    />
    {VOICE.map((voice) => (
      <Sequence key={voice.file} from={voice.from} name={`Voice ${voice.file}`}>
        <Audio src={staticFile(`venus5/${voice.file}.mp3`)} volume={1.35} />
      </Sequence>
    ))}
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
