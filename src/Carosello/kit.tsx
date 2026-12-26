import {
  AbsoluteFill,
  continueRender,
  delayRender,
  staticFile,
} from "remotion";

// Shared look for Michele's text carousels (2026), from the 25 November post:
// text slides in a condensed sans that alternate dark slate and light paper,
// mixing regular and bold, with source, handle and a swipe arrow.

export const barlow = "Barlow Condensed";
const handle = delayRender("Loading Barlow Condensed");
Promise.all(
  ["400", "700"].map((weight) =>
    new FontFace(
      barlow,
      `url(${staticFile(`fonts/barlow-condensed-latin-${weight}-normal.woff2`)})`,
      { weight },
    )
      .load()
      .then((font) => document.fonts.add(font)),
  ),
).then(() => continueRender(handle));

export type Look = {
  bg: string;
  text: string;
  accent: string;
  source: string;
  grain: number;
};

export const DARK: Look = {
  bg: "linear-gradient(180deg, #2A323E 0%, #3A4757 55%, #2C3441 100%)",
  text: "#FFFFFF",
  accent: "#8CC4F2",
  source: "rgba(255, 255, 255, 0.6)",
  grain: 0.08,
};
export const LIGHT: Look = {
  bg: "#E8E6E1",
  text: "#151515",
  accent: "#3F96D8",
  source: "rgba(21, 21, 21, 0.55)",
  grain: 0.14,
};
export const NIGHT = "#0C0C0E";

// Fine paper grain, as in the reference.
export const Grain: React.FC<{ opacity: number }> = ({ opacity }) => (
  <svg
    width="1080"
    height="1350"
    style={{ position: "absolute", inset: 0, opacity }}
  >
    <filter id="grain">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.9"
        numOctaves={2}
        stitchTiles="stitch"
      />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#grain)" />
  </svg>
);

export const Handle: React.FC<{ color: string }> = ({ color }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 56,
      textAlign: "center",
      fontFamily: barlow,
      fontWeight: 700,
      fontSize: 34,
      color,
    }}
  >
    @dr.michele.bonaccorso
  </div>
);

// "Swipe" cue: an arrow at the bottom right, on every slide but the last.
export const Next: React.FC<{ color: string }> = ({ color }) => (
  <svg
    width="76"
    height="76"
    viewBox="0 0 76 76"
    style={{ position: "absolute", right: 70, bottom: 40 }}
  >
    <path
      d="M10 38 H64 M50 24 L64 38 L50 52"
      fill="none"
      stroke={color}
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const B: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <b style={{ fontWeight: 700 }}>{children}</b>
);

export const Text: React.FC<{
  look: Look;
  source: string;
  last?: boolean;
  // Optional picture behind the text, e.g. a glowing brain on the dark slides.
  art?: React.ReactNode;
  children: React.ReactNode;
}> = ({ look, source, last = false, art, children }) => (
  <AbsoluteFill
    style={{
      background: look.bg,
      color: look.text,
      fontFamily: barlow,
      fontWeight: 400,
      justifyContent: "center",
      padding: "0 100px 60px",
    }}
  >
    <Grain opacity={look.grain} />
    {art}
    <div style={{ position: "relative" }}>{children}</div>
    <div
      style={{
        position: "absolute",
        left: 100,
        right: 100,
        bottom: 118,
        textAlign: "center",
        fontSize: 22,
        lineHeight: 1.3,
        color: look.source,
      }}
    >
      {source}
    </div>
    <Handle color={look.text} />
    {last ? null : <Next color={look.accent} />}
  </AbsoluteFill>
);

export const P: React.FC<{
  size?: number;
  color?: string;
  top?: number;
  children: React.ReactNode;
}> = ({ size = 56, color, top = 40, children }) => (
  <div style={{ fontSize: size, lineHeight: 1.14, marginTop: top, color }}>
    {children}
  </div>
);

export const Lead: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <P size={60} top={0}>
    <B>{children}</B>
  </P>
);
