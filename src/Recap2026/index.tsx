import React from "react";
import {
  AbsoluteFill,
  Easing,
  Html5Audio,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { sans } from "../Bonaccorso/theme";
import PLAN from "./plan.json";

// 2026 recap in 90 seconds: a rolling 2022 → 2026 year counter that zooms
// into the "6" and reveals the first clip through it, then every clip and
// photo of the year cut on the beat of the song (half or whole beats).
export const RECAP_FPS = PLAN.fps;
export const RECAP_DURATION = PLAN.songEnd;

const dir = (f: string) => staticFile(`recap2026/${f}`);
const C0 = PLAN.counterFrom;
const C1 = PLAN.counterTo;
const ROLL = 26; // frames spent rolling the last digit 2 → 6
const REVEAL = C0 + ROLL; // from here the "6" grows and opens onto clip 1
const DIGIT = "#D9D0C7";
// Song times (seconds): its first drop, and its last beat before the outro.
const DROP = 55.886;
const SONG_LAST_BEAT = 166.029;
const SONG_PART = Math.round((SONG_LAST_BEAT - PLAN.songStart) * PLAN.fps);

// Plain cuts on the beat: no zoom or movement on the clips.
const fill: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };
const Clip: React.FC<{ file: string; kind?: string }> = ({ file, kind }) => (
  <AbsoluteFill>
    {kind === "img" ? (
      <Img src={dir(file)} style={fill} />
    ) : (
      <OffthreadVideo src={dir(file)} muted style={fill} />
    )}
  </AbsoluteFill>
);

// Rolling year: "202" stays, the last digit slides up 2 → 3 → 4 → 5 → 6.
const Counter: React.FC = () => {
  const f = useCurrentFrame(); // 0 at C0
  const roll = interpolate(f, [0, ROLL], [0, 4], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateRight: "clamp",
  });
  // Zoom into the "6" once it has landed.
  const zoom = interpolate(f, [ROLL, C1 - C0], [1, 40], {
    easing: Easing.in(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const size = 210;
  const digitW = size * 0.66;
  const textW = digitW * 4;
  // Centre of the last digit, which the zoom keeps fixed.
  const ox = 540 + textW / 2 - digitW / 2;
  const oy = 960;
  const opened = f >= ROLL;
  const style: React.CSSProperties = {
    fontFamily: sans,
    fontWeight: 800,
    fontSize: size,
    lineHeight: 1,
    letterSpacing: -4,
  };
  return (
    <AbsoluteFill>
      {/* Black card with the year; once the 6 has landed its shape is cut
          out so clip 1 shows through it as it grows. */}
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <mask id="six">
            <rect width={1080} height={1920} fill="white" />
            {opened && (
              <text
                x={ox}
                y={oy + size * 0.36}
                textAnchor="middle"
                fill="black"
                style={style}
                transform={`translate(${ox} ${oy}) scale(${zoom}) translate(${-ox} ${-oy})`}
              >
                6
              </text>
            )}
          </mask>
        </defs>
        <rect width={1080} height={1920} fill="black" mask="url(#six)" />
      </svg>
      {!opened && (
        <div
          style={{
            position: "absolute",
            left: 540 - textW / 2,
            top: oy - size / 2,
            height: size,
            display: "flex",
            color: DIGIT,
            ...style,
          }}
        >
          {["2", "0", "2"].map((d, i) => (
            <div key={i} style={{ width: digitW, textAlign: "center" }}>
              {d}
            </div>
          ))}
          <div style={{ width: digitW, height: size, overflow: "hidden", position: "relative" }}>
            {[2, 3, 4, 5, 6].map((d, i) => (
              <div
                key={d}
                style={{
                  position: "absolute",
                  width: digitW,
                  textAlign: "center",
                  top: (i - roll) * size,
                }}
              >
                {d}
              </div>
            ))}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const Recap2026: React.FC = () => {
  const [first, ...rest] = PLAN.segs;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {/* Clip 1 starts under the counter so the 6 can open onto it. */}
      <Sequence from={REVEAL} durationInFrames={first.to - REVEAL}>
        <Clip file={first.file} kind={first.kind} />
      </Sequence>
      <Sequence from={C0} durationInFrames={C1 - C0}>
        <Counter />
      </Sequence>
      {rest.map((s) => (
        <Sequence key={s.file} from={s.from_} durationInFrames={s.to - s.from_}>
          <Clip file={s.file} kind={s.kind} />
        </Sequence>
      ))}
      {/* The song from just before its drop to its last beat, then the
          first drop again to cover the rest, fading out at the end. */}
      <Sequence durationInFrames={SONG_PART}>
        <Html5Audio
          src={dir("song.mp3")}
          trimBefore={Math.round(PLAN.songStart * RECAP_FPS)}
          volume={(f) =>
            interpolate(f, [0, 3, RECAP_DURATION - 40, RECAP_DURATION], [0, 1, 1, 0], {
              extrapolateRight: "clamp",
            })
          }
        />
      </Sequence>
      <Sequence from={SONG_PART}>
        <Html5Audio
          src={dir("song.mp3")}
          trimBefore={Math.round(DROP * RECAP_FPS)}
          volume={(f) =>
            interpolate(
              f + SONG_PART,
              [RECAP_DURATION - 40, RECAP_DURATION],
              [1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            )
          }
        />
      </Sequence>
    </AbsoluteFill>
  );
};
