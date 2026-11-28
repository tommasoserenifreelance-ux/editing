import {
  AbsoluteFill,
  Easing,
  Audio,
  Freeze,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { interTight, pinkColors as colors } from "../EleonoraPiccolo/brand";
import data from "./data.json";

// Talking-head reel: the doctor's clips cut tight, with word-by-word captions,
// b-roll and graphic cards over her, and her shrunk to a corner meanwhile.
// Footage lives in public/allenamento (see .gitignore).
export const ALLENAMENTO_FPS = 30;
export const ALLENAMENTO_DURATION = Math.ceil(data.total * ALLENAMENTO_FPS);

const f = (s: number) => Math.round(s * ALLENAMENTO_FPS);
const file = (name: string) => staticFile(`allenamento/${name}`);

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// The clips are sped up 1.2× (public/allenamento/fast); cue times below are in
// the original clips' seconds.
const SPEED = 1.2;

// Source time in a clip → seconds on the final timeline.
const at = (clip: keyof typeof data.tl, original: number) => {
  const src = original / SPEED;
  const segs = data.tl[clip];
  for (const [from, to, start] of segs) {
    if (src >= from && src <= to) return start + src - from;
  }
  const after = segs.filter(([, to]) => src > to).pop();
  return after ? after[2] + after[1] - after[0] : segs[0][2];
};

type Overlay =
  | { kind: "media"; src: string }
  | { kind: "image"; src: string; label: string }
  | { kind: "card"; kicker?: string; lines: string[]; accent?: number }
  | { kind: "pillars" }
  | { kind: "sets" };

type Cue = { clip: keyof typeof data.tl; from: number; to: number; o: Overlay };

// Fewer, longer b-roll moments than a fast-cut reel, so captions can be read.
const CUES: Cue[] = [
  { clip: "8122", from: 3.4, to: 6.2, o: { kind: "media", src: "pancia.mp4" } },
  {
    clip: "8122",
    from: 7.8,
    to: 10.4,
    o: { kind: "media", src: "addome.mp4" },
  },
  {
    clip: "8122",
    from: 10.6,
    to: 14.4,
    o: { kind: "media", src: "muscoli.mp4" },
  },
  {
    clip: "8122",
    from: 15.9,
    to: 19.6,
    o: {
      kind: "card",
      kicker: "LA SOLUZIONE",
      lines: ["Allenare e", "ipertrofizzare", "il muscolo"],
      accent: 1,
    },
  },
  {
    clip: "8123",
    from: 6.0,
    to: 10.5,
    o: { kind: "image", src: "spesa.png", label: "Autonomia" },
  },
  { clip: "8124", from: 2.3, to: 4.6, o: { kind: "pillars" } },
  {
    clip: "8124",
    from: 4.7,
    to: 10.2,
    o: { kind: "image", src: "pesi.png", label: "1. Pesi" },
  },
  { clip: "8124", from: 14.6, to: 28.5, o: { kind: "sets" } },
  {
    clip: "8124",
    from: 28.6,
    to: 32.4,
    o: { kind: "media", src: "manubri.mp4" },
  },
  { clip: "8125", from: 6.2, to: 10.9, o: { kind: "media", src: "cuore.mp4" } },
  {
    clip: "8125",
    from: 11.4,
    to: 15.5,
    o: { kind: "media", src: "corsa.mp4" },
  },
  {
    clip: "8126",
    from: 3.0,
    to: 7.8,
    o: { kind: "image", src: "equilibrio.png", label: "3. Equilibrio" },
  },
  {
    clip: "8127",
    from: 0.3,
    to: 2.5,
    o: { kind: "image", src: "pilates.png", label: "Pilates" },
  },
  {
    clip: "8127",
    from: 2.5,
    to: 3.4,
    o: { kind: "image", src: "taichi.png", label: "Tai Chi" },
  },
  {
    clip: "8127",
    from: 3.4,
    to: 5.6,
    o: { kind: "image", src: "yoga.png", label: "Yoga" },
  },
  {
    clip: "8128",
    from: 3.5,
    to: 7.4,
    o: { kind: "media", src: "ginocchio.mp4" },
  },
  { clip: "8128", from: 9.3, to: 13.6, o: { kind: "media", src: "nuoto.mp4" } },
  {
    // From the clip's first frame to its last, so the card itself is the
    // transition in and out (no separate take slide next to it).
    clip: "8129",
    from: 0,
    to: 9.81,
    o: {
      kind: "card",
      kicker: "LA VERITÀ SCOMODA",
      lines: ["L'allenamento", "è una medicina", "da prendere", "ogni giorno"],
      accent: 1,
    },
  },
  { clip: "8130", from: 4.4, to: 6.5, o: { kind: "media", src: "sonno.mp4" } },
  {
    clip: "8130",
    from: 6.5,
    to: 8.3,
    o: { kind: "media", src: "sorriso.mp4" },
  },
  {
    clip: "8130",
    from: 8.3,
    to: 12.6,
    o: { kind: "image", src: "gel.png", label: "Terapia ormonale sostitutiva" },
  },
  {
    clip: "8130",
    from: 13.0,
    to: 18.6,
    o: {
      kind: "card",
      lines: [
        "Allenamento",
        "+ terapia ormonale",
        "= una menopausa",
        "vissuta bene",
      ],
      accent: 3,
    },
  },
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
    return { start, end: ALLENAMENTO_DURATION + 60, o: c.o };
  }
  const lastOfRun = !(i + 1 < RAW.length && chainedRaw(i + 1));
  const end = lastOfRun ? snap(c.end) : c.end;
  return { start, end: end - start >= 30 ? end : c.end, o: c.o };
});

const smooth = { ...clamp, easing: Easing.inOut(Easing.cubic) };

const PIP_SCALE = 0.42;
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
const PIP_SPANS = [...SPANS]
  .sort((x, y) => y.end - y.start - (x.end - x.start))
  .slice(0, 3)
  .sort((x, y) => x.start - y.start);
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
    slideIn: chainedPrev || !pip,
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
const Label: React.FC<{ children: string }> = ({ children }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        top: 230,
        left: 70,
        right: 70,
        textAlign: "center",
        color: colors.plum,
        fontSize: 84,
        fontWeight: 700,
        letterSpacing: -2,
        lineHeight: 1.1,
      }}
    >
      <Reveal
        text={children}
        start={2}
        now={frame}
        step={0.8}
        dur={7}
        seed={children.length}
      />
    </div>
  );
};

const zoom = (t: number, len: number) =>
  `scale(${interpolate(t, [0, len], [1, 1.08], clamp)})`;

const Media: React.FC<{ src: string; len: number }> = ({ src, len }) => {
  const t = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <OffthreadVideo
        muted
        src={file(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: zoom(t, len),
        }}
      />
    </AbsoluteFill>
  );
};

const Picture: React.FC<{ src: string; label: string; len: number }> = ({
  src,
  label,
  len,
}) => {
  const t = useCurrentFrame();
  return (
    <AbsoluteFill>
      <GridBg />
      <Label>{label}</Label>
      <Img
        src={file(src)}
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 390,
          width: 960,
          height: 600,
          objectFit: "contain",
          transform: zoom(t, len),
        }}
      />
    </AbsoluteFill>
  );
};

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

const PILLARS = ["Pesi", "Cardio", "Equilibrio", "Articolazioni"];

const Pillars: React.FC = () => {
  const t = useCurrentFrame();
  return (
    <AbsoluteFill>
      <GridBg />
      <div style={{ position: "absolute", top: 260, left: 90, right: 90 }}>
        <div
          style={{
            fontSize: 100,
            fontWeight: 700,
            letterSpacing: -3,
            color: colors.plum,
            marginBottom: 40,
          }}
        >
          I <span style={{ color: colors.rose }}>4 pilastri</span>
        </div>
        {PILLARS.map((p, i) => (
          <div
            key={p}
            style={{
              opacity: interpolate(t, [6 + i * 9, 14 + i * 9], [0, 1], clamp),
              display: "flex",
              alignItems: "center",
              gap: 30,
              background: "#fff",
              borderRadius: 22,
              borderLeft: `14px solid ${colors.rose}`,
              padding: "22px 36px",
              marginBottom: 22,
              fontSize: 56,
              fontWeight: 700,
              color: colors.plum,
            }}
          >
            <span style={{ color: colors.rose }}>{i + 1}</span>
            {p}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Sets: React.FC = () => {
  const t = useCurrentFrame();
  const row = (reps: number, how: string, fill: number, appearAt: number) => (
    <div
      style={{
        opacity: interpolate(t, [appearAt, appearAt + 8], [0, 1], clamp),
        marginBottom: 50,
      }}
    >
      <div style={{ fontSize: 70, fontWeight: 700, color: colors.plum }}>
        Serie da <span style={{ color: colors.rose }}>{reps}</span>
      </div>
      <div style={{ fontSize: 44, color: colors.navy, margin: "8px 0 18px" }}>
        {how}
      </div>
      <div
        style={{
          height: 34,
          borderRadius: 17,
          background: "#fff",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${interpolate(t, [appearAt + 6, appearAt + 30], [0, fill], clamp)}%`,
            background: colors.rose,
          }}
        />
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      <GridBg />
      <div style={{ position: "absolute", top: 280, left: 90, right: 90 }}>
        <div
          style={{
            fontSize: 34,
            fontWeight: 700,
            letterSpacing: 5,
            color: colors.rose,
            marginBottom: 40,
          }}
        >
          COME INIZIARE CON I PESI
        </div>
        {row(5, "non deve essere faticosa", 35, 0)}
        {row(10, "lievemente faticosa", 70, f(4.5))}
      </div>
    </AbsoluteFill>
  );
};

const OverlayView: React.FC<{ o: Overlay; len: number }> = ({ o, len }) => {
  switch (o.kind) {
    case "media":
      return <Media src={o.src} len={len} />;
    case "image":
      return <Picture src={o.src} label={o.label} len={len} />;
    case "card":
      return <Card kicker={o.kicker} lines={o.lines} accent={o.accent} />;
    case "pillars":
      return <Pillars />;
    case "sets":
      return <Sets />;
  }
};

// ---------- Speaker, full screen or picture-in-picture ----------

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

// Full screen ↔ corner, plus a jump zoom on every other caption phrase.
const useSpeakerFrame = (corner: boolean) => {
  const frame = useCurrentFrame();
  const k = corner ? pipAmount(frame) : 0;
  const take = data.segments.filter((s) => frame >= f(s.at)).length - 1;
  const punch = 1 + 0.08 * (Math.max(0, take) % 2) * (1 - k);
  const feather = `rgba(0,0,0,${1 - k})`;
  const outer: React.CSSProperties = corner
    ? {
        transformOrigin: "100% 100%",
        transform: `scale(${1 - (1 - PIP_SCALE) * k})`,
        overflow: "hidden",
        WebkitMaskImage: `linear-gradient(to right, ${feather}, #000 22%), linear-gradient(to bottom, ${feather}, #000 18%)`,
        WebkitMaskComposite: "source-in",
      }
    : {};
  const inner: React.CSSProperties = {
    transform: `scale(${punch})`,
    transformOrigin: "50% 35%",
  };
  return { outer, inner };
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

// Full screen, under the overlays: carries her voice.
const Speaker: React.FC = () => {
  const { inner } = useSpeakerFrame(false);
  return (
    <AbsoluteFill style={inner}>
      <Takes />
    </AbsoluteFill>
  );
};

// Over the overlays, only during the corner spans.
const SpeakerCorner: React.FC = () => {
  const frame = useCurrentFrame();
  const { outer, inner } = useSpeakerFrame(true);
  if (!PIP_SPANS.some(({ start, end }) => frame >= start && frame < end)) {
    return null;
  }
  return (
    <AbsoluteFill style={outer}>
      <AbsoluteFill style={inner}>
        <Takes muted />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Her cut-out (public/allenamento/fast/matte_8122.webm, first 4 s of the
// clip) drawn over the opening title so the title sits behind her.
const HOOK_END = f(at("8122", 3.4)) + FADE;
const SpeakerMatte: React.FC = () => {
  const { inner } = useSpeakerFrame(false);
  const first = data.segments[0];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={inner}>
        <Sequence durationInFrames={HOOK_END}>
          <OffthreadVideo
            transparent
            muted
            src={file("fast/matte_8122.webm")}
            trimBefore={f(first.from)}
            style={fill}
          />
        </Sequence>
      </AbsoluteFill>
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

// Warm light flash on every switch between her and the b-roll.
const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  let o = 0;
  for (const { start, end } of PIP_SPANS) {
    for (const b of [start + FADE / 2, end - FADE / 2]) {
      o = Math.max(
        o,
        interpolate(frame, [b - 6, b, b + 8], [0, 0.85, 0], clamp),
      );
    }
  }
  if (o === 0) return null;
  return (
    <AbsoluteFill
      style={{
        opacity: o,
        background:
          "radial-gradient(circle at 65% 40%, rgba(255,246,236,1) 0%, rgba(255,214,190,0.85) 45%, rgba(246,193,204,0.4) 80%, rgba(246,193,204,0) 100%)",
      }}
    />
  );
};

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
  r < GAPS.length ? GAPS[r][0] : ALLENAMENTO_DURATION;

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
  // Colour and place follow the picture as it is right now: plum on the
  // light cards and pictures, white over video; above the corner picture
  // while she is in the corner.
  const cue = OVERLAYS.find((c) => frame >= c.start && frame < c.until);
  const light = cue !== undefined && cue.o.kind !== "media";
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

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [HOOK_END - 8, HOOK_END], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top: 250,
        left: 50,
        right: 50,
        opacity: o,
        filter: `blur(${(1 - o) * 8}px)`,
        textAlign: "center",
        fontFamily: interTight,
        lineHeight: 0.98,
        letterSpacing: -4,
      }}
    >
      <div style={{ fontSize: 96, fontWeight: 300, color: colors.plum }}>
        <Reveal
          text="Menopausa:"
          start={2}
          now={frame}
          step={1}
          dur={8}
          seed={7}
        />
      </div>
      <div style={{ fontSize: 124, fontWeight: 700, color: colors.rose }}>
        <Reveal
          text="perché la pancia"
          start={10}
          now={frame}
          step={1}
          dur={8}
          seed={19}
        />
      </div>
      <div style={{ fontSize: 190, fontWeight: 700, color: colors.rose }}>
        <Reveal
          text="cresce?"
          start={24}
          now={frame}
          step={1.2}
          dur={8}
          seed={43}
        />
      </div>
    </div>
  );
};

export const AllenamentoMenopausa: React.FC = () => (
  <AbsoluteFill
    style={{ backgroundColor: colors.pink, fontFamily: interTight }}
  >
    <Speaker />
    <Hook />
    <SpeakerMatte />
    {OVERLAYS.map(({ start, until, o, slideIn, outAt }) => (
      <Sequence key={start} from={start} durationInFrames={until - start}>
        <Slider start={start} slideIn={slideIn} outAt={outAt}>
          <OverlayView o={o} len={until - start} />
        </Slider>
      </Sequence>
    ))}
    <SpeakerCorner />
    <Flash />
    <Captions />
    <Sfx />
  </AbsoluteFill>
);
