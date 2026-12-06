import {
  AbsoluteFill,
  interpolate,
  OffthreadVideo,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { sans } from "../PilatesReformer/theme";

export const BODYPUMP_FPS = 30;
export const BODYPUMP_DURATION = 260; // 8.67 s, length of the source clip

const yellow = "#FFD21F";
const ink = "#141414";

const useEnter = (delay: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: frame - delay,
    fps,
    config: { damping: 12, mass: 0.6 },
  });
};

const box: React.CSSProperties = {
  display: "inline-block",
  fontFamily: sans,
  fontWeight: 700,
  textTransform: "uppercase",
  borderRadius: 16,
  boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
};

const Arrow: React.FC = () => {
  const frame = useCurrentFrame();
  const bounce = Math.abs(Math.sin(frame / 7)) * 10;
  return (
    <svg
      width={90}
      height={110}
      viewBox="0 0 90 110"
      style={{ transform: `translateY(${bounce}px)` }}
    >
      <path
        d="M45 8 V92 M12 60 L45 95 L78 60"
        fill="none"
        stroke={yellow}
        strokeWidth={16}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const BodyPump: React.FC = () => {
  const a = useEnter(0);
  const b = useEnter(6);
  const c = useEnter(16);

  const pop = (s: number) => ({
    opacity: Math.min(1, s * 2),
    transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <OffthreadVideo
        src={staticFile("bodypump/bodypump.mp4")}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <AbsoluteFill
        style={{ alignItems: "center", paddingTop: 120, textAlign: "center" }}
      >
        <div
          style={{ ...pop(a), transform: `${pop(a).transform} rotate(-2deg)` }}
        >
          <span
            style={{
              ...box,
              fontSize: 130,
              letterSpacing: 2,
              padding: "0 36px",
              background: yellow,
              color: ink,
            }}
          >
            5 benefici
          </span>
        </div>
        <div style={{ ...pop(b), marginTop: 18 }}>
          <span
            style={{
              ...box,
              fontSize: 72,
              letterSpacing: 3,
              padding: "6px 30px",
              background: ink,
              color: "#fff",
            }}
          >
            del Body Pump
          </span>
        </div>
        <div style={{ ...pop(c), marginTop: 30 }}>
          <span
            style={{
              ...box,
              textTransform: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: 18,
              fontSize: 50,
              padding: "12px 34px",
              borderRadius: 999,
              background: ink,
              color: "#fff",
            }}
          >
            Leggi in descrizione
            <Arrow />
          </span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
