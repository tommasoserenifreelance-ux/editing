import {
  AbsoluteFill,
  Audio,
  interpolate,
  OffthreadVideo,
  random,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { VenusLogo } from "../Nightlife";
import {
  BEATS,
  BLACK_AND_WHITE,
  CLIPS,
  CUTS,
  Cut,
  DROP,
  END_CARD,
  END_LOGO,
  FLASHES,
  NEGATIVE,
  SFX,
  SILHOUETTE,
  VENUS3_FPS,
} from "./timeline";

export { VENUS3_DURATION, VENUS3_FPS } from "./timeline";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const inRange = (frame: number, ranges: [number, number][]) =>
  ranges.find(([a, b]) => frame >= a && frame < b);

// The clips' own colour, lightly corrected as in the last Venus reel: mids
// lifted a touch out of the dark, a little contrast and saturation.
const NATURAL = "url(#venus3-lift) contrast(1.06) saturate(1.05)";
const MONO = "grayscale(1) contrast(1.08) brightness(1.08)";
// White silhouette: everything bright pushed to white, the rest to black.
const SILHOUETTE_FILTER = "grayscale(1) brightness(1.6) contrast(9)";

const Video: React.FC<{ cut: Cut }> = ({ cut }) => (
  <OffthreadVideo
    src={staticFile(CLIPS[cut.clip])}
    trimBefore={Math.round(cut.at * VENUS3_FPS)}
    muted
    style={{ width: "100%", height: "100%", objectFit: "cover" }}
  />
);

const Shot: React.FC<{
  cut: Cut;
  length: number;
  whipIn?: "left" | "right";
}> = ({ cut, length, whipIn }) => {
  const local = useCurrentFrame();
  const frame = cut.from + local;

  // Punch in on every cut, a slow drift, and a handheld shake that kicks
  // harder for a moment on the drop.
  let zoom = interpolate(local, [0, 6], [1.12, 1.04], clamp) + local * 0.001;
  const kick = interpolate(frame, [DROP, DROP + 14], [3, 1], clamp);
  let x = (Math.sin(frame * 0.9) * 6 + Math.sin(frame * 2.3) * 3) * kick;
  const y = (Math.cos(frame * 0.7) * 6 + Math.cos(frame * 1.9) * 3) * kick;
  const rotate = Math.sin(frame * 0.5) * 0.6 * kick;
  let blur = 0;
  let brightness = 1;

  // Bump the zoom on every beat after the drop.
  const lastBeat = Math.max(...BEATS.filter((b) => b <= frame), -100);
  zoom += interpolate(frame - lastBeat, [0, 5], [0.05, 0], clamp);

  // Whip pans out of a shot and into the next, smeared and colour-split.
  let whip = 0;
  if (cut.whipOut && local >= length - 4) {
    whip = local - (length - 5);
    x += (cut.whipOut === "right" ? 1 : -1) * whip * 130;
  }
  if (whipIn && local < 4) {
    whip = 4 - local;
    x += (whipIn === "right" ? -1 : 1) * whip * 130;
  }
  blur += whip * 9;
  if (cut.fx === "pushIn") {
    // A slow push through the breath before the drop.
    zoom += (local / length) * 0.18;
  }
  if (cut.fx === "rush") {
    // Rushing at the lens, burning out into the drop flash.
    const p = local / length;
    zoom += p * p * 0.8;
    blur += p * p * 14;
    brightness = 1 + p * p * 1.2;
  }

  const bw = inRange(frame, BLACK_AND_WHITE);
  const filter = [
    inRange(frame, SILHOUETTE) ? SILHOUETTE_FILTER : bw ? MONO : NATURAL,
    inRange(frame, NEGATIVE) ? "invert(1)" : "",
    blur ? `blur(${blur}px)` : "",
    brightness !== 1 ? `brightness(${brightness})` : "",
  ].join(" ");
  const transform = `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${zoom})`;
  const split = (cut.fx === "rgb" && local < 6) || whip > 0;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform, filter }}>
        <Video cut={cut} />
      </AbsoluteFill>
      {split
        ? // Colour-shifted copies either side: the reference's chromatic
          // smear on hits and whips.
          [-1, 1].map((side) => (
            <AbsoluteFill
              key={side}
              style={{
                transform: `${transform} translateX(${side * (14 + whip * 10)}px)`,
                filter: `${filter} hue-rotate(${side * 90}deg) blur(2px)`,
                mixBlendMode: "screen",
                opacity: whip > 0 ? 0.55 : 0.6 * (1 - local / 6),
              }}
            >
              <Video cut={cut} />
            </AbsoluteFill>
          ))
        : null}
    </AbsoluteFill>
  );
};

// Film grain over the black & white breath.
const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  if (!inRange(frame, BLACK_AND_WHITE)) {
    return null;
  }
  return (
    <AbsoluteFill style={{ opacity: 0.18, mixBlendMode: "overlay" }}>
      <svg width="100%" height="100%">
        <filter id="venus3-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves={2}
            seed={Math.floor(random(`grain${frame}`) * 1000)}
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#venus3-grain)" />
      </svg>
    </AbsoluteFill>
  );
};

const Flashes: React.FC = () => {
  const frame = useCurrentFrame();
  const flash = FLASHES.find((f) => frame >= f.from && frame < f.to);
  // Fade in from black at the very start.
  const intro = interpolate(frame, [0, 8], [1, 0], clamp);
  return (
    <AbsoluteFill>
      {intro > 0 ? (
        <AbsoluteFill style={{ background: "black", opacity: intro }} />
      ) : null}
      {flash ? (
        <AbsoluteFill
          style={{ background: flash.fill, opacity: flash.opacity }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

// The reference's end card: the logo knocked out of a white blob that
// swells over black, then the logo white on black, fading away.
const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < END_CARD) {
    return null;
  }
  const local = frame - END_CARD;
  const fade = interpolate(
    frame,
    [END_LOGO.fadeFrom, END_LOGO.to],
    [1, 0],
    clamp,
  );
  if (local < END_LOGO.blob) {
    const r = interpolate(local, [0, END_LOGO.blob - 1], [38, 56]);
    // A slightly wobbly circle, redrawn every frame.
    const wobble = (i: number) =>
      1 + (random(`blob${local}-${i}`) - 0.5) * 0.12;
    const radii = [0, 1, 2, 3].map((i) => `${r * wobble(i)}%`).join(" ");
    return (
      <AbsoluteFill
        style={{
          background: "black",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: "100%",
            aspectRatio: "1",
            borderRadius: "50%",
            background: "white",
            clipPath: `ellipse(${radii.split(" ")[0]} ${radii.split(" ")[1]} at 50% 50%)`,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div style={{ filter: "invert(1)", transform: "scale(0.8)" }}>
            <VenusLogo />
          </div>
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill
      style={{
        background: "black",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          opacity: fade,
          transform: `scale(${interpolate(local, [END_LOGO.blob, 80], [0.94, 1], clamp)})`,
        }}
      >
        <VenusLogo />
      </div>
    </AbsoluteFill>
  );
};

const Sound: React.FC = () => (
  <>
    <Audio src={staticFile("venus3/music.m4a")} volume={0.9} />
    {SFX.map((sfx, i) => (
      <Sequence key={i} from={sfx.from} name={`SFX ${sfx.file}`}>
        <Audio
          src={staticFile(`nightlife/sfx/${sfx.file}.wav`)}
          volume={sfx.volume}
        />
      </Sequence>
    ))}
  </>
);

export const Venus3: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="venus3-lift" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="gamma" amplitude={1} exponent={0.85} offset={0} />
            <feFuncG type="gamma" amplitude={1} exponent={0.85} offset={0} />
            <feFuncB type="gamma" amplitude={1} exponent={0.85} offset={0} />
          </feComponentTransfer>
        </filter>
      </svg>
      {frame < END_CARD ? (
        <AbsoluteFill>
          {CUTS.map((cut, i) => {
            const to = CUTS[i + 1]?.from ?? END_CARD;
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
                  whipIn={CUTS[i - 1]?.whipOut}
                />
              </Sequence>
            );
          })}
          <Grain />
        </AbsoluteFill>
      ) : null}
      <Flashes />
      <EndCard />
      <Sound />
    </AbsoluteFill>
  );
};
