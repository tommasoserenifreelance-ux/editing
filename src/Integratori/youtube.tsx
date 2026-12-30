import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TalkingHead } from "../Nad/scenes";
import { Sfx } from "../Testosterone/primitives";
import { sec } from "../Testosterone/theme";
import { anton, Grain, ref, Vignette } from "../IvTherapy/fx";
import { chunksOf, Kinetic, Word } from "../IvTherapy/kinetic";
import { Big, BrollWord, Card, Chip, Lead, Radial, Stamp } from "../Tiroide/mg";
import words from "./words_yt.json";

/*
 * "Integratori senza esami" — YouTube 16:9 (full talk) in the Glicazione style:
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
const VOICE_END = 118.15;
const END = VOICE_END + 0.3;
const INTEG_YT_BODY = sec(END);

const ANCHOR = "50% 22%";

const Speaker: React.FC<{ start: number; punch?: string[] }> = ({ start, punch = [] }) => (
  <AbsoluteFill>
    <TalkingHead start={start} framing="wide" punch={punch.map((w) => wt(w, start - 0.3) - start)} src="integ/clip_yt.mp4" anchor={ANCHOR} />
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
    <BrollWord shade src={src} word={word} at={at} color={color} />
    {l ? <Lead words={l} top={0.52} strong size={68} /> : null}
  </>
);

const SCENES: Scene[] = [
  // ---- hook
  { from: 0, speaker: true, render: (t0) => <Speaker start={t0} /> },
  { from: f("Quanti", 2.38), render: (t0) => <BW src="integ/h_drawer.mp4" word="INTEGRATORI" at={at(t0, "integratori")} lead={lead(t0, "quanti")} /> },
  { from: f("Tre", 4.83), render: (t0) => <BW src="integ/h_bottles.mp4" word="FLACONI DIVERSI" at={at(t0, "flaconi")} lead={lead(t0, "tre, cinque, dieci")} /> },
  { from: f("Ecco", 7.55), speaker: true, render: (t0) => <Speaker start={t0} punch={["simpatica"]} /> },
  {
    from: f("Comprare", 10.49),
    render: (t0) => (
      <Card bg="red">
        <Lead words={lead(t0, "comprare integratori")} top={0.3} />
        <Radial at={at(t0, "senza")} top={0.52} color="#141416" />
        <Big text="SENZA ESAMI" at={at(t0, "senza")} top={0.52} color="#fff" size={180} dur={10} boom />
      </Card>
    ),
  },
  { from: f("è", 14.56), render: (t0) => <BW src="integ/h_cart.mp4" word="AL BUIO" at={at(t0, "buio")} lead={lead(t0, "è come fare la spesa")} /> },
  { from: f("Prendi", 18.54), speaker: true, render: (t0) => <Speaker start={t0} punch={["davvero"]} /> },
  // ---- body (after the channel intro)
  { from: f("Il", 23.85), speaker: true, render: (t0) => <Speaker start={t0} punch={["automatico"]} /> },
  { from: f("Prendo", 25.99), render: (t0) => <BW src="integ/h_phone.mp4" word="MIRACOLOSO" at={at(t0, "miracoloso")} lead={lead(t0, "un video lo dipingeva come")} /> },
  { from: f("Ne", 29.95), speaker: true, render: (t0) => <Speaker start={t0} /> },
  {
    from: f("Ma", 34.04),
    render: (t0) => (
      <Card>
        <Lead words={lead(t0, "ma senza sapere cosa ti manca davvero")} top={0.24} />
        <Big text="STAI SPARANDO" at={at(t0, "sparando")} top={0.44} color="#fff" size={150} dur={10} />
        <Big text="NEL MUCCHIO" at={at(t0, "mucchio")} top={0.6} size={150} dur={10} boom />
      </Card>
    ),
  },
  { from: f("E", 40.07), render: (t0) => <BW src="integ/h_pay.mp4" word="SPENDI MOLTO" at={at(t0, "spendi")} lead={lead(t0, "ci prendi poco e")} color={ref.red} /> },
  { from: f("Il", 43.96), speaker: true, render: (t0) => <Speaker start={t0} punch={["personalizzazione"]} /> },
  {
    from: f("Prima", 48.15),
    render: (t0) => (
      <Card bg="yellow">
        <Big text="1. MISURI" at={at(t0, "misuri")} top={0.3} color="#141416" size={150} dur={10} boom />
        <Big text="2. INTEGRI" at={at(t0, "integri")} top={0.5} color={ref.red} size={150} dur={10} />
        <Lead words={lead(t0, "solo se necessario")} top={0.68} color="#141416" />
      </Card>
    ),
  },
  { from: f("Fai", 52.07), render: (t0) => <BW src="integ/h_tubes.mp4" word="ESAMI MIRATI" at={at(t0, "esami")} lead={lead(t0, "fai gli")} /> },
  { from: f("e", 55.50), speaker: true, render: (t0) => <Speaker start={t0} punch={["esattamente"]} /> },
  {
    from: f("alla", 58.02),
    render: (t0) => (
      <Card>
        <Lead words={lead(t0, "alla")} top={0.22} />
        <Big text="DOSE CHE SERVE" at={at(t0, "dose")} top={0.34} size={140} dur={10} />
        <Lead words={lead(t0, "per il")} top={0.52} />
        <Big text="TEMPO CHE SERVE" at={at(t0, "tempo")} top={0.64} color="#fff" size={140} dur={10} />
      </Card>
    ),
  },
  {
    from: f("È", 61.36),
    render: (t0) => (
      <Card bg="red">
        <Lead words={lead(t0, "è un")} top={0.2} />
        <Big text="CECCHINO" at={at(t0, "cecchino")} top={0.33} color="#fff" size={170} dur={10} boom />
        <Lead words={lead(t0, "non è una")} top={0.52} />
        <Big text="SVENTAGLIATA" at={at(t0, "sventagliata")} top={0.64} color="#141416" size={140} dur={10} />
        <Stamp text="NO" at={at(t0, "sventagliata") + 6} x={0.86} y={0.78} size={220} />
      </Card>
    ),
  },
  {
    from: f("È", 64.08),
    render: (t0) => (
      <Card>
        <Lead words={lead(t0, "la differenza tra")} top={0.18} />
        <Big text="TAGLIA UNICA" at={at(t0, "taglia")} top={0.34} color="#fff" size={150} dur={10} />
        <Lead words={lead(t0, "e l'abito")} top={0.5} />
        <Big text="SU MISURA" at={at(t0, "misura")} top={0.64} size={170} dur={10} boom />
      </Card>
    ),
  },
  { from: f("Ed", 68.54), render: (t0) => <BW src="integ/h_lab.mp4" word="GALENICA" at={at(t0, "galenica")} lead={lead(t0, "è proprio qui che la")} /> },
  { from: f("rispetto", 71.43), render: (t0) => <BW src="integ/h_shelves.mp4" word="BARATTOLO STANDARD" at={at(t0, "barattolo")} lead={lead(t0, "rispetto al")} color={ref.red} /> },
  { from: f("Una", 75.16), speaker: true, render: (t0) => <Speaker start={t0} punch={["personalizzata"]} /> },
  {
    from: f("senza", 81.85),
    render: (t0) => (
      <Card>
        <Lead words={[{ w: "senza:", at: 0 }]} top={0.18} />
        <Chip text="✕ ECCIPIENTI DANNOSI" at={at(t0, "eccipienti")} x={0.36} y={0.38} rot={-4} bg={ref.red} size={70} />
        <Chip text="✕ CONSERVANTI" at={at(t0, "conservanti")} x={0.62} y={0.56} rot={3} bg={ref.yellow} color="#141416" size={74} />
        <Chip text="✕ COLORANTI" at={at(t0, "coloranti")} x={0.38} y={0.74} rot={-3} size={74} />
      </Card>
    ),
  },
  {
    from: f("in", 85.55),
    render: (t0) => (
      <Card bg="yellow">
        <Lead words={lead(t0, "in un opercolo che può essere anche")} top={0.26} color="#141416" />
        <Big text="VEGANO" at={at(t0, "vegano")} top={0.46} color="#141416" size={200} dur={10} boom />
        <Lead words={lead(t0, "più green di così")} top={0.66} color="#141416" />
      </Card>
    ),
  },
  { from: f("Niente", 90.49), speaker: true, render: (t0) => <Speaker start={t0} punch={["cucita"]} /> },
  { from: f("E", 96.95), speaker: true, render: (t0) => <Speaker start={t0} punch={["rischiosa"]} /> },
  {
    from: f("che", 99.85),
    render: (t0) => (
      <Card>
        <Big text="DI PIÙ" at={at(t0, "di")} top={0.34} size={190} dur={10} />
        <Big text="= MEGLIO" at={at(t0, "sempre")} top={0.54} color="#fff" size={160} dur={10} />
        <Chip text="FALSO" at={at(t0, "meglio")} x={0.5} y={0.76} rot={-5} bg={ref.red} size={110} />
      </Card>
    ),
  },
  { from: f("in", 103.47), render: (t0) => <BW src="integ/h_pills.mp4" word="IN ECCESSO" at={at(t0, "eccesso")} lead={lead(t0, "alcuni micronutrienti", t0 - 1.5)} color={ref.red} /> },
  { from: f("altri", 106.68), speaker: true, render: (t0) => <Speaker start={t0} punch={["problemi"]} /> },
  { from: f("Ecco", 111.19), speaker: true, render: (t0) => <Speaker start={t0} punch={["misurare"]} /> },
  { from: f("seguiti", 113.80), render: (t0) => <BW src="integ/h_doctor.mp4" word="PROFESSIONISTA" at={at(t0, "professionista")} lead={lead(t0, "seguiti da un")} /> },
  {
    from: f("Basta", 115.68),
    render: (t0) => (
      <Card bg="red">
        <Lead words={lead(t0, "basta al")} top={0.3} />
        <Big text="FAI DA TE" at={at(t0, "fai")} top={0.5} color="#fff" size={200} dur={8} boom />
        <Lead words={lead(t0, "dello scaffale")} top={0.7} />
      </Card>
    ),
  },
];

const CHUNKS = SCENES.flatMap((sc, i) => {
  if (!sc.speaker) return [];
  const end = SCENES[i + 1]?.from ?? END;
  const ws = W.filter((w) => w.s + 0.01 >= sc.from && w.s + 0.01 < end);
  return ws.length ? chunksOf(ws, [], { yellow: ["simpatica", "davvero", "automatico", "personalizzazione", "semplice", "esattamente", "personalizzata", "cucita", "rischiosa", "problemi", "misurare"], red: [] }) : [];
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

const IntegYTBody: React.FC = () => (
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
      strong
      chunks={CHUNKS}
      visible={(t) => {
        const i = sceneAt(t);
        return { on: !!SCENES[i].speaker, end: SCENES[i + 1]?.from ?? END };
      }}
    />
    <Sequence durationInFrames={sec(VOICE_END + 0.3)} layout="none">
      <Audio src={staticFile("integ/voice_yt.m4a")} volume={0.95} />
    </Sequence>
    <Audio src={staticFile("integ/music_yt.m4a")} volume={0.6} />
  </AbsoluteFill>
);

const HOOK_END = sec(f("Il", 23.85));
const INTRO = sec(13.5);
const OUTRO = sec(5.59);
const BODY_REST = INTEG_YT_BODY - HOOK_END;
export const INTEG_YT_DURATION = HOOK_END + INTRO + BODY_REST + OUTRO;

const IntroTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const t0 = sec(8.9);
  const k = interpolate(frame, [t0, t0 + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile("integ/intro_bg.mp4")} volume={0.75} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: anton, fontSize: 104, color: "#fff", letterSpacing: "0.01em", opacity: k, transform: `scale(${0.96 + 0.04 * k})`, textShadow: "0 4px 18px rgba(0,0,0,0.5)" }}>INTEGRATORI</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const IntegratoriYT: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Sequence durationInFrames={HOOK_END}>
      <IntegYTBody />
    </Sequence>
    <Sequence from={HOOK_END} durationInFrames={INTRO}>
      <IntroTitle />
    </Sequence>
    <Sequence from={HOOK_END + INTRO} durationInFrames={BODY_REST}>
      <Sequence from={-HOOK_END}>
        <IntegYTBody />
      </Sequence>
    </Sequence>
    <Sequence from={HOOK_END + INTRO + BODY_REST} durationInFrames={OUTRO}>
      <OffthreadVideo src={staticFile("integ/outro.mp4")} />
    </Sequence>
  </AbsoluteFill>
);
