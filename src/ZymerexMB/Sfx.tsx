import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { srcToOut } from "./timeline";

// Synthesized SFX bank shared with the other Zymerex edits: a soft pop on each
// graphic (battery, numbers, products, moon). Times: source seconds.
const POPS = [2.68, 24.34, 40.98, 45.08, 50.54, 77.52, 78.24, 82.18, 86.34, 89.28];

export const Sfx: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      {POPS.map((at, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(srcToOut(at) * fps))} durationInFrames={Math.round(2 * fps)}>
          <Audio src={staticFile("zymerex/sfx/pop.wav")} volume={0.3} />
        </Sequence>
      ))}
    </>
  );
};
