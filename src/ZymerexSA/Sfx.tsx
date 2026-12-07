import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { srcToOut } from "./timeline";

// Synthesized SFX bank shared with the other Zymerex edits: a soft pop on each
// graphic. Times: source seconds.
const POPS = [4.68, 7.14, 35.06, 47.44, 84.92];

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
