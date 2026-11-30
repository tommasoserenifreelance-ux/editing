import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { CARD_SECONDS, ITEM_OUT_STARTS, ITEMS, srcToOut, TRANSITION_ITEMS } from "./timeline";

// Synthesized SFX bank shared with the other Zymerex edits. Times: source s.
const POPS = [7.78, 10.42, 11.46, 11.7, 15.26, 25.44, 26.92, 30.94, 32.64, 34.2];
const TICKS = [8.13, 10.6, 16.82, 34.55];

export const Sfx: React.FC = () => {
  const { fps } = useVideoConfig();
  const cards = ITEMS.flatMap((it, i) => (it.kind === "card" ? [i] : []));
  const cues: { src: string; out: number; vol: number; len?: number }[] = [
    // music bed + whoosh in, whoosh out on every question card
    ...cards.flatMap((i, k) => [
      { src: "intro-bed", out: ITEM_OUT_STARTS[i], vol: k === 0 ? 0.55 : 0.45, len: 4.3 },
      { src: "whoosh-long", out: ITEM_OUT_STARTS[i], vol: 0.22 },
      { src: "whoosh", out: ITEM_OUT_STARTS[i] + CARD_SECONDS - 0.22, vol: 0.45 },
    ]),
    ...TRANSITION_ITEMS.map((i) => ({ src: "whoosh", out: ITEM_OUT_STARTS[i] - 0.22, vol: 0.45 })),
    ...POPS.map((at) => ({ src: "pop", out: srcToOut(at), vol: 0.32 })),
    ...TICKS.map((at) => ({ src: "tick", out: srcToOut(at), vol: 0.35 })),
  ];
  return (
    <>
      {cues.map((c, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(c.out * fps))} durationInFrames={Math.round((c.len ?? 2) * fps)}>
          <Audio src={staticFile(`zymerex/sfx/${c.src}.wav`)} volume={c.vol} />
        </Sequence>
      ))}
    </>
  );
};
