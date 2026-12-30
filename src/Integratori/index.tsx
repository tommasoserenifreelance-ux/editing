import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TalkingHead } from "../Nad/scenes";
import { Sfx } from "../Testosterone/primitives";
import { FPS, sec } from "../Testosterone/theme";
import { ColorBars, Grain, ref, Room, Vignette } from "../IvTherapy/fx";
import { chunksOf, Kinetic, Word } from "../IvTherapy/kinetic";
import { Big, BrollWord, Card, Chip, Lead, Radial, Stamp } from "../Tiroide/mg";
import words from "./words_ig.json";

/*
 * "Integratori senza esami" — vertical IG reel (~48 s) in the classic LongevaMed style:
 * speaker + kinetic captions, B-roll words, dark/red/yellow cards with chips.
 */

const W = words as Word[];
const norm = (w: string) => w.replace(/[.,?:!]/g, "").toLowerCase();
const wt = (text: string, after = 0) => {
  const hit = W.find((x) => x.s >= after - 0.01 && norm(x.w) === norm(text));
  if (!hit) throw new Error(`word not found: ${text} after ${after}`);
  return hit.s;
};
const at = (t0: number, w: string, after = t0 - 0.3) => sec(wt(w, after) - t0);
const VOICE_END = 47.8;
const END = VOICE_END + 1.7;
export const INTEG_FPS = FPS;
export const INTEG_IG_DURATION = sec(END);

const ANCHOR = "50% 12%";

const Speaker: React.FC<{ start: number; punch?: string[] }> = ({ start, punch = [] }) => (
  <AbsoluteFill>
    <TalkingHead start={start} framing="wide" punch={punch.map((w) => wt(w, start - 0.3) - start)} src="integ/clip_ig.mp4" anchor={ANCHOR} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.5))" }} />
    <Vignette strength={0.4} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);

type Scene = { from: number; speaker?: boolean; bars?: boolean; render: (t0: number) => React.ReactNode };

const lead = (t0: number, text: string, after?: number) =>
  text.split(" ").reduce<{ list: { w: string; at: number }[]; t: number }>(
    (acc, w) => {
      const s = wt(w.replace(/[.,:]/g, ""), acc.t);
      acc.list.push({ w, at: sec(s - t0) });
      acc.t = s + 0.01;
      return acc;
    },
    { list: [], t: after ?? t0 - 0.3 },
  ).list;

const f = (w: string, after: number, pre = 0.04) => wt(w, after) - pre;

const SCENES: Scene[] = [
  // ---- hook
  { from: 0, speaker: true, render: (t0) => <Speaker start={t0} punch={["l'armadietto"]} /> },
  { from: f("Quanti", 2.3), render: (t0) => <BrollWord shade src="integ/v_drawer.mp4" word="INTEGRATORI" at={at(t0, "integratori")} lead={lead(t0, "quanti")} /> },
  { from: f("Tre", 4.6), render: (t0) => <BrollWord shade src="integ/v_bottles.mp4" word={"FLACONI\nDIVERSI"} at={at(t0, "flaconi")} lead={lead(t0, "tre, cinque, dieci")} /> },
  { from: f("Ecco", 7.2), speaker: true, render: (t0) => <Speaker start={t0} punch={["simpatica"]} /> },
  {
    from: f("Comprare", 10.0),
    render: (t0) => (
      <Card bg="red">
        <Lead words={lead(t0, "comprare integratori")} top={0.3} />
        <Radial at={at(t0, "senza")} top={0.47} color="#141416" />
        <Big text={"SENZA\nESAMI"} at={at(t0, "senza")} top={0.47} color="#fff" size={170} dur={10} boom />
      </Card>
    ),
  },
  { from: f("è", 13.9), render: (t0) => <BrollWord shade src="integ/v_cart.mp4" word="AL BUIO" at={at(t0, "buio")} lead={lead(t0, "è come fare la spesa")} /> },
  // ---- the principle
  { from: f("Il", 15.75), speaker: true, render: (t0) => <Speaker start={t0} punch={["personalizzazione"]} /> },
  {
    from: f("Prima", 19.7),
    render: (t0) => (
      <Card bg="yellow">
        <Big text="1. MISURI" at={at(t0, "misuri")} top={0.3} color="#141416" size={140} dur={10} boom />
        <Big text="2. INTEGRI" at={at(t0, "integri")} top={0.45} color={ref.red} size={140} dur={10} />
        <Lead words={lead(t0, "solo se necessario")} top={0.6} color="#141416" />
      </Card>
    ),
  },
  { from: f("Fai", 23.25), render: (t0) => <BrollWord shade src="integ/v_tubes.mp4" word="ESAMI MIRATI" at={at(t0, "esami")} lead={lead(t0, "fai gli")} /> },
  { from: f("e", 26.6), speaker: true, render: (t0) => <Speaker start={t0} punch={["esattamente"]} /> },
  { from: f("alla", 29.0), render: (t0) => <BrollWord shade src="integ/v_lab.mp4" word={"LA DOSE\nCHE SERVE"} at={at(t0, "dose")} lead={lead(t0, "alla")} /> },
  {
    from: f("È", 32.15),
    render: (t0) => (
      <Card bg="red">
        <Lead words={lead(t0, "è un")} top={0.28} />
        <Big text="CECCHINO" at={at(t0, "cecchino")} top={0.38} color="#fff" size={160} dur={10} boom />
        <Lead words={lead(t0, "non è una")} top={0.53} />
        <Big text="SVENTAGLIATA" at={at(t0, "sventagliata")} top={0.62} color="#141416" size={118} dur={10} />
        <Stamp text="NO" at={at(t0, "sventagliata") + 6} x={0.8} y={0.76} size={220} />
      </Card>
    ),
  },
  // ---- the warning
  { from: f("E", 34.75), speaker: true, render: (t0) => <Speaker start={t0} punch={["rischiosa"]} /> },
  {
    from: f("che", 37.45),
    render: (t0) => (
      <Card>
        <Big text="DI PIÙ" at={at(t0, "di")} top={0.34} size={170} dur={10} />
        <Big text="= MEGLIO" at={at(t0, "sempre")} top={0.48} color="#fff" size={140} dur={10} />
        <Chip text="FALSO" at={at(t0, "meglio")} x={0.5} y={0.64} rot={-6} bg={ref.red} size={120} />
      </Card>
    ),
  },
  { from: f("in", 40.8), render: (t0) => <BrollWord shade src="integ/v_pills.mp4" word="IN ECCESSO" at={at(t0, "eccesso")} lead={lead(t0, "alcuni micronutrienti", t0 - 1.5)} color={ref.red} /> },
  { from: f("altri", 43.9), speaker: true, render: (t0) => <Speaker start={t0} punch={["problemi"]} /> },
  { from: f("Basta", 45.78), render: (t0) => <BrollWord shade src="integ/v_phone.mp4" word="FAI DA TE" at={at(t0, "fai")} lead={lead(t0, "basta al")} color={ref.red} boom /> },
  { from: VOICE_END + 0.05, bars: true, render: () => <EndCard /> },
];

const CHUNKS = SCENES.flatMap((sc, i) => {
  if (!sc.speaker) return [];
  const end = SCENES[i + 1]?.from ?? END;
  const ws = W.filter((w) => w.s + 0.1 >= sc.from && w.s + 0.01 < end);
  return ws.length ? chunksOf(ws, [], { yellow: ["l'armadietto", "contali", "simpatica", "personalizzazione", "semplice", "esattamente", "rischiosa", "problemi"], red: [] }) : [];
});

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [2, 12], [0, 1], { extrapolateRight: "clamp" });
  return (
    <Room>
      <Img src={staticFile("nadig/logo-white.png")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: k, transform: `scale(${1.5 + 0.25 * k})` }} />
    </Room>
  );
};

const Cam: React.FC<{ dir: "in" | "out"; origin: string; children: React.ReactNode }> = ({ dir, origin, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale =
    dir === "in"
      ? interpolate(frame, [0, durationInFrames], [1, 1.04], { easing: Easing.inOut(Easing.quad) })
      : interpolate(frame, [0, Math.min(durationInFrames, 30)], [1.06, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: origin }}>{children}</AbsoluteFill>;
};

const sceneAt = (t: number) => {
  let i = 0;
  while (i < SCENES.length - 1 && t >= SCENES[i + 1].from) i++;
  return i;
};

export const IntegratoriIG: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {SCENES.map((s, i) => {
      const start = sec(s.from);
      const stop = i < SCENES.length - 1 ? sec(SCENES[i + 1].from) : sec(END);
      return (
        <Sequence key={i} from={start} durationInFrames={Math.max(1, stop - start)}>
          <Cam dir={i % 2 === 0 ? "in" : "out"} origin={s.speaker ? ANCHOR : "50% 50%"}>
            {s.render(s.from)}
          </Cam>
          {s.bars ? <ColorBars at={0} dur={5} /> : null}
          {i > 0 && !s.bars ? <Sfx at={0} name={i % 2 ? "whoosh" : "swoosh"} volume={0.13} /> : null}
        </Sequence>
      );
    })}
    <Kinetic
      strong
      chunks={CHUNKS}
      visible={(t) => {
        // look 0.1 s ahead so a phrase that starts right on a cut into the speaker keeps its first word
        const i = SCENES[sceneAt(t)].speaker ? sceneAt(t) : sceneAt(t + 0.1);
        return { on: !!SCENES[i].speaker, end: SCENES[i + 1]?.from ?? END };
      }}
    />
    <Sequence durationInFrames={sec(VOICE_END + 0.3)} layout="none">
      <Audio src={staticFile("integ/voice_ig.m4a")} volume={0.95} />
    </Sequence>
    <Audio src={staticFile("integ/music_ig.m4a")} volume={0.6} />
  </AbsoluteFill>
);
