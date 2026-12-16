import { AbsoluteFill, Img, staticFile } from "remotion";
import { anton, colors } from "../Menopausa/theme";

// Single news slide, 1080x1350: photo on top, headline below.

const PHOTO_HEIGHT = 700;

export const TestSangue: React.FC = () => (
  <AbsoluteFill
    style={{ background: colors.bg, fontFamily: anton, color: colors.ink }}
  >
    <Img
      src={staticFile("img/prelievo.png")}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: PHOTO_HEIGHT,
        objectFit: "cover",
        objectPosition: "50% 48%",
      }}
    />
    <div
      style={{
        position: "absolute",
        top: PHOTO_HEIGHT - 34,
        left: 90,
        background: colors.blue,
        color: colors.bg,
        fontSize: 30,
        letterSpacing: 5,
        padding: "14px 30px",
        borderRadius: 40,
      }}
    >
      NEWS · SALUTE
    </div>
    <div
      style={{
        position: "absolute",
        top: PHOTO_HEIGHT + 80,
        left: 90,
        right: 90,
      }}
    >
      <div style={{ fontSize: 76, lineHeight: 1.04 }}>
        USA: APPROVATO IL PRIMO
        <br />
        TEST DEL SANGUE CHE CERCA
        <br />
        <span style={{ color: colors.blue }}>FINO A 100 TIPI DI TUMORE.</span>
      </div>
      <div style={{ marginTop: 28, fontSize: 50, lineHeight: 1.1 }}>
        <span
          style={{
            background: `linear-gradient(transparent 56%, ${colors.blueSoft} 56%, ${colors.blueSoft} 92%, transparent 92%)`,
            padding: "0 6px",
            margin: "0 -6px",
          }}
        >
          MA LA COMUNITÀ SCIENTIFICA È DUBBIOSA.
        </span>
      </div>
      <div
        style={{
          marginTop: 30,
          fontSize: 20,
          letterSpacing: 1.5,
          color: colors.muted,
        }}
      >
        FONTE: FDA, 15 DICEMBRE 2026.
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        bottom: 46,
        width: "100%",
        textAlign: "center",
        fontSize: 34,
        color: colors.blue,
      }}
    >
      @dr.michele.bonaccorso
    </div>
  </AbsoluteFill>
);
