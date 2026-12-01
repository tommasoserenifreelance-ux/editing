import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import { sans } from "../Bonaccorso/theme";

// Reel cover: the doctor and the two nurses smiling at the camera, with the hook title. The text sits
// inside the centre 4:5 crop (y 285-1635) that the profile grid shows.
const LIME = "#D7E31C";

export const AidsCover: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <OffthreadVideo
      src={staticFile("aids/doctor/take1.mp4")}
      startFrom={Math.round(21.3 * 25)}
      muted
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 72%, rgba(0,0,0,0.6) 88%, rgba(0,0,0,0.3) 100%)",
      }}
    />
    <div
      style={{
        position: "absolute",
        top: 1170,
        width: "100%",
        textAlign: "center",
        textShadow: "0 6px 28px rgba(0,0,0,0.6)",
      }}
    >
      <div
        style={{
          fontFamily: sans,
          fontWeight: 700,
          fontSize: 40,
          color: "black",
          background: LIME,
          display: "inline-block",
          padding: "6px 22px",
          borderRadius: 12,
          marginBottom: 14,
          textShadow: "none",
        }}
      >
        Giornata mondiale contro l&apos;AIDS
      </div>
      <div
        style={{
          fontFamily: "Anton",
          fontSize: 190,
          lineHeight: 1,
          color: "white",
        }}
      >
        COME SI FA
      </div>
      <div
        style={{
          fontFamily: "Anton",
          fontSize: 150,
          lineHeight: 1.05,
          color: LIME,
        }}
      >
        IL TEST DELL&apos;HIV?
      </div>
    </div>
  </AbsoluteFill>
);
