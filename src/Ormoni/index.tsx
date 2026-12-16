import {
  AbsoluteFill,
  Easing,
  Html5Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { useIn } from "../Bonaccorso/Motion";
import VO from "./vo.json";
import { Captions } from "../Bonaccorso/Captions";
import { Line, LineStyle, Phrase } from "../Bonaccorso/phrases";
import { colors } from "../Bonaccorso/theme";
import {
  BedroomBG,
  BloodBG,
  DashBG,
  GoldBG,
  NeuronBG,
  PoolBG,
  ScanBG,
  WallBG,
} from "./Backgrounds";
import {
  Balance,
  Body,
  Brain,
  Cell,
  Clock,
  Gauge,
  KeyLock,
  Pool,
  Thermostat,
} from "./Visuals";

// "Come funzionano davvero i tuoi ormoni?" for Dr. Michele Bonaccorso: a fully
// animated explainer with no voice. Each scene is a full-screen drawing on
// the blue backdrop with its text landing word by word on top, at reading pace;
// scenes push in from the right like every shot change in his videos.

export const ORMONI_FPS = 25;
const SLIDE = 6;
// The drawings fill the frame with their centre at y CENTER; the text sits
// on top of them from y TEXT_TOP, inside the Instagram safe zone.
const CENTER = 1130;
const TEXT_TOP = 280;

type Cue = (word: string, nth?: number) => number;
type Sound = { at: number; file: string; volume: number };
type Scene = {
  lines: string[];
  // How much the drawing (made for y 280-1040) is blown up to fill the frame.
  zoom: number;
  // Where the drawing's centre lands (default CENTER).
  center?: number;
  // The full-bleed world the drawing lives in.
  bg: (at: Cue) => React.ReactNode;
  visual: (at: Cue) => React.ReactNode;
  sounds?: (at: Cue) => Sound[];
};

const pop = (at: number, volume = 0.7): Sound => ({ at, file: "pop", volume });
const tick = (at: number, volume = 0.5): Sound => ({ at, file: "tick", volume });
const ding = (at: number, volume = 0.45): Sound => ({ at, file: "ding", volume });

const SCENES: Scene[] = [
  {
    lines: ["s:Come funzionano", "b:davvero", "i:i tuoi ormoni?"],
    zoom: 2.0,
    bg: () => <ScanBG />,
    visual: () => <Body count={30} />,
    sounds: (at) => [pop(at("ormoni?"))],
  },
  {
    lines: ["s:In questo momento nel tuo sangue", "s:ne circolano più di", "n:50"],
    zoom: 2.0,
    bg: () => <ScanBG />,
    visual: (at) => (
      <Body countFrom={6} countTo={60} countAt={at("circolano")} />
    ),
    sounds: (at) => [pop(at("50"), 0.8)],
  },
  {
    lines: ["s:Ognuno è una", "c:chiave", "s:che cerca la sua", "i:serratura"],
    zoom: 1.04,
    bg: () => <BloodBG />,
    visual: (at) => <KeyLock fitAt={Math.max(at("serratura"), 52)} />,
    sounds: (at) => {
      const fit = Math.max(at("serratura"), 52);
      return [tick(fit - 44), tick(fit - 22), ding(fit)];
    },
  },
  {
    lines: ["s:E ne basta", "b:pochissimo:", "s:si misurano in", "i:miliardesimi di grammo"],
    zoom: 1.6,
    bg: () => <PoolBG />,
    visual: (at) => <Pool dropAt={at("pochissimo:")} bare />,
    sounds: (at) => [pop(at("pochissimo:"), 0.5)],
  },
  {
    lines: ["s:A dirigere tutto è", "x:l'ipofisi,", "s:una ghiandola grande come un pisello", "s:alla base del cervello"],
    zoom: 1.6,
    bg: () => <NeuronBG />,
    visual: (at) => <Brain peaAt={at("l'ipofisi")} sendAt={at("ghiandola")} />,
    sounds: (at) => [pop(at("l'ipofisi"))],
  },
  {
    lines: ["s:Quando i livelli sono giusti, si ferma:", "s:proprio come un", "c:termostato"],
    zoom: 2.0,
    bg: () => <WallBG />,
    visual: (at) => <Thermostat setAt={at("termostato")} />,
    sounds: (at) => [tick(at("termostato") - 12), tick(at("termostato") - 4), ding(at("termostato") + 6, 0.35)],
  },
  {
    lines: ["x:Il cortisolo", "s:ti sveglia al mattino e ti aiuta", "s:a reggere lo", "b:stress"],
    zoom: 1.55,
    center: 966,
    bg: () => <BedroomBG />,
    visual: (at) => <Clock ringAt={at("sveglia")} />,
    sounds: (at) => [tick(at("sveglia")), tick(at("sveglia") + 4), tick(at("sveglia") + 8), tick(at("sveglia") + 12)],
  },
  {
    lines: ["s:Ma se resta alto troppo a lungo,", "b:aumentano la fame", "s:e il grasso sulla", "c:pancia"],
    zoom: 1.55,
    center: 966,
    bg: (at) => <StressRoom at={at("alto")} />,
    visual: (at) => <Clock ringAt={at("alto")} stress />,
    sounds: (at) => [pop(at("fame")), pop(at("pancia"))],
  },
  {
    lines: ["x:La tiroide", "s:è il tuo", "c:acceleratore"],
    zoom: 1.55,
    bg: () => <DashBG />,
    visual: (at) => <Gauge from={0.2} to={0.85} moveAt={at("acceleratore") - 6} />,
    sounds: (at) => [{ at: at("acceleratore") - 6, file: "whoosh", volume: 0.4 }],
  },
  {
    lines: ["s:Se rallenta, arrivano", "b:stanchezza,", "s:freddo e un metabolismo", "c:lento"],
    zoom: 1.55,
    bg: () => <DashBG />,
    visual: (at) => <Gauge from={0.85} to={0.15} moveAt={at("rallenta")} slow />,
    sounds: (at) => [pop(at("stanchezza"), 0.5)],
  },
  {
    lines: ["x:L'insulina", "s:apre le porte delle cellule", "s:allo", "c:zucchero"],
    zoom: 1.6,
    bg: () => <BloodBG />,
    visual: (at) => <Cell doorAt={at("apre")} open />,
    sounds: (at) => [pop(at("apre")), tick(at("apre") + 14), tick(at("apre") + 26), tick(at("apre") + 38)],
  },
  {
    lines: ["s:Ma se le cellule non rispondono,", "s:lo zucchero resta nel", "b:sangue"],
    zoom: 1.6,
    bg: () => <BloodBG />,
    visual: (at) => <Cell doorAt={at("rispondono")} open={false} />,
    sounds: (at) => [tick(at("rispondono") + 10), tick(at("rispondono") + 22)],
  },
  {
    lines: ["x:La leptina", "s:dice al cervello", "b:sono sazio,", "x:la grelina", "c:ho fame"],
    zoom: 1.25,
    bg: () => <GoldBG />,
    visual: (at) => (
      <Balance
        left="Leptina"
        right="Grelina"
        leftAt={at("leptina")}
        rightAt={at("grelina")}
        tilts={[
          [at("sazio") - 4, 0],
          [at("sazio") + 8, -1],
          [at("fame") - 4, -1],
          [at("fame") + 8, 1],
        ]}
      />
    ),
    sounds: (at) => [pop(at("sazio"), 0.5), pop(at("fame"), 0.5)],
  },
  {
    lines: ["s:Testosterone ed estrogeni", "s:costruiscono", "b:muscoli e ossa", "i:negli uomini e nelle donne"],
    zoom: 1.25,
    bg: () => <GoldBG />,
    visual: (at) => (
      <Balance
        left="Testosterone"
        right="Estrogeni"
        leftAt={at("Testosterone")}
        rightAt={at("estrogeni")}
        tilts={[
          [0, 0.4],
          [at("muscoli"), 0],
        ]}
      />
    ),
    sounds: (at) => [pop(at("muscoli"), 0.5)],
  },
  {
    lines: ["s:Quindi, se ti senti stanco, affamato o nervoso,", "s:non è solo una questione di", "x:forza di volontà:", "b:sono i tuoi ormoni"],
    zoom: 2.0,
    bg: () => <ScanBG />,
    visual: (at) => <Body count={40} litAt={at("ormoni")} />,
    sounds: (at) => [pop(at("forza")), ding(at("ormoni"), 0.4)],
  },
  {
    lines: ["s:È così che funziona", "b:tutto il tuo corpo"],
    zoom: 2.0,
    bg: () => <ScanBG />,
    visual: (at) => <Body count={60} litAt={at("tutto")} />,
    sounds: (at) => [ding(at("tutto"), 0.35)],
  },
  // Call to action: the keyword the doctor's comment automation answers.
  {
    lines: ["s:Scrivi", "c:ORMONI", "s:nei commenti e ti mando", "b:la guida completa", "i:a tutti gli ormoni"],
    zoom: 2.0,
    bg: () => <ScanBG />,
    visual: () => <Body count={60} litAt={0} />,
    sounds: (at) => [pop(at("ORMONI"), 0.8), pop(at("guida"), 0.6)],
  },
];

// Word timings and scene lengths, laid end to end with a slide between.
// Each word lands when the voice over says it (Whisper timings in vo.json,
// one per word of the script, in order). A scene starts just before its first
// word and runs until the next one pushes in.
const VO_DELAY = 8;
const SPOKEN = VO.words.map((t) => Math.round(t * ORMONI_FPS) + VO_DELAY);
const firstWord = SCENES.map((_, i) =>
  SCENES.slice(0, i).reduce(
    (n, sc) => n + sc.lines.join(" ").split(" ").length,
    0,
  ),
);
const sceneStart = firstWord.map((w, i) =>
  i === 0 ? 0 : SPOKEN[w] - SLIDE - 4,
);
export const ORMONI_DURATION =
  Math.round(VO.end * ORMONI_FPS) + VO_DELAY + 40;
// TikTok cut: no comment automation there, so it ends before the call to
// action, holding the last scene a moment after the voice stops.
const CTA_SPOKEN = SPOKEN[firstWord[SCENES.length - 1]];
const VO_TT_END = CTA_SPOKEN - 4;
export const ORMONI_TIKTOK_DURATION = VO_TT_END + 30;

const built = SCENES.map((scene, i) => {
  const from = sceneStart[i];
  const length =
    (i < SCENES.length - 1 ? sceneStart[i + 1] : ORMONI_DURATION) - from;
  let k = firstWord[i];
  const lines: Line[] = scene.lines.map((spec) => {
    const [style, text] = spec.split(/:(.*)/s);
    return {
      style: style as LineStyle,
      words: text.split(" ").map((t) => ({ text: t, from: SPOKEN[k++] - from })),
    };
  });
  const words = lines.flatMap((l) => l.words);
  const at: Cue = (word, nth = 0) => {
    const bare = (t: string) => t.replace(/[,.:;?!]/g, "");
    const found = words.filter((w) => bare(w.text) === bare(word))[nth];
    if (!found) throw new Error(`Scene ${i + 1}: no word "${word}"`);
    return found.from;
  };
  const phrase: Phrase = { from: 0, to: length + SLIDE, lines };
  return { scene, at, from, length, phrase };
});

const StressRoom: React.FC<{ at: number }> = ({ at }) => (
  <BedroomBG red={useIn(at, 30)} />
);

// The scene's drawing, blown up to fill the frame, with a slow push-in.
const Drawing: React.FC<{
  zoom: number;
  center: number;
  children: React.ReactNode;
}> = ({ zoom, center, children }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        transform: `translateY(${center - zoom * 660}px) scale(${zoom})`,
        transformOrigin: "50% 0",
      }}
    >
      <AbsoluteFill style={{ transform: `scale(${1 + frame * 0.0004})` }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Slide: React.FC<{ first: boolean; children: React.ReactNode }> = ({
  first,
  children,
}) => {
  const frame = useCurrentFrame();
  const x = first
    ? 0
    : interpolate(frame, [0, SLIDE], [1080, 0], {
        easing: Easing.inOut(Easing.cubic),
        extrapolateRight: "clamp",
      });
  return (
    <AbsoluteFill style={{ transform: `translateX(${x}px)` }}>
      {children}
    </AbsoluteFill>
  );
};

const OrmoniCut: React.FC<{ tiktok: boolean }> = ({ tiktok }) => {
  const total = tiktok ? ORMONI_TIKTOK_DURATION : ORMONI_DURATION;
  const shown = tiktok ? built.slice(0, -1) : built;
  return (
  <AbsoluteFill style={{ background: colors.navy }}>
    {shown.map(({ scene, at, from, length: full, phrase: fullPhrase }, i) => {
      const length = i === shown.length - 1 ? total - from : full;
      const phrase = { ...fullPhrase, to: length + SLIDE };
      return (
      <Sequence key={i} from={from} durationInFrames={length + SLIDE}>
        <Slide first={i === 0}>
          {scene.bg(at)}
          <Drawing zoom={scene.zoom} center={scene.center ?? CENTER}>
            {scene.visual(at)}
          </Drawing>
          <AbsoluteFill
            style={{
              background: `linear-gradient(${colors.navy}d0 0%, ${colors.navy}80 30%, transparent 45%)`,
            }}
          />
          <Captions
            phrases={[phrase]}
            zones={[{ from: 0, to: length + SLIDE, top: TEXT_TOP }]}
          />
        </Slide>
        {i > 0 && (
          <Html5Audio src={staticFile("sfx/whoosh.wav")} volume={0.18} />
        )}
        {(scene.sounds?.(at) ?? []).map((s, k) => (
          <Sequence key={k} from={s.at} durationInFrames={50} layout="none">
            <Html5Audio src={staticFile(`sfx/${s.file}.wav`)} volume={s.volume * 0.6} />
          </Sequence>
        ))}
      </Sequence>
      );
    })}
    <Sequence
      from={VO_DELAY}
      durationInFrames={tiktok ? VO_TT_END - VO_DELAY : undefined}
      layout="none"
    >
      <Html5Audio src={staticFile("ormoni/voiceover.mp3")} volume={1} />
    </Sequence>
    <Html5Audio
      src={staticFile("ormoni/music.mp3")}
      volume={(f) =>
        interpolate(f, [0, 10, total - 40, total], [0, 0.22, 0.22, 0], {
          extrapolateRight: "clamp",
        })
      }
    />
  </AbsoluteFill>
  );
};

export const Ormoni: React.FC = () => <OrmoniCut tiktok={false} />;
export const OrmoniTikTok: React.FC = () => <OrmoniCut tiktok />;
