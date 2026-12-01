import {
  AbsoluteFill,
  Audio,
  Easing,
  Freeze,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { interTight, pinkColors as colors } from "../EleonoraPiccolo/brand";
import data from "./data.json";
import head from "./head.json";

// Congress talk, filmed from the audience: the speaker cut tight (1.2x, see
// scripts/premontaggio.py), a zoom that follows her head, word-timed
// captions, and animated cards instead of b-roll. Footage lives in
// public/congresso (see .gitignore).
export const CONGRESSO_FPS = 30;
export const CONGRESSO_DURATION = Math.ceil(data.total * CONGRESSO_FPS);

const f = (s: number) => Math.round(s * CONGRESSO_FPS);
const file = (name: string) => staticFile(`congresso/${name}`);

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// Seconds in the sped-up clip → seconds on the final timeline.
const at = (clip: keyof typeof data.tl, src: number) => {
  const segs = data.tl[clip];
  for (const [from, to, start] of segs) {
    if (src >= from && src <= to) return start + src - from;
  }
  const after = segs.filter(([, to]) => src > to).pop();
  return after ? after[2] + after[1] - after[0] : segs[0][2];
};

type Overlay =
  | { kind: "card"; kicker?: string; lines: string[]; accent?: number }
  | { kind: "count"; to: number; lines: string[]; kicker?: string }
  | { kind: "list"; title: string; items: string[]; delays: number[] }
  | { kind: "plate" }
  | { kind: "muscle" }
  | { kind: "balance" }
  | { kind: "heart" }
  | { kind: "chain"; items: string[]; delays: number[] }
  | { kind: "cycle"; items: string[]; delays: number[] }
  | { kind: "endorphins" };

type Cue = { clip: keyof typeof data.tl; from: number; to: number; o: Overlay };

// Times are seconds in the sped-up clip (public/congresso/fast), from the
// word timings in transcript-fixed.json. The first cards cover the opening,
// where the camera is on the slides.
const CUES: Cue[] = [
  {
    clip: "8183",
    from: 0,
    to: 7.3,
    o: {
      kind: "list",
      title: "3 grandi pilastri",
      items: ["I primi due:", "subito, per tutte"],
      delays: [2.2, 3.8],
    },
  },
  {
    clip: "8183",
    from: 7.3,
    to: 13.3,
    o: {
      kind: "card",
      kicker: "PILASTRO 1",
      lines: ["Lo stile", "di vita"],
      accent: 1,
    },
  },
  {
    clip: "8183",
    from: 13.3,
    to: 19.6,
    o: {
      kind: "count",
      to: 2026,
      kicker: "PARTE INTEGRANTE",
      lines: ["della medicina del"],
    },
  },
  { clip: "8183", from: 19.6, to: 22.0, o: { kind: "plate" } },
  {
    clip: "8183",
    from: 22.0,
    to: 24.5,
    o: {
      kind: "card",
      kicker: "PILASTRO 2",
      lines: ["Attività", "fisica"],
      accent: 1,
    },
  },
  {
    clip: "8183",
    from: 32.0,
    to: 37.2,
    o: {
      kind: "list",
      title: "In menopausa",
      items: ["Muoversi tanto", "Il più possibile", "Tanti tipi di attività"],
      delays: [0.1, 1.3, 2.9],
    },
  },
  { clip: "8183", from: 39.7, to: 45.3, o: { kind: "muscle" } },
  { clip: "8183", from: 45.5, to: 51.4, o: { kind: "balance" } },
  {
    clip: "8183",
    from: 52.6,
    to: 61.3,
    o: {
      kind: "count",
      to: 80,
      kicker: "UN OTTANTENNE CHE CADE",
      lines: ["La differenza la fa", "la forza muscolare", "per rialzarsi"],
    },
  },
  {
    clip: "8183",
    from: 64.2,
    to: 68.2,
    o: {
      kind: "list",
      title: "Equilibrio",
      items: ["Yoga", "Tai chi", "Pilates"],
      delays: [1.4, 2.0, 2.9],
    },
  },
  { clip: "8183", from: 69.6, to: 77.2, o: { kind: "heart" } },
  {
    clip: "8183",
    from: 83.8,
    to: 90.2,
    o: {
      kind: "chain",
      items: ["Più stai ferma", "Articolazioni rigide", "Più dolori"],
      delays: [1.6, 3.2, 4.8],
    },
  },
  {
    clip: "8183",
    from: 96.3,
    to: 105.2,
    o: {
      kind: "cycle",
      items: ["Allenamento", "Muscoli", "Sonno", "Umore"],
      delays: [0.5, 4.3, 6.2, 8.6],
    },
  },
  { clip: "8183", from: 106.8, to: 112, o: { kind: "endorphins" } },
];

// ---------- Caption phrases (also used to time the transitions) ----------

type Word = (typeof data.words)[number];

// One-line phrases of about three words, broken at punctuation.
const MAX_CHARS = 30;
const textOf = (ws: Word[]) => ws.map((w) => w.w).join(" ");
// "3." at the start of a sentence numbers a point; "10." at the end ends one.
const isNumbering = (i: number) =>
  /^\d+\.$/.test(data.words[i].w) &&
  (i === 0 || /[.?!]$/.test(data.words[i - 1].w));
const endsSentence = (w: Word) =>
  /[.?!]$/.test(w.w) && !isNumbering(data.words.indexOf(w));

const PHRASES = (() => {
  // 1. Clauses: split at sentence ends and commas.
  const clauses: Word[][] = [];
  let cur: Word[] = [];
  data.words.forEach((w, i) => {
    cur.push(w);
    if (/[.?!,]$/.test(w.w) && !isNumbering(i)) {
      clauses.push(cur);
      cur = [];
    }
  });
  if (cur.length) clauses.push(cur);
  // 2. Long clauses: split into chunks of similar length, no lone words.
  const chunks: Word[][] = [];
  for (const c of clauses) {
    const len = textOf(c).length;
    const n = Math.ceil(len / MAX_CHARS);
    if (n <= 1) {
      chunks.push(c);
      continue;
    }
    const target = len / n;
    let part: Word[] = [];
    c.forEach((w, k) => {
      const before = textOf(part).length;
      const after = textOf([...part, w]).length;
      const left = c.length - k; // words not yet placed, w included
      // Close the chunk before w when that lands closer to the target, but
      // never leave a single word behind.
      if (
        part.length &&
        after > target &&
        after - target > target - before &&
        left > 1
      ) {
        chunks.push(part);
        part = [];
      }
      part.push(w);
    });
    if (
      part.length === 1 &&
      chunks.length &&
      chunks[chunks.length - 1] !== undefined
    ) {
      chunks[chunks.length - 1] = [...chunks[chunks.length - 1], ...part];
    } else if (part.length) {
      chunks.push(part);
    }
  }
  // 3. Phrases on screen for under a second join the next one when they fit,
  // stay in the same sentence and no picture change sits between them.
  const merged: Word[][] = [];
  for (const ph of chunks) {
    const prev = merged[merged.length - 1];
    if (prev) {
      const sentenceEnd = endsSentence(prev[prev.length - 1]);
      const short = ph[0].t - prev[0].t < 1.1 || ph.length === 1;
      if (
        short &&
        !sentenceEnd &&
        textOf([...prev, ...ph]).length <=
          (prev.length === 1 || ph.length === 1 ? 44 : 38)
      ) {
        merged[merged.length - 1] = [...prev, ...ph];
        continue;
      }
    }
    merged.push(ph);
  }
  return merged;
})();

// Cue edges snap to the nearest switch between caption phrases, so a
// transition never cuts through a phrase on screen.
const PHRASE_SWITCHES = PHRASES.map((p) => f(p[0].t - 0.15));
const snap = (frame: number) =>
  PHRASE_SWITCHES.reduce((best, x) =>
    Math.abs(x - frame) < Math.abs(best - frame) ? x : best,
  );

// Only the edges of a run of back-to-back cues snap (where the picture goes
// from her to b-roll and back); cues inside a run keep their own timing so
// pictures match the words, and the caption just hides during those slides.
const RAW = CUES.map((c) => ({
  start: f(at(c.clip, c.from)),
  end: f(at(c.clip, c.to)),
  o: c.o,
}));
const chainedRaw = (i: number) => i > 0 && RAW[i].start - RAW[i - 1].end <= 40;
const TIMED = RAW.map((c, i) => {
  const start = chainedRaw(i) ? c.start : snap(c.start);
  // The last card stays up to the end of the video: no transition right
  // before the closing words.
  if (i === RAW.length - 1) {
    return { start, end: CONGRESSO_DURATION + 60, o: c.o };
  }
  const lastOfRun = !(i + 1 < RAW.length && chainedRaw(i + 1));
  const end = lastOfRun ? snap(c.end) : c.end;
  return { start, end: end - start >= 30 ? end : c.end, o: c.o };
});

const smooth = { ...clamp, easing: Easing.inOut(Easing.cubic) };

// Frames for her to shrink into / grow out of the corner.
const FADE = 20;
const SLIDE = 16;

// Back-to-back cues form one span. She shrinks into the corner only during
// the three longest spans; the others cover her with a slide.
const SPANS = TIMED.reduce<{ start: number; end: number; first: number }[]>(
  (acc, c, i) => {
    const last = acc[acc.length - 1];
    if (last && c.start - last.end <= FADE * 2) {
      last.end = Math.max(last.end, c.end);
    } else {
      acc.push({ start: c.start, end: c.end, first: i });
    }
    return acc;
  },
  [],
);
// Filmed from the audience: she is too small for a picture-in-picture, so
// overlays always cover her fully and slide in and out.
const PIP_SPANS: { start: number; end: number }[] = [];
const spanOf = (frame: number) =>
  SPANS.find(({ start, end }) => frame >= start && frame < end);
const isPip = (span: { start: number } | undefined) =>
  span !== undefined && PIP_SPANS.some((p) => p.start === span.start);

// Overlays slide: the next one pushes the current one off to the left. Outside
// the corner spans the first slides in over her and the last slides away.
const OVERLAYS = TIMED.map((c, i) => {
  const span = spanOf(c.start)!;
  const pip = isPip(span);
  const chainedPrev = span.first !== i;
  const next =
    i + 1 < TIMED.length && spanOf(TIMED[i + 1].start) === span
      ? TIMED[i + 1]
      : null;
  const outAt = next ? next.start : pip ? null : c.end;
  return {
    ...c,
    slideIn: c.start > 0 && (chainedPrev || !pip),
    outAt,
    until: outAt === null ? c.end : outAt + SLIDE,
  };
});

const Slider: React.FC<{
  start: number;
  slideIn: boolean;
  outAt: number | null;
  children: React.ReactNode;
}> = ({ start, slideIn, outAt, children }) => {
  const frame = useCurrentFrame() + start;
  const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
  const x =
    (slideIn
      ? interpolate(frame, [start, start + SLIDE], [1080, 0], ease)
      : 0) +
    (outAt !== null
      ? interpolate(frame, [outAt, outAt + SLIDE], [0, -1080], ease)
      : 0);
  return (
    <AbsoluteFill style={{ transform: `translateX(${x}px)` }}>
      {children}
    </AbsoluteFill>
  );
};

// ---------- Letter reveal ----------

// Deterministic pseudo-random number in [-1, 1] for a given seed.
const jitter = (seed: number) => {
  const v = Math.sin(seed * 12.9898) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
};

// Letters fade in one after another, from blurred and scattered to settled.
const Reveal: React.FC<{
  text: string;
  start: number; // seconds or frames, same unit as `now`
  now: number;
  step: number; // delay between letters
  dur: number; // duration of each letter's animation
  seed?: number;
}> = ({ text, start, now, step, dur, seed = 0 }) => {
  // Words never break across lines; lines only wrap between words.
  let i = 0;
  return (
    <>
      {text.split(" ").map((word, wi) => (
        <span key={wi}>
          {wi ? " " : ""}
          <span style={{ whiteSpace: "nowrap" }}>
            {[...word].map((ch) => {
              const n = i++;
              const k = interpolate(
                now,
                [start + n * step, start + n * step + dur],
                [0, 1],
                clamp,
              );
              return (
                <span
                  key={n}
                  style={{
                    display: "inline-block",
                    opacity: k,
                    filter: `blur(${(1 - k) * 8}px)`,
                    transform: `translateY(${(1 - k) * 22 * jitter(seed + n)}px) scale(${0.7 + 0.3 * k})`,
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </span>
        </span>
      ))}
    </>
  );
};

// ---------- Overlay pieces ----------

const GridBg: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.pink,
      backgroundImage: `linear-gradient(${colors.grid} 2px, transparent 2px), linear-gradient(90deg, ${colors.grid} 2px, transparent 2px)`,
      backgroundSize: "90px 90px",
    }}
  />
);

// Animated title above the illustrations.
const Card: React.FC<{ kicker?: string; lines: string[]; accent?: number }> = ({
  kicker,
  lines,
  accent,
}) => {
  const t = useCurrentFrame();
  return (
    <AbsoluteFill>
      <GridBg />
      <div style={{ position: "absolute", top: 300, left: 90, right: 90 }}>
        {kicker ? (
          <div
            style={{
              fontSize: 34,
              fontWeight: 700,
              letterSpacing: 5,
              color: colors.rose,
              marginBottom: 24,
            }}
          >
            {kicker}
          </div>
        ) : null}
        {lines.map((line, i) => (
          <div
            key={line}
            style={{
              opacity: interpolate(t, [i * 8, i * 8 + 8], [0, 1], clamp),
              transform: `translateY(${interpolate(t, [i * 8, i * 8 + 8], [30, 0], clamp)}px)`,
              fontSize: lines.length === 1 ? 140 : 96,
              fontWeight: i === accent || lines.length === 1 ? 700 : 300,
              lineHeight: 1.05,
              letterSpacing: -3,
              color: i === accent ? colors.rose : colors.plum,
            }}
          >
            <Reveal
              text={line}
              start={i * 8}
              now={t}
              step={0.7}
              dur={7}
              seed={i * 31}
            />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Animated cards ----------

const ease = (t: number, a: number, d = 10) =>
  interpolate(t, [a, a + d], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

const Kicker: React.FC<{ children: string; t: number }> = ({ children, t }) => (
  <div
    style={{
      opacity: ease(t, 0),
      fontSize: 34,
      fontWeight: 700,
      letterSpacing: 5,
      color: colors.rose,
      marginBottom: 24,
    }}
  >
    {children}
  </div>
);

const Frame: React.FC<{ children: React.ReactNode; top?: number }> = ({
  children,
  top = 300,
}) => (
  <AbsoluteFill>
    <GridBg />
    <div style={{ position: "absolute", top, left: 90, right: 90 }}>
      {children}
    </div>
  </AbsoluteFill>
);

const Count: React.FC<{ to: number; lines: string[]; kicker?: string }> = ({
  to,
  lines,
  kicker,
}) => {
  const t = useCurrentFrame();
  // Count up quickly to the year, from the last few units for big numbers.
  const from = to > 1000 ? to - 60 : 0;
  const n = Math.round(
    interpolate(t, [lines.length * 6, lines.length * 6 + 30], [from, to], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }),
  );
  return (
    <Frame>
      {kicker ? <Kicker t={t}>{kicker}</Kicker> : null}
      {to < 1000 ? (
        <div
          style={{
            fontSize: 320,
            fontWeight: 700,
            letterSpacing: -12,
            lineHeight: 1,
            color: colors.rose,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {n}
        </div>
      ) : null}
      {lines.map((line, i) => (
        <div
          key={line}
          style={{
            opacity: ease(t, 4 + i * 6),
            transform: `translateY(${(1 - ease(t, 4 + i * 6)) * 30}px)`,
            fontSize: 84,
            fontWeight: 300,
            lineHeight: 1.08,
            letterSpacing: -2,
            color: colors.plum,
          }}
        >
          {line}
        </div>
      ))}
      {to >= 1000 ? (
        <div
          style={{
            fontSize: 260,
            fontWeight: 700,
            letterSpacing: -10,
            lineHeight: 1,
            marginTop: 10,
            color: colors.rose,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {n}
        </div>
      ) : null}
    </Frame>
  );
};

const List: React.FC<{ title: string; items: string[]; delays: number[] }> = ({
  title,
  items,
  delays,
}) => {
  const t = useCurrentFrame();
  return (
    <Frame top={280}>
      <div
        style={{
          fontSize: 104,
          fontWeight: 700,
          letterSpacing: -3,
          lineHeight: 1.02,
          color: colors.plum,
          marginBottom: 46,
        }}
      >
        <Reveal text={title} start={0} now={t} step={0.8} dur={8} seed={11} />
      </div>
      {items.map((item, i) => {
        const k = ease(t, f(delays[i]));
        return (
          <div
            key={item}
            style={{
              opacity: k,
              transform: `translateX(${(1 - k) * 80}px)`,
              display: "flex",
              alignItems: "center",
              gap: 28,
              background: "#fff",
              borderRadius: 24,
              borderLeft: `16px solid ${colors.rose}`,
              padding: "26px 38px",
              marginBottom: 24,
              fontSize: 60,
              fontWeight: 700,
              color: colors.plum,
            }}
          >
            {item}
          </div>
        );
      })}
    </Frame>
  );
};

// A plate split into vegetables, proteins and grains, drawn segment by segment.
const PLATE: [string, number, string][] = [
  ["Verdure", 0.5, "#7BA05B"],
  ["Proteine", 0.25, colors.rose],
  ["Cereali integrali", 0.25, "#D9A441"],
];
const Plate: React.FC = () => {
  const t = useCurrentFrame();
  const R = 200;
  const C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <Frame top={260}>
      <Kicker t={t}>PILASTRO 1</Kicker>
      <div
        style={{
          fontSize: 110,
          fontWeight: 700,
          letterSpacing: -3,
          color: colors.plum,
        }}
      >
        <Reveal
          text="Alimentazione"
          start={0}
          now={t}
          step={0.7}
          dur={8}
          seed={5}
        />
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 50,
          marginTop: 50,
        }}
      >
        <svg width={460} height={460} viewBox="-230 -230 460 460">
          <circle r={225} fill="#fff" />
          {PLATE.map(([name, share, color], i) => {
            const k = ease(t, 6 + i * 8, 16);
            const dash = C * share * k;
            const offset = -C * acc;
            acc += share;
            return (
              <circle
                key={name}
                r={R}
                fill="none"
                stroke={color}
                strokeWidth={60}
                strokeDasharray={`${dash} ${C}`}
                strokeDashoffset={offset}
                transform="rotate(-90)"
              />
            );
          })}
        </svg>
        <div>
          {PLATE.map(([name, , color], i) => (
            <div
              key={name}
              style={{
                opacity: ease(t, 10 + i * 8),
                display: "flex",
                alignItems: "center",
                gap: 16,
                fontSize: 40,
                fontWeight: 700,
                color: colors.plum,
                marginBottom: 22,
              }}
            >
              <span
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  background: color,
                }}
              />
              {name}
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
};

// Muscle mass falling with age: the bars shrink one after another.
const AGES: [number, number][] = [
  [30, 100],
  [40, 95],
  [50, 86],
  [60, 76],
  [70, 66],
  [80, 56],
];
const Muscle: React.FC = () => {
  const t = useCurrentFrame();
  return (
    <Frame top={250}>
      <Kicker t={t}>I PESI CONTRASTANO</Kicker>
      <div
        style={{
          fontSize: 104,
          fontWeight: 700,
          letterSpacing: -3,
          color: colors.plum,
        }}
      >
        <Reveal
          text="La sarcopenia"
          start={0}
          now={t}
          step={0.7}
          dur={8}
          seed={3}
        />
      </div>
      <div
        style={{
          fontSize: 44,
          color: colors.navy,
          marginTop: 10,
          opacity: ease(t, 8),
        }}
      >
        la perdita di massa muscolare con l&apos;età
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 26,
          height: 420,
          marginTop: 50,
        }}
      >
        {AGES.map(([age, v], i) => {
          const grow = ease(t, 10 + i * 3, 12);
          const shrink = ease(t, 40 + i * 6, 14);
          const h = 380 * grow * (1 - (1 - v / 100) * shrink);
          return (
            <div key={age} style={{ textAlign: "center", flex: 1 }}>
              <div
                style={{
                  height: h,
                  borderRadius: "16px 16px 6px 6px",
                  background: i < 2 ? colors.plum : colors.rose,
                  opacity: 0.35 + 0.65 * (1 - i / AGES.length),
                }}
              />
              <div
                style={{
                  fontSize: 34,
                  fontWeight: 700,
                  color: colors.navy,
                  marginTop: 12,
                }}
              >
                {age}
              </div>
            </div>
          );
        })}
      </div>
    </Frame>
  );
};

// A seesaw that wobbles more and more, then steadies.
const Balance: React.FC = () => {
  const t = useCurrentFrame();
  const wobble =
    Math.sin(t / 7) * 16 * interpolate(t, [10, 70, 130], [0.2, 1, 0.15], clamp);
  return (
    <Frame top={280}>
      <Kicker t={t}>CON L&apos;ETÀ PEGGIORA</Kicker>
      <div
        style={{
          fontSize: 110,
          fontWeight: 700,
          letterSpacing: -3,
          color: colors.plum,
        }}
      >
        <Reveal
          text="L'equilibrio"
          start={0}
          now={t}
          step={0.7}
          dur={8}
          seed={9}
        />
      </div>
      <svg
        width={900}
        height={420}
        style={{ marginTop: 40, opacity: ease(t, 6) }}
      >
        <polygon points="450,400 400,330 500,330" fill={colors.plum} />
        <g transform={`rotate(${wobble} 450 320)`}>
          <rect
            x={90}
            y={308}
            width={720}
            height={24}
            rx={12}
            fill={colors.rose}
          />
          <circle cx={170} cy={262} r={44} fill={colors.plum} />
          <circle cx={730} cy={262} r={44} fill={colors.plum} />
        </g>
      </svg>
      <div
        style={{
          fontSize: 52,
          fontWeight: 700,
          color: colors.rose,
          opacity: ease(t, 120),
        }}
      >
        e si rischia di cadere
      </div>
    </Frame>
  );
};

// A beating heart with pulse rings and an ECG line.
const Heart: React.FC = () => {
  const t = useCurrentFrame();
  const beat = (t % 24) / 24;
  const s =
    1 +
    0.08 * Math.exp(-((beat - 0.1) ** 2) / 0.003) +
    0.05 * Math.exp(-((beat - 0.3) ** 2) / 0.003);
  const draw = interpolate(t, [0, 60], [0, 1], clamp);
  return (
    <Frame top={260}>
      <Kicker t={t}>ALLENAMENTO CARDIOVASCOLARE</Kicker>
      <div
        style={{
          fontSize: 96,
          fontWeight: 700,
          letterSpacing: -3,
          lineHeight: 1.05,
          color: colors.plum,
        }}
      >
        <Reveal
          text="Cuore e vasi"
          start={0}
          now={t}
          step={0.7}
          dur={8}
          seed={4}
        />
        <br />
        <span style={{ color: colors.rose }}>
          <Reveal
            text="allenati"
            start={10}
            now={t}
            step={0.8}
            dur={8}
            seed={8}
          />
        </span>
      </div>
      <svg
        width={900}
        height={520}
        viewBox="0 0 900 520"
        style={{ marginTop: 20 }}
      >
        {[0, 1, 2].map((k) => {
          const p = ((t + k * 8) % 24) / 24;
          return (
            <circle
              key={k}
              cx={450}
              cy={220}
              r={120 + p * 160}
              fill="none"
              stroke={colors.rose}
              strokeWidth={4}
              opacity={(1 - p) * 0.5}
            />
          );
        })}
        <g transform={`translate(450 220) scale(${s}) translate(-450 -220)`}>
          <path
            d="M450 320 C 300 220, 330 90, 450 150 C 570 90, 600 220, 450 320 Z"
            fill={colors.rose}
          />
        </g>
        <polyline
          points="40,460 300,460 340,400 380,500 420,430 460,460 860,460"
          fill="none"
          stroke={colors.plum}
          strokeWidth={8}
          strokeLinejoin="round"
          strokeDasharray={1200}
          strokeDashoffset={1200 * (1 - draw)}
        />
      </svg>
    </Frame>
  );
};

const Chain: React.FC<{ items: string[]; delays: number[] }> = ({
  items,
  delays,
}) => {
  const t = useCurrentFrame();
  return (
    <Frame top={260}>
      <Kicker t={t}>LE ARTICOLAZIONI</Kicker>
      {items.map((item, i) => {
        const k = ease(t, f(delays[i]));
        return (
          <div
            key={item}
            style={{ opacity: k, transform: `translateY(${(1 - k) * 40}px)` }}
          >
            {i > 0 ? (
              <div
                style={{
                  fontSize: 80,
                  color: colors.rose,
                  lineHeight: 1,
                  margin: "6px 0 6px 30px",
                }}
              >
                ↓
              </div>
            ) : null}
            <div
              style={{
                fontSize: i === items.length - 1 ? 110 : 84,
                fontWeight: i === items.length - 1 ? 700 : 300,
                letterSpacing: -3,
                lineHeight: 1.05,
                color: i === items.length - 1 ? colors.rose : colors.plum,
              }}
            >
              {item}
            </div>
          </div>
        );
      })}
    </Frame>
  );
};

// Four words round a circle, joined by an arrow that keeps turning.
const Cycle: React.FC<{ items: string[]; delays: number[] }> = ({
  items,
  delays,
}) => {
  const t = useCurrentFrame();
  const R = 250;
  const turn = t * 1.2;
  return (
    <Frame top={230}>
      <div
        style={{
          fontSize: 96,
          fontWeight: 700,
          letterSpacing: -3,
          color: colors.plum,
          textAlign: "center",
        }}
      >
        <Reveal text="Circolo" start={0} now={t} step={0.7} dur={8} seed={2} />{" "}
        <span style={{ color: colors.rose }}>
          <Reveal
            text="positivo"
            start={6}
            now={t}
            step={0.8}
            dur={8}
            seed={6}
          />
        </span>
      </div>
      <svg
        width={900}
        height={820}
        viewBox="-450 -410 900 820"
        style={{ marginTop: 10 }}
      >
        <g transform={`rotate(${turn})`} opacity={ease(t, 6)}>
          <circle r={R} fill="none" stroke={colors.grid} strokeWidth={14} />
          <circle
            r={R}
            fill="none"
            stroke={colors.rose}
            strokeWidth={14}
            strokeDasharray={`${R * 1.2} ${R * 5}`}
            strokeLinecap="round"
          />
          <polygon
            points={`${R},${-6} ${R - 26},${-40} ${R + 26},${-40}`}
            transform={`rotate(${((R * 1.2) / (2 * Math.PI * R)) * 360})`}
            fill={colors.rose}
          />
        </g>
        {items.map((item, i) => {
          const a = -Math.PI / 2 + (i * Math.PI) / 2;
          const k = ease(t, f(delays[i]));
          return (
            <g
              key={item}
              opacity={k}
              transform={`translate(${Math.cos(a) * R} ${Math.sin(a) * R}) scale(${0.7 + 0.3 * k})`}
            >
              <rect
                x={-165}
                y={-52}
                width={330}
                height={104}
                rx={52}
                fill="#fff"
                stroke={colors.rose}
                strokeWidth={5}
              />
              <text
                textAnchor="middle"
                y={18}
                fontSize={50}
                fontWeight={700}
                fill={colors.plum}
                fontFamily={interTight}
              >
                {item}
              </text>
            </g>
          );
        })}
      </svg>
    </Frame>
  );
};

// Dots rising from a brain-shaped glow: endorphins.
const DOTS = Array.from({ length: 40 }, (_, i) => {
  const r = (n: number) => {
    const v = Math.sin((i + 1) * n * 12.9898) * 43758.5453;
    return v - Math.floor(v);
  };
  return {
    x: (r(1) - 0.5) * 700,
    delay: r(2) * 120,
    speed: 2 + r(3) * 3,
    size: 8 + r(4) * 16,
  };
});
const Endorphins: React.FC = () => {
  const t = useCurrentFrame();
  return (
    <Frame top={260}>
      <Kicker t={t}>DURANTE L&apos;ALLENAMENTO</Kicker>
      <div
        style={{
          fontSize: 110,
          fontWeight: 700,
          letterSpacing: -3,
          lineHeight: 1.02,
          color: colors.plum,
        }}
      >
        <Reveal
          text="Endorfine"
          start={0}
          now={t}
          step={0.7}
          dur={8}
          seed={7}
        />
        <br />
        <span style={{ fontWeight: 300, fontSize: 80, color: colors.rose }}>
          <Reveal
            text="nel cervello"
            start={12}
            now={t}
            step={0.8}
            dur={8}
            seed={1}
          />
        </span>
      </div>
      <svg
        width={900}
        height={560}
        viewBox="-450 -280 900 560"
        style={{ marginTop: 20 }}
      >
        <ellipse
          cx={0}
          cy={60}
          rx={260}
          ry={190}
          fill={colors.rose}
          opacity={0.18 + 0.06 * Math.sin(t / 8)}
        />
        <ellipse
          cx={0}
          cy={60}
          rx={180}
          ry={130}
          fill={colors.rose}
          opacity={0.25}
        />
        {DOTS.map((d, i) => {
          const life = (t - d.delay) * d.speed;
          if (life < 0) return null;
          const y = 200 - (life % 520);
          return (
            <circle
              key={i}
              cx={d.x * (0.6 + 0.4 * ((life % 520) / 520))}
              cy={y}
              r={d.size}
              fill={i % 3 ? colors.rose : colors.plum}
              opacity={0.75 * (1 - (life % 520) / 520)}
            />
          );
        })}
      </svg>
    </Frame>
  );
};

const OverlayView: React.FC<{ o: Overlay }> = ({ o }) => {
  switch (o.kind) {
    case "card":
      return <Card kicker={o.kicker} lines={o.lines} accent={o.accent} />;
    case "count":
      return <Count to={o.to} lines={o.lines} kicker={o.kicker} />;
    case "list":
      return <List title={o.title} items={o.items} delays={o.delays} />;
    case "plate":
      return <Plate />;
    case "muscle":
      return <Muscle />;
    case "balance":
      return <Balance />;
    case "heart":
      return <Heart />;
    case "chain":
      return <Chain items={o.items} delays={o.delays} />;
    case "cycle":
      return <Cycle items={o.items} delays={o.delays} />;
    case "endorphins":
      return <Endorphins />;
  }
};

// 0 = full screen, 1 = in the corner.
const pipAmount = (frame: number) => {
  let v = 0;
  for (const { start, end } of PIP_SPANS) {
    v = Math.max(
      v,
      Math.min(
        interpolate(frame, [start, start + FADE], [0, 1], smooth),
        interpolate(frame, [end - FADE, end], [1, 0], smooth),
      ),
    );
  }
  return v;
};

const fill = { width: "100%", height: "100%", objectFit: "cover" } as const;

// Jump cuts between her takes slide: the next take enters from the right
// while the last frame of the previous one, frozen, leaves to the left.
// Only a change of clip (a new take) slides; cuts inside a clip are plain
// jump cuts, masked by the zoom changing on every take.
const newClip = (i: number) =>
  i > 0 && data.segments[i].clip !== data.segments[i - 1].clip;
const CUTS = data.segments.flatMap((s, i) => (newClip(i) ? [f(s.at)] : []));

const Take: React.FC<{
  clip: string;
  trim: number;
  slideIn: boolean;
  muted?: boolean;
}> = ({ clip, trim, slideIn, muted }) => {
  const t = useCurrentFrame();
  const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
  const x = slideIn ? interpolate(t, [0, SLIDE], [1080, 0], ease) : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${x}px)` }}>
      <OffthreadVideo
        src={file(`fast/IMG_${clip}.mp4`)}
        trimBefore={trim}
        muted={muted}
        style={fill}
      />
    </AbsoluteFill>
  );
};

const Tail: React.FC<{ clip: string; lastFrame: number }> = ({
  clip,
  lastFrame,
}) => {
  const t = useCurrentFrame();
  const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
  return (
    <AbsoluteFill
      style={{
        zIndex: -1,
        transform: `translateX(${interpolate(t, [0, SLIDE], [0, -1080], ease)}px)`,
      }}
    >
      <Freeze frame={0}>
        <OffthreadVideo
          muted
          src={file(`fast/IMG_${clip}.mp4`)}
          trimBefore={lastFrame}
          style={fill}
        />
      </Freeze>
    </AbsoluteFill>
  );
};

const Takes: React.FC<{ muted?: boolean }> = ({ muted }) => (
  <>
    {data.segments.map((s, i) => {
      const start = f(s.at);
      const len = f(s.at + s.to - s.from) - start;
      return (
        <Sequence
          key={`${s.clip}-${s.from}`}
          from={start}
          durationInFrames={len}
        >
          <Take
            clip={s.clip}
            trim={f(s.from)}
            slideIn={newClip(i)}
            muted={muted}
          />
        </Sequence>
      );
    })}
    {data.segments.slice(0, -1).map((s, i) => {
      if (!newClip(i + 1)) return null;
      const start = f(s.at + s.to - s.from);
      return (
        <Sequence
          key={`tail-${s.clip}-${s.from}`}
          from={start}
          durationInFrames={SLIDE}
          layout="none"
        >
          <Tail clip={s.clip} lastFrame={f(s.to) - 1} />
        </Sequence>
      );
    })}
  </>
);

// ---------- Speaker, zoomed in on her head ----------

// Head positions (normalised) every 0.5 s of the sped-up clip, smoothed over
// about 3 s so the frame drifts gently with her instead of jittering.
const HEAD = (() => {
  const raw = head.map(([t, x, y]) => ({
    t: t as number,
    x: x as number | null,
    y: y as number | null,
  }));
  const known = raw.filter((p) => p.x !== null && p.t >= 20);
  const near = (t: number) =>
    known.reduce((b, p) => (Math.abs(p.t - t) < Math.abs(b.t - t) ? p : b));
  const filled = raw.map((p) =>
    p.x !== null && p.t >= 20 ? p : { ...near(p.t), t: p.t },
  );
  return filled.map((p, i) => {
    const win = filled.slice(Math.max(0, i - 3), i + 4);
    return {
      t: p.t,
      x: win.reduce((s, q) => s + (q.x as number), 0) / win.length,
      y: win.reduce((s, q) => s + (q.y as number), 0) / win.length,
    };
  });
})();
const headAt = (src: number) => {
  const i = Math.min(HEAD.length - 2, Math.max(0, Math.floor(src / 0.5)));
  const a = HEAD[i];
  const b = HEAD[i + 1];
  const k = Math.min(1, Math.max(0, (src - a.t) / 0.5));
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
};

// Alternating zoom per take hides the jump cuts.
const ZOOMS = [1.9, 2.2];

const Speaker: React.FC = () => {
  const frame = useCurrentFrame();
  const take = Math.max(
    0,
    data.segments.filter((s) => frame >= f(s.at)).length - 1,
  );
  const seg = data.segments[take];
  const src = seg.from + frame / CONGRESSO_FPS - seg.at;
  const { x, y } = headAt(src);
  const z = ZOOMS[take % 2];
  // Put her head at 50% across, 30% down; never show past the frame edges.
  const tx = Math.min(0, Math.max(1 - z, 0.5 - z * x));
  const ty = Math.min(0, Math.max(1 - z, 0.3 - z * y));
  return (
    <AbsoluteFill
      style={{
        transformOrigin: "0 0",
        transform: `translate(${tx * 100}%, ${ty * 100}%) scale(${z})`,
      }}
    >
      <Takes />
    </AbsoluteFill>
  );
};

// A whoosh on every switch between her and the b-roll, softer between cues
// and on her jump cuts.
const Sfx: React.FC = () => (
  <>
    {CUTS.map((c) => (
      <Sequence key={`k${c}`} from={c - 4} durationInFrames={20}>
        <Audio src={staticFile("sfx/whoosh-in.wav")} volume={0.3} />
      </Sequence>
    ))}
    {SPANS.map(({ start }) => (
      <Sequence
        key={`s${start}`}
        from={Math.max(0, start - 6)}
        durationInFrames={20}
      >
        <Audio src={staticFile("sfx/whoosh-in.wav")} volume={0.55} />
      </Sequence>
    ))}
    {SPANS.map(({ end }) => (
      <Sequence key={`e${end}`} from={end - 8} durationInFrames={18}>
        <Audio src={staticFile("sfx/whoosh-out.wav")} volume={0.45} />
      </Sequence>
    ))}
    {TIMED.filter((c) => !SPANS.some((p) => p.start === c.start)).map((c) => (
      <Sequence key={`c${c.start}`} from={c.start - 6} durationInFrames={20}>
        <Audio src={staticFile("sfx/whoosh-in.wav")} volume={0.3} />
      </Sequence>
    ))}
  </>
);

// ---------- Captions ----------

// Frames where something moves on screen (slides, her shrinking or growing):
// no caption there, it comes back once the picture has settled.
const TRANSITIONS: [number, number][] = [
  ...OVERLAYS.flatMap((o) => [
    ...(o.slideIn ? [[o.start, o.start + SLIDE] as [number, number]] : []),
    ...(o.outAt !== null
      ? [[o.outAt, o.outAt + SLIDE] as [number, number]]
      : []),
  ]),
  ...PIP_SPANS.flatMap(
    (p) =>
      [
        [p.start, p.start + FADE],
        [p.end - FADE, p.end],
      ] as [number, number][],
  ),
  ...CUTS.map((c) => [c, c + SLIDE] as [number, number]),
];
// Captions never sit on a transition. A phrase that a transition would cut
// is split there by words: what she says before it shows before, the rest
// after, each once. Tiny leftovers join the neighbouring phrase on the same
// side. Windows come straight from the speech timing, so nothing drifts.
type Part = { words: Word[]; start: number; end: number };
const GAPS = (() => {
  const ts = [...TRANSITIONS]
    .map(([a, b]) => [a - 3, b + 4] as [number, number])
    .sort((x, y) => x[0] - y[0]);
  const merged: [number, number][] = [];
  for (const t of ts) {
    const last = merged[merged.length - 1];
    if (last && t[0] <= last[1]) last[1] = Math.max(last[1], t[1]);
    else merged.push([...t]);
  }
  return merged;
})();
// Stretch of picture between two transitions a frame belongs to; a frame
// inside a transition belongs to the stretch after it.
const regionOf = (fr: number) => GAPS.filter(([a]) => a <= fr).length;
const regionStart = (r: number) => (r === 0 ? 0 : GAPS[r - 1][1]);
const regionEnd = (r: number) =>
  r < GAPS.length ? GAPS[r][0] : CONGRESSO_DURATION;

const PARTS = (() => {
  const shownAt = (w: Word) => f(w.t - 0.15);
  const parts: { words: Word[]; region: number; phrase: number }[] = [];
  PHRASES.forEach((ph, pi) => {
    for (const w of ph) {
      const region = regionOf(shownAt(w));
      const last = parts[parts.length - 1];
      if (last && last.region === region && last.phrase === pi) {
        last.words.push(w);
      } else {
        parts.push({ words: [w], region, phrase: pi });
      }
    }
  });
  // Each part gets at least MIN_PART frames, pushing the next one a little
  // later if needed; the push never crosses into the next transition.
  const MIN_PART = 24;
  const windows = (ps: typeof parts): Part[] => {
    const out: Part[] = [];
    ps.forEach((p, i) => {
      const prevEnd = i && ps[i - 1].region === p.region ? out[i - 1].end : 0;
      const start = Math.max(
        shownAt(p.words[0]),
        regionStart(p.region),
        prevEnd,
      );
      const next = ps[i + 1];
      const lastWord = p.words[p.words.length - 1];
      const nominal = next
        ? Math.max(shownAt(next.words[0]), regionStart(next.region))
        : f(lastWord.e + 0.6);
      const end = Math.min(
        Math.max(nominal, start + MIN_PART),
        regionEnd(p.region),
      );
      out.push({ words: p.words, start, end });
    });
    return out;
  };
  // Tiny pieces join a neighbour of the same sentence, if the line stays
  // short: on the same side of the transitions first; otherwise the piece
  // waits and joins the next one after the transition (a word shown a beat
  // late, never early). Anything else stays as it is.
  // Same sentence up to 38 characters; across a sentence end only to rescue a
  // piece that would otherwise flash by, and only if the line stays short.
  const fits = (x: number, y: number) => {
    const len = textOf([...parts[x].words, ...parts[y].words]).length;
    return endsSentence(parts[x].words[parts[x].words.length - 1])
      ? len <= 34
      : len <= 38;
  };
  const tiny = (w: Part) =>
    w.end - w.start < 24 || (w.words.length === 1 && w.words[0].w.length <= 4);
  for (let guard = 0; guard < 500; guard++) {
    const w = windows(parts);
    let pair: [number, number] | null = null;
    for (let i = 0; i < parts.length && !pair; i++) {
      if (!tiny(w[i])) continue;
      const next = i + 1 < parts.length ? i + 1 : -1;
      const prev = i - 1;
      const samePhrase = (j: number) =>
        j >= 0 && j < parts.length && parts[j].phrase === parts[i].phrase;
      const sameRegion = (j: number) =>
        j >= 0 && j < parts.length && parts[j].region === parts[i].region;
      // 1. The rest of its own phrase (after a transition is fine: a beat
      //    late). 2. A neighbour on the same side. 3. The next part.
      if (samePhrase(next) && fits(i, next)) pair = [i, next];
      else if (samePhrase(prev) && sameRegion(prev) && fits(prev, i))
        pair = [prev, i];
      else if (sameRegion(next) && fits(i, next)) pair = [i, next];
      else if (sameRegion(prev) && fits(prev, i)) pair = [prev, i];
      else if (next > 0 && fits(i, next)) pair = [i, next];
    }
    if (!pair) break;
    const [x, y] = pair;
    parts.splice(x, 2, {
      words: [...parts[x].words, ...parts[y].words],
      region: parts[y].region,
      phrase: parts[y].phrase,
    });
  }
  return windows(parts);
})();

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const part = PARTS.find(({ start, end }) => frame >= start && frame < end);
  if (!part) return null;
  const { start: wStart, end: wEnd } = part;
  const phrase = part.words;
  // The whole phrase appears at once and stays for its window.
  const fadeIn = Math.min(
    interpolate(frame, [wStart, wStart + 4], [0, 1], clamp),
    interpolate(frame, [wEnd - 3, wEnd], [1, 0], clamp),
  );
  // Plum on the cards (all light), white over her.
  const light = OVERLAYS.some((c) => frame >= c.start && frame < c.until);
  const k = pipAmount(frame);
  // Beside her = full width just above the corner picture.
  const width = 920;
  const text = phrase
    .map((w) =>
      isNumbering(data.words.indexOf(w)) ? w.w : w.w.replace(/[.,]$/, ""),
    )
    .join(" ");
  // Never wraps: shrink the type to fit the line instead.
  const fontSize = Math.min(72, width / (text.length * 0.52));
  return (
    <div
      style={{
        position: "absolute",
        top: 1400 - 420 * k,
        left: 80,
        width,
        whiteSpace: "nowrap",
        textAlign: "center",
        fontFamily: interTight,
        fontSize,
        fontWeight: 700,
        letterSpacing: -0.5,
        color: light ? colors.plum : "#fff",
        textShadow: light
          ? "none"
          : "0 2px 18px rgba(0,0,0,0.55), 0 1px 4px rgba(0,0,0,0.5)",
        opacity: fadeIn,
        transform: `translateY(${(1 - fadeIn) * 12}px)`,
      }}
    >
      {text}
    </div>
  );
};

export const CongressoMenopausa: React.FC = () => (
  <AbsoluteFill
    style={{ backgroundColor: colors.pink, fontFamily: interTight }}
  >
    <Speaker />
    {OVERLAYS.map(({ start, until, o, slideIn, outAt }) => (
      <Sequence key={start} from={start} durationInFrames={until - start}>
        <Slider start={start} slideIn={slideIn} outAt={outAt}>
          <OverlayView o={o} />
        </Slider>
      </Sequence>
    ))}
    <Captions />
    <Sfx />
  </AbsoluteFill>
);
