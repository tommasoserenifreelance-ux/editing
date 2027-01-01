import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { sans, serif } from "../PilatesReformer/theme";

const gold = "#F4CF7A";
const goldDeep = "#C99A3C";
const cream = "#FFF8EC";
const night = "11,16,40";

const goldText: React.CSSProperties = {
  background: `linear-gradient(180deg, #FFF3C9 0%, ${gold} 45%, ${goldDeep} 100%)`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

// Confetti and glints kept to the edges so faces stay clear.
const Confetti: React.FC = () => (
  <AbsoluteFill>
    {Array.from({ length: 70 }).map((_, i) => {
      const x = random(`x${i}`) * 1080;
      const y = random(`y${i}`) * 1350;
      const onFaces = Math.abs(x - 540) < 380 && y > 160 && y < 560;
      const onText = y > 600 && x > 60 && x < 1020;
      if (onFaces || onText) return null;
      const w = 8 + random(`w${i}`) * 14;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: w,
            height: w * (random(`h${i}`) > 0.5 ? 0.45 : 1),
            borderRadius: random(`r${i}`) > 0.6 ? "50%" : 2,
            background: random(`c${i}`) > 0.3 ? gold : cream,
            opacity: 0.55 + random(`o${i}`) * 0.45,
            transform: `rotate(${random(`t${i}`) * 180}deg)`,
            boxShadow: `0 0 10px rgba(244,207,122,0.6)`,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

export const NewYear: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: `rgb(${night})` }}>
      <Img
        src={staticFile("newyear/gruppo.png")}
        style={{
          position: "absolute",
          width: 1080,
          height: 1937,
          top: -190,
          objectFit: "cover",
          filter: "saturate(0.9) contrast(1.05)",
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(${night},0.6) 0%, rgba(${night},0.05) 18%, rgba(${night},0.15) 38%, rgba(${night},0.9) 56%, rgba(${night},0.98) 100%)`,
          boxShadow: `inset 0 0 200px rgba(${night},0.7)`,
        }}
      />
      <Confetti />

      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "flex-end",
          paddingBottom: 56,
          textAlign: "center",
        }}
      >
        <div
          style={{
            ...goldText,
            fontFamily: serif,
            fontStyle: "italic",
            fontWeight: 600,
            fontSize: 104,
            lineHeight: 1,
          }}
        >
          Buon
        </div>
        <div
          style={{
            ...goldText,
            fontFamily: serif,
            fontWeight: 700,
            fontSize: 250,
            lineHeight: 0.95,
            marginTop: -10,
            letterSpacing: 4,
            filter: "drop-shadow(0 0 30px rgba(244,207,122,0.35))",
          }}
        >
          2027
        </div>
        <div
          style={{
            width: 120,
            height: 3,
            background: gold,
            margin: "28px 0 26px",
          }}
        />
        <div
          style={{
            fontFamily: sans,
            fontWeight: 500,
            fontSize: 34,
            lineHeight: 1.4,
            color: cream,
            whiteSpace: "nowrap",
          }}
        >
          Grazie per ogni allenamento condiviso con noi.
          <br />
          Ci vediamo in palestra per un nuovo anno
          <br />
          pieno di energia!
        </div>
        <div
          style={{
            marginTop: 44,
            fontFamily: serif,
            fontWeight: 700,
            fontSize: 34,
            letterSpacing: 12,
            color: cream,
          }}
        >
          MYTHOS
          <span
            style={{
              fontFamily: sans,
              fontWeight: 500,
              fontSize: 18,
              letterSpacing: 6,
              color: gold,
              marginLeft: 14,
            }}
          >
            WELLNESS &amp; SPORT
          </span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
