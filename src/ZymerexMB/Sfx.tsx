import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { srcToOut } from "./timeline";

// Synthesized SFX bank shared with the other Zymerex edits. Times: source s.
const POPS = [
  0.94, 2.68, 5.94, 10.66, 14.38, 17.38, 24.34, 28.84, 40.98, 45.08, 50.54, 55.06, 58.66, 60.32, 64.82, 70.1, 77.52, 78.24,
  82.18, 86.34, 89.28, 94.36, 97.42, 99.48,
];
const TICKS = [32.12, 56.04, 66.58, 71.0, 100.1];

// sounds for the graphics the vertical cut keeps
const POPS_V = [2.68, 24.34, 40.98, 45.08, 50.54, 77.52, 78.24, 82.18, 86.34, 89.28];

export const Sfx: React.FC<{ horizontal?: boolean }> = ({ horizontal }) => {
  const { fps } = useVideoConfig();
  const cues = [
    ...(horizontal ? POPS : POPS_V).map((at) => ({ src: "pop", out: srcToOut(at), vol: 0.3 })),
    ...(horizontal ? TICKS : []).map((at) => ({ src: "tick", out: srcToOut(at), vol: 0.35 })),
  ];
  return (
    <>
      {cues.map((c, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(c.out * fps))} durationInFrames={Math.round(2 * fps)}>
          <Audio src={staticFile(`zymerex/sfx/${c.src}.wav`)} volume={c.vol} />
        </Sequence>
      ))}
    </>
  );
};
