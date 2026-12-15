import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TalkingHead } from "../Nad/scenes";
import { Sfx } from "../Testosterone/primitives";
import { FPS, sec } from "../Testosterone/theme";
import { ColorBars, Grain, ref, Room, Vignette } from "../IvTherapy/fx";
import { chunksOf, Kinetic, Word } from "../IvTherapy/kinetic";
import { Big, BrollWord, Lead } from "../Tiroide/mg";
import { Canvas, GlitchTitle, INK, TrioCards } from "../Glic/ui";
import { FormsCard, Gauge, IconGrid, SwitchCard } from "./gfx";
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
const VOICE_END = 49.5;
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
  { from: f("le", 1.2), render: (t0) => <BrollWord src="met/v_cell.mp4" word={"1 MILIARDO\nDI VOLTE"} at={at(t0, "miliardo")} lead={lead(t0, "le tue cellule")} /> },
  { from: f("È", 5.3), speaker: true, render: (t0) => <Speaker start={t0} /> },
  {
    from: f("il", 7.1),
    render: (t0) => (
      <Canvas>
        <IconGrid
          title="Da lei dipendono"
          items={[
            { emoji: "🧬", label: "DNA", at: at(t0, "DNA") },
            { emoji: "⚡", label: "Energia", at: at(t0, "l'energia") },
            { emoji: "🧠", label: "Umore", at: at(t0, "l'umore") },
            { emoji: "💧", label: "Detox", at: at(t0, "ripulirti") },
          ]}
        />
      </Canvas>
    ),
  },
  {
    from: f("Si", 11.2),
    render: (t0) => (
      <Canvas>
        <Lead words={lead(t0, "si chiama")} top={0.36} color={INK} />
        <GlitchTitle text="METILAZIONE" at={at(t0, "metilazione")} top={0.5} size={118} />
      </Canvas>
    ),
  },
  { from: f("e", 12.9), speaker: true, render: (t0) => <Speaker start={t0} punch={["vitamine"]} /> },
  {
    from: f("Immaginala", 14.3),
    render: (t0) => (
      <Canvas>
        <Lead words={lead(t0, "un piccolo interruttore chimico")} top={0.14} color={INK} />
        <SwitchCard onAt={at(t0, "interruttore")} offAt={at(t0, "spegne")} reAt={at(t0, "funzioni")} />
        <Big text="IN TUTTO IL CORPO" at={at(t0, "tutto")} top={0.8} color={INK} size={84} shadow={false} />
      </Canvas>
    ),
  },
  { from: f("I", 21.3), speaker: true, render: (t0) => <Speaker start={t0} punch={["vitamine"]} /> },
  {
    from: f("folati", 27.1, 0.12),
    render: (t0) => (
      <Canvas>
        <Big text="VITAMINE B" at={2} top={0.12} color={INK} size={96} shadow={false} />
        <TrioCards
          items={[
            { title: "Folati", sub: "B9 · verdure a foglia, legumi", at: at(t0, "folati"), color: "#34c759" },
            { title: "B12", sub: "cobalamina · fonti animali", at: at(t0, "B12"), color: "#ff3b30" },
            { title: "B6", sub: "piridossina", at: at(t0, "B6"), color: "#ff9f0a" },
          ]}
        />
      </Canvas>
    ),
  },
  { from: f("Aiutano", 29.3), speaker: true, render: (t0) => <Speaker start={t0} /> },
  {
    from: f("l'omocisteina", 30.9),
    render: (t0) => (
      <Canvas>
        <Lead words={lead(t0, "una molecola che quando è troppo alta")} top={0.14} color={INK} />
        <Gauge label="Omocisteina" at={4} highAt={at(t0, "alta")} />
      </Canvas>
    ),
  },
  { from: f("si", 33.8), render: (t0) => <BrollWord src="met/v_ecg.mp4" word={"RISCHIO\nCARDIOVASCOLARE"} at={at(t0, "rischio")} lead={lead(t0, "si associa a un maggior")} color={ref.red} /> },
  { from: f("Per", 36.6), speaker: true, render: (t0) => <Speaker start={t0} punch={["forme"]} /> },
  {
    from: f("comprese", 39.3),
    render: (t0) => (
      <Canvas>
        <FormsCard
          title="Forme attive (metilate)"
          rows={[
            { from: "acido folico", to: "metilfolato", at: at(t0, "cosiddette") },
            { from: "cianocobalamina", to: "metilcobalamina", at: at(t0, "attive") },
            { from: "piridossina", to: "P-5-P", at: at(t0, "metilate") },
          ]}
        />
      </Canvas>
    ),
  },
  { from: f("Una", 42.7), render: (t0) => <BrollWord src="met/v_doctor.mp4" word="PERSONALIZZATA" at={at(t0, "personalizzata")} lead={lead(t0, "una preparazione")} /> },
  { from: f("costruita", 44.9), render: (t0) => <BrollWord src="met/v_tubes.mp4" word="SUGLI ESAMI" at={at(t0, "esami")} lead={lead(t0, "costruita")} /> },
  { from: f("e", 46.2), speaker: true, render: (t0) => <Speaker start={t0} /> },
  { from: f("batte", 47.3), render: (t0) => <BrollWord src="met/v_pharmacy.mp4" word={"UGUALE\nPER TUTTI"} at={at(t0, "uguale")} lead={lead(t0, "batte la solita formula")} color={ref.red} /> },
  { from: VOICE_END + 0.05, bars: true, render: () => <EndCard /> },
];

const CHUNKS = SCENES.flatMap((sc, i) => {
  if (!sc.speaker) return [];
  const end = SCENES[i + 1]?.from ?? END;
  const ws = W.filter((w) => w.s + 0.01 >= sc.from && w.s + 0.01 < end);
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
        const i = sceneAt(t);
        return { on: !!SCENES[i].speaker, end: SCENES[i + 1]?.from ?? END };
      }}
    />
    <Sequence durationInFrames={sec(VOICE_END + 0.3)} layout="none">
      <Audio src={staticFile("met/voice_ig.m4a")} volume={0.95} />
    </Sequence>
    <Audio src={staticFile("met/music_ig.m4a")} volume={0.6} />
  </AbsoluteFill>
);
