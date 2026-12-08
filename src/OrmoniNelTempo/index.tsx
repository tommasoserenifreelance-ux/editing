import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
} from "remotion";
import { interTight, pinkColors as colors } from "../EleonoraPiccolo/brand";

// Animated chart: hormone levels over a lifetime, man vs woman. Curves are
// illustrative (shape, not data): after menopause oestrogen and progesterone
// fall while FSH and LH rise.
export const ORMONI_FPS = 30;

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
const ease = (t: number, a: number, d = 12) =>
  interpolate(t, [a, a + d], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

// ---------- Curves (age in years → level 0..1) ----------

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// Deterministic wobble so perimenopause looks irregular.
const wobble = (x: number) =>
  Math.sin(x * 2.1) * 0.5 +
  Math.sin(x * 5.3 + 1) * 0.3 +
  Math.sin(x * 9.7) * 0.2;

const MENO = 51;
const testosterone = (a: number) =>
  0.08 + 0.77 * smoothstep(10, 18, a) - 0.33 * smoothstep(32, 85, a);
const cycles = (a: number, period: number, phase: number) =>
  Math.sin((2 * Math.PI * a) / period + phase);
const fertile = (a: number) =>
  smoothstep(9, 14, a) * (1 - smoothstep(MENO - 2, MENO + 3, a));
const peri = (a: number) =>
  smoothstep(41, 46, a) * (1 - smoothstep(MENO, MENO + 2, a));

const estrogen = (a: number) =>
  0.08 +
  fertile(a) * (0.36 + 0.13 * cycles(a, 3.2, 0)) +
  peri(a) * 0.2 * wobble(a * 1.7);
const progesterone = (a: number) =>
  0.05 +
  smoothstep(9, 14, a) *
    (1 - smoothstep(44, MENO, a)) *
    (0.2 + 0.08 * cycles(a, 3.2, 1.6));
const lh = (a: number) =>
  0.1 +
  fertile(a) * (0.12 + 0.12 * Math.max(0, cycles(a, 3.2, -0.4)) ** 3) +
  smoothstep(MENO - 2, MENO + 4, a) * 0.42 +
  peri(a) * 0.08 * wobble(a * 2.3);
const fsh = (a: number) =>
  0.1 +
  smoothstep(9, 14, a) * 0.06 +
  smoothstep(40, MENO + 2, a) * 0.66 +
  peri(a) * 0.1 * wobble(a * 1.3 + 2);

// ---------- Chart ----------

const W = 900;
const H = 760;
const MAX_AGE = 80;
const x = (a: number) => (a / MAX_AGE) * W;
const y = (v: number) => H - v * H;
const path = (fn: (a: number) => number) => {
  let d = "";
  for (let a = 0; a <= MAX_AGE; a += 0.1) {
    d += `${a ? "L" : "M"}${x(a).toFixed(1)},${y(Math.min(1, Math.max(0, fn(a)))).toFixed(1)}`;
  }
  return d;
};

type Line = {
  name: string;
  fn: (a: number) => number;
  color: string;
  dash?: string;
};

const Chart: React.FC<{
  lines: Line[];
  age: number; // revealed up to this age
  id: string;
}> = ({ lines, age, id }) => (
  <svg width={W + 60} height={H + 90} viewBox={`-50 -10 ${W + 60} ${H + 90}`}>
    <defs>
      <clipPath id={id}>
        <rect x={-10} y={-10} width={x(age) + 10} height={H + 20} />
      </clipPath>
    </defs>
    {[20, 40, 60, 80].map((a) => (
      <line
        key={a}
        x1={x(a)}
        x2={x(a)}
        y1={0}
        y2={H}
        stroke={colors.grid}
        strokeWidth={2}
        strokeDasharray="6 8"
      />
    ))}
    <line x1={0} x2={W} y1={H} y2={H} stroke={colors.navy} strokeWidth={3} />
    <line x1={0} x2={0} y1={0} y2={H} stroke={colors.navy} strokeWidth={3} />
    {[0, 20, 40, 60, 80].map((a) => (
      <text
        key={a}
        x={x(a)}
        y={H + 44}
        textAnchor="middle"
        fontSize={30}
        fill={colors.muted}
        fontFamily={interTight}
      >
        {a === 80 ? "80+" : a}
      </text>
    ))}
    <text
      x={-18}
      y={20}
      textAnchor="end"
      fontSize={26}
      fill={colors.muted}
      fontFamily={interTight}
    >
      Alto
    </text>
    <text
      x={-18}
      y={H}
      textAnchor="end"
      fontSize={26}
      fill={colors.muted}
      fontFamily={interTight}
    >
      Basso
    </text>
    <g clipPath={`url(#${id})`}>
      {lines.map((l) => (
        <path
          key={l.name}
          d={path(l.fn)}
          fill="none"
          stroke={l.color}
          strokeWidth={l.dash ? 6 : 7}
          strokeDasharray={l.dash}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </g>
    {age > 0 && age < MAX_AGE ? (
      <line
        x1={x(age)}
        x2={x(age)}
        y1={0}
        y2={H}
        stroke={colors.plum}
        strokeWidth={3}
        opacity={0.5}
      />
    ) : null}
  </svg>
);

// ---------- Scenes ----------

const MALE: Line[] = [
  { name: "Testosterone", fn: testosterone, color: colors.navy },
];
const FEMALE: Line[] = [
  { name: "Estrogeni", fn: estrogen, color: colors.plum },
  { name: "Progesterone", fn: progesterone, color: "#7BA05B" },
  { name: "LH", fn: lh, color: colors.rose },
  { name: "FSH", fn: fsh, color: "#D9A441", dash: "2 12" },
];

const Legend: React.FC<{ lines: Line[]; t: number }> = ({ lines, t }) => (
  <div
    style={{
      display: "flex",
      flexWrap: "wrap",
      gap: "14px 34px",
      marginTop: 10,
    }}
  >
    {lines.map((l, i) => (
      <div
        key={l.name}
        style={{
          opacity: ease(t, 6 + i * 4),
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontSize: 34,
          fontWeight: 700,
          color: colors.navy,
        }}
      >
        <span
          style={{
            width: 46,
            height: 0,
            borderTop: `7px ${l.dash ? "dotted" : "solid"} ${l.color}`,
          }}
        />
        {l.name}
      </div>
    ))}
  </div>
);

const Caption: React.FC<{
  t: number;
  at: number;
  until: number;
  children: React.ReactNode;
}> = ({ t, at, until, children }) => {
  const k = Math.min(ease(t, at, 10), 1 - ease(t, until - 8, 8));
  if (k <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        opacity: k,
        transform: `translateY(${(1 - k) * 24}px)`,
        fontSize: 60,
        lineHeight: 1.18,
        fontWeight: 300,
        letterSpacing: -1,
        color: colors.plum,
      }}
    >
      {children}
    </div>
  );
};

const Accent: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <b style={{ color: colors.rose, fontWeight: 700 }}>{children}</b>
);

const Title: React.FC<{
  kicker: string;
  children: React.ReactNode;
  t: number;
}> = ({ kicker, children, t }) => (
  <div
    style={{
      opacity: ease(t, 0),
      transform: `translateY(${(1 - ease(t, 0)) * 30}px)`,
    }}
  >
    {kicker ? (
      <div
        style={{
          fontSize: 32,
          fontWeight: 700,
          letterSpacing: 5,
          color: colors.rose,
        }}
      >
        {kicker}
      </div>
    ) : null}
    <div
      style={{
        fontSize: 108,
        fontWeight: 700,
        letterSpacing: -3,
        lineHeight: 1.02,
        color: colors.plum,
        marginTop: 14,
      }}
    >
      {children}
    </div>
  </div>
);

const Frame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill
    style={{
      backgroundColor: colors.pink,
      backgroundImage: `linear-gradient(${colors.grid} 2px, transparent 2px), linear-gradient(90deg, ${colors.grid} 2px, transparent 2px)`,
      backgroundSize: "90px 90px",
      fontFamily: interTight,
      padding: "200px 70px 0 90px",
    }}
  >
    {children}
  </AbsoluteFill>
);

const Intro: React.FC = () => {
  const t = useCurrentFrame();
  return (
    <Frame>
      <div style={{ marginTop: 420 }}>
        <Title kicker="ORMONI NEL TEMPO" t={t}>
          Uomo e donna:
          <br />
          <span style={{ color: colors.rose }}>due storie diverse</span>
        </Title>
        <div
          style={{
            opacity: ease(t, 18),
            fontSize: 58,
            fontWeight: 300,
            color: colors.navy,
            marginTop: 40,
            lineHeight: 1.25,
          }}
        >
          Come cambiano gli ormoni
          <br />
          dalla nascita agli 80 anni
        </div>
      </div>
    </Frame>
  );
};

const MALE_LEN = 7.5;
const Male: React.FC = () => {
  const t = useCurrentFrame();
  const age = interpolate(t, [15, 15 + 4 * ORMONI_FPS], [0, MAX_AGE], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <Frame>
      <Title kicker="NELL'UOMO" t={t}>
        Il testosterone
      </Title>
      <div style={{ marginTop: 50, opacity: ease(t, 4) }}>
        <Chart lines={MALE} age={age} id="male" />
        <div
          style={{
            textAlign: "center",
            fontSize: 30,
            color: colors.muted,
            marginTop: -6,
          }}
        >
          età (anni)
        </div>
      </div>
      <div style={{ position: "relative", marginTop: 90 }}>
        <Caption t={t} at={30} until={MALE_LEN * ORMONI_FPS}>
          Sale nella pubertà, poi <Accent>cala lentamente</Accent>, anno dopo
          anno.
          <br />
          Nessun crollo improvviso.
        </Caption>
      </div>
    </Frame>
  );
};

// Female chart: three phases, each with its own caption.
const F_DRAW = [
  { to: 44, at: 0.5, len: 5.5 },
  { to: 51, at: 6.5, len: 3 },
  { to: 80, at: 10, len: 3 },
];
const FEMALE_LEN = 19;
const Female: React.FC = () => {
  const t = useCurrentFrame();
  const s = t / ORMONI_FPS;
  let age = 0;
  let from = 0;
  for (const p of F_DRAW) {
    if (s >= p.at) {
      age = interpolate(s, [p.at, p.at + p.len], [from, p.to], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
    }
    from = p.to;
  }
  const f = (sec: number) => sec * ORMONI_FPS;
  const band = ease(t, f(6.5), 10);
  return (
    <Frame>
      <Title kicker="" t={t}>
        Nella donna
      </Title>
      <div style={{ marginTop: 40, opacity: ease(t, 4), position: "relative" }}>
        {/* Perimenopause band, then menopause line */}
        <div
          style={{
            position: "absolute",
            left: 50 + x(42),
            top: 10,
            width: x(MENO) - x(42),
            height: H,
            background: colors.rose,
            opacity: 0.12 * band,
            borderRadius: 8,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 50 + x(42) - 40,
            top: -36,
            width: x(MENO) - x(42) + 80,
            textAlign: "center",
            fontSize: 26,
            fontWeight: 700,
            color: colors.rose,
            opacity: band,
          }}
        >
          PERIMENOPAUSA
        </div>
        <div
          style={{
            position: "absolute",
            left: 50 + x(MENO),
            top: 10,
            height: H,
            borderLeft: `4px solid ${colors.plum}`,
            opacity: ease(t, f(9.5), 10),
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 50 + x(MENO) + 14,
            top: H - 34,
            fontSize: 26,
            fontWeight: 700,
            color: colors.plum,
            opacity: ease(t, f(9.5), 10),
          }}
        >
          MENOPAUSA
        </div>
        <Chart lines={FEMALE} age={age} id="female" />
        <div
          style={{
            textAlign: "center",
            fontSize: 30,
            color: colors.muted,
            marginTop: -6,
          }}
        >
          età (anni)
        </div>
      </div>
      <Legend lines={FEMALE} t={t} />
      <div style={{ position: "relative", marginTop: 50 }}>
        <Caption t={t} at={f(1)} until={f(6.5)}>
          Dalla pubertà, <Accent>estrogeni e progesterone</Accent> salgono e
          scendono ogni mese, con il ciclo.
        </Caption>
        <Caption t={t} at={f(6.6)} until={f(10)}>
          Dopo i 40, in <Accent>perimenopausa</Accent>, le oscillazioni
          diventano irregolari.
        </Caption>
        <Caption t={t} at={f(10.1)} until={f(FEMALE_LEN)}>
          Con la <Accent>menopausa</Accent> estrogeni e progesterone crollano,
          mentre FSH e LH salgono.
        </Caption>
      </div>
    </Frame>
  );
};

const Outro: React.FC = () => {
  const t = useCurrentFrame();
  return (
    <Frame>
      <div style={{ marginTop: 440 }}>
        <Title kicker="IL CORPO FEMMINILE" t={t}>
          Non è un
          <br />
          <span style={{ color: colors.rose }}>lento declino</span>
        </Title>
        <div
          style={{
            opacity: ease(t, 18),
            fontSize: 58,
            fontWeight: 300,
            color: colors.navy,
            marginTop: 40,
            lineHeight: 1.25,
          }}
        >
          È un cambiamento continuo.
          <br />
          <b style={{ fontWeight: 700, color: colors.plum }}>
            Conoscerlo aiuta a prendersene cura.
          </b>
        </div>
      </div>
    </Frame>
  );
};

const SCENES: [number, React.FC][] = [
  [3.5, Intro],
  [MALE_LEN, Male],
  [FEMALE_LEN, Female],
  [4.5, Outro],
];
export const ORMONI_DURATION = Math.round(
  SCENES.reduce((s, [d]) => s + d, 0) * ORMONI_FPS,
);

// Each scene slides in from the right over the previous one.
const SLIDE = 14;
const Slide: React.FC<{ children: React.ReactNode; first: boolean }> = ({
  children,
  first,
}) => {
  const t = useCurrentFrame();
  const k = first ? 1 : ease(t, 0, SLIDE);
  return (
    <AbsoluteFill style={{ transform: `translateX(${(1 - k) * 1080}px)` }}>
      {children}
    </AbsoluteFill>
  );
};

export const OrmoniNelTempo: React.FC = () => {
  let from = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: colors.pink }}>
      {SCENES.map(([d, Scene], i) => {
        const start = Math.round(from * ORMONI_FPS);
        from += d;
        return (
          <Sequence
            key={i}
            from={start}
            durationInFrames={ORMONI_DURATION - start}
          >
            <Slide first={i === 0}>
              <Scene />
            </Slide>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
