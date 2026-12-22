import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Sfx } from "../Testosterone/primitives";
import { mont } from "../IvTherapy/fx";

/** Periodic-table sticker (Zn / Se) that pops in at `at` (frames, relative to the scene). */
export const ElementTile: React.FC<{
  at: number;
  num: number;
  mass: string;
  sym: string;
  name: string;
  x: number;
  y: number;
  w?: number;
  rot?: number;
}> = ({ at, num, mass, sym, name, x, y, w = 260, rot = 0 }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  if (frame < at) return <Sfx at={at} name="pop2" volume={0.2} />;
  const k = spring({ frame: frame - at, fps, config: { damping: 9, mass: 0.6 } });
  const u = w / 100;
  return (
    <>
    <Sfx at={at} name="pop2" volume={0.2} />
    <div
      style={{
        position: "absolute",
        left: width * x - w / 2,
        top: height * y - w / 2,
        width: w,
        height: w,
        transform: `scale(${k}) rotate(${rot + (1 - k) * -12}deg)`,
        filter: "drop-shadow(0 10px 24px rgba(0,0,0,0.45))",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "#fff",
          border: `${5.5 * u}px solid #111`,
          borderRadius: 14 * u,
          fontFamily: mont,
          color: "#111",
          boxSizing: "border-box",
        }}
      >
        <div style={{ position: "absolute", left: 7 * u, top: 5 * u, fontSize: 12 * u, fontWeight: 700 }}>{num}</div>
        <div style={{ position: "absolute", right: 7 * u, top: 5 * u, fontSize: 12 * u, fontWeight: 700 }}>{mass}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 18 * u, textAlign: "center", fontSize: 46 * u, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1 }}>{sym}</div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 7 * u, textAlign: "center", fontSize: 12.5 * u, fontWeight: 500 }}>{name}</div>
      </div>
    </div>
    </>
  );
};

export const ZN = { num: 30, mass: "65.39", sym: "Zn", name: "Zinco" };
export const SE = { num: 34, mass: "78.97", sym: "Se", name: "Selenio" };
