import {
  BRollCue,
  CardCue,
  ExtraCue,
  SentenceReel,
  StickerCue,
} from "../Bonaccorso/SentenceReel";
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
import { Phrase } from "../Bonaccorso/phrases";
import { colors, sans } from "../Bonaccorso/theme";
import { Regain, TargetBars, TwoPaths } from "./Animations";
import { CLIPS, DURATION, phrases, SEGMENTS, wordFrame } from "./script";

export { FPS as DIETA_FPS } from "./script";

// The closing call to action runs 3.5 s past his last word: the blue
// backdrop pushes in from the right like every shot change and covers the
// banner, and the words land one by one in the same captions as the video.
const END_CARD = 88;
export const DIETA_DURATION = DURATION + END_CARD;

const w = (word: string, nth = 0) => wordFrame(0, word, nth);
const broll = (file: string) => `dieta/broll/${file}`;

// Each clip is used once. The doctor wants no shots of women, so the scale
// and salad clips are punched in on the scale and the bowl only; the jogging
// and other clips with people were left out.
const BROLLS: BRollCue[] = [
  // Feet on the scale for "dimagrire lentamente", then fat cells for "il
  // recupero del peso", running into the study.
  {
    src: broll("scale.mp4"),
    from: w("dimagrire"),
    to: w("recupero"),
    crop: { zoom: 1.7, origin: "50% 88%" },
  },
  { src: broll("cells.mp4"), from: w("recupero"), to: w("studio") },
  // A bowl of salad for "cosa mi aiuta a mantenere il risultato".
  {
    src: broll("salad.mp4"),
    from: w("cosa"),
    to: w("nel", 1),
    startFrom: 5.5,
    crop: { zoom: 2.1, origin: "50% 96%" },
  },
];

// The PubMed page of the trial, on "studio clinico … racconta una storia
// diversa".
const CARDS: CardCue[] = [
  {
    src: "dieta/img/study.png",
    crop: { x: 510, y: 1290, w: 1520, h: 470 },
    from: w("studio"),
    to: w("200"),
  },
];

// Each animation starts exactly where the previous shot ends, so the doctor
// never flashes on screen for a few frames in between.
const pathsFrom = w("200");
const barsFrom = w("chi");
const regainFrom = w("entrambi");
const EXTRAS: ExtraCue[] = [
  {
    from: pathsFrom,
    to: barsFrom,
    node: (
      <TwoPaths
        atRapid={w("rapido") - pathsFrom}
        at12={w("12") - pathsFrom}
        atGradual={w("graduale") - pathsFrom}
        at36={w("36") - pathsFrom}
      />
    ),
  },
  {
    from: barsFrom,
    to: w("E"),
    node: (
      <TargetBars at81={w("nell'81%") - barsFrom} at50={w("50%") - barsFrom} />
    ),
  },
  {
    from: regainFrom,
    to: w("Quindi"),
    node: (
      <Regain
        atSimilar={w("simile") - regainFrom}
        at70={w("70%") - regainFrom}
      />
    ),
  },
];

const STICKERS: StickerCue[] = [
  { chars: ["🤔"], delays: [w("domanda")], to: w("ma", 1) },
  { chars: ["🏁"], delays: [w("termine")], to: w("cosa") },
];

// Sound effects on each beat of the animations, matched to what he says.
const pop = (at: number, volume = 0.8) => ({ at, file: "pop", volume });
const tick = (at: number) => ({ at, file: "tick", volume: 0.55 });
const SOUNDS = [
  pop(pathsFrom + 2, 0.6),
  tick(w("rapido")),
  pop(w("12") - 4),
  tick(w("graduale")),
  pop(w("36") - 4),
  pop(w("nell'81%") - 4),
  pop(w("50%") - 4),
  tick(w("simile")),
  { at: w("70%"), file: "ding", volume: 0.4 },
];

const words = (text: string, from: number, step: number) =>
  text.split(" ").map((t, i) => ({ text: t, from: from + i * step }));
const CTA: Phrase = {
  from: 0,
  to: END_CARD + 4,
  lines: [
    { style: "s", words: words("Scrivi", 6, 0) },
    { style: "b", words: words("PERCORSO", 12, 0) },
    { style: "s", words: words("nei commenti e ti mando", 22, 4) },
    { style: "b", words: words("il mio protocollo", 42, 5) },
  ],
};

const EndSlide: React.FC = () => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, 6], [1080, 0], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ transform: `translateX(${x}px)` }}>
      <Backdrop>
        <Captions
          phrases={[CTA]}
          zones={[{ from: 0, to: END_CARD + 4, top: 700 }]}
        />
      </Backdrop>
    </AbsoluteFill>
  );
};

// A fixed call to action at the top for the whole video, above the face and
// inside the Instagram safe zone (below the top 250 px the Reels header covers). The animations shrink a little and move down
// to make room for it.
const Banner: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: 270 }}>
    <div
      style={{
        background: colors.navy,
        color: colors.white,
        fontFamily: sans,
        fontWeight: 700,
        textAlign: "center",
        padding: "14px 36px 18px",
        borderRadius: 28,
        boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
      }}
    >
      <div style={{ fontSize: 46, lineHeight: 1.25 }}>
        Scrivi{" "}
        <span
          style={{
            background: colors.blue,
            borderRadius: 14,
            padding: "0 16px",
            fontWeight: 800,
            fontSize: 62,
          }}
        >
          PERCORSO
        </span>
      </div>
      <div style={{ fontSize: 31, lineHeight: 1.3, marginTop: 6 }}>
        nei commenti e ti mando il mio protocollo
      </div>
    </div>
  </AbsoluteFill>
);

export const Dieta: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <SentenceReel
      source="dieta/doctor/take.mp4"
      segments={SEGMENTS}
      clips={CLIPS}
      phrases={phrases}
      brolls={BROLLS}
      stickers={STICKERS}
      cards={CARDS}
      extras={EXTRAS}
      sounds={SOUNDS}
      zoom={[1, 1]}
      drift={0}
      slideFrames={6}
      extrasTransform="translateY(330px) scale(0.72)"
    />
    <Banner />
    <Sequence from={DURATION - 4}>
      <EndSlide />
      <Html5Audio src={staticFile("sfx/whoosh.wav")} volume={0.6} />
      <Sequence from={12}>
        <Html5Audio src={staticFile("sfx/pop.wav")} volume={0.7} />
      </Sequence>
    </Sequence>
  </AbsoluteFill>
);
