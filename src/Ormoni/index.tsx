import {
  AbsoluteFill,
  Easing,
  Html5Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Backdrop } from "../Bonaccorso/Motion";
import { Captions } from "../Bonaccorso/Captions";
import { Line, LineStyle, Phrase } from "../Bonaccorso/phrases";
import { colors } from "../Bonaccorso/theme";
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
// animated explainer with no voice. Each scene is a drawing on the blue
// backdrop with its text landing word by word below it, at reading pace;
// scenes push in from the right like every shot change in his videos.

export const ORMONI_FPS = 25;
const SLIDE = 6;
// Frames before the first word, between words, and after the last one.
const LEAD = 10;
const STEP = 7;
const HOLD = 34;

type Cue = (word: string, nth?: number) => number;
type Sound = { at: number; file: string; volume: number };
type Scene = {
  lines: string[];
  // Shortest the scene may be, when its drawing needs time to play out.
  min?: number;
  visual: (at: Cue) => React.ReactNode;
  sounds?: (at: Cue) => Sound[];
};

const pop = (at: number, volume = 0.7): Sound => ({ at, file: "pop", volume });
const tick = (at: number, volume = 0.5): Sound => ({ at, file: "tick", volume });
const ding = (at: number, volume = 0.45): Sound => ({ at, file: "ding", volume });

const SCENES: Scene[] = [
  {
    lines: ["s:Come funzionano", "b:davvero", "i:i tuoi ormoni?"],
    visual: () => <Body count={30} />,
    sounds: (at) => [pop(at("ormoni?"))],
  },
  {
    lines: ["s:Nel tuo sangue ne circolano più di", "n:50"],
    visual: (at) => (
      <Body countFrom={6} countTo={60} countAt={at("circolano")} />
    ),
    sounds: (at) => [pop(at("50"), 0.8)],
  },
  {
    lines: ["s:Ognuno è una", "c:chiave", "s:che cerca la sua", "i:serratura"],
    min: 120,
    visual: (at) => <KeyLock fitAt={Math.max(at("serratura"), 70)} />,
    sounds: (at) => {
      const fit = Math.max(at("serratura"), 70);
      return [tick(fit - 44), tick(fit - 22), ding(fit)];
    },
  },
  {
    lines: ["s:E ne basta", "b:pochissimo:", "s:si misurano in", "i:miliardesimi di grammo"],
    visual: (at) => <Pool dropAt={at("pochissimo:")} />,
    sounds: (at) => [pop(at("pochissimo:"), 0.5)],
  },
  {
    lines: ["s:A dirigere tutto c'è", "x:l'ipofisi", "s:una ghiandola grande come un pisello"],
    visual: (at) => <Brain peaAt={at("l'ipofisi")} sendAt={at("ghiandola")} />,
    sounds: (at) => [pop(at("l'ipofisi"))],
  },
  {
    lines: ["s:Quando i livelli sono giusti si ferma", "s:come un", "c:termostato"],
    visual: (at) => <Thermostat setAt={at("termostato")} />,
    sounds: (at) => [tick(at("termostato") - 12), tick(at("termostato") - 4), ding(at("termostato") + 6, 0.35)],
  },
  {
    lines: ["x:Il cortisolo", "s:ti sveglia e ti aiuta a reggere lo", "b:stress"],
    visual: (at) => <Clock ringAt={at("sveglia")} />,
    sounds: (at) => [tick(at("sveglia")), tick(at("sveglia") + 4), tick(at("sveglia") + 8), tick(at("sveglia") + 12)],
  },
  {
    lines: ["s:Ma se resta alto troppo a lungo", "b:più fame", "s:e più grasso sulla", "c:pancia"],
    visual: (at) => <Clock ringAt={at("alto")} stress />,
    sounds: (at) => [pop(at("fame")), pop(at("pancia"))],
  },
  {
    lines: ["x:La tiroide", "s:è il tuo", "c:acceleratore"],
    visual: (at) => <Gauge from={0.2} to={0.85} moveAt={at("acceleratore") - 6} />,
    sounds: (at) => [{ at: at("acceleratore") - 6, file: "whoosh", volume: 0.4 }],
  },
  {
    lines: ["s:Se rallenta", "b:stanchezza", "s:freddo e metabolismo", "c:lento"],
    visual: (at) => <Gauge from={0.85} to={0.15} moveAt={at("rallenta")} slow />,
    sounds: (at) => [pop(at("stanchezza"), 0.5)],
  },
  {
    lines: ["x:L'insulina", "s:apre le cellule allo", "c:zucchero"],
    min: 110,
    visual: (at) => <Cell doorAt={at("apre")} open />,
    sounds: (at) => [pop(at("apre")), tick(at("apre") + 14), tick(at("apre") + 26), tick(at("apre") + 38)],
  },
  {
    lines: ["s:Se le cellule non rispondono", "s:lo zucchero resta nel", "b:sangue"],
    visual: (at) => <Cell doorAt={at("rispondono")} open={false} />,
    sounds: (at) => [tick(at("rispondono") + 10), tick(at("rispondono") + 22)],
  },
  {
    lines: ["x:La leptina", "s:ti dice che sei", "b:sazio", "x:la grelina", "c:che hai fame"],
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
    lines: ["s:Testosterone ed estrogeni costruiscono", "b:muscoli e ossa", "i:in uomini e donne"],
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
    lines: ["s:Quindi se ti dicono che sei", "x:ormonale", "s:rispondi", "c:sì"],
    visual: (at) => <Body count={40} bubbleAt={at("ormonale")} />,
    sounds: (at) => [pop(at("ormonale")), ding(at("sì"), 0.4)],
  },
  {
    lines: ["s:È così che funziona", "b:tutto il tuo corpo"],
    min: 90,
    visual: (at) => <Body count={60} litAt={at("tutto")} />,
    sounds: (at) => [ding(at("tutto"), 0.35)],
  },
];

// Word timings and scene lengths, laid end to end with a slide between.
const built = (() => {
  let start = 0;
  return SCENES.map((scene, i) => {
    const offset = i === 0 ? 0 : SLIDE;
    let k = 0;
    const lines: Line[] = scene.lines.map((spec) => {
      const [style, text] = spec.split(/:(.*)/s);
      return {
        style: style as LineStyle,
        words: text.split(" ").map((t) => ({
          text: t,
          from: offset + LEAD + k++ * STEP,
        })),
      };
    });
    const words = lines.flatMap((l) => l.words);
    const at: Cue = (word, nth = 0) => {
      const found = words.filter((w) => w.text === word)[nth];
      if (!found) throw new Error(`Scene ${i + 1}: no word "${word}"`);
      return found.from;
    };
    const length = Math.max(
      scene.min ?? 0,
      offset + LEAD + (words.length - 1) * STEP + HOLD,
    );
    const from = i === 0 ? 0 : start - SLIDE;
    start = from + length;
    const phrase: Phrase = { from: 0, to: length + SLIDE, lines };
    return { scene, at, from, length, phrase };
  });
})();

export const ORMONI_DURATION = built[built.length - 1].from + built[built.length - 1].length;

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

export const Ormoni: React.FC = () => (
  <AbsoluteFill style={{ background: colors.navy }}>
    {built.map(({ scene, at, from, length, phrase }, i) => (
      <Sequence key={i} from={from} durationInFrames={length + SLIDE}>
        <Slide first={i === 0}>
          <Backdrop>{scene.visual(at)}</Backdrop>
          <Captions
            phrases={[phrase]}
            zones={[{ from: 0, to: length + SLIDE, top: 1120 }]}
          />
        </Slide>
        {i > 0 && (
          <Html5Audio src={staticFile("sfx/whoosh.wav")} volume={0.3} />
        )}
        {(scene.sounds?.(at) ?? []).map((s, k) => (
          <Sequence key={k} from={s.at} durationInFrames={50} layout="none">
            <Html5Audio src={staticFile(`sfx/${s.file}.wav`)} volume={s.volume} />
          </Sequence>
        ))}
      </Sequence>
    ))}
    <Html5Audio
      src={staticFile("ormoni/music.mp3")}
      volume={(f) =>
        interpolate(f, [0, 10, ORMONI_DURATION - 40, ORMONI_DURATION], [0, 0.5, 0.5, 0], {
          extrapolateRight: "clamp",
        })
      }
    />
  </AbsoluteFill>
);
