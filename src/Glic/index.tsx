import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TalkingHead } from "../Nad/scenes";
import { Sfx } from "../Testosterone/primitives";
import { FPS, sec } from "../Testosterone/theme";
import { ColorBars, Grain, ref, Room, Smoke, Vignette } from "../IvTherapy/fx";
import { chunksOf, Kinetic, Word } from "../IvTherapy/kinetic";
import { Big, BrollWord, Lead } from "../Tiroide/mg";
import { ArteryScene, GlycationScene } from "./three";
import { Canvas, DocHighlight, ElasticCard, GlitchTitle, INK, ProductCard, SearchBar, WordBeat } from "./ui";
import words from "./words_ig.json";

/*
 * "Glicazione" — vertical IG reel (viral cut, ~37 s). Usual LongevaMed edit
 * (speaker + kinetic captions + B-roll words) mixed with the reference look:
 * light canvas, app-like cards, single-word beats, typewriter highlight,
 * search bar, glitch title and real 3D (three.js) scenes.
 */

const W = words as Word[];
const norm = (w: string) => w.replace(/[.,?:!]/g, "").toLowerCase();
/** case-insensitive word-time lookup */
const wt = (text: string, after = 0) => {
  const hit = W.find((x) => x.s >= after - 0.01 && norm(x.w) === norm(text));
  if (!hit) throw new Error(`word not found: ${text} after ${after}`);
  return hit.s;
};
const at = (t0: number, w: string, after = t0 - 0.3) => sec(wt(w, after) - t0);
const VOICE_END = 35.61;
const END = VOICE_END + 1.7;
export const GLIC_FPS = FPS;
export const GLIC_IG_DURATION = sec(END);


const ANCHOR = "50% 12%";

const Speaker: React.FC<{ start: number; punch?: string[] }> = ({ start, punch = [] }) => (
  <AbsoluteFill>
    <TalkingHead start={start} framing="wide" punch={punch.map((w) => wt(w, start - 0.3) - start)} src="glic/clip_ig.mp4" anchor={ANCHOR} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.5))" }} />
    <Vignette strength={0.4} />
    <Grain opacity={0.06} />
  </AbsoluteFill>
);

type Scene = { from: number; speaker?: boolean; smoke?: boolean; bars?: boolean; render: (t0: number) => React.ReactNode };

const lead = (t0: number, text: string, after?: number) =>
  text.split(" ").reduce<{ list: { w: string; at: number }[]; t: number }>(
    (acc, w) => {
      const clean = w.replace(/[.,]/g, "");
      const s = wt(clean, acc.t);
      acc.list.push({ w, at: sec(s - t0) });
      acc.t = s + 0.01;
      return acc;
    },
    { list: [], t: after ?? t0 - 0.3 },
  ).list;

const f = (w: string, after: number, pre = 0.04) => wt(w, after) - pre;

const SCENES: Scene[] = [
  // ---- hook
  { from: 0, speaker: true, render: (t0) => <Speaker start={t0} punch={["caramellare"]} /> },
  { from: f("fai", 1.3), render: (t0) => <BrollWord src="glic/v_cipolle.mp4" word="CARAMELLARE" at={at(t0, "caramellare")} lead={lead(t0, "fai")} /> },
  {
    from: f("e", 4.3),
    render: (t0) => (
      <Canvas>
        <ProductCard
          img="glic/thumb_cipolla.jpg"
          tag="In padella"
          title="Cipolle caramellate"
          chips={[
            { text: "dorate", at: at(t0, "dorate"), color: "#e0a100" },
            { text: "dolci", at: at(t0, "dolci"), color: "#e0662b" },
            { text: "appiccicose", at: at(t0, "appiccicose"), color: "#b5501b" },
          ]}
        />
      </Canvas>
    ),
  },
  { from: f("Ecco", 6.7), speaker: true, render: (t0) => <Speaker start={t0} punch={["reazione"]} /> },
  { from: f("lo", 8.6), render: (t0) => <BrollWord src="glic/v_zucchero.mp4" word="ZUCCHERO" at={at(t0, "zucchero")} /> },
  {
    from: f("con", 10.0),
    render: (t0) => (
      <AbsoluteFill>
        <GlycationScene stickAt={at(t0, "proteine") - 4} brownAt={at(t0, "silenzio")} />
        <Lead words={lead(t0, "con le proteine del tuo corpo.")} top={0.1} color={INK} />
        <Big text="OGNI GIORNO." at={at(t0, "ogni")} top={0.84} color={INK} size={120} shadow={false} />
      </AbsoluteFill>
    ),
  },
  {
    from: f("Il", 12.8),
    render: (t0) => (
      <Canvas>
        <WordBeat words={lead(t0, "il risultato concreto?")} size={72} />
      </Canvas>
    ),
  },
  {
    from: f("Pelle", 14.1),
    render: (t0) => (
      <Canvas>
        <ElasticCard label="Elasticità pelle" at={at(t0, "elastica")} to={52} cedeAt={at(t0, "cede")} />
      </Canvas>
    ),
  },
  {
    from: f("arterie", 15.9),
    render: (t0) => (
      <AbsoluteFill>
        <ArteryScene stiffAt={at(t0, "flessibili") - 6} />
        <Lead words={lead(t0, "arterie")} top={0.1} color={INK} />
        <Big text={"MENO\nFLESSIBILI"} at={at(t0, "flessibili")} top={0.8} color={ref.red} size={120} shadow={false} />
      </AbsoluteFill>
    ),
  },
  { from: f("che", 17.6), render: (t0) => <BrollWord src="glic/v_cuore.mp4" word="IL TUO CUORE" at={at(t0, "cuore")} lead={lead(t0, "quello che non vuoi per")} color={ref.red} /> },
  // ---- the reveal
  {
    from: f("Si", 20.2),
    render: (t0) => (
      <AbsoluteFill>
        <DocHighlight
          word="glicazione"
          at={at(t0, "glicazione")}
          lines={[
            "nelle proteine strutturali del corpo",
            "lo zucchero in eccesso si lega in modo",
            "spontaneo, senza enzimi: un processo",
            "che si chiama glicazione e che lascia",
            "prodotti finali rigidi e difficili da",
            "eliminare, i cosiddetti AGEs, prodotti",
          ]}
        />
        <GlitchTitle text="GLICAZIONE" at={at(t0, "glicazione") + 12} top={0.78} size={140} />
      </AbsoluteFill>
    ),
  },
  { from: f("ed", 21.9), speaker: true, render: (t0) => <Speaker start={t0} punch={["sottovalutati"]} /> },
  {
    from: f("dell'invecchiamento", 25.3),
    render: (t0) => (
      <Canvas>
        <SearchBar query="glicazione e invecchiamento" at={1} results={["Glicazione: il meccanismo dell'invecchiamento", "AGEs e rigidità dei tessuti", "La reazione di Maillard nel corpo"]} />
        <Lead words={lead(t0, "È la reazione di")} top={0.74} color={INK} />
        <Big text="MAILLARD" at={at(t0, "Maillard")} top={0.84} color={INK} size={130} shadow={false} boom />
      </Canvas>
    ),
  },
  { from: f("la", 28.34), render: (t0) => <BrollWord src="glic/v_pane.mp4" word="CROSTA DORATA" at={at(t0, "crosta")} lead={lead(t0, "la stessa che crea la")} /> },
  { from: f("In", 31.52), speaker: true, render: (t0) => <Speaker start={t0} punch={["meraviglia"]} /> },
  {
    from: f("nelle", 33.3),
    render: (t0) => <BrollWord src="glic/v_globuli.mp4" word="UN PO' MENO." at={at(t0, "un")} lead={lead(t0, "nelle tue arterie")} color={ref.red} />,
  },
  { from: VOICE_END + 0.05, bars: true, render: () => <EndCard /> },
];

const CHUNKS = SCENES.flatMap((sc, i) => {
  if (!sc.speaker) return [];
  const end = SCENES[i + 1]?.from ?? END;
  const ws = W.filter((w) => w.s + 0.01 >= sc.from && w.s + 0.01 < end);
  return ws.length ? chunksOf(ws, [], { yellow: ["presente", "stessa", "sottovalutati", "maillard", "meraviglia"], red: [] }) : [];
});

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [2, 12], [0, 1], { extrapolateRight: "clamp" });
  return (
    <Room>
      <Img
        src={staticFile("nadig/logo-white.png")}
        style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: k, transform: `scale(${1.5 + 0.25 * k})` }}
      />
    </Room>
  );
};

const Cam: React.FC<{ dir: "in" | "out"; origin: string; children: React.ReactNode }> = ({ dir, origin, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale =
    dir === "in"
      ? interpolate(frame, [0, durationInFrames], [1, 1.05], { easing: Easing.inOut(Easing.quad) })
      : interpolate(frame, [0, Math.min(durationInFrames, 30)], [1.08, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: origin }}>{children}</AbsoluteFill>;
};

const sceneAt = (t: number) => {
  let i = 0;
  while (i < SCENES.length - 1 && t >= SCENES[i + 1].from) i++;
  return i;
};

export const GlicIG: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {SCENES.map((s, i) => {
      const start = sec(s.from);
      const stop = i < SCENES.length - 1 ? sec(SCENES[i + 1].from) : sec(END);
      return (
        <Sequence key={i} from={start} durationInFrames={Math.max(1, stop - start)}>
          <Cam dir={i % 2 === 0 ? "in" : "out"} origin={s.speaker ? ANCHOR : "50% 50%"}>
            {s.render(s.from)}
          </Cam>
          {s.smoke ? <Smoke at={-12} dur={24} sound={false} /> : null}
          {s.smoke ? <Sfx at={-6} name="smoke" volume={0.16} /> : null}
          {s.bars ? <ColorBars at={0} dur={5} /> : null}
          {i > 0 && !s.smoke && !s.bars ? <Sfx at={0} name={i % 2 ? "whoosh" : "swoosh"} volume={0.13} /> : null}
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
      <Audio src={staticFile("glic/voice_ig.m4a")} volume={0.95} />
    </Sequence>
    {/* dark trap bed in the spirit of the Pulp Podcast reference, ducked under the voice */}
    <Audio src={staticFile("glic/music_ig.m4a")} volume={0.6} />
  </AbsoluteFill>
);
