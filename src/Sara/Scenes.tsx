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

// "da oltre 14 anni": a counter running up to 14+.
export const ExperienceScene: React.FC = () => {
  const frame = useCurrentFrame();
  const ring = usePop(0, 12);
  const n = Math.round(
    interpolate(frame, [2, 26], [0, 14], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }),
  );
  const plus = usePop(26, 8);
  const sweep = interpolate(frame, [2, 26], [0, 1], clamp);
  const c = 2 * Math.PI * 250;
  return (
    <Stage>
      <g
        transform={`translate(540 640) scale(${interpolate(ring, [0, 1], [0.6, 1])})`}
      >
        <circle r={300} fill={colors.cream} />
        <circle r={250} fill="none" stroke="#EADFD6" strokeWidth={30} />
        <circle
          r={250}
          fill="none"
          stroke={colors.red}
          strokeWidth={30}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - sweep)}
          transform="rotate(-90)"
        />
        <Label x={-10} y={70} size={230} fill={colors.ink}>
          {n}
        </Label>
        <g transform={`translate(150 -40) scale(${plus})`}>
          <Label x={0} y={0} size={120} fill={colors.red}>
            +
          </Label>
        </g>
        <Label x={0} y={160} size={46} fill={colors.red} spacing={6}>
          ANNI
        </Label>
      </g>
    </Stage>
  );
};

// "soluzioni assicurative per privati, aziende e famiglie".
export const ClientsScene: React.FC<{ at: [number, number, number] }> = ({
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
        <IconBubble x={300} y={420} p={a} label="PRIVATI">
          <circle cy={-40} r={46} fill={colors.red} />
          <path d="M -80 90 Q -80 10 0 10 Q 80 10 80 90 Z" fill={colors.red} />
        </IconBubble>
      </g>
      <g transform={`translate(0 ${bob(2)})`}>
        <IconBubble x={780} y={540} p={b} label="AZIENDE">
          <rect
            x={-70}
            y={-90}
            width={140}
            height={180}
            rx={10}
            fill={colors.red}
          />
          {[-60, -15, 30].map((y) =>
            [-40, 0, 40].map((x) => (
              <rect
                key={`${x}${y}`}
                x={x - 12}
                y={y}
                width={24}
                height={26}
                rx={4}
                fill="#fff"
              />
            )),
          )}
        </IconBubble>
      </g>
      <g transform={`translate(0 ${bob(4)})`}>
        <IconBubble x={400} y={860} p={c} label="FAMIGLIE">
          <circle cx={-45} cy={-45} r={34} fill={colors.red} />
          <path
            d="M -105 80 Q -105 -5 -45 -5 Q 15 -5 15 80 Z"
            fill={colors.red}
          />
          <circle cx={50} cy={-15} r={26} fill={colors.wine} />
          <path d="M 5 80 Q 5 15 50 15 Q 95 15 95 80 Z" fill={colors.wine} />
        </IconBubble>
      </g>
    </Stage>
  );
};

// "dal 2018 responsabile della subagenzia di Santa Maria delle Mole".
export const SinceScene: React.FC<{ placeAt: number }> = ({ placeAt }) => {
  const cal = usePop(0, 12);
  const place = usePop(placeAt, 10);
  return (
    <Stage>
      <g
        transform={`translate(540 520) scale(${interpolate(cal, [0, 1], [0.6, 1])}) rotate(-4)`}
      >
        <rect
          x={-230}
          y={-250}
          width={460}
          height={500}
          rx={40}
          fill={colors.cream}
        />
        <rect
          x={-230}
          y={-250}
          width={460}
          height={140}
          rx={40}
          fill={colors.red}
        />
        <rect x={-230} y={-150} width={460} height={40} fill={colors.red} />
        {[-130, 130].map((x) => (
          <rect
            key={x}
            x={x - 14}
            y={-285}
            width={28}
            height={80}
            rx={14}
            fill="#2A2224"
          />
        ))}
        <Label x={0} y={-160} size={56} spacing={6}>
          DAL
        </Label>
        <Label x={0} y={110} size={180} fill={colors.ink}>
          2018
        </Label>
      </g>
      <g
        transform={`translate(540 ${interpolate(place, [0, 1], [1100, 930])})`}
        opacity={Math.min(1, place * 2)}
      >
        <rect x={-380} y={-70} width={760} height={140} rx={30} fill="#fff" />
        <path
          d="M -310 30 C -310 30 -345 -10 -345 -35 A 35 35 0 0 1 -275 -35 C -275 -10 -310 30 -310 30 Z"
          fill={colors.red}
        />
        <Label x={20} y={-8} size={34} fill={colors.ink} spacing={4}>
          SUB AGENZIA
        </Label>
        <Label x={20} y={44} size={52} fill={colors.red}>
          SANTA MARIA DELLE MOLE
        </Label>
      </g>
    </Stage>
  );
};

// "esperienza, consulenza, le migliori offerte assicurative": a checklist.
export const ValuesScene: React.FC<{ at: [number, number, number] }> = ({
  at,
}) => {
  const items = ["ESPERIENZA", "CONSULENZA", "OFFERTE"];
  const pops = [usePop(at[0], 16), usePop(at[1], 16), usePop(at[2], 16)];
  return (
    <Stage>
      {items.map((label, i) => {
        const p = pops[i];
        return (
          <g
            key={label}
            transform={`translate(${interpolate(p, [0, 1], [-600, 540])} ${360 + i * 200})`}
            opacity={Math.min(1, p * 2)}
          >
            <rect
              x={-360}
              y={-70}
              width={720}
              height={140}
              rx={30}
              fill="#fff"
            />
            <circle cx={-270} cy={0} r={46} fill={colors.red} />
            <path
              d="M -292 0 l 16 18 l 32 -38"
              fill="none"
              stroke="#fff"
              strokeWidth={12}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Label
              x={-190}
              y={22}
              size={64}
              fill={colors.ink}
              anchor="start"
              spacing={3}
            >
              {label}
            </Label>
          </g>
        );
      })}
    </Stage>
  );
};

// "mi trovate in Santa Maria delle Mole ... via Silvio Pellico 59".
export const MapScene: React.FC<{ title: string; subtitle: string }> = ({
  title,
  subtitle,
}) => {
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
        <g
          transform={`translate(0 -320) scale(${label})`}
          opacity={Math.min(1, label * 2)}
        >
          <rect
            x={-340}
            y={-62}
            width={680}
            height={124}
            rx={24}
            fill={colors.red}
          />
          <Label x={0} y={-6} size={50} spacing={3}>
            {title}
          </Label>
          <Label
            x={0}
            y={40}
            size={34}
            fill="rgba(255,255,255,0.85)"
            weight={700}
          >
            {subtitle}
          </Label>
        </g>
      </g>
    </Stage>
  );
};
