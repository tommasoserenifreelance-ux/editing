import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TalkingHead } from "../Nad/scenes";
import { Sfx } from "../Testosterone/primitives";
import { FPS, sec } from "../Testosterone/theme";
import { ColorBars, Grain, ref, Room, Vignette } from "../IvTherapy/fx";
import { chunksOf, Kinetic, Word } from "../IvTherapy/kinetic";
import { Big, BrollWord, Card, Chip, CircleDraw, Lead, Radial, Stripes } from "../Tiroide/mg";
import { IosSwitch } from "./gfx";
import words from "./words_ig.json";

/*
 * "Metilazione" — vertical IG reel (~50 s) in the Glicazione style:
 * speaker + kinetic captions, B-roll words, light app-like cards.
 */

const W = words as Word[];
const norm = (w: string) => w.replace(/[.,?:!]/g, "").toLowerCase();
const wt = (text: string, after = 0) => {
  const hit = W.find((x) => x.s >= after - 0.01 && norm(x.w) === norm(text));
  if (!hit) throw new Error(`word not found: ${text} after ${after}`);
  return hit.s;
};
const at = (t0: number, w: string, after = t0 - 0.3) => sec(wt(w, after) - t0);
const VOICE_END = 49.2;
const END = VOICE_END + 1.7;
export const MET_FPS = FPS;
export const MET_IG_DURATION = sec(END);

const ANCHOR = "50% 12%";

const Speaker: React.FC<{ start: number; punch?: string[] }> = ({ start, punch = [] }) => (
  <AbsoluteFill>
    <TalkingHead start={start} framing="wide" punch={punch.map((w) => wt(w, start - 0.3) - start)} src="met/clip_ig.mp4" anchor={ANCHOR} />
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
  { from: 0, speaker: true, render: (t0) => <Speaker start={t0} /> },
  { from: f("le", 1.2), render: (t0) => <BrollWord src="met/v_cell.mp4" word={"1 MILIARDO\nDI VOLTE\nAL SECONDO"} at={at(t0, "miliardo")} lead={lead(t0, "le tue cellule")} leadTop={0.59} /> },
  { from: f("È", 5.3), speaker: true, render: (t0) => <Speaker start={t0} /> },
  {
    from: f("il", 7.1),
    render: (t0) => (
      <Card>
        <Lead words={lead(t0, "da lui dipendono", 6.3)} top={0.17} />
        <Chip text="DNA" at={at(t0, "DNA")} x={0.32} y={0.33} rot={-6} />
        <Chip text="ENERGIA" at={at(t0, "l'energia")} x={0.64} y={0.45} rot={4} bg={ref.yellow} color="#141416" />
        <Chip text="UMORE" at={at(t0, "l'umore")} x={0.34} y={0.57} rot={-3} bg={ref.red} />
        <Chip text="DETOX" at={at(t0, "ripulirti")} x={0.64} y={0.69} rot={5} />
      </Card>
    ),
  },
  {
    from: f("Si", 11.2),
    render: (t0) => (
      <Card bg="red">
        <Lead words={lead(t0, "si chiama")} top={0.38} />
        <Radial at={at(t0, "metilazione")} top={0.5} color="#141416" />
        <Big text="METILAZIONE" at={at(t0, "metilazione")} top={0.5} color="#fff" size={118} boom />
      </Card>
    ),
  },
  { from: f("e", 12.9), speaker: true, render: (t0) => <Speaker start={t0} punch={["vitamine"]} /> },
  {
    from: f("Immaginala", 14.3),
    render: (t0) => (
      <Card>
        <Lead words={lead(t0, "immaginala come un piccolo")} top={0.2} />
        <Big text={"INTERRUTTORE\nCHIMICO"} at={at(t0, "interruttore")} top={0.36} size={120} />
        <IosSwitch onAt={at(t0, "accende")} offAt={at(t0, "spegne")} reAt={at(t0, "funzioni")} top={0.6} w={500} />
        <Chip text="CH₃" at={at(t0, "chimico")} x={0.74} y={0.5} rot={8} bg={ref.yellow} color="#141416" size={72} />
        <Lead words={lead(t0, "funzioni in tutto il corpo")} top={0.78} color={ref.yellow} size={58} />
      </Card>
    ),
  },
  { from: f("I", 21.3), speaker: true, render: (t0) => <Speaker start={t0} punch={["vitamine"]} /> },
  {
    from: f("folati", 27.1, 0.12),
    render: (t0) => (
      <Card bg="yellow">
        <Lead words={[{ w: "vitamine del gruppo B:", at: 0 }]} top={0.2} color="#141416" />
        <Chip text="FOLATI" at={at(t0, "folati")} x={0.5} y={0.38} rot={-5} />
        <Chip text="B12" at={at(t0, "B12")} x={0.34} y={0.55} rot={4} bg={ref.red} />
        <Chip text="B6" at={at(t0, "B6")} x={0.66} y={0.68} rot={-3} />
      </Card>
    ),
  },
  { from: f("Aiutano", 29.3, -0.05), speaker: true, render: (t0) => <Speaker start={t0} /> },
  {
    from: f("l'omocisteina", 30.9),
    render: (t0) => (
      <Card>
        <Big text="OMOCISTEINA" at={0} top={0.24} size={116} />
        <Lead words={lead(t0, "una molecola che quando è")} top={0.4} />
        <Stripes at={at(t0, "troppo") - 4} top={0.58} />
        <Big text={"TROPPO\nALTA"} at={at(t0, "troppo")} top={0.58} color="#fff" size={150} boom />
      </Card>
    ),
  },
  { from: f("si", 33.8), render: (t0) => <BrollWord src="met/v_ecg.mp4" word={"RISCHIO\nCARDIOVASCOLARE"} at={at(t0, "rischio")} lead={lead(t0, "si associa a un maggior")} color={ref.red} /> },
  { from: f("Per", 36.6), speaker: true, render: (t0) => <Speaker start={t0} punch={["forme"]} /> },
  {
    from: f("comprese", 39.3),
    render: (t0) => (
      <Card>
        <Lead words={lead(t0, "comprese le cosiddette forme")} top={0.18} />
        <Big text={"ATTIVE\nO METILATE"} at={at(t0, "attive")} top={0.37} size={120} />
        <CircleDraw at={at(t0, "metilate")} top={0.37} w={0.86} h={0.15} />
        <Chip text="METILFOLATO" at={at(t0, "attive") + 4} x={0.5} y={0.56} rot={-4} size={64} />
        <Chip text="METILCOBALAMINA" at={at(t0, "metilate")} x={0.5} y={0.67} rot={3} bg={ref.red} size={58} />
        <Chip text="P-5-P" at={at(t0, "metilate") + 6} x={0.5} y={0.78} rot={-3} bg={ref.yellow} color="#141416" size={64} />
      </Card>
    ),
  },
  { from: f("Una", 42.4), render: (t0) => <BrollWord src="met/v_doctor.mp4" word="PERSONALIZZATA" at={at(t0, "personalizzata")} lead={lead(t0, "una preparazione")} /> },
  { from: f("costruita", 44.6), render: (t0) => <BrollWord src="met/v_tubes.mp4" word="SUGLI ESAMI" at={at(t0, "esami")} lead={lead(t0, "costruita")} /> },
  { from: f("e", 45.9), speaker: true, render: (t0) => <Speaker start={t0} /> },
  { from: f("batte", 47.0), render: (t0) => <BrollWord src="met/v_pharmacy.mp4" word={"UGUALE\nPER TUTTI"} at={at(t0, "uguale")} lead={lead(t0, "batte la solita formula")} color={ref.red} /> },
  { from: VOICE_END + 0.05, bars: true, render: () => <EndCard /> },
];

const CHUNKS = SCENES.flatMap((sc, i) => {
  if (!sc.speaker) return [];
  const end = SCENES[i + 1]?.from ?? END;
  const ws = W.filter((w) => w.s + 0.1 >= sc.from && w.s + 0.01 < end);
  return ws.length ? chunksOf(ws, [], { yellow: ["invisibile", "vitamine", "macchina", "controllo", "diverse", "persona"], red: [] }) : [];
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

export const MetilazioneIG: React.FC = () => (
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
      chunks={CHUNKS}
      visible={(t) => {
        // look 0.1 s ahead so a phrase that starts right on a cut into the speaker keeps its first word
        const i = SCENES[sceneAt(t)].speaker ? sceneAt(t) : sceneAt(t + 0.1);
        return { on: !!SCENES[i].speaker, end: SCENES[i + 1]?.from ?? END };
      }}
    />
    <Sequence durationInFrames={sec(VOICE_END + 0.3)} layout="none">
      <Audio src={staticFile("met/voice_ig.m4a")} volume={0.95} />
    </Sequence>
    <Audio src={staticFile("met/music_ig.m4a")} volume={0.6} />
  </AbsoluteFill>
);
