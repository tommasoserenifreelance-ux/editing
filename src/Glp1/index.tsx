import { AbsoluteFill } from "remotion";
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
import { anton } from "../Menopausa/theme";
import {
  Drop,
  Envelope,
  Eye,
  Heart,
  HeartEcg,
  type IconProps,
  Intestine,
  Kidney,
  Liver,
  Moon,
  Pancreas,
  PenIcon,
  Pill,
  Scale,
  Stomach,
  Thyroid,
} from "./icons";

// Educational carousel on GLP-1 drugs, 1080x1350, in Michele's style:
// Anton titles, Barlow Condensed text, paper and slate backgrounds, brand blue.

export const BLUE = "#3FA7E6";
export const INK = "#151515";

export const Sheet: React.FC<{
  look: Look;
  title: string;
  accent: string;
  source: string;
  last?: boolean;
  // Enlarges the body text and icons, keeping them inside the margins.
  scale?: number;
  children: React.ReactNode;
}> = ({ look, title, accent, source, last = false, scale = 1, children }) => (
  <AbsoluteFill
    style={{ background: look.bg, color: look.text, fontFamily: barlow }}
  >
    <Grain opacity={look.grain} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 90 }}>
      <div style={{ fontFamily: anton, fontSize: 104, lineHeight: 1.02 }}>
        {title}{" "}
        <span style={{ color: look === LIGHT ? BLUE : look.accent }}>
          {accent}
        </span>
      </div>
      <div style={{ zoom: scale, width: 920 / scale }}>{children}</div>
    </div>
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        bottom: 118,
        textAlign: "center",
        fontSize: 23,
        lineHeight: 1.3,
        color: look.source,
      }}
    >
      {source}
    </div>
    <Handle color={look.text} />
    {last ? null : <Next color={look === LIGHT ? BLUE : look.accent} />}
  </AbsoluteFill>
);

// Simple line drawings for the cover: weekly pen, pill, daily pen.
const Pen: React.FC<{ x: number; tilt: number; label: string }> = ({
  x,
  tilt,
  label,
}) => (
  <g transform={`translate(${x} 40) rotate(${tilt} 60 230)`}>
    <rect x="30" y="0" width="60" height="70" rx="14" fill="#DCE9F3" />
    <rect x="20" y="60" width="80" height="330" rx="26" fill={BLUE} />
    <rect x="38" y="120" width="44" height="110" rx="10" fill="#FFFFFF" />
    <text
      x="60"
      y="300"
      fill="#FFFFFF"
      fontFamily={barlow}
      fontWeight={700}
      fontSize="26"
      textAnchor="middle"
      transform="rotate(-90 60 300)"
    >
      {label}
    </text>
    <rect x="44" y="390" width="32" height="26" rx="6" fill="#9BB3C6" />
    <g fill="none" stroke={INK} strokeWidth="5" strokeLinejoin="round">
      <rect x="30" y="0" width="60" height="70" rx="14" />
      <rect x="20" y="60" width="80" height="330" rx="26" />
      <rect x="38" y="120" width="44" height="110" rx="10" />
      <rect x="44" y="390" width="32" height="26" rx="6" />
    </g>
  </g>
);

// Generic name under each drawing, in a white pill.
const Name: React.FC<{ x: number; text: string }> = ({ x, text }) => (
  <g>
    <rect x={x - 115} y="518" width="230" height="52" rx="26" fill="#FFFFFF" />
    <text
      x={x}
      y="555"
      fill={INK}
      fontFamily={barlow}
      fontWeight={700}
      fontSize="32"
      letterSpacing="1"
      textAnchor="middle"
    >
      {text}
    </text>
  </g>
);

const CoverArt: React.FC = () => (
  <svg
    width="1040"
    height="693"
    viewBox="0 0 900 600"
    style={{ position: "absolute", left: 20, top: 515 }}
  >
    <ellipse cx="450" cy="492" rx="400" ry="18" fill="rgba(21,21,21,0.08)" />
    <Pen x={90} tilt={-8} label="MOUNJARO" />
    {/* Pill */}
    <g transform="translate(346 230) rotate(-30 70 70)">
      <rect x="0" y="40" width="200" height="90" rx="45" fill="#FFFFFF" />
      <path d="M100 40 H155 A45 45 0 0 1 155 130 H100 Z" fill={BLUE} />
      <rect
        x="0"
        y="40"
        width="200"
        height="90"
        rx="45"
        fill="none"
        stroke={INK}
        strokeWidth="5"
      />
      <line x1="100" y1="40" x2="100" y2="130" stroke={INK} strokeWidth="5" />
      <text
        x="50"
        y="94"
        fill={INK}
        fontFamily={barlow}
        fontWeight={700}
        fontSize="24"
        textAnchor="middle"
      >
        WEGOVY
      </text>
    </g>
    <Pen x={690} tilt={10} label="SAXENDA" />
    <Name x={150} text="TIRZEPATIDE" />
    <Name x={450} text="SEMAGLUTIDE" />
    <Name x={750} text="LIRAGLUTIDE" />
  </svg>
);

const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: LIGHT.bg, fontFamily: barlow }}>
    <Grain opacity={LIGHT.grain} />
    <div
      style={{
        position: "absolute",
        top: 110,
        left: 60,
        right: 60,
        textAlign: "center",
        fontFamily: anton,
        lineHeight: 1.02,
      }}
    >
      <div style={{ fontSize: 128, color: INK }}>FARMACI GLP-1</div>
      <div style={{ fontSize: 92, color: BLUE }}>SPIEGATI IN 60 SECONDI.</div>
      <div
        style={{
          fontFamily: barlow,
          fontWeight: 700,
          fontSize: 52,
          color: INK,
          marginTop: 28,
        }}
      >
        Ozempic, Wegovy, Mounjaro: cosa sono davvero.
      </div>
    </div>
    <CoverArt />
    <Handle color={INK} />
    <Next color={BLUE} />
  </AbsoluteFill>
);

const STEPS: [string, React.ReactNode][] = [
  [
    "Mangi",
    <>
      Le <B>cellule L dell’intestino</B> “sentono” i nutrienti.
    </>,
  ],
  [
    "Parte il segnale",
    <>
      Rilasciano nel sangue il <B>GLP-1</B>, un ormone naturale.
    </>,
  ],
  [
    "Il messaggero",
    <>
      Fa liberare <B>insulina solo se la glicemia sale</B>, frena il glucagone,{" "}
      <B>rallenta lo stomaco</B> e dà <B>sazietà</B> al cervello.
    </>,
  ],
  [
    "Il farmaco",
    <>
      Il GLP-1 naturale dura pochi minuti. I farmaci{" "}
      <B>lo imitano e ne allungano l’effetto</B>.
    </>,
  ],
];

const accentOf = (look: Look) => (look === LIGHT ? BLUE : look.accent);

const STEP_ICONS = [Intestine, Drop, Envelope, PenIcon];

const Steps: React.FC<{ look: Look; from: number }> = ({ look, from }) => (
  <div style={{ marginTop: 60 }}>
    {STEPS.slice(from, from + 2).map(([head, text], k) => {
      const i = from + k;
      const Icon = STEP_ICONS[i];
      return (
        <div
          key={head}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 30,
            marginBottom: 70,
          }}
        >
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontFamily: anton,
                fontSize: 110,
                lineHeight: 1,
                color: accentOf(look),
              }}
            >
              {String(i + 1).padStart(2, "0")}
            </div>
            <div
              style={{
                fontSize: 66,
                fontWeight: 700,
                lineHeight: 1.05,
                marginTop: 10,
              }}
            >
              {head}
            </div>
            <div style={{ fontSize: 52, lineHeight: 1.18, marginTop: 10 }}>
              {text}
            </div>
          </div>
          <Icon stroke={look.text} size={200} />
        </div>
      );
    })}
  </div>
);

const GLP1_SOURCE =
  "GLP-1 = Glucagon-Like Peptide-1, peptide simil-glucagone di tipo 1.";

const Funzionano1: React.FC = () => (
  <Sheet
    scale={1.15}
    look={DARK}
    title="COME"
    accent="FUNZIONANO?"
    source={GLP1_SOURCE}
  >
    <Steps look={DARK} from={0} />
  </Sheet>
);

const Funzionano2: React.FC = () => (
  <Sheet
    scale={1.04}
    look={LIGHT}
    title="COME"
    accent="FUNZIONANO?"
    source={GLP1_SOURCE}
  >
    <Steps look={LIGHT} from={2} />
  </Sheet>
);

const DRUGS: [string, string, "pen" | "pill", string][] = [
  ["Semaglutide", "Ozempic · Wegovy", "pen", "1 a settimana"],
  ["Semaglutide orale", "Rybelsus · Wegovy*", "pill", "ogni giorno"],
  ["Dulaglutide", "Trulicity", "pen", "1 a settimana"],
  ["Liraglutide", "Victoza · Saxenda", "pen", "ogni giorno"],
  ["Tirzepatide", "Mounjaro", "pen", "1 a settimana"],
  ["Orforglipron", "Foundayo*", "pill", "ogni giorno"],
];

const Quali: React.FC = () => (
  <Sheet
    scale={1.15}
    look={DARK}
    title="QUALI"
    accent="SONO?"
    source="Fonti: AIFA, guida ai nuovi farmaci per diabete e obesità 2026; EMA. *Autorizzati in UE, in arrivo in Italia."
  >
    <div style={{ marginTop: 40 }}>
      {DRUGS.map(([generic, brands, form, when]) => (
        <div
          key={generic}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 28,
            padding: "16px 0",
          }}
        >
          {form === "pen" ? (
            <PenIcon stroke="#FFFFFF" size={86} />
          ) : (
            <Pill stroke="#FFFFFF" size={86} />
          )}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.05 }}>
              {generic}
            </div>
            <div style={{ fontSize: 44, color: DARK.accent, lineHeight: 1.1 }}>
              {brands}
            </div>
          </div>
          <div style={{ fontSize: 40, textAlign: "right" }}>{when}</div>
        </div>
      ))}
    </div>
  </Sheet>
);

const DaSapere: React.FC = () => (
  <Sheet
    scale={1.2}
    look={LIGHT}
    title="DA"
    accent="SAPERE."
    source="Fonti: AIFA, guida ai nuovi farmaci per diabete e obesità 2026; AIFA, Nota 100; EMA."
  >
    <div style={{ fontSize: 60, lineHeight: 1.16, marginTop: 60 }}>
      Lo stesso principio attivo ha <B>nomi diversi</B> per il diabete e per il
      peso.
    </div>
    <div style={{ fontSize: 60, lineHeight: 1.16, marginTop: 44 }}>
      <B>Tirzepatide</B> (Mounjaro) è un doppio agonista:{" "}
      <b style={{ color: BLUE }}>GIP + GLP-1</b>.
    </div>
    <div style={{ fontSize: 60, lineHeight: 1.16, marginTop: 44 }}>
      In Italia sono rimborsati per il <B>diabete di tipo 2</B>.{" "}
      <B>Per il peso no</B>: classe C, a carico del paziente.
    </div>
  </Sheet>
);

const Effetti1: React.FC = () => (
  <Sheet
    scale={1.12}
    look={DARK}
    title="EFFETTI"
    accent="COLLATERALI."
    source="Fonti: schede tecniche EMA dei farmaci GLP-1; AIFA."
  >
    <div
      style={{
        fontFamily: anton,
        fontSize: 52,
        color: DARK.accent,
        marginTop: 60,
      }}
    >
      I PIÙ COMUNI
    </div>
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 30,
        marginTop: 16,
      }}
    >
      <div
        style={{
          flex: 1,
          fontSize: 78,
          fontWeight: 700,
          lineHeight: 1.08,
        }}
      >
        Nausea
        <br />
        Vomito
        <br />
        Diarrea
        <br />
        Stitichezza
      </div>
      <Stomach stroke="#FFFFFF" size={280} />
    </div>
    <div style={{ fontSize: 56, lineHeight: 1.18, marginTop: 50 }}>
      Più forti all’inizio e quando si aumenta la dose: per questo{" "}
      <B>si sale gradualmente</B>.
    </div>
  </Sheet>
);

const RISKS: [React.FC<IconProps>, React.ReactNode][] = [
  [Pancreas, <B key="p">Pancreatite</B>],
  [
    Eye,
    <>
      <B>Retinopatia diabetica</B> che peggiora (semaglutide)
    </>,
  ],
  [
    Kidney,
    <>
      <B>Danno ai reni</B> da disidratazione
    </>,
  ],
];

const Effetti2: React.FC = () => (
  <Sheet
    scale={1.15}
    look={LIGHT}
    title="DA"
    accent="CONOSCERE."
    source="Fonti: schede tecniche EMA dei farmaci GLP-1; AIFA."
  >
    <div style={{ marginTop: 40 }}>
      {RISKS.map(([Icon, text], i) => (
        <div
          key={i}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 36,
            padding: "14px 0",
            fontSize: 54,
            lineHeight: 1.12,
          }}
        >
          <Icon stroke={INK} size={140} />
          <div>{text}</div>
        </div>
      ))}
    </div>
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 30,
        marginTop: 36,
        border: `4px solid ${BLUE}`,
        borderRadius: 28,
        padding: "26px 30px",
      }}
    >
      <Thyroid stroke={INK} size={130} />
      <div style={{ fontSize: 46, lineHeight: 1.15 }}>
        <b style={{ color: BLUE }}>Attenzione</b> se in famiglia c’è un{" "}
        <B>carcinoma midollare della tiroide</B> o la <B>MEN2</B>.
      </div>
    </div>
  </Sheet>
);

const USES: [string, React.FC<IconProps>, React.ReactNode][] = [
  [
    "Cuore",
    Heart,
    <>
      <B>Meno infarti e ictus</B> nelle persone a rischio (semaglutide,
      dulaglutide, liraglutide).
    </>,
  ],
  [
    "Reni",
    Kidney,
    <>
      Semaglutide <B>rallenta il danno renale</B> nel diabete di tipo 2.
    </>,
  ],
  [
    "Scompenso",
    HeartEcg,
    <>
      Nello <B>scompenso cardiaco con obesità</B> migliorano sintomi e qualità
      di vita.
    </>,
  ],
  [
    "Fegato",
    Liver,
    <>
      Semaglutide è <B>approvato in UE</B> per la <B>MASH</B>, il fegato grasso
      infiammato.
    </>,
  ],
  [
    "Apnee notturne",
    Moon,
    <>
      Tirzepatide è <B>approvato negli USA</B> per le apnee ostruttive con
      obesità.
    </>,
  ],
  [
    "Peso",
    Scale,
    <>
      Sono tra i <B>farmaci più efficaci</B> contro l’obesità.
    </>,
  ],
];

const Uses: React.FC<{ look: Look; from: number }> = ({ look, from }) => (
  <div style={{ marginTop: 50 }}>
    {USES.slice(from, from + 3).map(([head, Icon, text]) => (
      <div
        key={head}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 36,
          marginBottom: 46,
        }}
      >
        <Icon stroke={look.text} size={150} />
        <div>
          <div
            style={{
              fontFamily: anton,
              fontSize: 56,
              lineHeight: 1,
              color: accentOf(look),
            }}
          >
            {head.toUpperCase()}
          </div>
          <div style={{ fontSize: 46, lineHeight: 1.15, marginTop: 10 }}>
            {text}
          </div>
        </div>
      </div>
    ))}
  </div>
);

const NonSolo1: React.FC = () => (
  <Sheet
    scale={1.2}
    look={DARK}
    title="NON SOLO"
    accent="GLICEMIA."
    source="Fonti: studi SELECT, FLOW, STEP-HFpEF, SUMMIT; ADA Standards of Care 2026."
  >
    <Uses look={DARK} from={0} />
  </Sheet>
);

const NonSolo2: React.FC = () => (
  <Sheet
    scale={1.2}
    look={LIGHT}
    title="NON SOLO"
    accent="GLICEMIA."
    source="Fonti: EMA (Kayshild, 2026); FDA (Zepbound, 2024); ADA Standards of Care 2026."
  >
    <Uses look={LIGHT} from={3} />
  </Sheet>
);

const Finale: React.FC = () => (
  <Sheet
    scale={1.18}
    look={DARK}
    title="UN FARMACO,"
    accent="NON UNA SCORCIATOIA."
    source="Dr. Michele Bonaccorso · Studio Bonaccorso, centro di medicina innovativa."
    last
  >
    <div style={{ fontSize: 62, lineHeight: 1.14, marginTop: 50 }}>
      Funzionano meglio insieme ad <B>alimentazione</B>, <B>movimento</B> e{" "}
      <B>muscoli da proteggere</B>.
    </div>
    <div style={{ fontSize: 62, lineHeight: 1.14, marginTop: 44 }}>
      Si prescrivono e si seguono con il medico:{" "}
      <B>mai fai-da-te, mai acquisti online</B>.
    </div>
    <div
      style={{
        fontSize: 62,
        lineHeight: 1.14,
        marginTop: 44,
        color: DARK.accent,
      }}
    >
      <B>Prima la valutazione, poi la terapia.</B>
    </div>
  </Sheet>
);

export const GLP1_SLIDES = [
  { id: "Glp1-01-Cover", component: Cover },
  { id: "Glp1-02-Funzionano", component: Funzionano1 },
  { id: "Glp1-03-Funzionano", component: Funzionano2 },
  { id: "Glp1-04-Quali", component: Quali },
  { id: "Glp1-05-DaSapere", component: DaSapere },
  { id: "Glp1-06-Effetti", component: Effetti1 },
  { id: "Glp1-07-DaConoscere", component: Effetti2 },
  { id: "Glp1-08-NonSolo", component: NonSolo1 },
  { id: "Glp1-09-NonSolo", component: NonSolo2 },
  { id: "Glp1-10-Finale", component: Finale },
];
