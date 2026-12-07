import React from "react";
import { Img, interpolate, staticFile } from "remotion";
import { Icon, IconName } from "../Zymerex/Icons";
import { usePop, useT, Visible } from "./ui";

// Same language as the IB-Support / Magnesio PMS edits: white line icons with a brand-blue
// halo, product packshots, no boxes. Times are source seconds.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const GLOW =
  "drop-shadow(0 0 2px rgba(0,63,115,1)) drop-shadow(0 0 6px rgba(0,93,160,0.9)) drop-shadow(0 6px 16px rgba(0,30,70,0.45))";

const FloatIcon: React.FC<{
  name: IconName;
  at: number;
  to: number;
  x: number;
  y: number;
  size: number;
  stroke?: number;
  draw?: number;
}> = ({ name, at, to, x, y, size, stroke = 3.6, draw = 0.7 }) => {
  const t = useT(at);
  const pop = usePop(at);
  const out = interpolate(t, [to - at - 0.22, to - at], [1, 0], clamp);
  const bob = Math.sin((t + at) * 1.6) * 5;
  return (
    <Visible from={at} to={to}>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y + bob,
          transform: `translate(-50%,-50%) scale(${interpolate(pop, [0, 1], [0.85, 1])})`,
          opacity: Math.min(pop * 1.5, 1) * out,
          filter: GLOW,
        }}
      >
        <Icon name={name} size={size} color="#fff" stroke={stroke} progress={interpolate(t, [0, draw], [0, 1], clamp)} />
      </div>
    </Visible>
  );
};

export const Product: React.FC<{ src: string; at: number; to: number; x: number; y: number; width: number }> = ({
  src,
  at,
  to,
  x,
  y,
  width,
}) => {
  const t = useT(at);
  const pop = usePop(at);
  const out = interpolate(t, [to - at - 0.25, to - at], [1, 0], clamp);
  const bob = Math.sin((t + at) * 1.4) * 4;
  return (
    <Visible from={at} to={to}>
      <Img
        src={staticFile(src)}
        style={{
          position: "absolute",
          left: x,
          top: y + bob,
          width,
          transform: `translate(-50%,-50%) scale(${interpolate(pop, [0, 1], [0.85, 1])})`,
          opacity: pop * out,
          filter: "drop-shadow(0 30px 40px rgba(0,30,70,0.45))",
        }}
      />
    </Visible>
  );
};

/** Big counting number (e.g. "300+", "375 mg"): white with the brand-blue halo, no box. */
const BigNumber: React.FC<{ at: number; to: number; value: number; suffix?: string; prefix?: string; x?: number; y?: number }> = ({
  at,
  to,
  value,
  suffix = "",
  prefix = "",
  x = 540,
  y = 1060,
}) => {
  const t = useT(at);
  const pop = usePop(at);
  const out = interpolate(t, [to - at - 0.22, to - at], [1, 0], clamp);
  const v = interpolate(t, [0, 0.9], [0, value], { ...clamp, easing: (k) => 1 - Math.pow(1 - k, 3) });
  return (
    <Visible from={at} to={to}>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          transform: `translate(-50%,-50%) scale(${interpolate(pop, [0, 1], [0.85, 1])})`,
          opacity: Math.min(1, pop * 1.5) * out,
          filter: GLOW,
          fontFamily: "Montserrat",
          fontWeight: 900,
          fontSize: 190,
          color: "#fff",
          whiteSpace: "nowrap",
          lineHeight: 1,
        }}
      >
        {prefix}
        {Math.round(v)}
        <span style={{ fontSize: 110 }}>{suffix}</span>
      </div>
    </Visible>
  );
};

// Few graphics, centred between the two and above the captions.
export const Overlays: React.FC<{ horizontal?: boolean }> = ({ horizontal }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: 1080,
      height: 1920,
      transformOrigin: "540px 1060px",
      transform: horizontal ? "translate(420px, -350px) scale(0.6)" : "translateY(130px) scale(0.86)",
    }}
  >
    {/* meglio a stomaco vuoto */}
    <FloatIcon name="plate" at={4.68} to={6.9} x={540} y={1060} size={230} />
    <FloatIcon name="cross" at={4.96} to={6.9} x={540} y={1060} size={300} stroke={2.6} />
    {/* il collagene è una proteina */}
    <FloatIcon name="molecule" at={7.14} to={9.8} x={540} y={1060} size={230} />
    {/* dopo 10-12 stick */}
    <BigNumber at={35.06} to={37.4} value={12} prefix="10-" />
    {/* costanza e continuità per alcuni mesi */}
    <FloatIcon name="calendar" at={47.44} to={50.1} x={540} y={1060} size={230} />
    <FloatIcon name="check" at={48.34} to={50.1} x={700} y={1170} size={90} stroke={6} />
    {/* vitamina C antiossidante */}
    <FloatIcon name="shield" at={84.92} to={88.3} x={540} y={1060} size={240} draw={1} />
  </div>
);
