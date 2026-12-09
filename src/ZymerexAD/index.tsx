import React from "react";
import {
  AbsoluteFill,
  Audio,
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
import { interviewerTalks } from "./shots";
import { EDIT_END, ITEM_OUT_STARTS, ITEMS, srcToOut, useSrcSec } from "./timeline";

export const AD_FPS = 24;
const VIDEO = "zymerex-ad/video.mp4";
const OUTRO_LEAD = 0.5;
export const AD_DURATION = Math.round((EDIT_END - OUTRO_LEAD + 3.6) * AD_FPS);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type Props = { horizontal?: boolean };
const outFrame = (i: number, fps: number) => Math.round(ITEM_OUT_STARTS[i] * fps);

// Each segment is one speaker. Horizontal: always the full wide frame (no
// zoom, native quality). Vertical: crop on whoever is talking, alternating a
// looser and a tighter framing from one segment to the next. Every cut is a
// short 4-frame dissolve so jump cuts and reframes read as smooth.
const XF = 4;
const V_TIGHTNESS = [1080, 940];

const segCrop = (i: number, horizontal?: boolean) => {
  if (horizontal) return { cx: 960, cy: 540, ch: 1080 };
  const it = ITEMS[i] as { a: number; b: number };
  const interviewer = interviewerTalks(it.a + 0.05);
  // count earlier segments of the same speaker to alternate tightness
  const n = ITEMS.slice(0, i).filter((x) => x.kind === "seg" && interviewerTalks(x.a + 0.05) === interviewer).length;
  const ch = V_TIGHTNESS[n % 2];
  return { cx: interviewer ? 705 : 1235, cy: ch === 1080 ? 540 : 500, ch };
};

// Dissolve only between two segments of the same speaker; a change of
// speaker is a clean hard cut (placed in the silence between the two).
const speakerOf = (i: number) => interviewerTalks((ITEMS[i] as { a: number }).a + 0.05);
const dissolveIn = (i: number) => i > 0 && speakerOf(i) === speakerOf(i - 1);

const Shot: React.FC<{ i: number; horizontal?: boolean }> = ({ i, horizontal }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const it = ITEMS[i] as { a: number; b: number };
  const crop = segCrop(i, horizontal);
  const s = height / crop.ch;
  const halfW = width / s / 2;
  const cx = Math.min(1920 - halfW, Math.max(halfW, crop.cx));
  const halfH = height / s / 2;
  const cy = Math.min(1080 - halfH, Math.max(halfH, crop.cy));
  const lead = dissolveIn(i) ? XF : 0;
  const opacity = lead ? interpolate(frame, [0, XF], [0, 1], clamp) : 1;
  return (
    <AbsoluteFill style={{ opacity }}>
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
        <OffthreadVideo
          src={staticFile(VIDEO)}
          startFrom={Math.max(0, Math.round(it.a * fps) - lead)}
          style={{ width: 1920, height: 1080 }}
          // the overlapping head of a segment is the cut pause / the same audio: keep it silent
          volume={(f) => (f < lead ? 0 : 1)}
        />
      </div>
    </AbsoluteFill>
  );
};

const VideoLayer: React.FC<Props> = ({ horizontal }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {ITEMS.map((it, i) => {
        if (it.kind !== "seg") return null;
        const from = outFrame(i, fps) - (dissolveIn(i) ? XF : 0);
        const end = i + 1 < ITEMS.length ? outFrame(i + 1, fps) : Math.round(EDIT_END * fps);
        return (
          <Sequence key={i} from={from} durationInFrames={end - from}>
            <Shot i={i} horizontal={horizontal} />
          </Sequence>
        );
      })}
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

// Countdown position (5° ... 1°), centred above the captions when it is announced.
const RANKS: [number, number][] = [
  [4.44, 5],
  [16.5, 4],
  [31.36, 3],
  [55.38, 2],
  [71.96, 1],
];
const RANK_SECONDS = 3.2;
const GLOW =
  "drop-shadow(0 0 3px rgba(0,63,115,1)) drop-shadow(0 0 10px rgba(0,93,160,0.9)) drop-shadow(0 8px 20px rgba(0,30,70,0.45))";

const Countdown: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = useSrcSec();
  const r = RANKS.find(([at]) => t >= at && t < at + RANK_SECONDS);
  if (!r || frame / fps >= EDIT_END) return null;
  const [at, n] = r;
  const pop = spring({ frame: (t - at) * fps, fps, config: { damping: 18, stiffness: 180, overshootClamping: true } });
  const out = interpolate(t - at, [RANK_SECONDS - 0.3, RANK_SECONDS], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 610,
        display: "flex",
        justifyContent: "center",
        opacity: Math.min(1, pop * 1.5) * out,
        transform: `scale(${interpolate(pop, [0, 1], [0.8, 1])})`,
        filter: GLOW,
        fontFamily: font,
        fontWeight: 900,
        fontSize: 230,
        lineHeight: 1,
        color: "white",
      }}
    >
      {n}°
    </div>
  );
};

// "c'è un prodotto della linea Zymerex... ve lo lasciamo in descrizione":
// the Zymerex Acidità e Digestione pack shown blurred (teaser), centred above the captions.
const TEASER_FROM = 92.3;
const TEASER_TO = 97.7;
const BlurredProduct: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = useSrcSec();
  if (t < TEASER_FROM - 0.05 || t > TEASER_TO) return null;
  const pop = spring({ frame: (t - TEASER_FROM) * fps, fps, config: { damping: 20, stiffness: 160, overshootClamping: true } });
  const out = interpolate(t, [TEASER_TO - 0.4, TEASER_TO], [1, 0], clamp);
  const bob = Math.sin(t * 1.5) * 4;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 330 + bob, display: "flex", justifyContent: "center", opacity: pop * out }}>
      <Img
        src={staticFile("zymerex-ad/acidita-digestione.png")}
        style={{
          height: 470,
          transform: `scale(${interpolate(pop, [0, 1], [0.85, 1])})`,
          filter: "blur(16px) drop-shadow(0 26px 34px rgba(0,30,70,0.4))",
        }}
      />
    </div>
  );
};

export const ZymerexAD: React.FC<Props> = ({ horizontal = false }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <VideoLayer horizontal={horizontal} />
      <Countdown />
      <BlurredProduct />
      {RANKS.map(([at]) => (
        <Sequence key={at} from={Math.round(srcToOut(at) * fps)} durationInFrames={Math.round(2 * fps)}>
          <Audio src={staticFile("zymerex/sfx/pop.wav")} volume={0.3} />
        </Sequence>
      ))}
      <Captions horizontal={horizontal} />
      <Pictogram horizontal={horizontal} />
      <Sequence from={Math.round((EDIT_END - OUTRO_LEAD) * fps)}>
        <Outro horizontal={horizontal} />
      </Sequence>
    </AbsoluteFill>
  );
};
