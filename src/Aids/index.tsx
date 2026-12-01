import {
  AbsoluteFill,
  continueRender,
  delayRender,
  Easing,
  Freeze,
  Html5Audio,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { sans } from "../Bonaccorso/theme";
import words from "./words.json";

// World AIDS Day: the doctor introduces the HIV self-test, the nurses show how
// it is done. Edited in the style of the "aghi" reference reel: hard jump
// cuts, punch-ins on the hands, short uppercase captions with lime keywords,
// black-and-white freeze frames with speed lines that name each step.

export const AIDS_FPS = 25;
const FPS = AIDS_FPS;

const LIME = "#D7E31C";
const RED = "#FF3B2F";
const condensed = "Anton";

const fontHandle = delayRender("Loading Anton");
new FontFace(
  condensed,
  `url(${staticFile("fonts/anton-latin-400-normal.woff2")})`,
)
  .load()
  .then((f) => {
    document.fonts.add(f);
    continueRender(fontHandle);
  });

type Punch = { at: number; scale: number; x: number; y: number };
type Seg = {
  src: string;
  s: number;
  e: number;
  // Where the picture starts in the take when it differs from the sound.
  v?: number;
  punches?: Punch[];
  freeze?: { word: number; n: number; label: string };
  captions: string;
};

const T1 = "aids/doctor/take1.mp4";
const T2 = "aids/doctor/take2.mp4";

// Captions: "|" separates what is on screen at once, *word* is lime, !word!
// red, and word^2 stands for two words of the transcript.
const SEGS: Seg[] = [
  {
    src: T1,
    s: 0.3,
    e: 4.95,
    captions: "OGGI | PRIMO DICEMBRE^2 | GIORNATA MONDIALE | CONTRO *L'AIDS^2*",
  },
  {
    src: T1,
    s: 5.35,
    e: 12.3,
    punches: [{ at: 3.6, scale: 1.25, x: 50, y: 30 }],
    captions:
      "OLTRE AL TEST | PER !L'HIV^2! | CHE POTETE FARE | IN *OSPEDALE* | CHE È UN TEST | COMUNQUE *ANONIMO*",
  },
  {
    src: T1,
    s: 12.55,
    e: 17.7,
    captions:
      "POTETE FARE ANCHE | UN TEST | ACQUISTANDO UN *KIT* | IN TUTTE | LE *FARMACIE*",
  },
  {
    src: T1,
    s: 18.7,
    e: 22.7,
    captions: "E ORA | GLI ALTRI INFERMIERI | VI SPIEGANO | *COME SI FA*",
  },
  {
    src: T1,
    s: 23.8,
    e: 28.3,
    punches: [{ at: 1.85, scale: 1.45, x: 50, y: 55 }],
    captions:
      "È UN TEST | MOLTO *SEMPLICE* | HA UNA DURATA | *BREVE* | E IL RISULTATO | È *IMMEDIATO*",
  },
  {
    src: T1,
    s: 30.0,
    e: 36.4,
    punches: [{ at: 3.2, scale: 1.6, x: 45, y: 68 }],
    captions:
      "ALL'INTERNO^2 DEL KIT | TROVERETE | *3 FLACONCINI* | NUMERATI | CON NUMERO 1 | NUMERO 2 | E NUMERO 3 | E UN *PUNGIDITO*",
  },
  {
    src: T1,
    s: 37.85,
    e: 43.2,
    freeze: { word: 0, n: 1, label: "PUNGIDITO" },
    punches: [{ at: 2.2, scale: 1.5, x: 45, y: 58 }],
    captions:
      "*PUNGEREMO* | IL DITO | DEL PAZIENTE | O IL VOSTRO | NEL CASO | LO FATE | *DA SOLI* | A CASA",
  },
  {
    src: T1,
    s: 45.65,
    e: 51.75,
    v: 51.8,
    captions:
      "E RACCOGLIERETE | LA GOCCIA | DI !SANGUE! | NEL CONTENITORE | *NUMERO 1*",
  },
  {
    src: T1,
    s: 62.7,
    e: 68.05,
    v: 64.3,
    freeze: { word: 1, n: 2, label: "PROVETTA" },
    captions: "DOPODICHÉ | AGITARE | *4 VOLTE* | LA PROVETTA | NUMERO 1",
  },
  {
    src: T1,
    s: 71.4,
    e: 75.1,
    freeze: { word: 0, n: 3, label: "TEST" },
    punches: [{ at: 1.44, scale: 1.6, x: 38, y: 72 }],
    captions:
      "VERSARE | IL CONTENUTO | DELLA PRIMA | PROVETTA | ALL'INTERNO^2 | DEL *TEST*",
  },
  {
    src: T1,
    s: 79.0,
    e: 81.75,
    captions: "E ASPETTARE | CHE IL LIQUIDO | *SCOMPAIA*",
  },
  {
    src: T1,
    s: 85.5,
    e: 90.45,
    punches: [{ at: 2.85, scale: 1.45, x: 45, y: 62 }],
    captions:
      "LA STESSA COSA | VERRÀ RIPETUTA | CON LA PROVETTA | *NUMERO 2* | AGITARE | PER *4 VOLTE*",
  },
  { src: T1, s: 91.8, e: 93.0, captions: "SEMPRE LÌ | ALL'INTERNO^2" },
  {
    src: T1,
    s: 102.35,
    e: 105.2,
    punches: [{ at: 0, scale: 1.4, x: 45, y: 62 }],
    captions: "E INFINE | LA PROVETTA | *NUMERO 3*",
  },
  {
    src: T1,
    s: 125.9,
    e: 132.35,
    freeze: { word: 5, n: 4, label: "RISULTATO" },
    captions:
      "QUESTI QUI SONO | I DUE *RISULTATI* | CHE PUÒ DARE | IL TEST | QUANDO È | !POSITIVO! | O QUANDO È | *NEGATIVO*",
  },
  {
    src: T2,
    s: 1.7,
    e: 11.6,
    captions:
      "E LA COSA | PIÙ *IMPORTANTE* | DA DIRE | È CHE | LA VERA | *PREVENZIONE* | CONTRO !L'HIV^2! | SI FA | UTILIZZANDO | IL *PRESERVATIVO*",
  },
];

const TIMED = words as [string, number, number][][];
const LEN = SEGS.map((g) => Math.round((g.e - g.s) * FPS));
const START = LEN.map((_, i) => LEN.slice(0, i).reduce((a, b) => a + b, 0));
export const AIDS_DURATION = LEN.reduce((a, b) => a + b, 0);
const FREEZE = 28;
const BRAND_FROM = START[15] + Math.round(8.9 * FPS);

type Token = { text: string; color: string };
type Chunk = { from: number; to: number; tokens: Token[] };

const CHUNKS: Chunk[] = SEGS.flatMap((g, i) => {
  let k = 0;
  const parsed = g.captions.split("|").map((part) => {
    const from = START[i] + Math.round(TIMED[i][k][1] * FPS);
    const tokens = part
      .trim()
      .split(" ")
      .map((raw) => {
        const m = raw.match(/^([*!]?)(.*?)(?:\^(\d))?[*!]?$/)!;
        k += m[3] ? Number(m[3]) : 1;
        const color = m[1] === "*" ? LIME : m[1] === "!" ? RED : "white";
        return { text: m[2], color };
      });
    return { from, tokens };
  });
  if (k !== TIMED[i].length) {
    throw new Error(`Segment ${i + 1}: ${k} of ${TIMED[i].length} words`);
  }
  return parsed.map((p, j) => ({
    ...p,
    to: j + 1 < parsed.length ? parsed[j + 1].from : START[i] + LEN[i],
  }));
});

const Footage: React.FC<{ seg: Seg; len: number }> = ({ seg, len }) => {
  const frame = useCurrentFrame();
  const punch = [...(seg.punches ?? [])]
    .reverse()
    .find((p) => frame >= Math.round(p.at * FPS));
  return (
    <AbsoluteFill
      style={{
        transform: punch ? `scale(${punch.scale})` : undefined,
        transformOrigin: punch ? `${punch.x}% ${punch.y}%` : undefined,
      }}
    >
      <OffthreadVideo
        src={staticFile(seg.src)}
        startFrom={Math.round((seg.v ?? seg.s) * FPS)}
        endAt={Math.round((seg.v ?? seg.s) * FPS) + len + 2}
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </AbsoluteFill>
  );
};

// The reference's step card: the frame freezes in black and white, speed
// lines burst from below and the step's name lands tilted with its number.
const FreezeCard: React.FC<{ n: number; label: string }> = ({ n, label }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, 6], [0, 1], {
    easing: Easing.out(Easing.back(1.6)),
    extrapolateRight: "clamp",
  });
  const lines = Array.from({ length: 46 }, (_, k) => {
    const a = Math.PI + (k / 45) * Math.PI;
    const r0 = 900 + ((k * 137) % 260) - frame * 8;
    const r1 = 1300;
    const cx = 540;
    const cy = 1950;
    return {
      x1: cx + Math.cos(a) * r0 * 0.75,
      y1: cy + Math.sin(a) * r0 * 0.75,
      x2: cx + Math.cos(a) * r1,
      y2: cy + Math.sin(a) * r1,
      w: 6 + ((k * 53) % 18),
    };
  });
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {lines.map((l, k) => (
          <line key={k} {...l} stroke="white" strokeWidth={l.w} opacity={0.9} />
        ))}
      </svg>
      <div
        style={{
          position: "absolute",
          top: 780,
          width: "100%",
          textAlign: "center",
          transform: `rotate(-4deg) scale(${t})`,
        }}
      >
        <div
          style={{
            display: "inline-block",
            background: LIME,
            color: "black",
            fontFamily: condensed,
            fontSize: 64,
            lineHeight: "84px",
            width: 84,
            borderRadius: 10,
            marginBottom: 6,
          }}
        >
          {n}
        </div>
        <div
          style={{
            fontFamily: condensed,
            fontSize: 150,
            lineHeight: 1,
            color: LIME,
            textShadow: "0 8px 30px rgba(0,0,0,0.55)",
          }}
        >
          {label}
          <span style={{ color: RED }}>.</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Shot: React.FC<{ seg: Seg; index: number }> = ({ seg, index }) => {
  const len = LEN[index];
  const fz = seg.freeze
    ? Math.round(TIMED[index][seg.freeze.word][1] * FPS)
    : 0;
  return (
    <AbsoluteFill>
      <Footage seg={seg} len={len} />
      <Html5Audio
        src={staticFile(seg.src)}
        startFrom={Math.round(seg.s * FPS)}
        endAt={Math.round(seg.s * FPS) + len}
      />
      {seg.freeze ? (
        <Sequence from={fz} durationInFrames={FREEZE}>
          <AbsoluteFill style={{ filter: "grayscale(1) contrast(1.25)" }}>
            <Freeze frame={0}>
              <Sequence from={-fz}>
                <Footage seg={seg} len={len} />
              </Sequence>
            </Freeze>
          </AbsoluteFill>
          <FreezeCard n={seg.freeze.n} label={seg.freeze.label} />
          <Html5Audio src={staticFile("sfx/whoosh.wav")} volume={0.7} />
          <Sequence from={3}>
            <Html5Audio src={staticFile("sfx/pop.wav")} volume={0.6} />
          </Sequence>
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

const Caption: React.FC<{ chunk: Chunk }> = ({ chunk }) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, 3], [0.85, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        top: 1180,
        left: 60,
        right: 60,
        textAlign: "center",
        fontFamily: sans,
        fontWeight: 800,
        fontSize: 62,
        letterSpacing: -1,
        lineHeight: 1.1,
        transform: `scale(${s})`,
        textShadow: "0 4px 14px rgba(0,0,0,0.6), 0 0 3px rgba(0,0,0,0.5)",
      }}
    >
      {chunk.tokens.map((t, i) => (
        <span key={i} style={{ color: t.color }}>
          {i ? " " : ""}
          {t.text}
        </span>
      ))}
    </div>
  );
};

// Hook title over the opening, as in the reference: a small kicker over a
// big condensed question.
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const a = interpolate(frame, [0, 6], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const b = interpolate(frame, [4, 10], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shadow = "0 6px 24px rgba(0,0,0,0.5)";
  return (
    <div
      style={{
        position: "absolute",
        top: 800,
        width: "100%",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: sans,
          fontWeight: 600,
          fontSize: 38,
          color: "white",
          opacity: a,
          textShadow: shadow,
        }}
      >
        1 dicembre, Giornata mondiale contro l'AIDS:
      </div>
      <div
        style={{
          fontFamily: condensed,
          fontSize: 140,
          lineHeight: 1.02,
          color: "white",
          opacity: a,
          transform: `translateY(${(1 - a) * 30}px)`,
          textShadow: shadow,
        }}
      >
        IL TEST HIV
      </div>
      <div
        style={{
          fontFamily: condensed,
          fontSize: 140,
          lineHeight: 1.02,
          color: LIME,
          opacity: b,
          transform: `translateY(${(1 - b) * 30}px)`,
          textShadow: shadow,
        }}
      >
        IN FARMACIA?
      </div>
    </div>
  );
};

// End tag in place of the reference's channel sign-off.
const Brand: React.FC = () => {
  const frame = useCurrentFrame();
  const a = interpolate(frame, [0, 8], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        top: 1120,
        width: "100%",
        textAlign: "center",
        opacity: a,
        transform: `translateY(${(1 - a) * 30}px)`,
        textShadow: "0 6px 24px rgba(0,0,0,0.55)",
        color: "white",
      }}
    >
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 40 }}>
        Dr. Michele
      </div>
      <div style={{ fontFamily: condensed, fontSize: 120, lineHeight: 1.05 }}>
        BONACCORSO<span style={{ color: LIME }}>.</span>
      </div>
      <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 36 }}>
        La prevenzione <span style={{ color: LIME }}>parte da te</span>.
      </div>
    </div>
  );
};

export const Aids: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    {SEGS.map((g, i) => (
      <Sequence key={i} from={START[i]} durationInFrames={LEN[i]}>
        <Shot seg={g} index={i} />
      </Sequence>
    ))}
    <Sequence durationInFrames={START[1] + Math.round(2.3 * FPS)}>
      <Hook />
      <Html5Audio src={staticFile("sfx/pop.wav")} volume={0.6} />
    </Sequence>
    {CHUNKS.filter((c) => c.from < BRAND_FROM).map((c, i) => (
      <Sequence
        key={i}
        from={c.from}
        durationInFrames={Math.min(c.to, BRAND_FROM) - c.from}
      >
        <Caption chunk={c} />
      </Sequence>
    ))}
    <Sequence from={BRAND_FROM}>
      <Brand />
      <Html5Audio src={staticFile("sfx/ding.wav")} volume={0.45} />
    </Sequence>
  </AbsoluteFill>
);
