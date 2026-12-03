import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { colors } from "../ContoGenerali/theme";
import { IconBubble, Label, Stage } from "../GeneraliPensione/Scenes";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const usePop = (delay: number, damping = 11) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, mass: 0.7 } });
};

// "se mio figlio rompesse il vetro ... con un pallone": a ball smashes a window.
export const WindowScene: React.FC<{ hitAt: number }> = ({ hitAt }) => {
  const frame = useCurrentFrame();
  const enter = usePop(0, 13);
  const fly = interpolate(frame, [hitAt - 10, hitAt], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const crack = interpolate(frame, [hitAt, hitAt + 6], [0, 1], clamp);
  const shake =
    frame >= hitAt && frame < hitAt + 8 ? Math.sin(frame * 3) * 10 : 0;
  const shards = [
    [-40, -60],
    [50, -30],
    [-70, 40],
    [30, 70],
    [80, 20],
    [-20, -100],
  ];
  return (
    <Stage>
      <g
        transform={`translate(${540 + shake} 600) scale(${interpolate(enter, [0, 1], [0.7, 1])})`}
      >
        {/* house wall + window */}
        <rect
          x={-330}
          y={-330}
          width={660}
          height={660}
          rx={30}
          fill={colors.cream}
        />
        <rect
          x={-230}
          y={-230}
          width={460}
          height={460}
          rx={16}
          fill="#BFE3F2"
          stroke="#fff"
          strokeWidth={22}
        />
        <path
          d="M 0 -230 V 230 M -230 0 H 230"
          stroke="#fff"
          strokeWidth={18}
        />
        <g
          opacity={crack}
          stroke={colors.ink}
          strokeWidth={6}
          strokeLinecap="round"
          fill="none"
        >
          <path d="M 90 -80 L 40 -20 L 70 30 L 20 110" />
          <path d="M 90 -80 L 170 -150 M 90 -80 L 200 -40 M 90 -80 L 60 -190" />
          <path d="M 40 -20 L -60 -50 M 70 30 L 180 90" />
        </g>
        {shards.map(([x, y], i) => {
          const t = interpolate(frame, [hitAt, hitAt + 20], [0, 1], clamp);
          return (
            <path
              key={i}
              d="M 0 -18 L 16 10 L -14 14 Z"
              fill="#E6F6FC"
              stroke="#fff"
              strokeWidth={3}
              opacity={t > 0 && t < 1 ? 1 - t : 0}
              transform={`translate(${90 + x * t * 4} ${-80 + y * t * 4 + t * t * 300}) rotate(${t * 400 * (i % 2 ? 1 : -1)})`}
            />
          );
        })}
      </g>
      {/* football */}
      <g
        transform={`translate(${interpolate(fly, [0, 1], [80, 630])} ${interpolate(fly, [0, 1], [1150, 520]) - Math.sin(fly * Math.PI) * 180}) rotate(${frame * 18}) scale(${interpolate(fly, [0, 1], [1.4, 0.8])})`}
        opacity={crack > 0.9 ? 0 : 1}
      >
        <circle r={70} fill="#fff" stroke={colors.ink} strokeWidth={6} />
        <path
          d="M 0 -26 L 25 -8 L 15 22 L -15 22 L -25 -8 Z"
          fill={colors.ink}
        />
      </g>
    </Stage>
  );
};

// "se il mio cane facesse cadere ... un passante".
export const DogScene: React.FC<{ fallAt: number }> = ({ fallAt }) => {
  const frame = useCurrentFrame();
  const dog = usePop(0, 11);
  const fall = interpolate(frame, [fallAt, fallAt + 14], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const bang = usePop(fallAt + 12, 8);
  const run = Math.sin(frame / 2) * 8;
  return (
    <Stage>
      <rect
        x={120}
        y={990}
        width={840}
        height={10}
        rx={5}
        fill="rgba(255,255,255,0.5)"
      />
      {/* dog */}
      <g transform={`translate(330 ${880 + run * 0.3}) scale(${dog})`}>
        <ellipse cx={0} cy={0} rx={150} ry={70} fill={colors.cream} />
        <circle cx={150} cy={-60} r={62} fill={colors.cream} />
        <ellipse
          cx={180}
          cy={-110}
          rx={22}
          ry={44}
          fill="#C9A98F"
          transform="rotate(20 180 -110)"
        />
        <circle cx={168} cy={-70} r={9} fill={colors.ink} />
        <circle cx={210} cy={-46} r={11} fill={colors.ink} />
        <path
          d="M -150 -20 Q -210 -80 -190 -110"
          stroke={colors.cream}
          strokeWidth={22}
          fill="none"
          strokeLinecap="round"
        />
        {[-100, -40, 50, 110].map((x, i) => (
          <rect
            key={x}
            x={x - 14}
            y={40}
            width={28}
            height={70}
            rx={12}
            fill={colors.cream}
            transform={`rotate(${(i % 2 ? 1 : -1) * run} ${x} 40)`}
          />
        ))}
      </g>
      {/* passer-by tipping over */}
      <g transform={`translate(720 990) rotate(${fall * 80})`}>
        <circle cx={0} cy={-330} r={48} fill="#fff" />
        <rect x={-40} y={-280} width={80} height={170} rx={30} fill="#fff" />
        <rect x={-40} y={-120} width={30} height={120} rx={14} fill="#fff" />
        <rect x={10} y={-120} width={30} height={120} rx={14} fill="#fff" />
      </g>
      <g
        transform={`translate(820 520) scale(${bang})`}
        opacity={Math.min(1, bang * 2)}
      >
        <path
          d="M 0 -110 L 30 -40 L 105 -55 L 55 5 L 100 70 L 25 50 L 0 120 L -25 50 L -100 70 L -55 5 L -105 -55 L -30 -40 Z"
          fill={colors.gold}
        />
        <Label x={0} y={36} size={110} fill={colors.red}>
          !
        </Label>
      </g>
    </Stage>
  );
};

// "grandi spese economiche": an invoice whose total keeps growing.
export const BillScene: React.FC<{ stampAt: number }> = ({ stampAt }) => {
  const frame = useCurrentFrame();
  const enter = usePop(0, 12);
  const rows = [0, 1, 2, 3];
  const stamp = usePop(stampAt, 9);
  const euros = Math.min(6, 1 + Math.floor(frame / 5));
  return (
    <Stage>
      <g
        transform={`translate(540 640) rotate(-4) scale(${interpolate(enter, [0, 1], [0.6, 1])})`}
      >
        <rect x={-260} y={-340} width={520} height={680} rx={24} fill="#fff" />
        <Label x={0} y={-250} size={60} fill={colors.ink} spacing={6}>
          FATTURA
        </Label>
        {rows.map((r) => {
          const p = interpolate(frame, [4 + r * 5, 12 + r * 5], [0, 1], clamp);
          return (
            <g key={r} opacity={p}>
              <rect
                x={-200}
                y={-170 + r * 80}
                width={240 * p}
                height={22}
                rx={11}
                fill="#E3D9D0"
              />
              <rect
                x={90}
                y={-170 + r * 80}
                width={110}
                height={22}
                rx={11}
                fill="#E3D9D0"
              />
            </g>
          );
        })}
        <rect x={-200} y={170} width={400} height={6} fill={colors.ink} />
        <Label x={-200} y={260} size={56} fill={colors.ink} anchor="start">
          TOTALE
        </Label>
        <Label x={200} y={262} size={64} fill={colors.red} anchor="end">
          {"€".repeat(euros)}
        </Label>
      </g>
      <g
        transform={`translate(720 430) rotate(-14) scale(${interpolate(stamp, [0, 1], [2.2, 1])})`}
        opacity={Math.min(1, stamp * 2)}
      >
        <rect
          x={-190}
          y={-60}
          width={380}
          height={120}
          rx={16}
          fill="none"
          stroke={colors.red}
          strokeWidth={10}
        />
        <Label x={0} y={24} size={72} fill={colors.red} spacing={4}>
          SPESE!
        </Label>
      </g>
    </Stage>
  );
};

// "responsabilità civile del capofamiglia": a shield protecting the family.
export const ShieldScene: React.FC = () => {
  const frame = useCurrentFrame();
  const shield = usePop(0, 11);
  const fam = usePop(10, 10);
  const glow = 1 + Math.sin(frame / 8) * 0.03;
  return (
    <Stage>
      <g transform={`translate(540 640) scale(${shield * glow})`}>
        <path
          d="M 0 -330 L 280 -220 Q 280 150 0 330 Q -280 150 -280 -220 Z"
          fill="#fff"
        />
        <path
          d="M 0 -290 L 245 -195 Q 245 130 0 288 Q -245 130 -245 -195 Z"
          fill={colors.red}
        />
        <g transform={`scale(${fam})`} opacity={Math.min(1, fam * 2)}>
          <circle cx={-70} cy={-70} r={42} fill="#fff" />
          <path d="M -140 90 Q -140 -20 -70 -20 Q 0 -20 0 90 Z" fill="#fff" />
          <circle cx={70} cy={-60} r={38} fill="#fff" />
          <path d="M 5 90 Q 5 -10 70 -10 Q 135 -10 135 90 Z" fill="#fff" />
          <circle cx={0} cy={40} r={28} fill={colors.cream} />
          <path
            d="M -45 140 Q -45 70 0 70 Q 45 70 45 140 Z"
            fill={colors.cream}
          />
        </g>
      </g>
    </Stage>
  );
};

// "danni causati da voi, dai vostri familiari o dagli animali domestici".
export const WhoScene: React.FC<{ at: [number, number, number] }> = ({
  at,
}) => {
  const a = usePop(at[0], 10);
  const b = usePop(at[1], 10);
  const c = usePop(at[2], 10);
  const frame = useCurrentFrame();
  const bob = (i: number) => Math.sin(frame / 10 + i) * 6;
  return (
    <Stage>
      <g transform={`translate(0 ${bob(0)})`}>
        <IconBubble x={300} y={420} p={a} label="VOI">
          <circle cy={-40} r={46} fill={colors.red} />
          <path d="M -80 90 Q -80 10 0 10 Q 80 10 80 90 Z" fill={colors.red} />
        </IconBubble>
      </g>
      <g transform={`translate(0 ${bob(2)})`}>
        <IconBubble x={780} y={540} p={b} label="FAMILIARI">
          <circle cx={-45} cy={-45} r={34} fill={colors.red} />
          <path
            d="M -105 80 Q -105 -5 -45 -5 Q 15 -5 15 80 Z"
            fill={colors.red}
          />
          <circle cx={50} cy={-15} r={26} fill={colors.wine} />
          <path d="M 5 80 Q 5 15 50 15 Q 95 15 95 80 Z" fill={colors.wine} />
        </IconBubble>
      </g>
      <g transform={`translate(0 ${bob(4)})`}>
        <IconBubble x={400} y={860} p={c} label="ANIMALI">
          <ellipse cx={0} cy={30} rx={50} ry={42} fill={colors.red} />
          {[
            [-58, -30],
            [-22, -62],
            [22, -62],
            [58, -30],
          ].map(([x, y]) => (
            <ellipse key={x} cx={x} cy={y} rx={20} ry={26} fill={colors.red} />
          ))}
        </IconBubble>
      </g>
    </Stage>
  );
};

// "un vero e proprio paracadute per la serenità".
export const ParachuteScene: React.FC = () => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [0, 60], [-200, 120], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const sway = Math.sin(frame / 12) * 6;
  return (
    <Stage>
      {[0, 1, 2].map((i) => (
        <ellipse
          key={i}
          cx={200 + i * 340}
          cy={260 + (i % 2) * 80 + ((frame * (1 + i * 0.3)) % 40)}
          rx={90}
          ry={34}
          fill="rgba(255,255,255,0.18)"
        />
      ))}
      <g transform={`translate(540 ${450 + y}) rotate(${sway})`}>
        <path
          d="M -300 0 Q -300 -260 0 -260 Q 300 -260 300 0 Q 225 -40 150 0 Q 75 -40 0 0 Q -75 -40 -150 0 Q -225 -40 -300 0 Z"
          fill={colors.cream}
        />
        <path
          d="M -150 0 Q -150 -250 0 -260 Q -60 -150 -50 0 Z"
          fill={colors.red}
          opacity={0.9}
        />
        <path
          d="M 150 0 Q 150 -250 0 -260 Q 60 -150 50 0 Z"
          fill={colors.red}
          opacity={0.9}
        />
        {[-300, -150, 0, 150, 300].map((x) => (
          <line
            key={x}
            x1={x}
            y1={0}
            x2={0}
            y2={300}
            stroke="#fff"
            strokeWidth={4}
          />
        ))}
        {/* little house */}
        <g transform="translate(0 360)">
          <rect x={-90} y={-60} width={180} height={130} rx={10} fill="#fff" />
          <path d="M -120 -50 L 0 -150 L 120 -50 Z" fill={colors.red} />
          <rect
            x={-25}
            y={0}
            width={50}
            height={70}
            rx={6}
            fill={colors.wine}
          />
        </g>
      </g>
    </Stage>
  );
};

// "anche sulle piste da sci": a skier carving down a snowy slope.
export const SkiScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, 50], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const x = interpolate(t, [0, 1], [180, 860]);
  const y = interpolate(t, [0, 1], [430, 900]);
  return (
    <Stage>
      <path d="M 0 1000 L 1080 1000 L 1080 980 L 0 330 Z" fill="#fff" />
      <path
        d="M 640 330 L 820 120 L 1000 330 Z"
        fill="rgba(255,255,255,0.35)"
      />
      <path
        d="M 760 190 L 820 120 L 880 190 L 850 175 L 820 200 L 790 175 Z"
        fill="#fff"
      />
      {Array.from({ length: 18 }).map((_, i) => (
        <circle
          key={i}
          cx={(i * 137 + frame * 2) % 1080}
          cy={(i * 211 + frame * (3 + (i % 3))) % 1000}
          r={6 + (i % 3) * 3}
          fill="#fff"
          opacity={0.8}
        />
      ))}
      <path
        d={`M 180 450 Q ${(180 + x) / 2 + 40} ${(430 + y) / 2 - 20} ${x} ${y + 30}`}
        stroke="#D8E6EE"
        strokeWidth={10}
        fill="none"
      />
      <g transform={`translate(${x} ${y}) rotate(32)`}>
        <rect
          x={-110}
          y={36}
          width={220}
          height={12}
          rx={6}
          fill={colors.ink}
        />
        <circle cx={0} cy={-120} r={30} fill={colors.red} />
        <path d="M -30 -90 L 30 -90 L 40 10 L -40 10 Z" fill={colors.red} />
        <path
          d="M -30 10 L -50 40 M 30 10 L 50 40"
          stroke={colors.wine}
          strokeWidth={22}
          strokeLinecap="round"
        />
        <path
          d="M -30 -70 L -90 -20 M 30 -70 L 80 -20"
          stroke={colors.red}
          strokeWidth={14}
          strokeLinecap="round"
        />
      </g>
    </Stage>
  );
};

// "passate a trovarmi in agenzia, Piazza Roma 13": a pin drops on a map.
export const AgencyScene: React.FC = () => {
  const frame = useCurrentFrame();
  const map = usePop(0, 13);
  const pin = interpolate(frame, [6, 20], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.bounce),
  });
  const ring = (frame % 30) / 30;
  const label = usePop(14, 10);
  return (
    <Stage>
      <g
        transform={`translate(540 640) scale(${interpolate(map, [0, 1], [0.7, 1])}) rotate(-3)`}
      >
        <rect
          x={-380}
          y={-320}
          width={760}
          height={640}
          rx={36}
          fill={colors.cream}
        />
        <path
          d="M -380 -60 H 380 M -380 150 H 380 M -150 -320 V 320 M 170 -320 V 320"
          stroke="#fff"
          strokeWidth={46}
        />
        <rect
          x={-300}
          y={-260}
          width={120}
          height={150}
          rx={14}
          fill="#E6DCD2"
        />
        <rect x={10} y={-260} width={120} height={150} rx={14} fill="#E6DCD2" />
        <rect x={230} y={10} width={110} height={110} rx={14} fill="#D9E7D0" />
        <rect x={-300} y={20} width={120} height={100} rx={14} fill="#E6DCD2" />
        <circle
          cx={10}
          cy={40}
          r={70 + ring * 70}
          fill="none"
          stroke={colors.red}
          strokeWidth={6}
          opacity={1 - ring}
        />
        <g transform={`translate(10 ${interpolate(pin, [0, 1], [-400, 40])})`}>
          <path
            d="M 0 0 C 0 0 -70 -80 -70 -130 A 70 70 0 0 1 70 -130 C 70 -80 0 0 0 0 Z"
            fill={colors.red}
            stroke="#fff"
            strokeWidth={8}
          />
          <circle cx={0} cy={-130} r={26} fill="#fff" />
        </g>
        {/* town name: the speaker only says "Piazza Roma 13" */}
        <g
          transform={`translate(0 -320) scale(${label})`}
          opacity={Math.min(1, label * 2)}
        >
          <rect
            x={-230}
            y={-56}
            width={460}
            height={112}
            rx={24}
            fill={colors.red}
          />
          <Label x={0} y={26} size={76} spacing={8}>
            FRASCATI
          </Label>
        </g>
      </g>
    </Stage>
  );
};
