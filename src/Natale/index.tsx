import { AbsoluteFill, Img, staticFile } from "remotion";
import { anton, colors } from "../Menopausa/theme";

// Polemical Christmas carousel, 1080x1350. Dark and warm to match the photo:
// near-black background, gold from the tree lights, brand blue for numbers.

const night = "#0C0C0E";
const gold = "#E8B860";
const white = "#F4F1EA";
const dim = "rgba(244, 241, 234, 0.55)";
const MARGIN = 90;

const Handle: React.FC = () => (
  <div
    style={{
      position: "absolute",
      bottom: 50,
      left: 0,
      right: 0,
      textAlign: "center",
      fontSize: 30,
      letterSpacing: 2,
      color: colors.blue,
    }}
  >
    @dr.michele.bonaccorso
  </div>
);

const Frame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: night, fontFamily: anton, color: white }}>
    {children}
    <Handle />
  </AbsoluteFill>
);

const Cover: React.FC = () => (
  <Frame>
    <Img
      src={staticFile("img/michele-natale.png")}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: "50% 0%",
      }}
    />
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "linear-gradient(180deg, rgba(12,12,14,0) 48%, rgba(12,12,14,0.85) 68%, #0C0C0E 84%)",
      }}
    />
    <div
      style={{ position: "absolute", left: MARGIN, right: MARGIN, top: 905 }}
    >
      <div style={{ fontSize: 88, lineHeight: 1.02 }}>
        AUGURI DI BUON NATALE.
      </div>
      <div
        style={{ fontSize: 64, lineHeight: 1.1, color: gold, marginTop: 14 }}
      >
        CHE DI BUONO NON C’È NIENTE.
      </div>
    </div>
  </Frame>
);

type GiftProps = {
  n: number;
  topic: string;
  big: string;
  bigSize?: number;
  lines: React.ReactNode;
  source: string;
};

const Gift: React.FC<GiftProps> = ({
  n,
  topic,
  big,
  bigSize = 230,
  lines,
  source,
}) => (
  <Frame>
    <div
      style={{ position: "absolute", left: MARGIN, right: MARGIN, top: 110 }}
    >
      <div style={{ fontSize: 28, letterSpacing: 6, color: gold }}>
        SOTTO L’ALBERO · REGALO N.{n}
      </div>
      <div style={{ fontSize: 96, lineHeight: 1, marginTop: 26 }}>{topic}</div>
      <div
        style={{
          height: 2,
          background: "rgba(244, 241, 234, 0.12)",
          marginTop: 46,
        }}
      />
      <div
        style={{
          fontSize: bigSize,
          lineHeight: 1,
          color: colors.blue,
          marginTop: 210,
        }}
      >
        {big}
      </div>
      <div style={{ fontSize: 50, lineHeight: 1.18, marginTop: 34 }}>
        {lines}
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        left: MARGIN,
        right: MARGIN,
        bottom: 130,
        fontSize: 20,
        letterSpacing: 1,
        color: dim,
      }}
    >
      {source}
    </div>
  </Frame>
);

const G: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ color: gold }}>{children}</span>
);

const Alzheimer: React.FC = () => (
  <Gift
    n={1}
    topic="ALZHEIMER E DEMENZE"
    big="1,4 MLN"
    lines={
      <>
        ITALIANI CON DEMENZA.
        <br />
        IL TASSO PIÙ ALTO D’EUROPA.
        <br />
        <G>E ENTRO IL 2050: +54%.</G>
      </>
    }
    source="FONTE: ALZHEIMER EUROPE 2025; ISS, OSSERVATORIO DEMENZE."
  />
);

const Diabete: React.FC = () => (
  <Gift
    n={2}
    topic="DIABETE"
    big="6,4%"
    lines={
      <>
        DEGLI ITALIANI. ERA IL 4,2% NEL 2005.
        <br />
        3,8 MILIONI DI PERSONE.
        <br />
        <G>E OLTRE 1 MILIONE NON LO SA.</G>
      </>
    }
    source="FONTE: ISTAT 2025; ITALIAN BAROMETER DIABETES REPORT 2026."
  />
);

const Obesita: React.FC = () => (
  <Gift
    n={3}
    topic="OBESITÀ"
    big="×2"
    lines={
      <>
        ADULTI OBESI: DAL 5,9% DEL 1990
        <br />
        ALL’11,6% DI OGGI.
        <br />
        <G>DONNE UNDER 34: +75% IN 10 ANNI.</G>
      </>
    }
    source="FONTE: ISTAT, FATTORI DI RISCHIO PER LA SALUTE, ANNO 2025."
  />
);

const Cuore: React.FC = () => (
  <Gift
    n={4}
    topic="CUORE E VASI"
    big="206.119"
    bigSize={200}
    lines={
      <>
        MORTI IN UN ANNO.
        <br />
        ANCORA LA PRIMA CAUSA DI MORTE.
        <br />
        <G>UN DECESSO SU TRE.</G>
      </>
    }
    source="FONTE: ISTAT, CAUSE DI MORTE, ANNO 2023."
  />
);

const Tos: React.FC = () => (
  <Gift
    n={5}
    topic="TERAPIA ORMONALE (TOS)"
    big="7 SU 100"
    bigSize={200}
    lines={
      <>
        DONNE IN MENOPAUSA CHE LA FANNO.
        <br />
        LE ALTRE 93? VAMPATE, OSSA FRAGILI
        <br />
        <G>E NESSUNO CHE NE PARLI.</G>
      </>
    }
    source="FONTE: FONDAZIONE ONDA 2022; CENSIS."
  />
);

const Finale: React.FC = () => (
  <Frame>
    <div
      style={{ position: "absolute", left: MARGIN, right: MARGIN, top: 300 }}
    >
      <div style={{ fontSize: 28, letterSpacing: 6, color: gold }}>
        IL REGALO CHE NESSUNO TI FA
      </div>
      <div style={{ fontSize: 150, lineHeight: 1, marginTop: 30 }}>
        LA
        <br />
        <span style={{ color: colors.blue }}>PREVENZIONE.</span>
      </div>
      <div style={{ fontSize: 50, lineHeight: 1.2, marginTop: 50 }}>
        MENO PANETTONE, PIÙ ANALISI.
        <br />
        MENO SCUSE, PIÙ MOVIMENTO.
        <br />
        <G>E ALLORA SÌ: BUON NATALE.</G>
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        left: MARGIN,
        right: MARGIN,
        bottom: 130,
        fontSize: 26,
        letterSpacing: 3,
        color: dim,
      }}
    >
      DR. MICHELE BONACCORSO · STUDIO BONACCORSO
    </div>
  </Frame>
);

const ITEMS: [string, string][] = [
  ["ALZHEIMER E DEMENZE", "1,4 MILIONI. +54% ENTRO IL 2050"],
  ["DIABETE", "DAL 4,2% AL 6,4% IN VENT’ANNI"],
  ["OBESITÀ", "RADDOPPIATA DAL 1990"],
  ["MALATTIE CARDIOVASCOLARI", "ANCORA LA PRIMA CAUSA DI MORTE"],
  ["TERAPIA ORMONALE IN MENOPAUSA", "LA FANNO SOLO 7 DONNE SU 100"],
];

const Lista: React.FC = () => (
  <Frame>
    <div
      style={{ position: "absolute", left: MARGIN, right: MARGIN, top: 110 }}
    >
      <div style={{ fontSize: 28, letterSpacing: 6, color: gold }}>
        BUON NATALE, ITALIA
      </div>
      <div style={{ fontSize: 92, lineHeight: 1.02, marginTop: 24 }}>
        QUEST’ANNO SOTTO
        <br />
        L’ALBERO <span style={{ color: colors.blue }}>TROVI:</span>
      </div>
      <div style={{ marginTop: 50 }}>
        {ITEMS.map(([what, data]) => (
          <div
            key={what}
            style={{
              padding: "18px 0",
              borderTop: "2px solid rgba(244, 241, 234, 0.12)",
            }}
          >
            <div style={{ fontSize: 46, lineHeight: 1.1 }}>{what}</div>
            <div style={{ fontSize: 30, color: colors.blue, marginTop: 6 }}>
              {data}
            </div>
          </div>
        ))}
      </div>
      <div
        style={{ fontSize: 40, lineHeight: 1.2, marginTop: 30, color: gold }}
      >
        IL REGALO CHE NESSUNO TI FA? LA PREVENZIONE.
      </div>
    </div>
  </Frame>
);

export const NATALE_SLIDES = [
  { id: "Natale-1-Cover", component: Cover },
  { id: "Natale-2-Alzheimer", component: Alzheimer },
  { id: "Natale-3-Diabete", component: Diabete },
  { id: "Natale-4-Obesita", component: Obesita },
  { id: "Natale-5-Cuore", component: Cuore },
  { id: "Natale-6-Tos", component: Tos },
  { id: "Natale-7-Finale", component: Finale },
  // Short two-slide version (cover + list), like the 25 November post.
  { id: "Natale-Breve-2-Lista", component: Lista },
];
