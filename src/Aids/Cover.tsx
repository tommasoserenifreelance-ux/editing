import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import { sans } from "../Bonaccorso/theme";

// Reel cover: the doctor between the two nurses, with the hook title. The text sits
// inside the centre 4:5 crop (y 285-1635) that the profile grid shows.
const LIME = "#D7E31C";

export const AidsCover: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <OffthreadVideo
      src={staticFile("aids/doctor/take1.mp4")}
      startFrom={Math.round(26.4 * 25)}
      muted
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(to bottom, rgba(0,0,0,0) 40%, rgba(0,0,0,0.55) 75%, rgba(0,0,0,0.25) 100%)",
      }}
    />
    <div
      style={{
        position: "absolute",
        top: 930,
        width: "100%",
        textAlign: "center",
        textShadow: "0 6px 28px rgba(0,0,0,0.6)",
      }}
    >
      <div
        style={{
          fontFamily: sans,
          fontWeight: 700,
          fontSize: 44,
          color: "white",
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
