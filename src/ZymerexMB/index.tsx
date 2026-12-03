import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { C, font } from "../Zymerex/theme";
import { CAPTIONS } from "./captions";
import { Overlays } from "./Scenes";
import { Sfx } from "./Sfx";
import { CROPS_H, cropV, interviewerTalks, shotAt } from "./shots";
import { EDIT_END, ITEM_OUT_STARTS, ITEMS, useSrcSec } from "./timeline";

export const MB_FPS = 24;
const VIDEO = "zymerex-mb/video.mp4";
const OUTRO_LEAD = 0.5;
export const MB_DURATION = Math.round((EDIT_END - OUTRO_LEAD + 3.6) * MB_FPS);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type Props = { horizontal?: boolean };
const outFrame = (i: number, fps: number) => Math.round(ITEM_OUT_STARTS[i] * fps);

// The 1920x1080 source is moved/scaled so that the current crop window fills
// the output frame. Shot changes are hard cuts (like a multicam switch); each
// shot has a very slow push-in.
const VideoLayer: React.FC<Props> = ({ horizontal }) => {
  const { fps, width, height } = useVideoConfig();
  const src = useSrcSec();
  const { shot, since } = shotAt(src);
  const crop = horizontal ? CROPS_H[shot] : cropV(shot, interviewerTalks(src));
  const push = 1 + Math.min(6, Math.max(0, src - since)) * 0.004;
  const s = (height / crop.ch) * push;
  // keep the window inside the source
  const halfW = width / s / 2;
  const halfH = height / s / 2;
  const cx = Math.min(1920 - halfW, Math.max(halfW, crop.cx));
  const cy = Math.min(1080 - halfH, Math.max(halfH, crop.cy));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1920,
          height: 1080,
          transformOrigin: "0 0",
          transform: `translate(${width / 2 - cx * s}px, ${height / 2 - cy * s}px) scale(${s})`,
        }}
      >
        {ITEMS.map((it, i) => {
          if (it.kind !== "seg") return null;
          const from = outFrame(i, fps);
          const end = i + 1 < ITEMS.length ? outFrame(i + 1, fps) : Math.round(EDIT_END * fps);
          return (
            <Sequence key={i} from={from} durationInFrames={end - from}>
              <OffthreadVideo src={staticFile(VIDEO)} startFrom={Math.round(it.a * fps)} style={{ width: 1920, height: 1080 }} />
            </Sequence>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Captions: React.FC<Props> = ({ horizontal }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = useSrcSec();
  if (frame / fps >= EDIT_END) return null;
  const cap = CAPTIONS.find((c) => t >= c.s && t < c.e);
  if (!cap) return null;
  const pop = spring({ frame: (t - cap.s) * fps, fps, config: { damping: 20, mass: 0.45, overshootClamping: true } });
  return (
    <div style={{ position: "absolute", top: horizontal ? 890 : 1445, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          background: C.blue,
          borderRadius: horizontal ? 14 : 16,
          padding: horizontal ? "8px 22px 12px" : "10px 24px 14px",
          fontFamily: font,
          fontWeight: 800,
          fontSize: horizontal ? 54 : 66,
          color: "white",
          display: "flex",
          gap: 14,
          alignItems: "center",
          boxShadow: "0 10px 26px rgba(0,30,70,0.35)",
          transform: `scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
          opacity: Math.min(1, pop * 3),
          whiteSpace: "nowrap",
        }}
      >
        {cap.w.map((w, i) => (
          <span
            key={i}
            style={w.k ? { background: "white", color: C.blue, borderRadius: 10, padding: "0 12px 4px", margin: "0 -6px" } : undefined}
          >
            {w.t}
          </span>
        ))}
      </div>
    </div>
  );
};

const Pictogram: React.FC<Props> = ({ horizontal }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const vis = spring({ frame: frame - 6, fps, config: { damping: 14 } });
  const out = interpolate(t, [EDIT_END - OUTRO_LEAD, EDIT_END], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: horizontal ? 990 : 1572,
        display: "flex",
        justifyContent: "center",
        opacity: vis * out * 0.95,
        transform: `translateY(${interpolate(vis, [0, 1], [30, 0])}px) scale(${1 + Math.sin(t * 2) * 0.02})`,
      }}
    >
      <Img
        src={staticFile("zymerex/pittogramma.png")}
        style={{ height: horizontal ? 56 : 68, filter: "drop-shadow(0 3px 8px rgba(0,40,90,0.55))" }}
      />
    </div>
  );
};

// Fade to neutral black over the tail of the last shot, then the logo.
const Outro: React.FC<Props> = ({ horizontal }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const ease = (x: number) => x * x * (3 - 2 * x);
  const black = interpolate(t, [0, 1.0], [0, 1], { ...clamp, easing: ease });
  const logo = interpolate(t, [0.85, 1.9], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ background: `rgba(0,0,0,${black})`, alignItems: "center", justifyContent: "center" }}>
      <Img
        src={staticFile("zymerex/logo.png")}
        style={{
          width: horizontal ? 680 : 760,
          opacity: logo,
          filter: `blur(${(1 - logo) * 10}px)`,
          transform: `scale(${0.96 + logo * 0.04 + t * 0.006})`,
        }}
      />
    </AbsoluteFill>
  );
};

export const ZymerexMB: React.FC<Props> = ({ horizontal = false }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <VideoLayer horizontal={horizontal} />
      <AbsoluteFill>
        <Overlays horizontal={horizontal} />
      </AbsoluteFill>
      <Captions horizontal={horizontal} />
      <Pictogram horizontal={horizontal} />
      <Sfx />
      <Sequence from={Math.round((EDIT_END - OUTRO_LEAD) * fps)}>
        <Outro horizontal={horizontal} />
      </Sequence>
    </AbsoluteFill>
  );
};
