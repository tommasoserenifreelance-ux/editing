import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  OffthreadVideo,
  random,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { VenusLogo } from "../Nightlife";
import {
  BLACK,
  BLACK_AND_WHITE,
  CLIPS,
  CREAM,
  CUTS,
  Cut,
  END_BURN,
  END_CARD,
  NEGATIVE,
  OVEREXPOSED,
  SFX,
  SILHOUETTES,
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
const CREAM_FILL = "#f6ead2";

const Video: React.FC<{ cut: Cut }> = ({ cut }) => (
  <OffthreadVideo
    src={staticFile(CLIPS[cut.clip])}
    trimBefore={Math.round(cut.at * VENUS3_FPS)}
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
  const frame = cut.from + local;
  const silhouette = SILHOUETTES.find((s) => s.frame === frame);

  // Motion-blurred cuts: smeared sideways for two frames either side.
  let blur = 0;
  if (cut.blurOut && local >= length - 2) {
    blur = (local - (length - 3)) * 12;
  }
  if (blurIn && local < 2) {
    blur = (2 - local) * 12;
  }
  const filter = [
    NATURAL,
    inRange(frame, BLACK_AND_WHITE) ? "grayscale(1)" : "",
    inRange(frame, OVEREXPOSED)
      ? "brightness(2.6) contrast(0.8) blur(8px)"
      : "",
    inRange(frame, NEGATIVE) || silhouette?.negative ? "invert(1)" : "",
    blur ? `blur(${blur}px)` : "",
  ].join(" ");
  const transform = blur ? `scaleX(${1 + blur / 120})` : undefined;
  // Dissolves fade the new shot in over the old one.
  const opacity = cut.dissolve
    ? interpolate(local, [0, 2], [0.5, 1], clamp)
    : 1;

  return (
    <AbsoluteFill style={{ opacity }}>
      <AbsoluteFill style={{ filter, transform }}>
        <Video cut={cut} />
      </AbsoluteFill>
      {silhouette ? (
        <AbsoluteFill>
          <Img
            src={staticFile(`venus3/sil/${silhouette.frame}.png`)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const Flashes: React.FC = () => {
  const frame = useCurrentFrame();
  if (inRange(frame, BLACK)) {
    return <AbsoluteFill style={{ background: "black" }} />;
  }
  if (inRange(frame, CREAM)) {
    return <AbsoluteFill style={{ background: CREAM_FILL }} />;
  }
  return null;
};

// A ragged hole, its edge jittering from frame to frame like burning film.
const burnPath = (radius: number, seed: number) => {
  const points = Array.from({ length: 28 }, (_, i) => {
    const angle = (i / 28) * Math.PI * 2;
    const r = radius * (1 + (random(`burn${seed}-${i}`) - 0.5) * 0.35);
    return `${540 + Math.cos(angle) * r},${900 + Math.sin(angle) * r}`;
  });
  return `M ${points.join(" L ")} Z`;
};

// The end: the last shot in negative, burnt through by a growing black hole
// with the logo inside, then the logo white on black, fading away.
const EndBurn: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < END_BURN.from) {
    return null;
  }
  const radius = interpolate(
    frame,
    [END_BURN.from, END_BURN.open, END_BURN.open + 3],
    [0, 520, 1400],
    clamp,
  );
  const fade = interpolate(
    frame,
    [END_BURN.fadeFrom, END_BURN.to],
    [1, 0],
    clamp,
  );
  return (
    <AbsoluteFill>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1080 1920"
        style={{ position: "absolute" }}
      >
        <defs>
          <filter id="venus3-burn-edge">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>
        {/* A scorched glow round the hole, then the hole itself. */}
        <path
          d={burnPath(radius * 1.12, frame)}
          fill="#ffb070"
          opacity={0.75}
          filter="url(#venus3-burn-edge)"
        />
        <path d={burnPath(radius, frame + 1000)} fill="black" />
      </svg>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          opacity: fade * interpolate(radius, [180, 320], [0, 1], clamp),
        }}
      >
        <div style={{ marginTop: -120 }}>
          <VenusLogo />
        </div>
      </AbsoluteFill>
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
      {frame < END_CARD + 3 ? (
        <AbsoluteFill>
          {CUTS.map((cut, i) => {
            const next = CUTS[i + 1];
            // Held two frames longer under a shot that dissolves in.
            const to = next
              ? next.from + (next.dissolve ? 2 : 0)
              : END_CARD + 3;
            return (
              <Sequence
                key={cut.from}
                from={cut.from}
                durationInFrames={to - cut.from}
                premountFor={30}
              >
                <Shot
                  cut={cut}
                  length={(next?.from ?? END_CARD + 3) - cut.from}
                  blurIn={Boolean(CUTS[i - 1]?.blurOut)}
                />
              </Sequence>
            );
          })}
        </AbsoluteFill>
      ) : null}
      <Flashes />
      <EndBurn />
      <Sound />
    </AbsoluteFill>
  );
};
