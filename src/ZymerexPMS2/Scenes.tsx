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

const BUSTINE = "zymerex-pms/magnesio-pms-bustine.png";
const GUMMIES = "zymerex-pms/magnesio-pms-gummies.png";

// "Non è un antidolorifico": pill icon crossed out.
const NotPainkiller: React.FC<{ at: number; to: number }> = ({ at, to }) => (
  <>
    <FloatIcon name="pill" at={at} to={to} x={540} y={1060} size={240} />
    <FloatIcon name="cross" at={at + 0.35} to={to} x={540} y={1060} size={320} stroke={2.6} />
  </>
);

export const Overlays: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, transform: "translateY(130px) scale(0.86)", transformOrigin: "540px 1060px" }}>
    <NotPainkiller at={7.78} to={9.8} />
    {/* niente azione immediata */}
    <FloatIcon name="timer" at={10.42} to={11.4} x={540} y={1060} size={230} />
    <FloatIcon name="cross" at={10.6} to={11.4} x={540} y={1060} size={300} stroke={2.6} />

    {/* il prodotto funziona... se preso per un periodo lungo */}
    <Product src={BUSTINE} at={11.46} to={14.9} x={300} y={1080} width={420} />
    <Product src={GUMMIES} at={11.7} to={14.9} x={800} y={1060} width={300} />
    <FloatIcon name="calendar" at={15.26} to={18.3} x={540} y={1060} size={230} />
    <FloatIcon name="check" at={16.82} to={18.3} x={700} y={1170} size={80} stroke={6} />

    {/* agisce su tanti aspetti: dolore, nervosismo/irritabilità, liquidi, fame */}
    <FloatIcon name="bolt" at={25.44} to={33.7} x={330} y={940} size={190} />
    <FloatIcon name="brain" at={26.92} to={33.7} x={750} y={940} size={190} />
    <FloatIcon name="drop" at={30.94} to={33.7} x={330} y={1200} size={190} />
    <FloatIcon name="plate" at={32.64} to={33.7} x={750} y={1200} size={190} />

    <NotPainkiller at={34.2} to={35.1} />
  </div>
);
