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

const BLUE = "#3FA7E6";
const INK = "#151515";

const Sheet: React.FC<{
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

const STEP_ICONS = [Intestine, Drop, Envelope, PenIcon];

const Funzionano: React.FC = () => (
  <Sheet
    look={DARK}
    title="COME"
    scale={1.1}
    accent="FUNZIONANO?"
    source="GLP-1 = Glucagon-Like Peptide-1, peptide simil-glucagone di tipo 1."
  >
    <div style={{ fontSize: 34, marginTop: 14, color: DARK.accent }}>
      <B>GLP-1 = Glucagon-Like Peptide-1</B>
    </div>
    <div style={{ position: "relative", marginTop: 34 }}>
      {STEPS.map(([head, text], i) => {
        const Icon = STEP_ICONS[i];
        return (
          <div
            key={head}
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: 34,
              marginBottom: 26,
            }}
          >
            <div
              style={{
                flexShrink: 0,
                width: 90,
                textAlign: "center",
                fontFamily: anton,
                fontSize: 76,
                lineHeight: 1,
                color: BLUE,
                alignSelf: "flex-start",
              }}
            >
              {String(i + 1).padStart(2, "0")}
            </div>
            <div>
              <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.05 }}>
                {head}
              </div>
              <div style={{ fontSize: 39, lineHeight: 1.2, marginTop: 8 }}>
                {text}
              </div>
            </div>
            <div style={{ marginLeft: "auto" }}>
              <Icon stroke="#FFFFFF" size={120} />
            </div>
          </div>
        );
      })}
    </div>
  </Sheet>
);

const ROWS: [string, string, string, string][] = [
  ["Semaglutide", "Ozempic", "Wegovy", "settimanale · pen"],
  ["Semaglutide orale", "Rybelsus", "Wegovy*", "giornaliera · cp"],
  ["Dulaglutide", "Trulicity", "—", "settimanale · pen"],
  ["Liraglutide", "Victoza", "Saxenda", "giornaliera · pen"],
  ["Tirzepatide", "Mounjaro", "Mounjaro", "settimanale · pen"],
  ["Orforglipron", "Foundayo*", "Foundayo*", "giornaliera · cp"],
];

const cell: React.CSSProperties = {
  padding: "22px 14px",
  borderBottom: "2px solid rgba(21, 21, 21, 0.1)",
};

const Quali: React.FC = () => (
  <Sheet
    look={LIGHT}
    title="QUALI"
    scale={1.12}
    accent="SONO?"
    source="Fonti: AIFA, guida ai nuovi farmaci per diabete e obesità 2026; EMA. *Autorizzati in UE, in arrivo in Italia."
  >
    <table
      style={{
        width: "100%",
        borderCollapse: "collapse",
        marginTop: 50,
        fontSize: 36,
        lineHeight: 1.15,
      }}
    >
      <thead>
        <tr style={{ background: BLUE, color: "#fff", fontWeight: 700 }}>
          {["Principio attivo", "Diabete 2", "Peso", "Come si prende"].map(
            (h, i) => (
              <th
                key={h}
                style={{
                  ...cell,
                  textAlign: "left",
                  borderRadius:
                    i === 0 ? "16px 0 0 16px" : i === 3 ? "0 16px 16px 0" : 0,
                }}
              >
                {h}
              </th>
            ),
          )}
        </tr>
      </thead>
      <tbody>
        {ROWS.map(([g, d, w, how]) => (
          <tr key={g}>
            <td style={{ ...cell, fontWeight: 700 }}>{g}</td>
            <td style={{ ...cell, color: "#2E7FBF" }}>{d}</td>
            <td style={{ ...cell, color: "#2E7FBF" }}>{w}</td>
            <td style={{ ...cell, fontSize: 31 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {how.endsWith("pen") ? (
                  <PenIcon stroke={INK} size={40} />
                ) : (
                  <Pill stroke={INK} size={40} />
                )}
                {how.split(" · ")[0]}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    <div style={{ fontSize: 40, lineHeight: 1.25, marginTop: 44 }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
        <PenIcon stroke={INK} size={40} /> iniezione
      </span>
      <span style={{ display: "inline-block", width: 36 }} />
      <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
        <Pill stroke={INK} size={40} /> compressa
      </span>
      <br />
      <B>Tirzepatide</B> è un doppio agonista: <B>GIP + GLP-1</B>.
      <br />
      In Italia, <B>per il peso non sono rimborsati</B> dal SSN (classe C).
    </div>
  </Sheet>
);

const Block: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <div style={{ marginTop: 34 }}>
    <div
      style={{
        fontFamily: anton,
        fontSize: 38,
        letterSpacing: 1,
        color: DARK.accent,
      }}
    >
      {label}
    </div>
    <div style={{ marginTop: 10 }}>{children}</div>
  </div>
);

const Risk: React.FC<{
  Icon: React.FC<IconProps>;
  children: React.ReactNode;
}> = ({ Icon, children }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      textAlign: "center",
      gap: 14,
      fontSize: 34,
      lineHeight: 1.15,
    }}
  >
    <Icon stroke="#FFFFFF" size={110} />
    {children}
  </div>
);

const Effetti: React.FC = () => (
  <Sheet
    look={DARK}
    title="EFFETTI"
    scale={1.1}
    accent="COLLATERALI."
    source="Fonti: schede tecniche EMA dei farmaci GLP-1; AIFA."
  >
    <Block label="I PIÙ COMUNI">
      <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
        <div>
          <div style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.1 }}>
            Nausea, vomito, diarrea, stitichezza.
          </div>
          <div style={{ fontSize: 36, lineHeight: 1.2, marginTop: 12 }}>
            Più forti all’inizio e quando si aumenta la dose: per questo{" "}
            <B>si sale gradualmente</B>.
          </div>
        </div>
        <Stomach stroke="#FFFFFF" size={150} />
      </div>
    </Block>
    <Block label="DA CONOSCERE">
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 30,
          marginTop: 18,
        }}
      >
        <Risk Icon={Pancreas}>Pancreatite</Risk>
        <Risk Icon={Eye}>
          Peggioramento della retinopatia diabetica (semaglutide)
        </Risk>
        <Risk Icon={Kidney}>Danno renale da disidratazione</Risk>
      </div>
    </Block>
    <Block label="ATTENZIONE">
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <Thyroid stroke="#FFFFFF" size={120} />
        <div style={{ fontSize: 40, lineHeight: 1.22 }}>
          In caso di storia personale o familiare di{" "}
          <B>carcinoma midollare della tiroide</B> o <B>MEN2</B>.
        </div>
      </div>
    </Block>
  </Sheet>
);

const USES: [string, React.ReactNode][] = [
  [
    "Cuore",
    <>
      Semaglutide, dulaglutide e liraglutide <B>riducono infarti e ictus</B>{" "}
      nelle persone a rischio.
    </>,
  ],
  [
    "Reni",
    <>
      Semaglutide <B>rallenta il danno renale</B> nel diabete di tipo 2.
    </>,
  ],
  [
    "Scompenso",
    <>
      Nello <B>scompenso cardiaco con obesità</B> (HFpEF) migliorano sintomi e
      qualità di vita.
    </>,
  ],
  [
    "Fegato",
    <>
      Semaglutide è <B>approvato in UE per la MASH</B>, il fegato grasso
      infiammato con fibrosi.
    </>,
  ],
  [
    "Apnee notturne",
    <>
      Tirzepatide è <B>approvato negli USA</B> per le apnee ostruttive con
      obesità.
    </>,
  ],
  [
    "Peso",
    <>
      Sono tra i <B>farmaci più efficaci</B> contro l’obesità.
    </>,
  ],
];

const USE_ICONS = [Heart, Kidney, HeartEcg, Liver, Moon, Scale];

const NonSolo: React.FC = () => (
  <Sheet
    look={LIGHT}
    title="NON SOLO"
    scale={1.14}
    accent="GLICEMIA."
    source="Fonti: EMA (Kayshild, 2026); FDA (Zepbound, 2024); studi SELECT, FLOW, STEP-HFpEF, SUMMIT; ADA Standards of Care 2026."
  >
    <div style={{ marginTop: 30 }}>
      {USES.map(([head, text], i) => {
        const Icon = USE_ICONS[i];
        return (
          <div
            key={head}
            style={{
              display: "flex",
              gap: 24,
              alignItems: "center",
              padding: "8px 0",
            }}
          >
            <Icon stroke={INK} size={84} />
            <div
              style={{
                flexShrink: 0,
                width: 190,
                fontFamily: anton,
                fontSize: 36,
                color: BLUE,
              }}
            >
              {head.toUpperCase()}
            </div>
            <div style={{ fontSize: 33, lineHeight: 1.2 }}>{text}</div>
          </div>
        );
      })}
    </div>
  </Sheet>
);

const Finale: React.FC = () => (
  <Sheet
    look={DARK}
    title="UN FARMACO,"
    scale={1.1}
    accent="NON UNA SCORCIATOIA."
    source="Dr. Michele Bonaccorso · Studio Bonaccorso, centro di medicina innovativa."
    last
  >
    <div style={{ fontSize: 54, lineHeight: 1.16, marginTop: 50 }}>
      Funzionano davvero, ma <B>funzionano meglio</B> insieme ad alimentazione,
      movimento e <B>muscoli da proteggere</B>.
    </div>
    <div style={{ fontSize: 54, lineHeight: 1.16, marginTop: 40 }}>
      Si prescrivono e si seguono con il medico:{" "}
      <B>mai fai-da-te, mai acquisti online</B>.
    </div>
    <div
      style={{
        fontSize: 54,
        lineHeight: 1.16,
        marginTop: 40,
        color: DARK.accent,
      }}
    >
      <B>Prima la valutazione, poi la terapia.</B>
    </div>
  </Sheet>
);

export const GLP1_SLIDES = [
  { id: "Glp1-1-Cover", component: Cover },
  { id: "Glp1-2-Funzionano", component: Funzionano },
  { id: "Glp1-3-Quali", component: Quali },
  { id: "Glp1-4-Effetti", component: Effetti },
  { id: "Glp1-5-NonSolo", component: NonSolo },
  { id: "Glp1-6-Finale", component: Finale },
];
