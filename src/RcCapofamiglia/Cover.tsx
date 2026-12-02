import { AbsoluteFill, Img, staticFile } from "remotion";
import { colors, condensed, outline } from "../ContoGenerali/theme";

// 9:16 reel cover. The profile grid crops it to the central 3:4
// (y 240–1680), so everything important sits inside that band.

const box = (bg: string): React.CSSProperties => ({
  background: bg,
  padding: "4px 28px 10px",
  borderRadius: 12,
  textShadow: "none",
  boxShadow: "0 14px 34px rgba(0,0,0,0.4)",
});

export const RcCapofamigliaCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black", fontFamily: condensed }}>
    <AbsoluteFill
      style={{
        transform: "scale(1.1)",
        transformOrigin: "57% 38%",
        filter: "contrast(1.08) saturate(1.12) brightness(1.03)",
      }}
    >
      <Img
        src={staticFile("rc/cover-frame.png")}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </AbsoluteFill>
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, rgba(51,5,10,0) 45%, rgba(90,10,18,0.75) 70%, rgba(51,5,10,0.95) 100%)`,
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(255,255,255,0.98) 25%, rgba(255,255,255,0.6) 29%, rgba(255,255,255,0) 34%)",
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 80% 60% at 50% 35%, rgba(0,0,0,0) 55%, rgba(30,8,10,0.35) 100%)",
      }}
    />

    {/* logo */}
    <AbsoluteFill style={{ top: 105, alignItems: "center" }}>
      <Img
        src={staticFile("rc/generali-logo-red.png")}
        style={{
          width: 330,
          filter: "none",
        }}
      />
    </AbsoluteFill>

    {/* headline */}
    <AbsoluteFill
      style={{
        top: 1120,
        alignItems: "center",
        textAlign: "center",
        color: colors.white,
        textShadow: outline,
      }}
    >
      <div
        style={{
          ...box(colors.white),
          color: colors.red,
          fontSize: 112,
          whiteSpace: "nowrap",
          fontWeight: 800,
          lineHeight: 1.05,
          marginBottom: 30,
        }}
      >
        RC CAPOFAMIGLIA
      </div>
      <div style={{ fontSize: 80, fontWeight: 700, lineHeight: 1.15 }}>
        Proteggi la tua famiglia
        <br />e il tuo patrimonio
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
