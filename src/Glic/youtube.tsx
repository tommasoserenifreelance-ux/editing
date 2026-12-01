import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TalkingHead } from "../Nad/scenes";
import { Sfx } from "../Testosterone/primitives";
import { sec } from "../Testosterone/theme";
import { anton, ColorBars, Grain, ref, Smoke, Vignette } from "../IvTherapy/fx";
import { chunksOf, Kinetic, Word } from "../IvTherapy/kinetic";
import { Big, BrollWord, Card, Lead } from "../Tiroide/mg";
import { ArteryScene, GlycationScene } from "./three";
import { Canvas, DocHighlight, ElasticCard, GlitchTitle, INK, ProductCard, SearchBar, TrioCards, ViciousLoop, WordBeat } from "./ui";
import words from "./words_yt.json";

/*
 * "Glicazione" — YouTube (16:9, full talk), same mixed style as the IG reel,
 * wrapped like the previous long videos: hook -> channel intro -> body ->
 * subscribe/disclaimer outro.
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
const VOICE_END = 120.29;
const END = VOICE_END + 0.3; // the channel outro follows
export const GLIC_YT_BODY = sec(END);


const ANCHOR = "52% 22%";

const Speaker: React.FC<{ start: number; punch?: string[] }> = ({ start, punch = [] }) => (
  <AbsoluteFill>
    <TalkingHead start={start} framing="wide" punch={punch.map((w) => wt(w, start - 0.3) - start)} src="glic/clip_yt.mp4" anchor={ANCHOR} />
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

/** B-roll word for 16:9: the lead sits well above the big word. */
const BW: React.FC<{ src: string; word: string; at: number; lead?: { w: string; at: number }[]; color?: string }> = ({ src, word, at, lead: l, color }) => (
  <>
    <BrollWord src={src} word={word} at={at} color={color} />
    {l ? <Lead words={l} top={0.52} /> : null}
  </>
);

const SCENES: Scene[] = [
  // ---- hook
  { from: 0, speaker: true, render: (t0) => <Speaker start={t0} punch={["caramellare"]} /> },
  { from: f("fai", 1.5), render: (t0) => <BW src="glic/h_cipolle.mp4" word="CARAMELLARE" at={at(t0, "caramellare")} lead={lead(t0, "fai")} /> },
  {
    from: f("e", 4.8),
    render: (t0) => (
      <Canvas>
        <ProductCard img="glic/thumb_cipolla.jpg" tag="In padella" title="Cipolle caramellate" chips={[{ text: "dorate", at: at(t0, "dorate"), color: "#e0a100" }, { text: "dolci", at: at(t0, "dolci"), color: "#e0662b" }, { text: "appiccicose", at: at(t0, "appiccicose"), color: "#b5501b" }]} />
      </Canvas>
    ),
  },
  { from: f("Ecco", 7.4), speaker: true, render: (t0) => <Speaker start={t0} punch={["reazione"]} /> },
  { from: f("lo", 9.6), render: (t0) => <BrollWord src="glic/h_zucchero.mp4" word="ZUCCHERO" at={at(t0, "zucchero")} /> },
  {
    from: f("con", 11.0),
    render: (t0) => (
      <AbsoluteFill>
        <GlycationScene stickAt={at(t0, "proteine") - 4} brownAt={at(t0, "silenzio")} />
        <Lead words={lead(t0, "con le proteine del tuo corpo.")} top={0.07} color={INK} />
        <Big text="OGNI GIORNO." at={at(t0, "ogni")} top={0.86} color={INK} size={110} shadow={false} />
      </AbsoluteFill>
    ),
  },
  {
    from: f("Si", 14.1),
    render: (t0) => (
      <AbsoluteFill>
        <DocHighlight word="glicazione" at={at(t0, "glicazione")} lines={["nelle proteine strutturali del corpo", "lo zucchero in eccesso si lega in modo", "spontaneo, senza enzimi: un processo", "che si chiama glicazione e che lascia", "prodotti finali rigidi e difficili da", "eliminare, i cosiddetti AGEs, prodotti"]} />
        <GlitchTitle text="GLICAZIONE" at={at(t0, "glicazione") + 12} top={0.8} size={150} />
      </AbsoluteFill>
    ),
  },
  { from: f("ed", 15.9), speaker: true, render: (t0) => <Speaker start={t0} punch={["sottovalutati"]} /> },
  {
    from: f("Oggi", 20.77),
    render: () => (
      <Canvas>
        <SearchBar query="glicazione" at={2} results={["Glicazione: cos'è e perché invecchia i tessuti", "AGEs, collagene e arterie", "Zucchero e invecchiamento"]} />
      </Canvas>
    ),
  },
  { from: f("La", 23.79), speaker: true, render: (t0) => <Speaker start={t0} /> },
  { from: f("Quando", 27.1), render: (t0) => <BW src="glic/h_globuli.mp4" word="TROPPO ZUCCHERO" at={at(t0, "troppo")} lead={lead(t0, "quando c'è")} color={ref.red} /> },
  { from: f("quello", 30.39), speaker: true, render: (t0) => <Speaker start={t0} punch={["proteine"]} /> },
  {
    from: f("e", 35.19),
    render: (t0) => (
      <Card bg="red">
        <Lead words={lead(t0, "e lì")} top={0.34} />
        <Big text="DANNEGGIA." at={at(t0, "danneggia")} top={0.52} color="#fff" size={190} boom />
      </Card>
    ),
  },
  { from: f("Il", 36.5), speaker: true, render: (t0) => <Speaker start={t0} punch={["sigla"]} /> },
  {
    from: f("Si", 43.1),
    render: (t0) => (
      <AbsoluteFill>
        <DocHighlight word="AGEs" at={at(t0, "AGEs")} lines={["della glicazione restano nei tessuti", "come prodotti finali stabili: gli", "Advanced Glycation End-products, o", "più semplicemente AGEs, che si legano", "al collagene e lo rendono rigido nel", "tempo, nella pelle e nelle arterie"]} />
        <GlitchTitle text="AGEs" at={at(t0, "AGEs") + 10} top={0.8} size={170} />
      </AbsoluteFill>
    ),
  },
  { from: f("E", 52.23), speaker: true, render: (t0) => <Speaker start={t0} /> },
  { from: f("Irrigidiscono", 54.84), render: (t0) => <BW src="glic/h_cavi.mp4" word="IRRIGIDISCONO" at={at(t0, "Irrigidiscono")} /> },
  { from: f("Pensa", 57.44), speaker: true, render: (t0) => <Speaker start={t0} punch={["collagene"]} /> },
  {
    from: f("Quando", 63.53),
    render: (t0) => (
      <Card>
        <Lead words={lead(t0, "quando si riempie di AGEs diventa")} top={0.18} />
        <Big text="RIGIDO" at={at(t0, "rigido")} top={0.42} color={ref.red} size={200} boom />
        <Lead words={lead(t0, "come una molla che ha perso il suo scatto.")} top={0.66} color={ref.yellow} size={64} />
      </Card>
    ),
  },
  { from: f("Il", 69.03), render: (t0) => <Canvas><WordBeat words={lead(t0, "il risultato concreto?")} size={72} /></Canvas> },
  { from: f("Pelle", 70.53), render: (t0) => <Canvas><ElasticCard label="Elasticità pelle" at={at(t0, "elastica")} to={52} cedeAt={at(t0, "cede")} /></Canvas> },
  {
    from: f("arterie", 72.53),
    render: (t0) => (
      <AbsoluteFill>
        <ArteryScene stiffAt={at(t0, "flessibili") - 6} />
        <Big text="MENO FLESSIBILI" at={at(t0, "flessibili")} top={0.86} color={ref.red} size={110} shadow={false} />
      </AbsoluteFill>
    ),
  },
  { from: f("e", 74.53), speaker: true, render: (t0) => <Speaker start={t0} punch={["importante"]} /> },
  { from: f("che", 75.64), render: (t0) => <BW src="glic/h_cuore.mp4" word="IL TUO CUORE" at={at(t0, "cuore")} lead={lead(t0, "quello che non vuoi per")} color={ref.red} /> },
  { from: f("E", 78.93), speaker: true, render: (t0) => <Speaker start={t0} punch={["sola"]} /> },
  {
    from: f("si", 84.54),
    render: (t0) => (
      <Canvas>
        <TrioCards items={[{ title: "Glicazione", sub: "zucchero in eccesso", at: 2, color: "#ff9f0a" }, { title: "Infiammazione", sub: "cronica", at: at(t0, "l'infiammazione"), color: "#ff3b30" }, { title: "Stress ossidativo", sub: "radicali liberi", at: at(t0, "stress"), color: "#af52de" }]} />
        <Big text="UN TRITTICO PERFETTO… IN PEGGIO." at={at(t0, "trittico")} top={0.84} color={INK} size={70} shadow={false} />
      </Canvas>
    ),
  },
  {
    from: f("Si", 91.73),
    render: (t0) => (
      <Canvas>
        <ViciousLoop steps={[{ text: "+ zucchero", at: at(t0, "zucchero") }, { text: "+ AGEs", at: at(t0, "AGEs") }, { text: "+ infiammazione", at: at(t0, "infiammazione") }, { text: "+ danni", at: at(t0, "danni") }]} />
        <Lead words={lead(t0, "si alimentano a vicenda in un circolo vizioso.")} top={0.05} color={INK} />
      </Canvas>
    ),
  },
  { from: f("È", 100.03), speaker: true, render: (t0) => <Speaker start={t0} punch={["terzetto", "cucina"]} /> },
  {
    from: f("È", 106.73),
    render: (t0) => (
      <Canvas>
        <Lead words={lead(t0, "È la reazione di")} top={0.32} color={INK} />
        <GlitchTitle text="MAILLARD" at={at(t0, "Maillard")} top={0.52} size={200} />
      </Canvas>
    ),
  },
  { from: f("la", 108.71), render: (t0) => <BW src="glic/h_pane.mp4" word="CROSTA DORATA" at={at(t0, "crosta")} lead={lead(t0, "la stessa che crea la")} /> },
  { from: f("o", 112.63), render: (t0) => <BW src="glic/h_bistecca.mp4" word="ALLA GRIGLIA" at={at(t0, "griglia")} lead={lead(t0, "o la doratura della carne")} /> },
  { from: f("In", 115.43), speaker: true, render: (t0) => <Speaker start={t0} punch={["meraviglia"]} /> },
  {
    from: f("nelle", 118.14),
    render: (t0) => (
      <Card bg="red">
        <Lead words={lead(t0, "nelle tue arterie")} top={0.34} />
        <Big text="UN PO' MENO." at={at(t0, "un")} top={0.54} color="#fff" size={180} boom />
      </Card>
    ),
  },
];

const CHUNKS = SCENES.flatMap((sc, i) => {
  if (!sc.speaker) return [];
  const end = SCENES[i + 1]?.from ?? END;
  const ws = W.filter((w) => w.s + 0.01 >= sc.from && w.s + 0.01 < end);
  return ws.length ? chunksOf(ws, [], { yellow: ["presente", "stessa", "sottovalutati", "semplici", "proteine", "sigla", "collagene", "importante", "sola", "terzetto", "cucina", "meraviglia"], red: [] }) : [];
});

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

const GlicYTBody: React.FC = () => (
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
      <Audio src={staticFile("glic/voice_yt.m4a")} volume={0.95} />
    </Sequence>
    {/* dark trap bed in the spirit of the Pulp Podcast reference, ducked under the voice */}
    <Audio src={staticFile("glic/music_yt.m4a")} volume={0.6} />
  </AbsoluteFill>
);

const HOOK_END = sec(f("La", 23.79));
const INTRO = sec(13.5);
const OUTRO = sec(5.59);
const BODY_REST = GLIC_YT_BODY - HOOK_END;
export const GLIC_YT_DURATION = HOOK_END + INTRO + BODY_REST + OUTRO;

const IntroTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const t0 = sec(8.9);
  const k = interpolate(frame, [t0, t0 + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile("glic/intro_bg.mp4")} volume={0.75} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: anton, fontSize: 104, color: "#fff", letterSpacing: "0.01em", opacity: k, transform: `scale(${0.96 + 0.04 * k})`, textShadow: "0 4px 18px rgba(0,0,0,0.5)" }}>GLICAZIONE</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const GlicYT: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Sequence durationInFrames={HOOK_END}>
      <GlicYTBody />
    </Sequence>
    <Sequence from={HOOK_END} durationInFrames={INTRO}>
      <IntroTitle />
    </Sequence>
    <Sequence from={HOOK_END + INTRO} durationInFrames={BODY_REST}>
      <Sequence from={-HOOK_END}>
        <GlicYTBody />
      </Sequence>
    </Sequence>
    <Sequence from={HOOK_END + INTRO + BODY_REST} durationInFrames={OUTRO}>
      <OffthreadVideo src={staticFile("glic/outro.mp4")} />
    </Sequence>
  </AbsoluteFill>
);
