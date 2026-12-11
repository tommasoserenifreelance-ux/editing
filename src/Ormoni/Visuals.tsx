import { interpolate, useCurrentFrame } from "remotion";
import { EASE, useIn } from "../Bonaccorso/Motion";
import { colors, sans, serif } from "../Bonaccorso/theme";

// Drawn scenes for the hormones explainer. Every graphic sits between y 280
// and y 1040 so the captions below (from y 1120) stay clear, and frames are
// relative to the scene's start.

const SKY = "#BFE0FF";
const MINT = "#7CF5C8";
const GOLD = "#FFD166";
const W = 1080;
const H = 1920;

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg
    width={W}
    height={H}
    viewBox={`0 0 ${W} ${H}`}
    style={{ position: "absolute" }}
  >
    <defs>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="8" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="18" />
      </filter>
    </defs>
    {children}
  </svg>
);

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

// ---------------------------------------------------------------- Body

// Paths the hormone dots travel along, inside a neutral figure.
const LANES: [number, number, number, number][] = [
  [540, 330, 540, 400],
  [540, 440, 540, 700],
  [480, 450, 485, 690],
  [600, 450, 595, 690],
  [430, 445, 365, 730],
  [650, 445, 715, 730],
  [505, 715, 490, 1010],
  [575, 715, 590, 1010],
];
const DOT_COLORS = [colors.white, SKY, MINT, GOLD, SKY, colors.white];

// A neutral human figure with glowing hormone dots streaming through it.
// `count` dots show (they fade in as it grows); `lit` brightens everything.
export const Body: React.FC<{
  count?: number;
  countFrom?: number;
  countTo?: number;
  countAt?: number;
  litAt?: number;
  bubbleAt?: number;
}> = ({
  count = 30,
  countFrom,
  countTo,
  countAt = 0,
  litAt,
  bubbleAt,
}) => {
  const frame = useCurrentFrame();
  const enter = useIn(0, 14);
  const countIn = useIn(countAt, 40);
  const litIn = useIn(litAt ?? 0, 20);
  const bubbleIn = useIn(bubbleAt ?? 0, 10);
  const grow =
    countFrom !== undefined && countTo !== undefined
      ? lerp(countFrom, countTo, countIn)
      : count;
  const lit = litAt === undefined ? 0 : litIn;
  const bubble = bubbleAt === undefined ? 0 : bubbleIn;
  const dots = Array.from({ length: 60 }, (_, i) => {
    const lane = LANES[i % LANES.length];
    const speed = 0.006 + ((i * 7) % 5) * 0.002;
    const f = (((i * 0.137 + frame * speed) % 1) + 1) % 1;
    const wobble = Math.sin(frame / 9 + i) * 6;
    return {
      x: lerp(lane[0], lane[2], f) + wobble,
      y: lerp(lane[1], lane[3], f),
      r: 7 + (i % 4) * 2,
      c: DOT_COLORS[i % DOT_COLORS.length],
      a: clamp(grow - i),
    };
  });
  return (
    <Svg>
      <g
        opacity={enter}
        transform={`translate(0 ${(1 - enter) * 40})`}
      >
        <g filter="url(#soft)" opacity={0.25 + 0.35 * lit}>
          <BodyShape fill={SKY} />
        </g>
        <g opacity={0.16 + 0.1 * lit}>
          <BodyShape fill={colors.white} />
        </g>
        {dots.map((d, i) => (
          <circle
            key={i}
            cx={d.x}
            cy={d.y}
            r={d.r * (1 + 0.4 * lit)}
            fill={d.c}
            opacity={d.a * (0.75 + 0.25 * lit)}
            filter="url(#glow)"
          />
        ))}
      </g>
      {bubbleAt !== undefined && (
        <g
          opacity={bubble}
          transform={`translate(700 330) scale(${0.7 + 0.3 * bubble}) translate(-700 -330)`}
        >
          <rect x={600} y={250} width={340} height={120} rx={40} fill={colors.white} />
          <path d="M650 365 L630 420 L700 368 Z" fill={colors.white} />
          <text
            x={770}
            y={327}
            textAnchor="middle"
            fontFamily={serif}
            fontStyle="italic"
            fontWeight={600}
            fontSize={48}
            fill={colors.blue}
          >
            ormonale!
          </text>
        </g>
      )}
    </Svg>
  );
};

const BodyShape: React.FC<{ fill: string }> = ({ fill }) => (
  <g fill={fill}>
    <circle cx={540} cy={340} r={62} />
    <rect x={515} y={390} width={50} height={50} rx={18} />
    <path d="M430 430 Q540 405 650 430 Q672 560 640 700 L440 700 Q408 560 430 430 Z" />
    <path
      d="M432 438 L360 735"
      stroke={fill}
      strokeWidth={56}
      strokeLinecap="round"
    />
    <path
      d="M648 438 L720 735"
      stroke={fill}
      strokeWidth={56}
      strokeLinecap="round"
    />
    <path
      d="M500 690 L488 1015"
      stroke={fill}
      strokeWidth={72}
      strokeLinecap="round"
    />
    <path
      d="M580 690 L592 1015"
      stroke={fill}
      strokeWidth={72}
      strokeLinecap="round"
    />
  </g>
);

// ---------------------------------------------------------------- Key & locks

// Three cells with different locks; a key tries the first two, then fits the
// third (`fitAt`), which lights up.
export const KeyLock: React.FC<{ fitAt: number }> = ({ fitAt }) => {
  const frame = useCurrentFrame();
  const enter = useIn(0, 12);
  const cells = [200, 540, 880];
  const stops = [fitAt - 44, fitAt - 22, fitAt];
  // Key x: glides from off-screen left to each cell in turn.
  const kx = interpolate(
    frame,
    [0, stops[0] - 6, stops[0] + 6, stops[1] - 6, stops[1] + 6, stops[2] - 6],
    [-120, cells[0], cells[0], cells[1], cells[1], cells[2]],
    { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  // A small "no" shake at the two wrong locks, a drop in at the right one.
  const shake = (at: number) =>
    frame > at - 6 && frame < at + 6 ? Math.sin((frame - at) * 1.6) * 12 : 0;
  const drop = useIn(fitAt - 4, 6);
  const fit = useIn(fitAt, 12);
  const Lock: React.FC<{ i: number; x: number }> = ({ i, x }) => {
    const y = 700;
    const shapes = [
      <circle key="c" cx={x} cy={y - 150} r={22} fill={colors.navy} />,
      <rect key="r" x={x - 22} y={y - 172} width={44} height={44} rx={6} fill={colors.navy} />,
      <path key="t" d={`M${x - 26} ${y - 128} L${x} ${y - 176} L${x + 26} ${y - 128} Z`} fill={colors.navy} />,
    ];
    const on = i === 2 ? fit : 0;
    return (
      <g opacity={enter}>
        {i === 2 && (
          <circle cx={x} cy={y} r={170 + 30 * on} fill={MINT} opacity={0.35 * on} filter="url(#soft)" />
        )}
        <circle
          cx={x}
          cy={y}
          r={130}
          fill={i === 2 ? `rgba(124,245,200,${0.25 + 0.5 * on})` : "rgba(191,224,255,0.25)"}
          stroke={colors.white}
          strokeWidth={6}
        />
        <circle cx={x} cy={y + 10} r={42} fill="rgba(255,255,255,0.35)" />
        <rect x={x - 40} y={y - 196} width={80} height={90} rx={18} fill={colors.white} />
        {shapes[i]}
      </g>
    );
  };
  return (
    <Svg>
      {cells.map((x, i) => (
        <Lock key={i} i={i} x={x} />
      ))}
      <g
        transform={`translate(${kx + shake(stops[0]) + shake(stops[1])} ${360 + drop * 30})`}
        opacity={enter}
      >
        <circle cx={0} cy={-80} r={34} fill="none" stroke={GOLD} strokeWidth={14} />
        <rect x={-8} y={-48} width={16} height={60} fill={GOLD} />
        <path d="M-20 12 L0 -20 L20 12 Z" fill={GOLD} transform="translate(0 6) scale(1 -1)" />
      </g>
    </Svg>
  );
};

// ---------------------------------------------------------------- Pool

// An olympic pool seen from above; a single drop falls in the middle.
export const Pool: React.FC<{ dropAt: number; bare?: boolean }> = ({
  dropAt,
  bare,
}) => {
  const frame = useCurrentFrame();
  const enter = useIn(0, 12);
  const fall = useIn(dropAt - 10, 10);
  const x0 = 250;
  const y0 = 330;
  const w = 580;
  const h = 700;
  const ripples = [0, 10, 20].map((d) =>
    interpolate(frame, [dropAt + d, dropAt + d + 40], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  return (
    <Svg>
      <g opacity={enter} transform={`translate(0 ${(1 - enter) * 40})`}>
        {!bare && (<>
        <rect x={x0 - 24} y={y0 - 24} width={w + 48} height={h + 48} rx={20} fill="rgba(255,255,255,0.9)" />
        <rect x={x0} y={y0} width={w} height={h} fill="#3FA8F0" />
        {Array.from({ length: 7 }, (_, i) => (
          <line
            key={i}
            x1={x0 + ((i + 1) * w) / 8}
            y1={y0}
            x2={x0 + ((i + 1) * w) / 8}
            y2={y0 + h}
            stroke={colors.white}
            strokeWidth={5}
            strokeDasharray="14 12"
            opacity={0.8}
          />
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <path
            key={i}
            d={`M${x0 + 20} ${y0 + 40 + i * 70} q 40 ${Math.sin(frame / 12 + i) * 10} 80 0 t 80 0`}
            stroke="rgba(255,255,255,0.35)"
            strokeWidth={4}
            fill="none"
          />
        ))}
        </>)}
        {ripples.map((r, i) => (
          <circle
            key={i}
            cx={540}
            cy={680}
            r={10 + r * 160}
            fill="none"
            stroke={colors.white}
            strokeWidth={6}
            opacity={(1 - r) * (r > 0 ? 1 : 0)}
          />
        ))}
      </g>
      {frame < dropAt + 2 && (
        <path
          d="M540 0 C 526 26 520 40 520 52 a 20 20 0 0 0 40 0 C 560 40 554 26 540 0 Z"
          fill={colors.white}
          transform={`translate(0 ${lerp(160, 620, fall)})`}
          opacity={enter}
          filter="url(#glow)"
        />
      )}
    </Svg>
  );
};

// ---------------------------------------------------------------- Brain

// Brain outline with the pea-sized pituitary below; on `sendAt` it sends
// signals down the body.
export const Brain: React.FC<{ peaAt: number; sendAt: number }> = ({
  peaAt,
  sendAt,
}) => {
  const frame = useCurrentFrame();
  const enter = useIn(0, 14);
  const pea = useIn(peaAt, 10);
  const pulse = 1 + 0.12 * Math.sin(frame / 5) * pea;
  const sending = frame >= sendAt;
  return (
    <Svg>
      <g opacity={enter} transform={`translate(0 ${(1 - enter) * 40})`}>
        <path
          d="M540 330 C 420 300 300 350 290 460 C 240 500 260 600 330 630 C 360 690 460 700 540 670 C 620 700 720 690 750 630 C 820 600 840 500 790 460 C 780 350 660 300 540 330 Z"
          fill="rgba(191,224,255,0.22)"
          stroke={colors.white}
          strokeWidth={8}
        />
        <path d="M540 335 L540 665" stroke={colors.white} strokeWidth={6} opacity={0.7} />
        {[
          "M360 430 q 40 -40 80 0 t 70 10",
          "M330 540 q 50 -30 90 10 t 90 -10",
          "M400 620 q 40 -30 90 0",
          "M570 420 q 40 -40 80 0 t 70 20",
          "M580 530 q 50 -30 90 10 t 80 -10",
          "M590 620 q 40 -30 90 0",
        ].map((d, i) => (
          <path key={i} d={d} stroke={colors.white} strokeWidth={6} fill="none" opacity={0.6} strokeLinecap="round" />
        ))}
        <path d="M540 670 L540 740" stroke={colors.white} strokeWidth={10} strokeLinecap="round" />
      </g>
      <circle cx={540} cy={770} r={60 * pea} fill={MINT} opacity={0.35} filter="url(#soft)" />
      <circle cx={540} cy={770} r={26 * pea * pulse} fill={MINT} filter="url(#glow)" />
      {sending &&
        Array.from({ length: 8 }, (_, i) => {
          const t = ((frame - sendAt) / 28 + i / 8) % 1;
          const side = i % 2 === 0 ? -1 : 1;
          return (
            <circle
              key={i}
              cx={540 + side * t * (90 + (i % 3) * 60)}
              cy={800 + t * 230}
              r={10}
              fill={i % 3 === 0 ? GOLD : SKY}
              opacity={(1 - t) * clamp((frame - sendAt) / 6)}
              filter="url(#glow)"
            />
          );
        })}
    </Svg>
  );
};

// ---------------------------------------------------------------- Thermostat

// A thermostat dial climbs to 21° and holds there.
export const Thermostat: React.FC<{ setAt: number }> = ({ setAt }) => {
  const enter = useIn(0, 12);
  const t = useIn(setAt - 20, 26);
  const deg = Math.round(lerp(14, 21, t));
  const angle = lerp(-120, 30, t);
  const cx = 540;
  const cy = 660;
  return (
    <Svg>
      <g opacity={enter} transform={`translate(0 ${(1 - enter) * 40})`}>
        <circle cx={cx} cy={cy} r={260} fill="rgba(255,255,255,0.12)" />
        <circle cx={cx} cy={cy} r={220} fill={colors.navy} stroke={colors.white} strokeWidth={10} />
        {Array.from({ length: 31 }, (_, i) => {
          const a = ((-150 + i * 10) * Math.PI) / 180;
          const lit = -150 + i * 10 <= angle;
          return (
            <line
              key={i}
              x1={cx + Math.sin(a) * 180}
              y1={cy - Math.cos(a) * 180}
              x2={cx + Math.sin(a) * (i % 5 === 0 ? 150 : 162)}
              y2={cy - Math.cos(a) * (i % 5 === 0 ? 150 : 162)}
              stroke={lit ? MINT : "rgba(255,255,255,0.4)"}
              strokeWidth={i % 5 === 0 ? 8 : 5}
              strokeLinecap="round"
            />
          );
        })}
        <g transform={`rotate(${angle} ${cx} ${cy})`}>
          <line x1={cx} y1={cy} x2={cx} y2={cy - 140} stroke={colors.white} strokeWidth={10} strokeLinecap="round" />
        </g>
        <circle cx={cx} cy={cy} r={22} fill={colors.white} />
        <text x={cx} y={cy + 120} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={88} fill={colors.white}>
          {deg}°
        </text>
      </g>
    </Svg>
  );
};

// ---------------------------------------------------------------- Alarm clock

// An alarm clock rings on `ringAt`. With `stress`, it never stops: it turns
// red and cracks.
export const Clock: React.FC<{ ringAt: number; stress?: boolean }> = ({
  ringAt,
  stress,
}) => {
  const frame = useCurrentFrame();
  const enter = useIn(0, 12);
  const ringing = stress ? true : frame >= ringAt && frame < ringAt + 30;
  const shake = ringing ? Math.sin(frame * 2.2) * (stress ? 7 : 5) : 0;
  const redIn = useIn(ringAt, 30);
  const crackIn = useIn(ringAt + 10, 20);
  const red = stress ? redIn : 0;
  const crack = stress ? crackIn : 0;
  const cx = 540;
  const cy = 680;
  const face = `rgb(${lerp(255, 255, red)},${lerp(255, 210, red)},${lerp(255, 210, red)})`;
  const hour = (frame * 0.4) % 360;
  return (
    <Svg>
      <g
        opacity={enter}
        transform={`translate(0 ${(1 - enter) * 40}) rotate(${shake} ${cx} ${cy})`}
      >
        <circle cx={cx - 150} cy={cy - 190} r={70} fill={lerp(0, 1, red) > 0.5 ? "#F25C5C" : colors.white} />
        <circle cx={cx + 150} cy={cy - 190} r={70} fill={lerp(0, 1, red) > 0.5 ? "#F25C5C" : colors.white} />
        <rect x={cx - 12} y={cy - 280} width={24} height={60} rx={10} fill={colors.white} />
        <line x1={cx - 150} y1={cy + 190} x2={cx - 190} y2={cy + 260} stroke={colors.white} strokeWidth={18} strokeLinecap="round" />
        <line x1={cx + 150} y1={cy + 190} x2={cx + 190} y2={cy + 260} stroke={colors.white} strokeWidth={18} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={240} fill={stress ? "#F25C5C" : colors.blue} stroke={colors.white} strokeWidth={14} />
        <circle cx={cx} cy={cy} r={200} fill={face} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * 30 * Math.PI) / 180;
          return (
            <circle key={i} cx={cx + Math.sin(a) * 170} cy={cy - Math.cos(a) * 170} r={9} fill={colors.navy} />
          );
        })}
        <g transform={`rotate(${210 + hour / 12} ${cx} ${cy})`}>
          <line x1={cx} y1={cy} x2={cx} y2={cy - 100} stroke={colors.navy} strokeWidth={16} strokeLinecap="round" />
        </g>
        <g transform={`rotate(${hour} ${cx} ${cy})`}>
          <line x1={cx} y1={cy} x2={cx} y2={cy - 150} stroke={colors.navy} strokeWidth={10} strokeLinecap="round" />
        </g>
        <circle cx={cx} cy={cy} r={16} fill={colors.navy} />
        {stress && (
          <path
            d={`M${cx - 120} ${cy - 120} l 60 50 l -20 40 l 70 30 l -10 60 l 60 40`}
            stroke={colors.navy}
            strokeWidth={6}
            fill="none"
            strokeDasharray={600}
            strokeDashoffset={600 * (1 - crack)}
            strokeLinecap="round"
          />
        )}
      </g>
      {ringing &&
        [-1, 1].map((s) => (
          <g key={s} opacity={0.8}>
            {[0, 1, 2].map((k) => (
              <path
                key={k}
                d={`M${cx + s * (290 + k * 36)} ${cy - 280 + k * 10} q ${s * 24} 40 0 80`}
                stroke={colors.white}
                strokeWidth={8}
                fill="none"
                strokeLinecap="round"
                opacity={(Math.sin(frame / 2 + k) + 1) / 2}
              />
            ))}
          </g>
        ))}
    </Svg>
  );
};

// ---------------------------------------------------------------- Gauge

// A speedometer; the needle swings from `from` to `to` (0-1) on `moveAt`.
// With `slow`, the arc greys out as it drops.
export const Gauge: React.FC<{
  from: number;
  to: number;
  moveAt: number;
  slow?: boolean;
}> = ({ from, to, moveAt, slow }) => {
  const frame = useCurrentFrame();
  const enter = useIn(0, 12);
  const t = useIn(moveAt, 22);
  const v = lerp(from, to, t) + Math.sin(frame / 3) * 0.008;
  const cx = 540;
  const cy = 820;
  const r = 300;
  const angle = lerp(-90, 90, v);
  const arc = (a0: number, a1: number) => {
    const p = (a: number) => [
      cx + Math.sin((a * Math.PI) / 180) * r,
      cy - Math.cos((a * Math.PI) / 180) * r,
    ];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    return `M${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`;
  };
  const grey = slow ? t : 0;
  return (
    <Svg>
      <g opacity={enter} transform={`translate(0 ${(1 - enter) * 40})`}>
        <path d={arc(-90, 90)} stroke="rgba(255,255,255,0.18)" strokeWidth={50} fill="none" strokeLinecap="round" />
        <path
          d={arc(-90, Math.max(-89, angle))}
          stroke={grey > 0.5 ? "rgba(255,255,255,0.5)" : MINT}
          strokeWidth={50}
          fill="none"
          strokeLinecap="round"
          filter="url(#glow)"
        />
        {Array.from({ length: 11 }, (_, i) => {
          const a = ((-90 + i * 18) * Math.PI) / 180;
          return (
            <line
              key={i}
              x1={cx + Math.sin(a) * 230}
              y1={cy - Math.cos(a) * 230}
              x2={cx + Math.sin(a) * 250}
              y2={cy - Math.cos(a) * 250}
              stroke={colors.white}
              strokeWidth={6}
              strokeLinecap="round"
            />
          );
        })}
        <g transform={`rotate(${angle} ${cx} ${cy})`}>
          <path d={`M${cx - 14} ${cy} L${cx} ${cy - 240} L${cx + 14} ${cy} Z`} fill={colors.white} />
        </g>
        <circle cx={cx} cy={cy} r={34} fill={colors.white} />
        <circle cx={cx} cy={cy} r={14} fill={colors.navy} />
        <text x={cx - 240} y={cy + 90} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={40} fill={colors.white}>
          lento
        </text>
        <text x={cx + 240} y={cy + 90} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={40} fill={colors.white}>
          veloce
        </text>
      </g>
    </Svg>
  );
};

// ---------------------------------------------------------------- Cell & sugar

// A cell with a door on top and sugar cubes in the blood above. With `open`,
// insulin opens the door on `doorAt` and the cubes go in; otherwise the door
// stays shut and the cubes pile up outside.
export const Cell: React.FC<{ doorAt: number; open: boolean }> = ({
  doorAt,
  open,
}) => {
  const frame = useCurrentFrame();
  const enter = useIn(0, 12);
  const doorIn = useIn(doorAt, 10);
  const door = open ? doorIn : 0;
  const cx = 540;
  const cy = 860;
  const r = 230;
  const cubes = Array.from({ length: 9 }, (_, i) => {
    const sx = 300 + (i % 5) * 120 + (i > 4 ? 60 : 0);
    const sy = 380 + (i > 4 ? 110 : 0) + Math.sin(frame / 8 + i) * 10;
    const go = interpolate(frame, [doorAt + 6 + i * 4, doorAt + 22 + i * 4], [0, 1], {
      easing: EASE,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    if (open) {
      // Through the door into the cell.
      const ex = cx - 120 + (i % 3) * 120;
      const ey = cy - 20 + Math.floor(i / 3) * 70;
      return { x: lerp(sx, ex, go), y: lerp(sy, ey, go), rot: i * 20 + frame };
    }
    // Bounce off the closed door and stay up in the blood.
    const hit = Math.sin(go * Math.PI) * 120;
    return { x: sx, y: sy + hit, rot: i * 20 + frame * 0.5 };
  });
  return (
    <Svg>
      <g opacity={enter}>
        {Array.from({ length: 6 }, (_, i) => (
          <ellipse
            key={i}
            cx={((i * 211 + frame * 3) % 1200) - 60}
            cy={330 + (i % 3) * 90}
            rx={34}
            ry={22}
            fill="#F25C5C"
            opacity={0.55}
          />
        ))}
        <circle cx={cx} cy={cy} r={r} fill="rgba(191,224,255,0.25)" stroke={colors.white} strokeWidth={10} />
        <circle cx={cx} cy={cy + 40} r={70} fill="rgba(255,255,255,0.3)" />
        {/* Door: two flaps that swing apart. */}
        <rect
          x={cx - 70 - 60 * door}
          y={cy - r - 22}
          width={70}
          height={44}
          rx={10}
          fill={open ? MINT : GOLD}
        />
        <rect
          x={cx + 60 * door}
          y={cy - r - 22}
          width={70}
          height={44}
          rx={10}
          fill={open ? MINT : GOLD}
        />
        {cubes.map((c, i) => (
          <rect
            key={i}
            x={c.x - 26}
            y={c.y - 26}
            width={52}
            height={52}
            rx={8}
            fill={colors.white}
            transform={`rotate(${c.rot % 360} ${c.x} ${c.y})`}
          />
        ))}
      </g>
    </Svg>
  );
};

// ---------------------------------------------------------------- Balance

// A balance with labelled pans. `tilts` lists [frame, tilt] keyframes
// (-1 = left pan down, 1 = right pan down).
export const Balance: React.FC<{
  left: string;
  right: string;
  leftAt: number;
  rightAt: number;
  tilts: [number, number][];
}> = ({ left, right, leftAt, rightAt, tilts }) => {
  const frame = useCurrentFrame();
  const enter = useIn(0, 12);
  const tilt =
    tilts.length > 1
      ? interpolate(
          frame,
          tilts.map((k) => k[0]),
          tilts.map((k) => k[1]),
          { easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        )
      : tilts[0]?.[1] ?? 0;
  const angle = tilt * 14;
  const cx = 540;
  const cy = 480;
  const arm = 290;
  const a = (angle * Math.PI) / 180;
  const lx = cx - Math.cos(a) * arm;
  const ly = cy - Math.sin(a) * arm;
  const rx = cx + Math.cos(a) * arm;
  const ry = cy + Math.sin(a) * arm;
  const l = useIn(leftAt, 8);
  const rt = useIn(rightAt, 8);
  const Pan: React.FC<{ x: number; y: number; label: string; on: number }> = ({
    x,
    y,
    label,
    on,
  }) => (
    <g>
      <line x1={x} y1={y} x2={x - 110} y2={y + 200} stroke={GOLD} strokeWidth={5} />
      <line x1={x} y1={y} x2={x + 110} y2={y + 200} stroke={GOLD} strokeWidth={5} />
      <path d={`M${x - 140} ${y + 200} Q ${x} ${y + 290} ${x + 140} ${y + 200} Z`} fill={GOLD} />
      <g opacity={on} transform={`translate(0 ${(1 - on) * 20})`}>
        <rect x={x - 135} y={y + 300} width={270} height={74} rx={37} fill={colors.white} />
        <text x={x} y={y + 350} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={label.length > 10 ? 30 : 36} fill={colors.navy}>
          {label}
        </text>
      </g>
    </g>
  );
  return (
    <Svg>
      <g opacity={enter} transform={`translate(0 ${(1 - enter) * 40})`}>
        <rect x={cx - 14} y={cy} width={28} height={470} fill={GOLD} />
        <path d={`M${cx - 150} ${cy + 500} L${cx + 150} ${cy + 500} L${cx + 90} ${cy + 460} L${cx - 90} ${cy + 460} Z`} fill={GOLD} />
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={GOLD} strokeWidth={18} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={26} fill={GOLD} />
        <Pan x={lx} y={ly} label={left} on={l} />
        <Pan x={rx} y={ry} label={right} on={rt} />
      </g>
    </Svg>
  );
};
