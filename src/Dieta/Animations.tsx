import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Backdrop, Chip, EASE, Title, useIn } from "../Bonaccorso/Motion";
import { colors, sans, serif } from "../Bonaccorso/theme";

// Full-screen blue cutaways for the rapid vs gradual weight-loss video. Their
// graphics sit in the top half (y 200-1000) so the captions stay clear. Cue
// frames are relative to each animation's start.

const SKY = "#BFE0FF";

const useCount = (start: number, dur: number, to: number) => {
  const frame = useCurrentFrame();
  return Math.round(
    interpolate(frame, [start, start + dur], [0, to], {
      easing: EASE,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
};

// 200 people split into two groups on "rapido" and "graduale", then the two
// programmes run as bars: 12 weeks against 36, counting up on their numbers.
export const TwoPaths: React.FC<{
  atRapid: number;
  at12: number;
  atGradual: number;
  at36: number;
}> = ({ atRapid, at12, atGradual, at36 }) => {
  const crowd = useIn(0, 14);
  const left = useIn(atRapid, 12);
  const right = useIn(atGradual, 12);
  const bar12 = useIn(at12 - 4, 14);
  const bar36 = useIn(at36 - 4, 18);
  const n12 = useCount(at12 - 4, 14, 12);
  const n36 = useCount(at36 - 4, 18, 36);
  // 200 dots: 20 columns x 10 rows; the left half drifts left as the rapid
  // group, the right half right as the gradual one.
  const dots = Array.from({ length: 200 }, (_, i) => {
    const col = i % 20;
    const row = Math.floor(i / 20);
    const isLeft = col < 10;
    const shift = isLeft ? -30 * left : 30 * right;
    const lit = isLeft ? left : right;
    return {
      x: 150 + col * 41 + shift,
      y: 400 + row * 34,
      a: Math.min(1, Math.max(0, crowd * 30 - (row * 2 + (col % 3)))),
      fill: isLeft
        ? `rgba(255,255,255,${0.45 + 0.55 * lit})`
        : lit > 0
          ? SKY
          : "rgba(255,255,255,0.45)",
    };
  });
  const Row: React.FC<{
    label: string;
    value: number;
    grow: number;
    width: number;
    color: string;
    top: number;
  }> = ({ label, value, grow, width, color, top }) => (
    <div style={{ position: "absolute", top, left: 140, right: 140 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontFamily: sans,
          color: "white",
          opacity: Math.min(1, grow * 2),
        }}
      >
        <span style={{ fontWeight: 700, fontSize: 38 }}>{label}</span>
        <span style={{ fontWeight: 800, fontSize: 44 }}>
          {value}{" "}
          <span style={{ fontSize: 30, fontWeight: 600 }}>settimane</span>
        </span>
      </div>
      <div
        style={{
          marginTop: 10,
          height: 34,
          borderRadius: 17,
          background: "rgba(255,255,255,0.15)",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${width * grow * 100}%`,
            borderRadius: 17,
            background: color,
          }}
        />
      </div>
    </div>
  );
  return (
    <Backdrop>
      <Title text="200" italic="persone" />
      <svg
        width={1080}
        height={1920}
        style={{ position: "absolute", inset: 0 }}
      >
        {dots.map((d, i) => (
          <circle
            key={i}
            cx={d.x}
            cy={d.y + (1 - d.a) * 16}
            r={12}
            fill={d.fill}
            opacity={d.a}
          />
        ))}
      </svg>
      <div
        style={{
          position: "absolute",
          top: 350,
          left: 110,
          right: 110,
          display: "flex",
          justifyContent: "space-between",
          height: 0,
        }}
      >
        <div style={{ marginTop: -24 }}>
          <Chip text="Rapido" at={atRapid} size={30} />
        </div>
        <div style={{ marginTop: -24 }}>
          <Chip text="Graduale" at={atGradual} light size={30} />
        </div>
      </div>
      <Row
        label="Rapido"
        value={n12}
        grow={bar12}
        width={1 / 3}
        color="white"
        top={780}
      />
      <Row
        label="Graduale"
        value={n36}
        grow={bar36}
        width={1}
        color={SKY}
        top={900}
      />
    </Backdrop>
  );
};

// Who reached the weight-loss target: 81% on the rapid programme, 50% on the
// gradual one, each bar counting up on its number.
export const TargetBars: React.FC<{ at81: number; at50: number }> = ({
  at81,
  at50,
}) => {
  const Bar: React.FC<{
    at: number;
    value: number;
    label: string;
    color: string;
  }> = ({ at, value, label, color }) => {
    const grow = useIn(at - 4, 16);
    const n = useCount(at - 4, 16, value);
    return (
      <div
        style={{
          width: 260,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-end",
          height: 600,
          gap: 14,
        }}
      >
        <div
          style={{
            fontFamily: sans,
            fontWeight: 800,
            fontSize: 84,
            color: "white",
            opacity: Math.min(1, grow * 3),
          }}
        >
          {n}%
        </div>
        <div
          style={{
            width: "100%",
            height: 440 * (value / 100) * grow,
            borderRadius: "24px 24px 8px 8px",
            background: color,
          }}
        />
        <div
          style={{
            fontFamily: sans,
            fontWeight: 700,
            fontSize: 38,
            color: "white",
          }}
        >
          {label}
        </div>
      </div>
    );
  };
  return (
    <Backdrop>
      <Title text="Obiettivo" italic="raggiunto" />
      <div
        style={{
          position: "absolute",
          top: 360,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          gap: 120,
        }}
      >
        <Bar at={at81} value={81} label="Rapido" color="white" />
        <Bar at={at50} value={50} label="Graduale" color={SKY} />
      </div>
    </Backdrop>
  );
};

// Three years on: both groups had regained a similar share of the weight
// lost. Two curves drop with the diet and climb back to about 70%.
export const Regain: React.FC<{ atSimilar: number; at70: number }> = ({
  atSimilar,
  at70,
}) => {
  const draw = useIn(0, 40);
  const similar = useIn(atSimilar, 10);
  const L = 1300;
  // Chart: x 140-940, y 420-900. Weight lost bottoms out at y 860 (100% of
  // the loss); 70% regained brings it back to y 580.
  const curve = (dip: number, phase: number) =>
    `M 140 440 C ${200 + phase} ${dip}, ${280 + phase} 860, ${340 + phase} 860 C ${520 + phase} 860, 700 610, 940 ${580 + (phase ? 6 : 0)}`;
  return (
    <Backdrop>
      <Title text="Dopo" italic="3 anni" />
      <svg
        width={1080}
        height={1920}
        style={{ position: "absolute", inset: 0, overflow: "visible" }}
      >
        <line
          x1={140}
          y1={440}
          x2={940}
          y2={440}
          stroke="white"
          strokeWidth={3}
          strokeDasharray="12 12"
          opacity={0.45}
        />
        <text
          x={150}
          y={420}
          fontFamily={sans}
          fontWeight={700}
          fontSize={28}
          fill="white"
          opacity={0.8}
        >
          Peso iniziale
        </text>
        <line
          x1={140}
          y1={900}
          x2={940}
          y2={900}
          stroke="white"
          strokeWidth={4}
          opacity={0.5}
        />
        <path
          d={curve(820, 0)}
          stroke="white"
          strokeWidth={10}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={L}
          strokeDashoffset={L * (1 - draw)}
        />
        <path
          d={curve(860, 70)}
          stroke={SKY}
          strokeWidth={10}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={L}
          strokeDashoffset={L * (1 - draw)}
        />
        {/* The band both curves end in, lit on "simile". */}
        <rect
          x={780}
          y={545}
          width={180}
          height={70}
          rx={20}
          fill="white"
          opacity={0.18 * similar}
        />
        <text
          x={940}
          y={945}
          textAnchor="end"
          fontFamily={sans}
          fontWeight={700}
          fontSize={28}
          fill="white"
          opacity={0.8}
        >
          3 anni
        </text>
      </svg>
      <div
        style={{
          position: "absolute",
          top: 975,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          gap: 18,
        }}
      >
        <Chip text="Rapido" at={6} size={32} />
        <Chip text="Graduale" at={10} light size={32} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 640,
          left: 560,
        }}
      >
        <Chip text="≈ 70% recuperato" at={at70} size={36} />
      </div>
    </Backdrop>
  );
};

// Closing call to action after his last word: comment PERCORSO to get the
// Liposcultura alimentare protocol. It pushes in from the right like every
// other shot change.
export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const slide = interpolate(frame, [0, 8], [1080, 0], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const word = useIn(8, 9);
  const line = useIn(16, 10);
  const pulse = 1 + Math.sin(Math.max(0, frame - 18) / 5) * 0.02;
  return (
    <AbsoluteFill style={{ transform: `translateX(${slide}px)` }}>
      <Backdrop>
        <div
          style={{
            position: "absolute",
            top: 560,
            width: "100%",
            textAlign: "center",
            fontFamily: sans,
            color: "white",
          }}
        >
          <div style={{ fontWeight: 700, fontSize: 64 }}>💬 Scrivi</div>
          <div
            style={{
              display: "inline-block",
              marginTop: 18,
              padding: "14px 48px",
              background: "white",
              color: colors.navy,
              borderRadius: 24,
              fontWeight: 800,
              fontSize: 120,
              letterSpacing: 2,
              opacity: word,
              transform: `scale(${(0.7 + 0.3 * word) * pulse})`,
              boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
            }}
          >
            PERCORSO
          </div>
          <div style={{ fontWeight: 700, fontSize: 64, marginTop: 18 }}>
            nei commenti
          </div>
          <div
            style={{
              marginTop: 60,
              fontSize: 44,
              fontWeight: 600,
              lineHeight: 1.35,
              opacity: line,
              transform: `translateY(${(1 - line) * 24}px)`,
            }}
          >
            e ti spiego il mio protocollo di
            <br />
            <span
              style={{
                fontFamily: serif,
                fontStyle: "italic",
                fontSize: 62,
                color: "#BFE0FF",
              }}
            >
              Liposcultura alimentare
            </span>
          </div>
        </div>
      </Backdrop>
    </AbsoluteFill>
  );
};
