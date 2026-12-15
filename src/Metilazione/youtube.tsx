import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TalkingHead } from "../Nad/scenes";
import { Sfx } from "../Testosterone/primitives";
import { sec } from "../Testosterone/theme";
import { anton, Grain, ref, Vignette } from "../IvTherapy/fx";
import { chunksOf, Kinetic, Word } from "../IvTherapy/kinetic";
import { Big, BrollWord, Lead } from "../Tiroide/mg";
import { Canvas, GlitchTitle, INK, TrioCards } from "../Glic/ui";
import { Checklist, FormsCard, Gauge, IconGrid, SwitchCard, Versus } from "./gfx";
import words from "./words_yt.json";

/*
 * "Metilazione" — YouTube 16:9 (full talk) in the Glicazione style:
 * hook -> channel intro -> body -> subscribe/disclaimer outro.
 */

const W = words as Word[];
const norm = (w: string) => w.replace(/[.,?:!]/g, "").toLowerCase();
const wt = (text: string, after = 0) => {
  const hit = W.find((x) => x.s >= after - 0.01 && norm(x.w) === norm(text));
  if (!hit) throw new Error(`word not found: ${text} after ${after}`);
  return hit.s;
};
const at = (t0: number, w: string, after = t0 - 0.3) => sec(wt(w, after) - t0);
const VOICE_END = 111.75;
const END = VOICE_END + 0.3;
const MET_YT_BODY = sec(END);

const ANCHOR = "50% 22%";

const Speaker: React.FC<{ start: number; punch?: string[] }> = ({ start, punch = [] }) => (
  <AbsoluteFill>
    <TalkingHead start={start} framing="wide" punch={punch.map((w) => wt(w, start - 0.3) - start)} src="met/clip_yt.mp4" anchor={ANCHOR} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.5))" }} />
    <Vignette strength={0.4} />
    <Grain opacity={0.05} />
  </AbsoluteFill>
);

type Scene = { from: number; speaker?: boolean; render: (t0: number) => React.ReactNode };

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

/** B-roll word for 16:9: the lead sits well above the big word. */
const BW: React.FC<{ src: string; word: string; at: number; lead?: { w: string; at: number }[]; color?: string }> = ({ src, word, at, lead: l, color }) => (
  <>
    <BrollWord src={src} word={word} at={at} color={color} />
    {l ? <Lead words={l} top={0.52} /> : null}
  </>
);

const SCENES: Scene[] = [
  // ---- hook
  { from: 0, speaker: true, render: (t0) => <Speaker start={t0} /> },
  { from: f("le", 1.2), render: (t0) => <BW src="met/h_cell.mp4" word="1 MILIARDO DI VOLTE" at={at(t0, "miliardo")} lead={lead(t0, "le tue cellule")} /> },
  { from: f("È", 5.9), speaker: true, render: (t0) => <Speaker start={t0} /> },
  { from: f("il", 7.9), render: (t0) => <BrollWord src="met/h_dna.mp4" word="DNA" at={at(t0, "DNA")} /> },
  { from: f("l'energia", 8.7), render: (t0) => <BrollWord src="met/h_sport.mp4" word="ENERGIA" at={at(t0, "l'energia")} /> },
  { from: f("l'umore", 9.5), render: (t0) => <BrollWord src="met/h_neural.mp4" word="UMORE" at={at(t0, "l'umore")} /> },
  { from: f("e", 10.0), render: (t0) => <BW src="met/h_water.mp4" word="RIPULIRTI" at={at(t0, "ripulirti")} lead={lead(t0, "e la capacità di")} /> },
  {
    from: f("Si", 12.5),
    render: (t0) => (
      <Canvas>
        <Lead words={lead(t0, "si chiama")} top={0.3} color={INK} />
        <GlitchTitle text="METILAZIONE" at={at(t0, "metilazione")} top={0.5} size={180} />
      </Canvas>
    ),
  },
  { from: f("e", 14.0), speaker: true, render: (t0) => <Speaker start={t0} punch={["vitamine"]} /> },
  // ---- body (after the channel intro)
  { from: f("Oggi", 16.1), speaker: true, render: (t0) => <Speaker start={t0} /> },
  {
    from: f("Immaginala", 19.8),
    render: (t0) => (
      <Canvas>
        <Lead words={lead(t0, "un piccolo interruttore chimico")} top={0.08} color={INK} />
        <SwitchCard onAt={at(t0, "atomi")} offAt={at(t0, "spegne")} reAt={at(t0, "funzioni")} caption="un minuscolo gruppo di atomi" />
        <Big text="IN TUTTO IL CORPO" at={at(t0, "tutto")} top={0.86} color={INK} size={90} shadow={false} />
      </Canvas>
    ),
  },
  { from: f("È", 30.9), speaker: true, render: (t0) => <Speaker start={t0} /> },
  {
    from: f("regolazione", 32.0, 0.3),
    render: (t0) => (
      <Canvas>
        <IconGrid
          title="È coinvolta in"
          items={[
            { emoji: "🧬", label: "DNA", at: at(t0, "DNA") },
            { emoji: "⚡", label: "Energia", at: at(t0, "energia") },
            { emoji: "💧", label: "Detox", at: at(t0, "detossificazione") },
            { emoji: "🧠", label: "Umore", at: at(t0, "dell'umore") },
          ]}
        />
      </Canvas>
    ),
  },
  { from: f("Un", 39.8), speaker: true, render: (t0) => <Speaker start={t0} punch={["vitamine"]} /> },
  {
    from: f("in", 47.8),
    render: (t0) => (
      <Canvas>
        <Big text="VITAMINE DEL GRUPPO B" at={at(t0, "gruppo")} top={0.14} color={INK} size={84} shadow={false} />
        <TrioCards
          items={[
            { title: "Folati", sub: "B9 · verdure, legumi", at: at(t0, "folati"), color: "#34c759" },
            { title: "B12", sub: "cobalamina · fonti animali", at: at(t0, "B12"), color: "#ff3b30" },
            { title: "B6", sub: "piridossina", at: at(t0, "B6"), color: "#ff9f0a" },
          ]}
        />
      </Canvas>
    ),
  },
  { from: f("Tra", 51.9), speaker: true, render: (t0) => <Speaker start={t0} /> },
  {
    from: f("l'omocisteina", 54.5),
    render: (t0) => (
      <Canvas>
        <Lead words={lead(t0, "una molecola che quando è troppo alta")} top={0.1} color={INK} />
        <Gauge label="Omocisteina" at={4} highAt={at(t0, "alta")} />
      </Canvas>
    ),
  },
  { from: f("si", 57.8), render: (t0) => <BW src="met/h_ecg.mp4" word="RISCHIO CARDIOVASCOLARE" at={at(t0, "rischio")} lead={lead(t0, "si associa a un maggior")} color={ref.red} /> },
  { from: f("È", 60.9), render: (t0) => <BW src="met/h_tubes.mp4" word="UN MARCATORE" at={at(t0, "marcatore")} lead={lead(t0, "è")} /> },
  { from: f("che", 62.0), speaker: true, render: (t0) => <Speaker start={t0} /> },
  { from: f("Ma", 66.8), speaker: true, render: (t0) => <Speaker start={t0} punch={["controllare"]} /> },
  { from: f("Chi", 70.8), render: (t0) => <BW src="met/h_vegan.mp4" word="VEGETARIANA O VEGANA" at={at(t0, "vegetariana")} lead={lead(t0, "chi segue un'alimentazione")} /> },
  { from: f("perché", 75.1), render: (t0) => <BW src="met/h_eggs.mp4" word="FONTI ANIMALI" at={at(t0, "fonti")} lead={lead(t0, "la B12 viene soprattutto da")} /> },
  { from: f("Chi", 77.9), render: (t0) => <BW src="met/h_elderly.mp4" word="PIÙ AVANTI CON L'ETÀ" at={at(t0, "avanti")} lead={lead(t0, "chi è")} /> },
  {
    from: f("Un'omocisteina", 81.3),
    render: (t0) => (
      <Canvas>
        <Checklist
          title="Quando ha senso controllare"
          items={[
            { text: "Dieta vegetariana o vegana", at: 3 },
            { text: "Più avanti con l'età", at: 8 },
            { text: "Omocisteina elevata", at: at(t0, "elevata") },
          ]}
        />
      </Canvas>
    ),
  },
  { from: f("Sono", 83.3), speaker: true, render: (t0) => <Speaker start={t0} punch={["misura"]} /> },
  { from: f("Per", 89.3), speaker: true, render: (t0) => <Speaker start={t0} /> },
  {
    from: f("comprese", 92.4),
    render: (t0) => (
      <Canvas>
        <FormsCard
          title="Forme attive (metilate)"
          rows={[
            { from: "acido folico", to: "metilfolato", at: at(t0, "cosiddette") },
            { from: "cianocobalamina", to: "metilcobalamina", at: at(t0, "attive") },
            { from: "piridossina", to: "piridossal-5-fosfato", at: at(t0, "metilate") },
          ]}
        />
      </Canvas>
    ),
  },
  { from: f("che", 95.9), render: (t0) => <BW src="met/h_pills.mp4" word="LA DIFFERENZA" at={at(t0, "differenza")} lead={lead(t0, "che possono fare")} /> },
  { from: f("Non", 98.7), speaker: true, render: (t0) => <Speaker start={t0} /> },
  { from: f("una", 104.0), render: (t0) => <BW src="met/h_doctor.mp4" word="PERSONALIZZATA" at={at(t0, "personalizzata")} lead={lead(t0, "una preparazione")} /> },
  { from: f("costruita", 106.5), speaker: true, render: (t0) => <Speaker start={t0} /> },
  {
    from: f("batte", 109.2),
    render: (t0) => (
      <Canvas>
        <Lead words={lead(t0, "batte la solita formula")} top={0.1} color={INK} />
        <Versus rightAt={2} leftAt={at(t0, "uguale")} />
      </Canvas>
    ),
  },
];

const CHUNKS = SCENES.flatMap((sc, i) => {
  if (!sc.speaker) return [];
  const end = SCENES[i + 1]?.from ?? END;
  const ws = W.filter((w) => w.s + 0.01 >= sc.from && w.s + 0.01 < end);
  return ws.length ? chunksOf(ws, [], { yellow: ["invisibile", "vitamine", "semplice", "onnipresente", "macchina", "controllo", "medico", "mirate", "controllare", "particolare", "utile", "diverse", "quadro", "persona"], red: [] }) : [];
});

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

const MetYTBody: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {SCENES.map((s, i) => {
      const start = sec(s.from);
      const stop = i < SCENES.length - 1 ? sec(SCENES[i + 1].from) : sec(END);
      return (
        <Sequence key={i} from={start} durationInFrames={Math.max(1, stop - start)}>
          <Cam dir={i % 2 === 0 ? "in" : "out"} origin={s.speaker ? ANCHOR : "50% 50%"}>
            {s.render(s.from)}
          </Cam>
          {i > 0 ? <Sfx at={0} name={i % 2 ? "whoosh" : "swoosh"} volume={0.12} /> : null}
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
      <Audio src={staticFile("met/voice_yt.m4a")} volume={0.95} />
    </Sequence>
    <Audio src={staticFile("met/music_yt.m4a")} volume={0.6} />
  </AbsoluteFill>
);

const HOOK_END = sec(f("Oggi", 16.1));
const INTRO = sec(13.5);
const OUTRO = sec(5.59);
const BODY_REST = MET_YT_BODY - HOOK_END;
export const MET_YT_DURATION = HOOK_END + INTRO + BODY_REST + OUTRO;

const IntroTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const t0 = sec(8.9);
  const k = interpolate(frame, [t0, t0 + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile("met/intro_bg.mp4")} volume={0.75} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: anton, fontSize: 104, color: "#fff", letterSpacing: "0.01em", opacity: k, transform: `scale(${0.96 + 0.04 * k})`, textShadow: "0 4px 18px rgba(0,0,0,0.5)" }}>METILAZIONE</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const MetilazioneYT: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Sequence durationInFrames={HOOK_END}>
      <MetYTBody />
    </Sequence>
    <Sequence from={HOOK_END} durationInFrames={INTRO}>
      <IntroTitle />
    </Sequence>
    <Sequence from={HOOK_END + INTRO} durationInFrames={BODY_REST}>
      <Sequence from={-HOOK_END}>
        <MetYTBody />
      </Sequence>
    </Sequence>
    <Sequence from={HOOK_END + INTRO + BODY_REST} durationInFrames={OUTRO}>
      <OffthreadVideo src={staticFile("met/outro.mp4")} />
    </Sequence>
  </AbsoluteFill>
);
