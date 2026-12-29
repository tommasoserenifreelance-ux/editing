// Simple line icons for the GLP-1 carousel, drawn in a 100x100 box:
// a stroke in the slide's text colour and a brand-blue fill.

export type IconProps = { stroke: string; size?: number };

const BLUE = "#3FA7E6";

const Svg: React.FC<{
  size: number;
  stroke: string;
  children: React.ReactNode;
}> = ({ size, stroke, children }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    stroke={stroke}
    strokeWidth={5}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ flexShrink: 0, overflow: "visible" }}
  >
    {children}
  </svg>
);

export const Intestine: React.FC<IconProps> = ({ stroke, size = 100 }) => (
  <Svg size={size} stroke={stroke}>
    <path
      d="M24 18 H74 A11 11 0 0 1 74 40 H28 A11 11 0 0 0 28 62 H72 A11 11 0 0 1 72 84 H30"
      stroke={BLUE}
      strokeWidth={13}
    />
    <path d="M24 18 H74 A11 11 0 0 1 74 40 H28 A11 11 0 0 0 28 62 H72 A11 11 0 0 1 72 84 H30" />
  </Svg>
);

export const Drop: React.FC<IconProps> = ({ stroke, size = 100 }) => (
  <Svg size={size} stroke={stroke}>
    <path
      d="M50 10 C50 10 22 46 22 64 A28 28 0 0 0 78 64 C78 46 50 10 50 10 Z"
      fill={BLUE}
    />
    <path d="M36 64 A14 14 0 0 0 50 78" stroke="#FFFFFF" />
  </Svg>
);

export const Envelope: React.FC<IconProps> = ({ stroke, size = 100 }) => (
  <Svg size={size} stroke={stroke}>
    <rect x="12" y="26" width="76" height="50" rx="8" fill={BLUE} />
    <path d="M14 30 L50 56 L86 30" />
  </Svg>
);

export const PenIcon: React.FC<IconProps> = ({ stroke, size = 100 }) => (
  <Svg size={size} stroke={stroke}>
    <g transform="rotate(40 50 50)">
      <rect x="40" y="4" width="20" height="16" rx="5" fill="#DCE9F3" />
      <rect x="36" y="18" width="28" height="60" rx="9" fill={BLUE} />
      <rect x="44" y="30" width="12" height="20" rx="3" fill="#FFFFFF" />
      <path d="M50 78 V96" />
    </g>
  </Svg>
);

export const Pill: React.FC<IconProps> = ({ stroke, size = 100 }) => (
  <Svg size={size} stroke={stroke}>
    <g transform="rotate(-35 50 50)">
      <rect x="12" y="34" width="76" height="32" rx="16" fill="#FFFFFF" />
      <path d="M50 34 H72 A16 16 0 0 1 72 66 H50 Z" fill={BLUE} />
      <rect x="12" y="34" width="76" height="32" rx="16" />
      <path d="M50 34 V66" />
    </g>
  </Svg>
);

export const Stomach: React.FC<IconProps> = ({ stroke, size = 100 }) => (
  <Svg size={size} stroke={stroke}>
    <path
      d="M40 8 V28 C40 40 20 42 20 64 C20 82 40 92 58 86 C80 80 86 60 76 48 C68 38 56 42 54 32 V8"
      fill={BLUE}
    />
    <path d="M34 66 C40 74 52 76 60 70" />
  </Svg>
);

export const Pancreas: React.FC<IconProps> = ({ stroke, size = 100 }) => (
  <Svg size={size} stroke={stroke}>
    <path
      d="M10 58 C10 42 30 40 44 44 C58 48 70 32 84 36 C96 40 94 58 82 60 C68 62 58 68 44 70 C26 74 10 72 10 58 Z"
      fill={BLUE}
    />
    <path d="M26 58 C40 58 56 54 78 48" />
  </Svg>
);

export const Eye: React.FC<IconProps> = ({ stroke, size = 100 }) => (
  <Svg size={size} stroke={stroke}>
    <path d="M6 50 C24 24 76 24 94 50 C76 76 24 76 6 50 Z" fill="#FFFFFF" />
    <circle cx="50" cy="50" r="15" fill={BLUE} />
    <circle cx="50" cy="50" r="5" fill={stroke} />
  </Svg>
);

export const Kidney: React.FC<IconProps> = ({ stroke, size = 100 }) => (
  <Svg size={size} stroke={stroke}>
    <path
      d="M58 10 C34 8 16 28 18 52 C20 76 40 92 60 86 C74 82 72 68 62 62 C54 56 54 46 62 40 C74 32 78 14 58 10 Z"
      fill={BLUE}
    />
    <path d="M62 50 H88" />
  </Svg>
);

export const Thyroid: React.FC<IconProps> = ({ stroke, size = 100 }) => (
  <Svg size={size} stroke={stroke}>
    <path
      d="M46 34 C36 14 14 20 16 46 C18 72 34 84 44 74 C48 70 46 60 46 52 Z"
      fill={BLUE}
    />
    <path
      d="M54 34 C64 14 86 20 84 46 C82 72 66 84 56 74 C52 70 54 60 54 52 Z"
      fill={BLUE}
    />
    <path d="M46 52 H54" strokeWidth={9} />
  </Svg>
);

export const Heart: React.FC<IconProps> = ({ stroke, size = 100 }) => (
  <Svg size={size} stroke={stroke}>
    <path
      d="M50 86 C20 66 8 48 12 32 C16 16 38 12 50 30 C62 12 84 16 88 32 C92 48 80 66 50 86 Z"
      fill={BLUE}
    />
  </Svg>
);

export const HeartEcg: React.FC<IconProps> = ({ stroke, size = 100 }) => (
  <Svg size={size} stroke={stroke}>
    <path
      d="M50 86 C20 66 8 48 12 32 C16 16 38 12 50 30 C62 12 84 16 88 32 C92 48 80 66 50 86 Z"
      fill={BLUE}
    />
    <path d="M18 50 H36 L42 38 L50 62 L56 46 H82" stroke="#FFFFFF" />
  </Svg>
);

export const Liver: React.FC<IconProps> = ({ stroke, size = 100 }) => (
  <Svg size={size} stroke={stroke}>
    <path
      d="M8 40 C8 26 30 20 52 22 C72 24 92 22 94 34 C96 46 80 52 68 60 C56 68 42 78 30 76 C16 74 8 56 8 40 Z"
      fill={BLUE}
    />
    <path d="M52 24 C50 40 52 52 58 64" />
  </Svg>
);

export const Moon: React.FC<IconProps> = ({ stroke, size = 100 }) => (
  <Svg size={size} stroke={stroke}>
    <path d="M56 16 A36 36 0 1 0 86 68 A28 28 0 1 1 56 16 Z" fill={BLUE} />
    <path d="M68 12 H82 L68 26 H82" strokeWidth={4} />
  </Svg>
);

export const Scale: React.FC<IconProps> = ({ stroke, size = 100 }) => (
  <Svg size={size} stroke={stroke}>
    <rect x="12" y="12" width="76" height="76" rx="16" fill={BLUE} />
    <path d="M30 44 A20 20 0 0 1 70 44 Z" fill="#FFFFFF" />
    <path d="M50 44 L58 30" />
  </Svg>
);
