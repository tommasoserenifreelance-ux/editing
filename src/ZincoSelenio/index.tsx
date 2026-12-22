import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TalkingHead } from "../Nad/scenes";
import { Sfx } from "../Testosterone/primitives";
import { FPS, sec } from "../Testosterone/theme";
import { ColorBars, Grain, ref, Room, Vignette } from "../IvTherapy/fx";
import { chunksOf, Kinetic, Word } from "../IvTherapy/kinetic";
import { Big, BrollWord, Card, Chip, Lead, Radial, Stripes } from "../Tiroide/mg";
import { ElementTile, SE, ZN } from "./tile";
import words from "./words_ig.json";

/*
 * "Zinco e selenio" — vertical IG reel (~50 s) in the classic LongevaMed style:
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
const VOICE_END = 48.7;
const END = VOICE_END + 1.7;
export const ZS_FPS = FPS;
export const ZS_IG_DURATION = sec(END);

const ANCHOR = "50% 12%";

const Speaker: React.FC<{ start: number; punch?: string[] }> = ({ start, punch = [] }) => (
  <AbsoluteFill>
    <TalkingHead start={start} framing="wide" punch={punch.map((w) => wt(w, start - 0.3) - start)} src="zs/clip_ig.mp4" anchor={ANCHOR} />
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
  { from: 0, speaker: true, render: (t0) => <Speaker start={t0} punch={["infinitesimali"]} /> },
  {
    from: f("E", 6.57),
    render: (t0) => (
      <Card bg="red">
        <Lead words={lead(t0, "e sono lo")} top={0.27} />
        <Radial at={at(t0, "zinco")} top={0.47} color="#141416" />
        <Big text="ZINCO" at={at(t0, "zinco")} top={0.44} color="#fff" size={150} dur={14} boom />
        <Big text="& SELENIO" at={at(t0, "il")} top={0.56} color="#141416" size={120} dur={14} />
        <ElementTile {...ZN} at={at(t0, "zinco") + 12} x={0.32} y={0.76} w={250} rot={-6} />
        <ElementTile {...SE} at={at(t0, "selenio") + 6} x={0.68} y={0.76} w={250} rot={5} />
      </Card>
    ),
  },
  {
    from: f("pochissimo,", 8.75),
    render: (t0) => (
      <Card>
        <Lead words={[{ w: "ne", at: 0 }, { w: "serve", at: 0 }]} top={0.24} />
        <Big text="POCHISSIMO" at={at(t0, "pochissimo")} top={0.33} size={124} />
        <Lead words={lead(t0, "ma quel pochissimo", 9.78)} top={0.47} />
        <Stripes at={at(t0, "non") - 4} top={0.62} />
        <Big text={"NON È\nNEGOZIABILE"} at={at(t0, "non")} top={0.62} color="#fff" size={112} boom />
      </Card>
    ),
  },
  {
    from: f("Lo", 11.97),
    speaker: true,
    render: (t0) => (
      <>
        <Speaker start={t0} punch={["pilastro"]} />
        <ElementTile {...ZN} at={at(t0, "zinco")} x={0.85} y={0.12} w={200} rot={7} />
      </>
    ),
  },
  {
    from: f("rende", 16.19),
    render: (t0) => <BrollWord shade src="zs/v_cell.mp4" word="INFEZIONI" at={at(t0, "infezioni")} lead={lead(t0, "rende più vulnerabile alle")} color={ref.red} />,
  },
  {
    from: f("Partecipa", 18.56),
    render: (t0) => (
      <Card bg="yellow">
        <Lead words={lead(t0, "partecipa a salute di")} top={0.2} color="#141416" />
        <Chip text="PELLE" at={at(t0, "pelle")} x={0.36} y={0.38} rot={-5} />
        <Chip text="CAPELLI" at={at(t0, "capelli")} x={0.62} y={0.52} rot={4} bg={ref.red} />
        <Chip text="UNGHIE" at={at(t0, "unghie")} x={0.4} y={0.66} rot={-3} />
      </Card>
    ),
  },
  { from: f("Lo", 21.54), render: (t0) => <BrollWord shade src="zs/v_steak.mp4" word="CARNE" at={at(t0, "carne")} lead={lead(t0, "lo trovi soprattutto in")} /> },
  { from: f("frutti", 23.37), render: (t0) => <BrollWord shade src="zs/v_salmon.mp4" word={"FRUTTI\nDI MARE"} at={at(t0, "frutti")} /> },
  {
    from: f("Il", 24.31),
    speaker: true,
    render: (t0) => (
      <>
        <Speaker start={t0} punch={["coppia"]} />
        <ElementTile {...SE} at={at(t0, "selenio")} x={0.85} y={0.12} w={200} rot={7} />
      </>
    ),
  },
  { from: f("con", 26.36), render: (t0) => <BrollWord shade src="zs/v_antiox.mp4" word={"ANTIOSSIDANTE\nFONDAMENTALE"} at={at(t0, "antiossidante")} lead={lead(t0, "con un sistema")} /> },
  { from: f("Un", 29.0), speaker: true, render: (t0) => <Speaker start={t0} punch={["cruciale"]} /> },
  { from: f("la", 30.57), render: (t0) => <BrollWord shade src="zs/v_thyroid.mp4" word="TIROIDE" at={at(t0, "tiroide")} lead={lead(t0, "la")} boom /> },
  {
    from: f("Attenzione", 31.27),
    render: (t0) => (
      <Card bg="red">
        <Lead words={lead(t0, "attenzione però:")} top={0.26} />
        <Big text="DI PIÙ" at={at(t0, "più")} top={0.4} color="#141416" size={150} />
        <Stripes at={at(t0, "pericoloso") - 4} top={0.56} />
        <Big text="È PERICOLOSO" at={at(t0, "pericoloso")} top={0.56} color="#fff" size={104} boom />
      </Card>
    ),
  },
  { from: f("Il", 34.25), speaker: true, render: (t0) => <Speaker start={t0} punch={["stretta"]} /> },
  {
    from: f("Bastano", 37.32),
    render: (t0) => (
      <Card>
        <Lead words={lead(t0, "bastano")} top={0.26} />
        <Big text={"POCHE\nNOCI"} at={at(t0, "poche")} top={0.4} size={150} />
        <Lead words={lead(t0, "per coprire il")} top={0.6} />
        <Chip text="FABBISOGNO GIORNALIERO" at={at(t0, "fabbisogno")} x={0.5} y={0.71} rot={-3} bg={ref.yellow} color="#141416" size={58} />
      </Card>
    ),
  },
  {
    from: f("Esagerare", 41.60),
    render: (t0) => <BrollWord shade src="zs/v_pills.mp4" word="PUÒ FAR MALE" at={at(t0, "male")} lead={lead(t0, "esagerare con gli integratori senza avere reale necessità")} leadTop={0.53} color={ref.red} />,
  },
  { from: f("È", 45.39), speaker: true, render: (t0) => <Speaker start={t0} punch={["misura"]} /> },
  { from: VOICE_END + 0.05, bars: true, render: () => <EndCard /> },
];

const CHUNKS = SCENES.flatMap((sc, i) => {
  if (!sc.speaker) return [];
  const end = SCENES[i + 1]?.from ?? END;
  const ws = W.filter((w) => w.s + 0.1 >= sc.from && w.s + 0.01 < end);
  return ws.length ? chunksOf(ws, [], { yellow: ["infinitesimali", "sentire", "pilastro", "immunitario", "selenio", "cruciale", "stretta", "giornaliero"], red: [] }) : [];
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

export const ZincoSelenioIG: React.FC = () => (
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
      <Audio src={staticFile("zs/voice_ig.m4a")} volume={0.95} />
    </Sequence>
    <Audio src={staticFile("zs/music_ig.m4a")} volume={0.6} />
  </AbsoluteFill>
);
