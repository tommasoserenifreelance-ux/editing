import { useCurrentFrame } from "remotion";

// Full-bleed environments for the hormones explainer: each scene's drawing
// sits in its own world filling the whole frame (blood, water, a wall, a
// dashboard...), never on a plain backdrop.

const W = 1080;
const H = 1920;

const Frame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg
    width={W}
    height={H}
    viewBox={`0 0 ${W} ${H}`}
    style={{ position: "absolute" }}
  >
    <defs>
      <filter id="bgblur" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="22" />
      </filter>
      <filter id="bgblur2" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="8" />
      </filter>
    </defs>
    {children}
  </svg>
);

const seeded = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    x: (i * 397 + 120) % W,
    y: (i * 613 + 80) % H,
    r: 30 + ((i * 53) % 90),
    s: 0.3 + ((i * 17) % 10) / 12,
    k: i,
  }));

// Dark anatomy scan with drifting coloured bokeh.
export const ScanBG: React.FC = () => {
  const frame = useCurrentFrame();
  const colorsList = ["#3D7BFF", "#7CF5C8", "#FFD166", "#BFE0FF", "#8A6CFF"];
  return (
    <Frame>
      <defs>
        <radialGradient id="scan" cx="50%" cy="55%" r="70%">
          <stop offset="0%" stopColor="#1B3A8C" />
          <stop offset="55%" stopColor="#0A1840" />
          <stop offset="100%" stopColor="#030716" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#scan)" />
      {Array.from({ length: 24 }, (_, i) => (
        <line
          key={i}
          x1={0}
          y1={i * 80}
          x2={W}
          y2={i * 80}
          stroke="#BFE0FF"
          strokeOpacity={0.04}
          strokeWidth={2}
        />
      ))}
      {seeded(16).map((b) => (
        <circle
          key={b.k}
          cx={b.x + Math.sin((frame + b.k * 30) / 40) * 30}
          cy={(((b.y - frame * b.s) % H) + H) % H}
          r={b.r}
          fill={colorsList[b.k % colorsList.length]}
          opacity={0.18}
          filter="url(#bgblur)"
        />
      ))}
    </Frame>
  );
};

// Inside a blood vessel: deep red plasma full of drifting red blood cells.
export const BloodBG: React.FC<{ top?: number }> = ({ top = H }) => {
  const frame = useCurrentFrame();
  return (
    <Frame>
      <defs>
        <radialGradient id="plasma" cx="50%" cy="45%" r="75%">
          <stop offset="0%" stopColor="#C0283F" />
          <stop offset="60%" stopColor="#7A0E22" />
          <stop offset="100%" stopColor="#36040E" />
        </radialGradient>
        <radialGradient id="rbc" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#A3122A" />
          <stop offset="55%" stopColor="#D9324C" />
          <stop offset="100%" stopColor="#F05A70" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#plasma)" />
      {seeded(22).map((b) => {
        const far = b.k % 3 === 0;
        const x = (((b.x + frame * (far ? 0.8 : 1.8) * b.s) % (W + 300)) + W + 300) % (W + 300) - 150;
        const y = b.y % top;
        return (
          <g
            key={b.k}
            transform={`translate(${x} ${y}) rotate(${(b.k * 37 + frame * 0.3) % 360})`}
            opacity={far ? 0.45 : 0.85}
            filter={far ? "url(#bgblur2)" : undefined}
          >
            <ellipse rx={b.r * 0.9} ry={b.r * 0.6} fill="url(#rbc)" />
          </g>
        );
      })}
    </Frame>
  );
};

// An olympic pool from above, filling the frame: water, caustics, lane ropes.
export const PoolBG: React.FC = () => {
  const frame = useCurrentFrame();
  const lanes = [135, 270, 405, 540, 675, 810, 945];
  return (
    <Frame>
      <defs>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1F8FE0" />
          <stop offset="100%" stopColor="#0E5FB0" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#water)" />
      {lanes.map((x, i) => (
        <rect key={i} x={x - 70 + 52} y={0} width={30} height={H} fill="#0B4E96" opacity={0.35} />
      ))}
      {Array.from({ length: 26 }, (_, i) => (
        <path
          key={i}
          d={`M-20 ${i * 76} q 90 ${Math.sin(frame / 14 + i) * 22} 180 0 t 180 0 t 180 0 t 180 0 t 180 0 t 180 0`}
          stroke="#FFFFFF"
          strokeOpacity={0.14}
          strokeWidth={5}
          fill="none"
        />
      ))}
      {lanes.map((x, i) =>
        Array.from({ length: 40 }, (_, k) => (
          <circle
            key={`${i}-${k}`}
            cx={x}
            cy={k * 50 + 20}
            r={11}
            fill={k % 8 < 2 || k % 8 > 5 ? "#E8403A" : "#FFFFFF"}
          />
        )),
      )}
    </Frame>
  );
};

// A dark field of neurons, faintly firing.
export const NeuronBG: React.FC = () => {
  const frame = useCurrentFrame();
  const nodes = seeded(30).map((b) => ({ x: b.x, y: b.y, k: b.k }));
  return (
    <Frame>
      <defs>
        <radialGradient id="neuro" cx="50%" cy="45%" r="75%">
          <stop offset="0%" stopColor="#3A1F6E" />
          <stop offset="60%" stopColor="#170C38" />
          <stop offset="100%" stopColor="#07041A" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#neuro)" />
      {nodes.map((n, i) => {
        const m = nodes[(i * 7 + 3) % nodes.length];
        return (
          <line
            key={i}
            x1={n.x}
            y1={n.y}
            x2={m.x}
            y2={m.y}
            stroke="#C9A7FF"
            strokeOpacity={0.12}
            strokeWidth={3}
          />
        );
      })}
      {nodes.map((n) => (
        <circle
          key={n.k}
          cx={n.x}
          cy={n.y}
          r={8}
          fill="#E3D1FF"
          opacity={0.25 + 0.35 * ((Math.sin(frame / 7 + n.k) + 1) / 2)}
        />
      ))}
    </Frame>
  );
};

// A warm living-room wall with a soft lamp glow.
export const WallBG: React.FC = () => (
  <Frame>
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6B5A4A" />
        <stop offset="45%" stopColor="#D9CCBB" />
        <stop offset="100%" stopColor="#B8A894" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#wall)" />
    <circle cx={540} cy={1100} r={620} fill="#FFF3DC" opacity={0.45} filter="url(#bgblur)" />
    {Array.from({ length: 9 }, (_, i) => (
      <rect key={i} x={i * 130 - 20} y={0} width={4} height={H} fill="#000" opacity={0.03} />
    ))}
  </Frame>
);

// A bedroom at dawn: window light, wall, and the bedside table.
export const BedroomBG: React.FC<{ red?: number }> = ({ red = 0 }) => (
  <Frame>
    <defs>
      <linearGradient id="room" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0E1A45" />
        <stop offset="100%" stopColor="#1D2E6B" />
      </linearGradient>
      <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2B3F8F" />
        <stop offset="60%" stopColor="#F2A65A" />
        <stop offset="100%" stopColor="#FFD9A0" />
      </linearGradient>
      <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#8A5A34" />
        <stop offset="100%" stopColor="#4E2F18" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#room)" />
    <rect x={120} y={380} width={840} height={760} rx={12} fill="url(#dawn)" opacity={0.85} />
    <rect x={530} y={380} width={20} height={760} fill="#0E1A45" />
    <rect x={120} y={750} width={840} height={20} fill="#0E1A45" />
    <circle cx={700} cy={1000} r={90} fill="#FFE7B0" opacity={0.9} filter="url(#bgblur2)" />
    <rect x={0} y={1380} width={W} height={60} fill="#A8744A" />
    <rect x={0} y={1440} width={W} height={480} fill="url(#wood)" />
    <rect width={W} height={H} fill="#E8283C" opacity={0.35 * red} />
  </Frame>
);

// A car dashboard at night.
export const DashBG: React.FC = () => (
  <Frame>
    <defs>
      <radialGradient id="dash" cx="50%" cy="55%" r="70%">
        <stop offset="0%" stopColor="#1E2633" />
        <stop offset="70%" stopColor="#0B0F16" />
        <stop offset="100%" stopColor="#030508" />
      </radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#dash)" />
    {Array.from({ length: 60 }, (_, i) => (
      <line key={i} x1={-200 + i * 40} y1={0} x2={i * 40 + 400} y2={H} stroke="#FFFFFF" strokeOpacity={0.025} strokeWidth={6} />
    ))}
    <circle cx={540} cy={1180} r={560} fill="none" stroke="#3D7BFF" strokeOpacity={0.25} strokeWidth={30} filter="url(#bgblur2)" />
  </Frame>
);

// Warm dark gold, for the balance.
export const GoldBG: React.FC = () => (
  <Frame>
    <defs>
      <radialGradient id="gold" cx="50%" cy="55%" r="75%">
        <stop offset="0%" stopColor="#6B4718" />
        <stop offset="60%" stopColor="#2E1D08" />
        <stop offset="100%" stopColor="#120B03" />
      </radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#gold)" />
    <circle cx={540} cy={1050} r={520} fill="#FFD166" opacity={0.18} filter="url(#bgblur)" />
  </Frame>
);
