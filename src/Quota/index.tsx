import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import {
  B,
  barlow,
  DARK,
  Grain,
  Handle,
  type Look,
  LIGHT,
  Next,
} from "../Carosello/kit";
import { BLUE, INK, Sheet } from "../Glp1";
import { Drop, Heart, type IconProps, Kidney } from "../Glp1/icons";
import { anton } from "../Menopausa/theme";

// Carousel on altitude and hypoxic training in longevity medicine, 1080x1350,
// in Michele's style. Cover photo is a frame from his video in the mountains.

const accentOf = (look: Look) => (look === LIGHT ? BLUE : look.accent);

const Icon: React.FC<{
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

const Mountain: React.FC<IconProps> = ({ stroke, size = 100 }) => (
  <Icon size={size} stroke={stroke}>
    <path d="M6 86 L38 30 L54 56 L66 40 L94 86 Z" fill={BLUE} />
    <path d="M30 44 L38 30 L46 44 L40 40 Z" fill="#FFFFFF" />
  </Icon>
);

const Lungs: React.FC<IconProps> = ({ stroke, size = 100 }) => (
  <Icon size={size} stroke={stroke}>
    <path
      d="M44 30 C34 22 18 34 14 58 C11 76 18 88 32 84 C42 81 44 72 44 60 Z"
      fill={BLUE}
    />
    <path
      d="M56 30 C66 22 82 34 86 58 C89 76 82 88 68 84 C58 81 56 72 56 60 Z"
      fill={BLUE}
    />
    <path d="M50 8 V40 M50 40 L44 48 M50 40 L56 48" />
  </Icon>
);

const Cell: React.FC<IconProps> = ({ stroke, size = 100 }) => (
  <Icon size={size} stroke={stroke}>
    <ellipse cx="50" cy="50" rx="40" ry="26" fill={BLUE} />
    <path d="M22 50 C30 36 38 64 46 50 C54 36 62 64 70 50 C74 44 78 46 80 50" />
  </Icon>
);

const Mask: React.FC<IconProps> = ({ stroke, size = 100 }) => (
  <Icon size={size} stroke={stroke}>
    <path
      d="M30 30 C30 18 70 18 70 30 L74 58 C74 72 62 80 50 80 C38 80 26 72 26 58 Z"
      fill={BLUE}
    />
    <path d="M50 80 V88 C50 94 60 94 70 92 H92" />
    <path d="M30 34 L10 26 M70 34 L90 26" />
  </Icon>
);

// Cover laid out like Michele's other posts: centred title on light paper,
// the photo rising from the bottom.
const PAPER = LIGHT.bg as string;

const COVER_MEDIA: React.CSSProperties = {
  position: "absolute",
  left: 0,
  top: -60,
  width: 1080,
};

// The cover as a video post: Michele's clip from the slopes, with sound.
export const QUOTA_VIDEO_FRAMES = 1124;

export const CoverVideo: React.FC = () => <Cover video />;
const CoverStill: React.FC = () => <Cover />;

const Cover: React.FC<{ video?: boolean }> = ({ video = false }) => (
  <AbsoluteFill style={{ background: PAPER }}>
    {video ? (
      <OffthreadVideo
        src={staticFile("video/michele-quota.mp4")}
        style={COVER_MEDIA}
      />
    ) : (
      <Img src={staticFile("img/michele-quota.jpg")} style={COVER_MEDIA} />
    )}
    <AbsoluteFill
      style={{
        background: `linear-gradient(${PAPER} 36%, rgba(232,230,225,0) 48%)`,
      }}
    />
    <Grain opacity={LIGHT.grain} />
    <div
      style={{
        position: "absolute",
        top: 90,
        left: 50,
        right: 50,
        textAlign: "center",
        fontFamily: anton,
        lineHeight: 1.02,
      }}
    >
      <div style={{ fontSize: 110, color: INK }}>ALLENAMENTO</div>
      <div style={{ fontSize: 110, color: BLUE }}>IN ALTA QUOTA.</div>
      <div
        style={{
          fontFamily: barlow,
          fontWeight: 700,
          fontSize: 50,
          color: INK,
          marginTop: 22,
        }}
      >
        I benefici per cuore, metabolismo
        <br />e longevità.
      </div>
    </div>
    <Handle color="#FFFFFF" />
    <Next color="#FFFFFF" />
  </AbsoluteFill>
);

const Big: React.FC<{ top?: number; children: React.ReactNode }> = ({
  top = 44,
  children,
}) => (
  <div style={{ fontSize: 58, lineHeight: 1.16, marginTop: top }}>
    {children}
  </div>
);

const Affanno: React.FC = () => (
  <Sheet
    look={DARK}
    title="PERCHÉ VIENE"
    accent="L’AFFANNO?"
    source="Fonte: fisiologia dell’alta quota; pressione atmosferica standard (ISA)."
  >
    <Big top={60}>
      In montagna l’aria contiene <B>sempre il 21% di ossigeno</B>.
    </Big>
    <Big>
      Ma la <B>pressione scende</B>: ogni respiro porta dentro{" "}
      <B>meno ossigeno</B>.
    </Big>
    <Big>
      Il corpo risponde: <B>respiri più veloce</B> e più a fondo, il{" "}
      <B>cuore accelera</B>.
    </Big>
    <Big>
      <b style={{ color: DARK.accent }}>Ecco l’affanno.</b>
    </Big>
  </Sheet>
);

const LEVELS: [string, number][] = [
  ["Mare", 100],
  ["1.500 m", 83],
  ["2.500 m", 74],
  ["3.000 m", 69],
  ["4.000 m", 61],
];

const Ossigeno: React.FC = () => (
  <Sheet
    look={LIGHT}
    title="OSSIGENO"
    accent="A OGNI RESPIRO."
    source="Valori approssimativi, in rapporto al livello del mare, calcolati dalla pressione atmosferica standard."
  >
    <div style={{ marginTop: 50 }}>
      {LEVELS.map(([label, pct]) => (
        <div
          key={label}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
            marginBottom: 30,
          }}
        >
          <div style={{ width: 190, fontSize: 50, fontWeight: 700 }}>
            {label}
          </div>
          <div
            style={{
              height: 90,
              width: `${pct * 0.62}%`,
              background: BLUE,
              borderRadius: 14,
            }}
          />
          <div style={{ fontFamily: anton, fontSize: 60, color: INK }}>
            {pct}%
          </div>
        </div>
      ))}
    </div>
    <Big top={20}>
      A 3.000 metri respiri circa <B>un terzo di ossigeno in meno</B>.
    </Big>
  </Sheet>
);

const ADAPT: [React.FC<IconProps>, string, React.ReactNode][] = [
  [
    Kidney,
    "Reni",
    <>
      Producono più <B>EPO</B>, l’ormone che fa nascere{" "}
      <B>nuovi globuli rossi</B>.
    </>,
  ],
  [
    Drop,
    "Sangue e vasi",
    <>
      Più globuli rossi e <B>più capillari</B> per portare ossigeno.
    </>,
  ],
  [
    Cell,
    "Cellule",
    <>
      I <B>mitocondri</B> imparano a usare meglio l’ossigeno.
    </>,
  ],
];

const Rows: React.FC<{
  look: Look;
  rows: [React.FC<IconProps>, string, React.ReactNode][];
}> = ({ look, rows }) => (
  <div style={{ marginTop: 50 }}>
    {rows.map(([I, head, text]) => (
      <div
        key={head}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 36,
          marginBottom: 46,
        }}
      >
        <I stroke={look.text} size={150} />
        <div>
          <div
            style={{
              fontFamily: anton,
              fontSize: 58,
              lineHeight: 1,
              color: accentOf(look),
            }}
          >
            {head.toUpperCase()}
          </div>
          <div style={{ fontSize: 50, lineHeight: 1.15, marginTop: 10 }}>
            {text}
          </div>
        </div>
      </div>
    ))}
  </div>
);

const Adatta: React.FC = () => (
  <Sheet
    look={DARK}
    title="IL CORPO"
    accent="SI ADATTA."
    source="In giorni e settimane di esposizione. Fonte: fisiologia dell’acclimatazione all’alta quota."
  >
    <Rows look={DARK} rows={ADAPT} />
  </Sheet>
);

const STUDIES: [React.FC<IconProps>, string, React.ReactNode][] = [
  [
    Heart,
    "Svizzera",
    <>
      Chi vive più in alto ha <B>−22% di morti per malattie delle coronarie</B>{" "}
      ogni 1.000 metri.
    </>,
  ],
  [
    Lungs,
    "Over 60",
    <>
      Cicli di aria povera di ossigeno hanno <B>ridotto la pressione</B> di
      circa 8 mmHg.
    </>,
  ],
  [
    Mountain,
    "Laboratorio",
    <>
      Meno ossigeno ha <B>allungato la vita del 50%</B> in topi che invecchiano
      precocemente.
    </>,
  ],
];

const Studi: React.FC = () => (
  <Sheet
    look={LIGHT}
    title="COSA DICONO"
    accent="GLI STUDI."
    source="Fonti: Faeh D. et al., Circulation 2009; Shatilo V.B. et al., High Alt Med Biol 2008; Rogers R.S. et al., PLOS Biology 2023 (Harvard)."
  >
    <Rows look={LIGHT} rows={STUDIES} />
    <div style={{ fontSize: 44, lineHeight: 1.15 }}>
      Studi <B>promettenti</B>, ma piccoli o sugli animali:{" "}
      <B>non ancora definitivi</B>.
    </div>
  </Sheet>
);

const MACHINES: [React.FC<IconProps>, string, React.ReactNode][] = [
  [
    Mask,
    "Generatori ipossici",
    <>
      Respiri da una maschera aria con <B>meno ossigeno</B>, come a 2.500–5.000
      metri.
    </>,
  ],
  [
    Lungs,
    "IHHT",
    <>
      Brevi cicli che <B>alternano aria povera e ricca</B> di ossigeno, da
      seduti.
    </>,
  ],
  [
    Mountain,
    "Camere ipossiche",
    <>
      Ti alleni su <B>tapis roulant o cyclette</B> “in quota”, in città.
    </>,
  ],
];

const Macchine: React.FC = () => (
  <Sheet
    look={DARK}
    title="LA MONTAGNA DENTRO"
    accent="UN AMBULATORIO MEDICO."
    source="IHHT = Intermittent Hypoxia-Hyperoxia Training, allenamento con ipossia e iperossia intermittenti."
  >
    <Rows look={DARK} rows={MACHINES} />
  </Sheet>
);

const NonPerTutti: React.FC = () => (
  <Sheet
    look={LIGHT}
    title="NON È"
    accent="PER TUTTI."
    source="Fonti: Società Italiana di Medicina di Montagna; letteratura sull’ipossia intermittente."
  >
    <Big top={50}>
      <B>Cautela o stop</B> con malattie gravi di cuore o polmoni, pressione non
      controllata, apnee notturne, anemia grave, gravidanza.
    </Big>
    <Big>
      Si fa <B>sotto controllo medico</B>, misurando la saturazione.
    </Big>
    <Big>
      In montagna,{" "}
      <b style={{ color: BLUE }}>mal di testa, nausea e insonnia</b> sono
      segnali del mal di montagna: <B>sali gradualmente</B>.
    </Big>
  </Sheet>
);

const Finale: React.FC = () => (
  <Sheet
    look={DARK}
    title="LA MONTAGNA"
    accent="COME FARMACO?"
    source="Dr. Michele Bonaccorso · Studio Bonaccorso, centro di medicina innovativa."
    last
  >
    <Big top={60}>
      Meno ossigeno, <B>per poco tempo e nel modo giusto</B>, può allenare
      cuore, vasi e metabolismo.
    </Big>
    <Big>
      Ma è uno <B>stimolo</B>, non una magia: va <B>dosato e seguito</B>.
    </Big>
    <Big>
      <b style={{ color: DARK.accent }}>
        Prima la valutazione, poi l’allenamento.
      </b>
    </Big>
  </Sheet>
);

export const QUOTA_SLIDES = [
  { id: "Quota-1-Cover", component: CoverStill },
  { id: "Quota-2-Affanno", component: Affanno },
  { id: "Quota-3-Ossigeno", component: Ossigeno },
  { id: "Quota-4-Adatta", component: Adatta },
  { id: "Quota-5-Studi", component: Studi },
  { id: "Quota-6-Macchine", component: Macchine },
  { id: "Quota-7-NonPerTutti", component: NonPerTutti },
  { id: "Quota-8-Finale", component: Finale },
];
