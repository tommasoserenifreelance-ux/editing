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

const BOX = "zymerex-mb/magnesio-bisglicinato-box.png";
const SACHET = "zymerex-mb/magnesio-bisglicinato-bustina.png";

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

// The vertical cut keeps only the essentials (battery hook, numbers, products,
// moon); the horizontal one shows every icon.
export const Overlays: React.FC<{ horizontal?: boolean }> = ({ horizontal }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: 1080,
      height: 1920,
      transformOrigin: "540px 1060px",
      // vertical: on the chest under the face; horizontal: right third of the frame, over the wall
      transform: horizontal ? "translate(1060px, -580px) scale(0.78)" : "translateY(130px) scale(0.86)",
    }}
  >
    {/* dormire a lungo ma sentirsi stanchi */}
    {horizontal && <FloatIcon name="zzz" at={0.94} to={2.6} x={540} y={1060} size={230} />}
    <FloatIcon name="battery" at={2.68} to={4.4} x={540} y={1060} size={250} />
    {horizontal && <FloatIcon name="molecule" at={5.94} to={7.28} x={540} y={1060} size={240} />}

    {/* cos'è il magnesio */}
    {horizontal && <FloatIcon name="molecule" at={10.66} to={13.9} x={540} y={1060} size={240} />}
    {horizontal && <FloatIcon name="plate" at={14.38} to={16.4} x={540} y={1060} size={230} />}
    {horizontal && <FloatIcon name="drop" at={17.38} to={21.8} x={540} y={1060} size={230} />}
    <BigNumber at={24.34} to={28.4} value={300} suffix="+" />
    {horizontal && <FloatIcon name="molecule" at={28.84} to={32.9} x={480} y={1060} size={220} />}
    {horizontal && <FloatIcon name="check" at={32.12} to={32.9} x={660} y={1170} size={90} stroke={6} />}

    {/* dose */}
    <BigNumber at={40.98} to={43.3} value={375} suffix=" mg" />
    <BigNumber at={45.08} to={47.1} value={450} suffix=" mg" />

    {/* bisglicinato */}
    <Product src={BOX} at={50.54} to={53.7} x={540} y={1070} width={520} />
    {horizontal && <FloatIcon name="intestine" at={55.06} to={57.6} x={480} y={1060} size={230} draw={1.2} />}
    {horizontal && <FloatIcon name="check" at={56.04} to={57.6} x={680} y={1170} size={90} stroke={6} />}
    {horizontal && <FloatIcon name="leaf" at={58.66} to={60.1} x={540} y={1060} size={220} />}
    {horizontal && <FloatIcon name="check" at={60.32} to={64.5} x={540} y={1060} size={200} stroke={5} />}
    {horizontal && <FloatIcon name="intestine" at={64.82} to={68.6} x={480} y={1060} size={230} draw={1.2} />}
    {horizontal && <FloatIcon name="cross" at={66.58} to={68.6} x={680} y={1170} size={90} stroke={6} />}
    {horizontal && <FloatIcon name="intestine" at={70.1} to={74.4} x={480} y={1060} size={230} draw={1.2} />}
    {horizontal && <FloatIcon name="check" at={71.0} to={74.4} x={680} y={1170} size={90} stroke={6} />}

    {/* come si usa */}
    <Product src={BOX} at={77.52} to={81.5} x={420} y={1070} width={430} />
    <Product src={SACHET} at={78.24} to={81.5} x={780} y={1070} width={200} />
    <BigNumber at={82.18} to={85.5} value={100} suffix="%" />
    <Product src={SACHET} at={86.34} to={89.0} x={540} y={1060} width={250} />
    <FloatIcon name="moon" at={89.28} to={92.0} x={540} y={1060} size={230} />
    {horizontal && <FloatIcon name="zzz" at={94.36} to={97.2} x={540} y={1060} size={230} />}
    {horizontal && <FloatIcon name="lotus" at={97.42} to={98.9} x={540} y={1060} size={230} />}
    {horizontal && <FloatIcon name="moon" at={99.48} to={100.9} x={480} y={1060} size={220} />}
    {horizontal && <FloatIcon name="check" at={100.1} to={100.9} x={680} y={1170} size={90} stroke={6} />}
  </div>
);
