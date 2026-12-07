import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/**
 * TETICUM — Logo 01 "Pixel puzzle"
 *
 * The pictogram is a 2x4 grid of right-leaning (sheared) square pixels:
 *   (0,0) (0,1) (1,1) (0,2) (1,3)
 * One pixel is born, divides, spreads into a neural constellation, folds into
 * an intermediate modular icon and finally locks into the logo. A gooey
 * (metaball) filter melts corners together wherever pixels meet, giving the
 * fluid joints of the mark. Then the pictogram slides into the lockup and the
 * lettering is revealed with a simple masked rise.
 */

export const PIXEL_FPS = 60;
export const PIXEL_DURATION = 270; // 4.5 s

const K = 0.386; // shear of the pixel (dx / dy), measured on the artwork

// Artwork reference (public/teticum/meta.json)
const PICTO_IMG = { w: 402, h: 595, originX: 165.3, originY: 2, M: 147.5 };
const LOCK = {
  // wordmark bbox in 1.png
  x0: 194,
  x1: 1409,
  y0: 204,
  y1: 482,
  // pictogram grid origin + module in 1.png
  gx: 259.8,
  gy: 238,
  M: 59.4,
};
const LETTERS: { k: string; x: number; y: number; w: number; h: number }[] = [
  { k: "e", x: 348, y: 280, w: 201, h: 205 },
  { k: "t", x: 535, y: 234, w: 130, h: 247 },
  { k: "i", x: 668, y: 202, w: 65, h: 278 },
  { k: "c", x: 736, y: 280, w: 189, h: 205 },
  { k: "u", x: 925, y: 285, w: 182, h: 200 },
  { k: "m", x: 1126, y: 280, w: 286, h: 200 },
];

type Key = [frame: number, gx: number, gy: number];
const ease = Easing.bezier(0.83, 0, 0.17, 1);

// Keyframes per cell (top-left corner, grid units). Last key = final logo.
const C = [0.5, 1.5] as const; // birth cell, centred on the logo
const S = 1.38; // constellation spacing
const CELLS: Key[][] = [
  // 0 — the first pixel, ends as (0,1)
  [[0, C[0], C[1]], [44, C[0], C[1]], [62, 0.5, 1.5], [70, 0.5, 1.5], [96, 0, 1]],
  // 1 — ends (0,0)
  [[10, C[0], C[1]], [26, C[0] - S, C[1]], [44, C[0] - S, C[1] - 0.7], [62, -0.5, 0.5], [70, -0.5, 0.5], [96, 0, 0]],
  // 2 — ends (1,1)
  [[10, C[0], C[1]], [26, C[0] + S, C[1]], [44, C[0] + S, C[1] - 0.7], [62, 1.5, 0.5], [70, 1.5, 0.5], [96, 1, 1]],
  // 3 — ends (0,2)
  [[10, C[0], C[1]], [26, C[0] - S, C[1]], [44, C[0] - S, C[1] + 0.7], [62, -0.5, 2.5], [70, -0.5, 2.5], [96, 0, 2]],
  // 4 — ends (1,3)
  [[10, C[0], C[1]], [26, C[0] + S, C[1]], [44, C[0] + S, C[1] + 0.7], [62, 1.5, 2.5], [70, 1.5, 2.5], [96, 1, 3]],
  // 5 — absorbed into (0,1)
  [[10, C[0], C[1]], [26, C[0] - S, C[1]], [44, C[0], C[1] - S], [62, 0.5, -0.5], [70, 0.5, -0.5], [96, 0, 1]],
  // 6 — absorbed into (0,2)
  [[10, C[0], C[1]], [26, C[0] + S, C[1]], [44, C[0], C[1] + S], [62, 0.5, 3.5], [70, 0.5, 3.5], [96, 0, 2]],
];
const STAGGER = [0, 1.5, 3, 4.5, 6, 2.25, 3.75];

const cellPos = (i: number, f: number): [number, number] => {
  const keys = CELLS[i];
  const t = f - STAGGER[i] * (f > 60 ? 1.4 : 1);
  if (t <= keys[0][0]) return [keys[0][1], keys[0][2]];
  for (let k = 0; k < keys.length - 1; k++) {
    const a = keys[k];
    const b = keys[k + 1];
    if (t <= b[0]) {
      const p = ease((t - a[0]) / (b[0] - a[0]));
      return [a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p];
    }
  }
  const l = keys[keys.length - 1];
  return [l[1], l[2]];
};

type Cam = { ox: number; oy: number; M: number };

const toScreen = (cam: Cam, gx: number, gy: number): [number, number] => [
  cam.ox + cam.M * (gx - K * gy),
  cam.oy + cam.M * gy,
];

const cellPath = (cam: Cam, gx: number, gy: number, s: number) => {
  const c = 0.5 * (1 - s);
  const pts = [
    [gx + c, gy + c],
    [gx + 1 - c, gy + c],
    [gx + 1 - c, gy + 1 - c],
    [gx + c, gy + 1 - c],
  ].map(([x, y]) => toScreen(cam, x, y));
  return `M${pts.map((p) => p.join(",")).join("L")}Z`;
};

const Pixels: React.FC<{
  cam: Cam;
  frame: number;
  scale: number;
  color: string;
  filterId: string;
  opacity?: number;
}> = ({ cam, frame, scale, color, filterId, opacity = 1 }) => {
  const birth = interpolate(frame, [0, 9, 14], [0, 1.12, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <g filter={`url(#${filterId})`} opacity={opacity}>
      {CELLS.map((_, i) => {
        const [gx, gy] = cellPos(i, frame);
        // the other cells are hidden inside the first one until it divides
        const s = (i === 0 ? birth : frame < 10 ? 0 : 1) * scale;
        if (s <= 0.001) return null;
        return <path key={i} d={cellPath(cam, gx, gy, s)} fill={color} />;
      })}
    </g>
  );
};

const GooFilter: React.FC<{ id: string; blur: number }> = ({ id, blur }) => (
  <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="b" />
    <feColorMatrix
      in="b"
      type="matrix"
      values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10"
    />
  </filter>
);

export type PixelLogoProps = {
  background?: string;
  foreground?: string;
  accentA?: string;
  accentB?: string;
};

export const PixelLogo: React.FC<PixelLogoProps> = ({
  background = "#0A0A0C",
  foreground = "#FFFFFF",
  accentA = "#00E5FF",
  accentB = "#7C5CFF",
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const unit = Math.min(width, height) / 1080;

  // --- camera: big centred pictogram -> lockup position -------------------
  const Mbig = 112 * unit;
  const big: Cam = { ox: width / 2 - 0.228 * Mbig, oy: height / 2 - 2 * Mbig, M: Mbig };

  const lockScale = Math.min((width * 0.62) / (LOCK.x1 - LOCK.x0), 1.2 * unit);
  const lcx = (LOCK.x0 + LOCK.x1) / 2;
  const lcy = (LOCK.y0 + LOCK.y1) / 2;
  const lockX = (x: number) => width / 2 + (x - lcx) * lockScale;
  const lockY = (y: number) => height / 2 + (y - lcy) * lockScale;
  const lock: Cam = { ox: lockX(LOCK.gx), oy: lockY(LOCK.gy), M: LOCK.M * lockScale };

  const move = interpolate(frame, [114, 146], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.7, 0, 0.15, 1),
  });
  const cam: Cam = {
    ox: big.ox + (lock.ox - big.ox) * move,
    oy: big.oy + (lock.oy - big.oy) * move,
    M: big.M + (lock.M - big.M) * move,
  };

  // lock-in punch when the last pixel lands
  const punch =
    1 +
    interpolate(frame, [100, 104, 114], [0, 0.045, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.quad),
    });
  const pcx = cam.ox + cam.M * 0.228;
  const pcy = cam.oy + cam.M * 2;

  // swap vector goo -> pixel-perfect artwork
  const swap = interpolate(frame, [103, 110], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const blur = 0.075 * cam.M;
  const trails = [
    { d: 1.6, s: 0.94, c: accentA, o: 0.95 },
    { d: 3.2, s: 0.86, c: accentA, o: 0.7 },
    { d: 4.8, s: 0.77, c: accentB, o: 0.6 },
    { d: 6.4, s: 0.66, c: accentB, o: 0.4 },
  ];

  // background lattice (the grid the pixels live on)
  const gridO = interpolate(frame, [0, 18, 92, 112], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dots: React.ReactNode[] = [];
  if (gridO > 0) {
    for (let gy = -4; gy <= 9; gy++) {
      for (let gx = -8; gx <= 10; gx++) {
        const [x, y] = toScreen(big, gx, gy);
        if (x < -20 || x > width + 20 || y < -20 || y > height + 20) continue;
        const dx = (x - width / 2) / width;
        const dy = (y - height / 2) / height;
        const fall = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) * 1.9);
        dots.push(
          <rect
            key={`${gx}_${gy}`}
            x={x - 1.6 * unit}
            y={y - 1.6 * unit}
            width={3.2 * unit}
            height={3.2 * unit}
            fill={foreground}
            opacity={0.16 * fall * gridO}
          />,
        );
      }
    }
  }

  // expanding pixel-outline pulses (birth + lock)
  const pulse = (start: number, len: number, size0: number, size1: number) => {
    const p = interpolate(frame, [start, start + len], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    if (p <= 0 || p >= 1) return null;
    const sz = size0 + (size1 - size0) * p;
    // logo centre is grid point (1, 2)
    const pts = [
      [1 - sz / 2, 2 - sz / 2],
      [1 + sz / 2, 2 - sz / 2],
      [1 + sz / 2, 2 + sz / 2],
      [1 - sz / 2, 2 + sz / 2],
    ].map(([gx, gy]) => toScreen(cam, gx, gy).join(","));
    return (
      <polygon
        points={pts.join(" ")}
        fill="none"
        stroke={start < 50 ? accentA : foreground}
        strokeWidth={(1 - p) * 3 * unit + 0.5}
        opacity={(1 - p) * 0.55}
      />
    );
  };

  // glow behind the pictogram
  const glow = interpolate(frame, [0, 14, 100, 106, 150], [0, 0.25, 0.25, 0.6, 0.12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const imgScale = cam.M / PICTO_IMG.M;

  return (
    <AbsoluteFill style={{ backgroundColor: background }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${pcx}px ${pcy}px, ${accentB}33 0%, ${accentB}00 ${
            32 * (cam.M / Mbig)
          }%)`,
          opacity: glow * 1.6,
        }}
      />
      <svg width={width} height={height} style={{ position: "absolute" }}>
        <defs>
          <GooFilter id="goo" blur={blur} />
        </defs>
        {dots}
        {pulse(2, 30, 1, 5.5)}
        {pulse(102, 34, 4.2, 9)}
        {swap < 1 && (
          <g
            transform={`translate(${pcx} ${pcy}) scale(${punch}) translate(${-pcx} ${-pcy})`}
          >
            {trails
              .slice()
              .reverse()
              .map((t) => (
                <Pixels
                  key={t.d}
                  cam={cam}
                  frame={frame - t.d}
                  scale={t.s}
                  color={t.c}
                  filterId="goo"
                  opacity={t.o}
                />
              ))}
            <Pixels cam={cam} frame={frame} scale={1} color={foreground} filterId="goo" />
          </g>
        )}
      </svg>

      {/* pixel-perfect pictogram artwork */}
      {swap > 0 && (
        <Img
          src={staticFile("teticum/picto.png")}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: PICTO_IMG.w,
            height: PICTO_IMG.h,
            transformOrigin: "0 0",
            transform: `translate(${pcx}px, ${pcy}px) scale(${punch}) translate(${-pcx}px, ${-pcy}px) translate(${
              cam.ox - PICTO_IMG.originX * imgScale
            }px, ${cam.oy - PICTO_IMG.originY * imgScale}px) scale(${imgScale})`,
            opacity: swap,
            filter: foreground === "#FFFFFF" ? undefined : "invert(1)",
          }}
        />
      )}

      {/* lettering: simple masked rise, staggered */}
      {LETTERS.map((l, i) => {
        const start = 136 + i * 3.5;
        const p = interpolate(frame, [start, start + 22], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.2, 0.9, 0.25, 1),
        });
        if (p <= 0) return null;
        const left = lockX(l.x);
        const top = lockY(l.y);
        const w = l.w * lockScale;
        const h = l.h * lockScale;
        return (
          <div
            key={l.k}
            style={{
              position: "absolute",
              left,
              top: top - 4,
              width: w,
              height: h + 8,
              overflow: "hidden",
            }}
          >
            <Img
              src={staticFile(`teticum/lock_${l.k}.png`)}
              style={{
                position: "absolute",
                left: 0,
                top: 4,
                width: w,
                height: h,
                transform: `translateY(${(1 - p) * h * 1.05}px)`,
                filter: foreground === "#FFFFFF" ? undefined : "invert(1)",
              }}
            />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
