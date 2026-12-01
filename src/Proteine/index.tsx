import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { sans } from "../PilatesReformer/theme";

// "10 fonti di proteine non negoziabili": Elena counts down from 10 to 1.
// A ranking column on the left (1 at the top, 10 at the bottom) fills up:
// each product pops in big in the centre when she names it, then flies into
// its slot. Number 1 is never said: eggs, blurred out with a "?", revealed
// in the caption. Release asset fonti.di.proteine.santa.longevity.mov →
// public/proteine/proteine.mp4; product photos (backgrounds removed with
// rembg where needed) → public/proteine/prod/.

export const PROTEINE_FPS = 24;
const s = (sec: number) => Math.round(sec * PROTEINE_FPS);
export const PROTEINE_DURATION = s(36.25);
const TILT = 2; // degrees clockwise, measured on the wall panels and frame

const YELLOW = "#EEF7A3";
const LILAC = "#D9C4F1";
const INK = "#1F1F1F";

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// rank, name, photo, when she says it (s)
const ITEMS: { rank: number; name: string; img: string; at: number }[] = [
  { rank: 10, name: "Mandorle", img: "mandorle", at: 7.6 },
  { rank: 9, name: "Semi di zucca", img: "zucca", at: 10.0 },
  { rank: 8, name: "Parmigiano Reggiano", img: "parmigiano", at: 12.8 },
  { rank: 7, name: "Fiocchi di latte", img: "fiocchi", at: 15.45 },
  { rank: 6, name: "Tofu", img: "tofu", at: 17.9 },
  { rank: 5, name: "Pollo e tacchino", img: "pollo", at: 20.1 },
  { rank: 4, name: "Yogurt greco", img: "yogurt", at: 22.8 },
  { rank: 3, name: "Legumi", img: "legumi", at: 26.05 },
  { rank: 2, name: "Pesce azzurro", img: "pesce", at: 28.7 },
  { rank: 1, name: "?", img: "uova", at: 31.1 },
];
const SECRET = 1; // never said: blurred

const HOLD = 1.0; // s big in the centre
const FLY = 9; // frames to fly into the slot

// Ranking column (left), inside the Reels safe zone.
const COL_X = 26;
const TOP = 290;
const ROW = 126;
const BADGE = 62;
const THUMB_W = 132;
const THUMB_H = 104;
const slotY = (rank: number) => TOP + (rank - 1) * ROW;
const THUMB_X = COL_X + BADGE + 22;

// Big pop in the centre (her lap, clear of her face).
const POP_W = 560;
const POP_H = 400;
const POP_CX = 600;
const POP_CY = 1150;

// Instagram-style text background: tight box, small radius, no shadow.
const pill: React.CSSProperties = {
  display: "inline-block",
  borderRadius: 12,
  color: INK,
  fontFamily: sans,
  fontWeight: 700,
  whiteSpace: "nowrap",
};

// Die-cut sticker look: white outline around the cut-out product.
const sticker = (o: number) =>
  [
    [o, 0],
    [-o, 0],
    [0, o],
    [0, -o],
    [o * 0.7, o * 0.7],
    [-o * 0.7, o * 0.7],
    [o * 0.7, -o * 0.7],
    [-o * 0.7, -o * 0.7],
  ]
    .map(([x, y]) => `drop-shadow(${x}px ${y}px 0 white)`)
    .join(" ") + " drop-shadow(0 4px 6px rgba(0,0,0,0.25))";

const tilt = (rank: number) => [-5, 4, -3, 6, -4, 3, -6, 5, -2, 4][rank - 1];

const Photo: React.FC<{
  img: string;
  secret: boolean;
  blur?: number;
  outline?: number;
}> = ({ img, secret, blur = 40, outline = 6 }) => (
  <Img
    src={staticFile(`proteine/prod/${img}.png`)}
    style={{
      width: "100%",
      height: "100%",
      objectFit: "contain",
      filter: secret
        ? `blur(${blur}px) saturate(0.35) brightness(1.15)`
        : sticker(outline),
    }}
  />
);

const Question: React.FC<{ size: number }> = ({ size }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: sans,
      fontWeight: 700,
      fontSize: size,
      color: "white",
      WebkitTextStroke: `${Math.max(3, size / 22)}px ${INK}`,
      paintOrder: "stroke fill",
    }}
  >
    ?
  </div>
);

// Ranking numbers written straight on the video, slots fill as she goes.
const Column: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      {Array.from({ length: 10 }, (_, i) => {
        const rank = i + 1;
        const p = spring({
          frame: frame - (10 - rank) * 2,
          fps,
          config: { damping: 14, mass: 0.5 },
        });
        return (
          <div
            key={rank}
            style={{
              position: "absolute",
              left: COL_X,
              top: slotY(rank) + (THUMB_H - BADGE) / 2 - 8,
              width: BADGE,
              textAlign: "right",
              fontFamily: sans,
              fontWeight: 700,
              fontSize: 46,
              color: rank <= 3 ? LILAC : YELLOW,
              WebkitTextStroke: `5px ${INK}`,
              paintOrder: "stroke fill",
              opacity: p,
              transform: `translateX(${interpolate(p, [0, 1], [-120, 0])}px)`,
            }}
          >
            {rank}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// One product: pops in the centre with its name, then flies into its slot
// and stays there.
const Product: React.FC<{ item: (typeof ITEMS)[number] }> = ({ item }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const secret = item.rank === SECRET;
  const pop = spring({ frame, fps, config: { damping: 11, mass: 0.6 } });
  const hold = s(HOLD);
  const fly = interpolate(frame, [hold, hold + FLY], [0, 1], {
    ...clamp,
    easing: (t) => 1 - Math.pow(1 - t, 3),
  });
  const landed = spring({
    frame: frame - hold - FLY,
    fps,
    config: { damping: 9, mass: 0.4 },
  });

  // centre box → slot box
  const cx = interpolate(fly, [0, 1], [POP_CX, THUMB_X + THUMB_W / 2]);
  const cy = interpolate(fly, [0, 1], [POP_CY, slotY(item.rank) + THUMB_H / 2]);
  const w = interpolate(fly, [0, 1], [POP_W, THUMB_W]);
  const h = interpolate(fly, [0, 1], [POP_H, THUMB_H]);
  const scale = fly < 1 ? pop : 1 + 0.1 * Math.sin(landed * Math.PI);
  const rot = interpolate(fly, [0, 1], [tilt(item.rank) * 1.5, tilt(item.rank)]);
  const labelOut = interpolate(frame, [hold - 4, hold + 2], [1, 0], clamp);

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: cx - w / 2,
          top: cy - h / 2,
          width: w,
          height: h,
          transform: `scale(${scale}) rotate(${rot}deg)`,
        }}
      >
        <Photo
          img={item.img}
          secret={secret}
          blur={interpolate(fly, [0, 1], [48, 16])}
          outline={interpolate(fly, [0, 1], [9, 4])}
        />
        {secret ? <Question size={interpolate(fly, [0, 1], [220, 60])} /> : null}
      </div>
      {/* name label under the big photo */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          paddingLeft: 2 * (POP_CX - 540),
          top: POP_CY + POP_H / 2 + 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: Math.min(1, pop * 2) * labelOut,
          transform: `scale(${pop}) rotate(-2deg)`,
        }}
      >
        <div
          style={{ ...pill, background: LILAC, fontSize: 36, padding: "6px 18px" }}
        >
          {item.rank}° posto
        </div>
        <div
          style={{
            ...pill,
            background: YELLOW,
            fontSize: 56,
            padding: "6px 22px",
            marginTop: 4,
          }}
        >
          {secret ? "???" : item.name}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Title: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - 2, fps, config: { damping: 12, mass: 0.6 } });
  const b = spring({ frame: frame - 7, fps, config: { damping: 12, mass: 0.6 } });
  const out = interpolate(frame, [len - 6, len], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 1180, opacity: out }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: "rotate(-3deg)",
        }}
      >
        <div
          style={{
            ...pill,
            background: YELLOW,
            fontSize: 68,
            padding: "6px 24px",
            transform: `scale(${a})`,
          }}
        >
          10 fonti di proteine
        </div>
        <div
          style={{
            ...pill,
            background: LILAC,
            fontSize: 60,
            padding: "6px 22px",
            marginTop: 6,
            marginLeft: 60,
            transform: `scale(${b})`,
          }}
        >
          non negoziabili
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Reveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 9, mass: 0.6 } });
  return (
    <AbsoluteFill
      style={{ alignItems: "center", paddingTop: 1250, paddingLeft: 250 }}
    >
      <div
        style={{
          ...pill,
          background: YELLOW,
          fontSize: 44,
          padding: "8px 22px",
          opacity: Math.min(1, p * 2),
          transform: `rotate(-3deg) scale(${p})`,
        }}
      >
        Il 1° posto? Scoprilo in caption
      </div>
    </AbsoluteFill>
  );
};

export const Proteine: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    {/* the shot is ~2° anticlockwise: rotate it back, zoomed to hide corners */}
    <OffthreadVideo
      src={staticFile("proteine/proteine.mp4")}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        transform: `rotate(${TILT}deg) scale(1.065)`,
      }}
    />
    <Sequence durationInFrames={s(5.2)}>
      <Title len={s(5.2)} />
    </Sequence>
    <Sequence from={2}>
      <Audio src={staticFile("sfx/pop_user.wav")} volume={0.5} />
    </Sequence>
    <Sequence from={s(5.2)}>
      <Column />
    </Sequence>
    {ITEMS.map((it) => (
      <Sequence key={it.rank} from={s(it.at)}>
        <Product item={it} />
        <Audio src={staticFile("sfx/pop_user.wav")} volume={0.5} />
        <Sequence from={s(HOLD)}>
          <Audio src={staticFile("sfx/paper_swish.wav")} volume={0.25} />
        </Sequence>
      </Sequence>
    ))}
    <Sequence from={s(34.75)}>
      <Reveal />
      <Audio src={staticFile("sfx/pop_user.wav")} volume={0.5} />
    </Sequence>
  </AbsoluteFill>
);
