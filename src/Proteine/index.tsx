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
const THUMB_X = COL_X + BADGE + 10;

// Big pop in the centre (her lap, clear of her face).
const POP_W = 560;
const POP_H = 400;
const POP_CX = 600;
const POP_CY = 1150;

const pill: React.CSSProperties = {
  display: "inline-block",
  borderRadius: 999,
  color: INK,
  fontFamily: sans,
  fontWeight: 700,
  whiteSpace: "nowrap",
  boxShadow: "0 8px 24px rgba(60,40,90,0.18)",
};

const Photo: React.FC<{ img: string; secret: boolean; blur?: number }> = ({
  img,
  secret,
  blur = 40,
}) => (
  <Img
    src={staticFile(`proteine/prod/${img}.png`)}
    style={{
      width: "100%",
      height: "100%",
      objectFit: "contain",
      filter: secret
        ? `blur(${blur}px) saturate(0.35) brightness(1.15)`
        : "drop-shadow(0 10px 18px rgba(60,40,30,0.25))",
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
      textShadow: "0 4px 18px rgba(80,40,120,0.6)",
    }}
  >
    ?
  </div>
);

// Empty slots and badges, always there once the countdown starts.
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
              top: slotY(rank),
              display: "flex",
              alignItems: "center",
              gap: 10,
              opacity: p,
              transform: `translateX(${interpolate(p, [0, 1], [-200, 0])}px)`,
            }}
          >
            <div
              style={{
                width: BADGE,
                height: BADGE,
                borderRadius: "50%",
                background: rank <= 3 ? LILAC : YELLOW,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: sans,
                fontWeight: 700,
                fontSize: rank === 10 ? 28 : 32,
                color: INK,
                boxShadow: "0 6px 16px rgba(60,40,90,0.2)",
              }}
            >
              {rank}°
            </div>
            <div
              style={{
                width: THUMB_W,
                height: THUMB_H,
                borderRadius: 22,
                background: "rgba(255,255,255,0.55)",
                border: "3px dashed rgba(255,255,255,0.9)",
                boxSizing: "border-box",
              }}
            />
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
  const cy = interpolate(fly, [0, 1], [POP_CY, slotY(item.rank) + BADGE / 2]);
  const w = interpolate(fly, [0, 1], [POP_W, THUMB_W]);
  const h = interpolate(fly, [0, 1], [POP_H, THUMB_H]);
  const scale = fly < 1 ? pop : 1 + 0.08 * Math.sin(landed * Math.PI);
  const labelOut = interpolate(frame, [hold - 4, hold + 2], [1, 0], clamp);

  return (
    <AbsoluteFill>
      {/* white card behind the thumbnail once it lands */}
      <div
        style={{
          position: "absolute",
          left: cx - w / 2,
          top: cy - h / 2,
          width: w,
          height: h,
          borderRadius: 22,
          background: `rgba(255,255,255,${0.95 * fly})`,
          boxShadow: fly > 0 ? "0 8px 20px rgba(60,40,90,0.18)" : "none",
          transform: `scale(${scale})`,
          padding: fly * 8,
          boxSizing: "border-box",
          overflow: "hidden",
        }}
      >
        <div style={{ position: "relative", width: "100%", height: "100%" }}>
          <Photo
            img={item.img}
            secret={secret}
            blur={interpolate(fly, [0, 1], [48, 16])}
          />
          {secret ? <Question size={interpolate(fly, [0, 1], [220, 60])} /> : null}
        </div>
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
          style={{ ...pill, background: LILAC, fontSize: 38, padding: "8px 30px" }}
        >
          {item.rank}° posto
        </div>
        <div
          style={{
            ...pill,
            background: YELLOW,
            fontSize: 58,
            padding: "10px 40px",
            marginTop: -4,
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
            fontSize: 70,
            padding: "12px 48px",
            transform: `scale(${a})`,
          }}
        >
          10 fonti di proteine
        </div>
        <div
          style={{
            ...pill,
            background: LILAC,
            fontSize: 62,
            padding: "12px 44px",
            marginTop: -6,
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
          padding: "14px 38px",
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
    <OffthreadVideo
      src={staticFile("proteine/proteine.mp4")}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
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
