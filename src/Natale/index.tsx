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
import { condensed } from "../ContoGenerali/theme";

// Christmas reel: Santa-hat photos cut on the beat of the build-up to the
// chorus of "All I Want For Christmas Is You", the gift exchange on the
// chorus hit, then the group greeting with the music ducked, then the logo.

export const NATALE_FPS = 30;
const FPS = NATALE_FPS;
const f = (s: number) => Math.round(s * FPS);

// Song times (seconds), from beat tracking: one beat every ~0.4 s.
const SONG_START = 79.33; // "...I just want you for my own"
const BEAT = 0.4;
const PHOTOS = 33;
const FIRST_PHOTO = 2 * BEAT;
const PHOTOS_END = FIRST_PHOTO + (PHOTOS - 1) * BEAT; // lands on "YOU" (92.93)
const GIFTS = 102.53 - SONG_START - PHOTOS_END; // gift exchange on the chorus
const GIFTS_FROM = 0.8; // seconds into the gift clip
const WISHES = 8.93; // full greeting clip, music ducked
const LOGO = 3.2;

const T_GIFTS = PHOTOS_END;
const T_WISHES = T_GIFTS + GIFTS;
const T_LOGO = T_WISHES + WISHES;
export const NATALE_DURATION = f(T_LOGO + LOGO);

const photoStart = (i: number) => (i === 0 ? 0 : FIRST_PHOTO + (i - 1) * BEAT);

const Photo: React.FC<{ i: number; duration: number }> = ({ i, duration }) => {
  const frame = useCurrentFrame();
  // quick punch on the beat, then a slow push in
  const punch = interpolate(frame, [0, 3], [1.14, 1.04], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const push = 1 + (frame / Math.max(1, duration)) * 0.03;
  const tilt = i === 0 ? 0 : (i % 2 ? 1 : -1) * 0.6;
  return (
    <AbsoluteFill
      style={{
        transform: `scale(${punch * push}) rotate(${tilt}deg)`,
        filter: "contrast(1.05) saturate(1.12)",
      }}
    >
      <Img
        src={staticFile(`natale/foto/${String(i).padStart(2, "0")}.jpg`)}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </AbsoluteFill>
  );
};

// White flash used on the chorus hit and into the logo.
const Flash: React.FC<{ length: number; peak?: number }> = ({
  length,
  peak = 0.85,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#fff",
        opacity: interpolate(frame, [0, 1, length], [peak, peak, 0], {
          extrapolateRight: "clamp",
        }),
      }}
    />
  );
};

const Clip: React.FC<{
  src: string;
  from: number;
  muted?: boolean;
  fadeIn?: number;
}> = ({ src, from, muted, fadeIn = 0 }) => {
  const frame = useCurrentFrame();
  const opacity = fadeIn
    ? interpolate(frame, [0, fadeIn], [0, 1], { extrapolateRight: "clamp" })
    : 1;
  return (
    <AbsoluteFill style={{ opacity }}>
      <OffthreadVideo
        src={staticFile(src)}
        trimBefore={f(from)}
        muted={muted}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "contrast(1.05) saturate(1.1)",
        }}
      />
    </AbsoluteFill>
  );
};

const LogoEnd: React.FC = () => {
  const frame = useCurrentFrame();
  const white = interpolate(frame, [0, 12], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  const logo = interpolate(frame, [8, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const text = interpolate(frame, [18, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <AbsoluteFill
      style={{
        backgroundColor: `rgba(255,255,255,${white})`,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Img
        src={staticFile("generali-logo.svg")}
        style={{
          width: 560,
          opacity: logo,
          transform: `scale(${interpolate(logo, [0, 1], [0.94, 1])})`,
        }}
      />
      <div
        style={{
          marginTop: 46,
          fontFamily: condensed,
          fontWeight: 700,
          fontSize: 58,
          letterSpacing: 12,
          color: "#C5161D",
          opacity: text,
          transform: `translateY(${interpolate(text, [0, 1], [20, 0])}px)`,
        }}
      >
        AGENZIA DI FRASCATI
      </div>
    </AbsoluteFill>
  );
};

// Music: full during photos and gifts, ducked under the greeting, back up
// briefly on the logo, then faded out.
const songVolume = (frame: number) =>
  interpolate(
    frame,
    [
      0,
      f(0.25),
      f(T_WISHES) - 6,
      f(T_WISHES) + 6,
      f(T_LOGO) - 4,
      f(T_LOGO) + 10,
      NATALE_DURATION - f(1.4),
      NATALE_DURATION,
    ],
    [0, 1, 1, 0.13, 0.13, 0.7, 0.7, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

export const Natale: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {Array.from({ length: PHOTOS }).map((_, i) => {
        const from = f(photoStart(i));
        const to = i === PHOTOS - 1 ? f(PHOTOS_END) : f(photoStart(i + 1));
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <Photo i={i} duration={to - from} />
          </Sequence>
        );
      })}
      <Sequence from={f(T_GIFTS)} durationInFrames={f(GIFTS) + 8}>
        <Clip src="natale/regali.mp4" from={GIFTS_FROM} muted />
      </Sequence>
      <Sequence from={f(T_GIFTS)} durationInFrames={8}>
        <Flash length={8} />
      </Sequence>
      <Sequence from={f(T_WISHES)} durationInFrames={f(WISHES)}>
        <Clip src="natale/auguri.mp4" from={0} fadeIn={8} />
      </Sequence>
      <Sequence from={f(T_LOGO) - 12} durationInFrames={f(LOGO) + 12}>
        <LogoEnd />
      </Sequence>
      <Audio
        src={staticFile("natale/song.m4a")}
        trimBefore={f(SONG_START)}
        volume={songVolume}
      />
    </AbsoluteFill>
  );
};
