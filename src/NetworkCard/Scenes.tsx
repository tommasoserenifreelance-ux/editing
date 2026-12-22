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

// "prenderti cura della tua salute spendendo meno": a beating heart and a
// price that drops.
export const HealthScene: React.FC<{ cheaperAt: number }> = ({ cheaperAt }) => {
  const frame = useCurrentFrame();
  const heart = usePop(0, 10);
  const beat = 1 + Math.max(0, Math.sin(frame / 4)) * 0.07;
  const tag = usePop(cheaperAt, 10);
  const arrow = interpolate(frame, [cheaperAt + 4, cheaperAt + 18], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const pulse = interpolate(frame % 36, [0, 36], [0, 1]);
  return (
    <Stage>
      <g transform={`translate(420 560) scale(${heart * beat})`}>
        <path
          d="M 0 190 C -330 -30 -230 -300 0 -160 C 230 -300 330 -30 0 190 Z"
          fill={colors.cream}
        />
        <path
          d="M -170 -20 H -70 L -40 -80 L 0 60 L 40 -40 L 60 -20 H 170"
          fill="none"
          stroke={colors.red}
          strokeWidth={16}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={700}
          strokeDashoffset={700 * (1 - pulse)}
        />
      </g>
      <g
        transform={`translate(780 860) scale(${interpolate(tag, [0, 1], [0.2, 1])}) rotate(-8)`}
        opacity={Math.min(1, tag * 2)}
      >
        <circle r={130} fill="#fff" />
        <Label x={-12} y={42} size={130} fill={colors.red}>
          €
        </Label>
        <g transform={`translate(80 ${-30 + arrow * 60})`} opacity={arrow}>
          <path
            d="M 0 -60 V 40 M -34 8 L 0 44 L 34 8"
            stroke={colors.ink}
            strokeWidth={16}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </Stage>
  );
};

// "parlarvi della Network Card": the card flips in.
export const CardScene: React.FC = () => {
  const frame = useCurrentFrame();
  const flip = interpolate(frame, [0, 18], [90, -8], {
    ...clamp,
    easing: Easing.out(Easing.back(1.5)),
  });
  const shine = interpolate(frame % 50, [0, 25, 50], [-400, 400, 400]);
  const float = Math.sin(frame / 14) * 10;
  return (
    <Stage>
      <defs>
        <linearGradient id="nc" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={colors.red} />
          <stop offset="1" stopColor={colors.wine} />
        </linearGradient>
        <clipPath id="ncclip">
          <rect x={-330} y={-210} width={660} height={420} rx={36} />
        </clipPath>
      </defs>
      <g
        transform={`translate(540 ${640 + float}) rotate(${flip * 0.1}) scale(${Math.cos((flip * Math.PI) / 180)} 1)`}
      >
        <rect
          x={-330}
          y={-210}
          width={660}
          height={420}
          rx={36}
          fill="url(#nc)"
        />
        <g clipPath="url(#ncclip)">
          <rect
            x={shine - 60}
            y={-260}
            width={80}
            height={520}
            fill="rgba(255,255,255,0.18)"
            transform="rotate(20)"
          />
        </g>
        <rect
          x={-260}
          y={-90}
          width={100}
          height={78}
          rx={14}
          fill={colors.gold}
        />
        <Label x={-260} y={-130} size={42} anchor="start" spacing={4}>
          NETWORK
        </Label>
        <Label x={-260} y={90} size={96} anchor="start">
          CARD
        </Label>
        <path
          d="M 200 -120 a 50 50 0 0 1 0 80 M 230 -145 a 85 85 0 0 1 0 130"
          stroke="#fff"
          strokeWidth={10}
          fill="none"
          strokeLinecap="round"
          opacity={0.8}
        />
        <Label
          x={260}
          y={170}
          size={30}
          anchor="end"
          weight={700}
          fill="rgba(255,255,255,0.8)"
        >
          SALUTE
        </Label>
      </g>
    </Stage>
  );
};

// "strutture convenzionate ... tariffe agevolate": a clinic with a discount tag.
export const ClinicScene: React.FC<{ tagAt: number }> = ({ tagAt }) => {
  const building = usePop(0, 12);
  const tag = usePop(tagAt, 9);
  const frame = useCurrentFrame();
  return (
    <Stage>
      <g
        transform={`translate(540 700) scale(${interpolate(building, [0, 1], [0.6, 1])})`}
      >
        <rect
          x={-260}
          y={-300}
          width={520}
          height={560}
          rx={24}
          fill={colors.cream}
        />
        <rect
          x={-260}
          y={-300}
          width={520}
          height={90}
          rx={24}
          fill={colors.red}
        />
        <rect x={-260} y={-240} width={520} height={30} fill={colors.red} />
        <g transform="translate(0 -255)">
          <rect x={-14} y={-34} width={28} height={68} rx={6} fill="#fff" />
          <rect x={-34} y={-14} width={68} height={28} rx={6} fill="#fff" />
        </g>
        {[-150, 0, 150].map((x) =>
          [-140, -20].map((y) => (
            <rect
              key={`${x}${y}`}
              x={x - 50}
              y={y}
              width={100}
              height={80}
              rx={10}
              fill="#BFE3F2"
            />
          )),
        )}
        <rect
          x={-60}
          y={120}
          width={120}
          height={140}
          rx={10}
          fill={colors.wine}
        />
      </g>
      <g
        transform={`translate(810 360) rotate(${-12 + Math.sin(frame / 8) * 3}) scale(${interpolate(tag, [0, 1], [2, 1])})`}
        opacity={Math.min(1, tag * 2)}
      >
        <path d="M -120 -80 H 90 L 150 0 L 90 80 H -120 Z" fill={colors.gold} />
        <circle cx={95} cy={0} r={14} fill={colors.wine} />
        <Label x={-20} y={36} size={100} fill={colors.wine}>
          %
        </Label>
      </g>
    </Stage>
  );
};

// "visite specialistiche, alta diagnostica, cure fisioterapiche".
export const ServicesScene: React.FC<{ at: [number, number, number] }> = ({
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
        <IconBubble x={300} y={420} p={a} label="VISITE">
          <path
            d="M -60 -80 V -10 A 60 60 0 0 0 60 -10 V -80"
            stroke={colors.red}
            strokeWidth={16}
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M 0 50 V 70 Q 0 100 40 100 Q 80 100 80 60"
            stroke={colors.red}
            strokeWidth={14}
            fill="none"
          />
          <circle cx={80} cy={50} r={22} fill={colors.wine} />
        </IconBubble>
      </g>
      <g transform={`translate(0 ${bob(2)})`}>
        <IconBubble x={780} y={540} p={b} label="DIAGNOSTICA">
          <rect
            x={-100}
            y={-80}
            width={200}
            height={130}
            rx={16}
            fill={colors.red}
          />
          <rect x={-30} y={50} width={60} height={30} fill={colors.wine} />
          <path
            d="M -70 -10 H -30 L -15 -45 L 10 25 L 25 -10 H 70"
            stroke="#fff"
            strokeWidth={9}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </IconBubble>
      </g>
      <g transform={`translate(0 ${bob(4)})`}>
        <IconBubble x={400} y={860} p={c} label="FISIOTERAPIA">
          <circle cx={-20} cy={-80} r={28} fill={colors.red} />
          <path
            d="M -20 -50 L -10 20 L -60 90 M -10 20 L 40 80 M -15 -20 L -80 -50 M -15 -20 L 60 -60"
            stroke={colors.red}
            strokeWidth={20}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </IconBubble>
      </g>
    </Stage>
  );
};

// Small overlay while she shows the real card: a phone taps it and stars
// appear (the speaker stays on screen).
export const TapOverlay: React.FC<{ duration: number; starsAt: number }> = ({
  duration,
  starsAt,
}) => {
  const frame = useCurrentFrame();
  const enter = usePop(0, 12);
  const exit = interpolate(frame, [duration - 6, duration], [1, 0], clamp);
  const tap = interpolate(frame % 40, [0, 12, 20, 40], [0, 1, 1, 0]);
  const stars = [0, 1, 2, 3, 4].map((i) =>
    interpolate(frame, [starsAt + i * 3, starsAt + i * 3 + 8], [0, 1], clamp),
  );
  return (
    <Stage>
      <g
        transform={`translate(850 330) scale(${interpolate(enter, [0, 1], [0.3, 1]) * 0.9})`}
        opacity={Math.min(1, enter * 2) * exit}
      >
        <rect x={-170} y={-170} width={340} height={340} rx={40} fill="#fff" />
        <rect
          x={-110}
          y={-20}
          width={150}
          height={100}
          rx={14}
          fill={colors.red}
        />
        <g
          transform={`translate(${30 - tap * 30} ${-60 + tap * 30}) rotate(-20)`}
        >
          <rect
            x={-40}
            y={-110}
            width={80}
            height={150}
            rx={16}
            fill={colors.ink}
          />
          <rect
            x={-32}
            y={-98}
            width={64}
            height={120}
            rx={10}
            fill="#BFE3F2"
          />
        </g>
        {[0, 1].map((i) => (
          <path
            key={i}
            d={`M ${60 + i * 22} -30 a ${30 + i * 22} ${30 + i * 22} 0 0 1 0 ${60 + i * 44}`}
            stroke={colors.red}
            strokeWidth={7}
            fill="none"
            opacity={tap}
            strokeLinecap="round"
          />
        ))}
        {stars.map((s, i) => (
          <g key={i} transform={`translate(${-120 + i * 60} 130) scale(${s})`}>
            <path
              d="M 0 -22 L 6 -7 L 22 -7 L 9 3 L 14 19 L 0 9 L -14 19 L -9 3 L -22 -7 L -6 -7 Z"
              fill={colors.gold}
            />
          </g>
        ))}
      </g>
    </Stage>
  );
};
