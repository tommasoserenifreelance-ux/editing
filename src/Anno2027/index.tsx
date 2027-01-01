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
  NIGHT,
  P,
  Text,
} from "../Carosello/kit";
import { anton } from "../Menopausa/theme";

// New Year carousel: the health problems of 2026 we don't want to carry into
// 2027. 1080x1350, in the style of Michele's 25 November post.

const BLUE = "#3FA7E6";

const Cover: React.FC = () => (
  <AbsoluteFill
    style={{
      background: NIGHT,
      color: "#FFFFFF",
      fontFamily: anton,
      textAlign: "center",
      alignItems: "center",
      justifyContent: "center",
      paddingBottom: 60,
    }}
  >
    <Grain opacity={DARK.grain} />
    <div style={{ fontSize: 84, lineHeight: 1 }}>I PROBLEMI DI SALUTE DEL</div>
    <div style={{ fontSize: 330, lineHeight: 0.95, color: BLUE }}>2026</div>
    <div style={{ fontSize: 84, lineHeight: 1.05 }}>
      CHE NON VOGLIAMO
      <br />
      PORTARCI NEL
    </div>
    <div style={{ fontSize: 330, lineHeight: 0.95, color: "#E0302F" }}>
      <span style={{ position: "relative", display: "inline-block" }}>
        2027
      </span>
    </div>
    <div
      style={{
        fontFamily: barlow,
        fontWeight: 700,
        fontSize: 48,
        marginTop: 24,
      }}
    >
      Sei problemi, con i numeri.
    </div>
    <Handle color="#FFFFFF" />
    <Next color={BLUE} />
  </AbsoluteFill>
);

const accentOf = (look: Look) => (look === LIGHT ? BLUE : look.accent);

const Problem: React.FC<{
  look: Look;
  n: number;
  name: string;
  source: string;
  goal: React.ReactNode;
  children: React.ReactNode;
}> = ({ look, n, name, source, goal, children }) => (
  <Text look={look} source={source}>
    <div
      style={{
        fontFamily: anton,
        fontSize: 100,
        lineHeight: 1,
        color: accentOf(look),
      }}
    >
      {String(n).padStart(2, "0")}
    </div>
    <div style={{ fontFamily: anton, fontSize: 96, lineHeight: 1.02 }}>
      {name}
    </div>
    {children}
    <P size={60} top={50} color={accentOf(look)}>
      <B>Nel 2027: {goal}</B>
    </P>
  </Text>
);

const Alzheimer: React.FC = () => (
  <Problem
    look={DARK}
    n={1}
    name="ALZHEIMER E DEMENZE"
    source="Fonti: Alzheimer Europe, Dementia in Europe Yearbook 2025; Livingston G. et al., The Lancet 2024."
    goal="prevenzione del cervello, da giovani."
  >
    <P size={60}>
      In Italia <B>oltre 1,4 milioni di persone</B> vivono con una demenza.
      Entro il 2050, <B>+54%</B>.
    </P>
    <P size={60}>
      Eppure <B>fino a 45 casi su 100</B> sono legati a fattori che possiamo
      cambiare.
    </P>
  </Problem>
);

const Menopausa: React.FC = () => (
  <Problem
    look={LIGHT}
    n={2}
    name="MENOPAUSA E ORMONI"
    source="Fonti: Società Italiana di Endocrinologia; Fondazione Onda, indagine su donne di 50-70 anni, 2022."
    goal="ogni donna informata e seguita."
  >
    <P size={60}>
      <B>Solo 5 donne su 100</B> fanno la terapia ormonale sostitutiva.
    </P>
    <P size={60}>
      Le altre affrontano vampate, <B>ossa più fragili</B> e{" "}
      <B>rischio cardiovascolare</B> che sale. Spesso senza che nessuno ne
      parli.
    </P>
  </Problem>
);

const Obesita: React.FC = () => (
  <Problem
    look={DARK}
    n={3}
    name="OBESITÀ"
    source="Fonte: Istat, Fattori di rischio per la salute: peso, sedentarietà, fumo e alcol. Anno 2025."
    goal="trattarla come una malattia, non come una colpa."
  >
    <P size={60}>
      Gli adulti obesi sono passati <B>dal 5,9% all’11,6%</B>. Quasi{" "}
      <B>1 italiano su 2</B> è in eccesso di peso.
    </P>
    <P size={60}>
      Tra le <B>donne sotto i 34 anni</B>: <B>+75% in dieci anni</B>.
    </P>
  </Problem>
);

const Diabete: React.FC = () => (
  <Problem
    look={LIGHT}
    n={4}
    name="DIABETE"
    source="Fonti: Istat 2025; Italian Barometer Diabetes Report 2026."
    goal="una glicemia controllata prima che sia tardi."
  >
    <P size={60}>
      Dal <B>4,2% al 6,4%</B> in vent’anni: <B>3,8 milioni di italiani</B>.
    </P>
    <P size={60}>
      E <B>più di un milione</B> ha il diabete <B>e non lo sa</B>.
    </P>
  </Problem>
);

const Glp1: React.FC = () => (
  <Problem
    look={DARK}
    n={5}
    name="ACCESSO AI FARMACI GLP-1"
    source="Fonti: AIFA; prezzi al pubblico di Wegovy e Mounjaro in farmacia, 2026."
    goal="cure accessibili per chi ne ha davvero bisogno."
  >
    <P size={60}>
      Per l’obesità sono in <B>classe C</B>: li paga il paziente,{" "}
      <B>da circa 200 a oltre 600 € al mese</B>.
    </P>
    <P size={60}>
      Così chi ne avrebbe più bisogno <B>spesso non può permetterseli</B>. O li
      cerca online, senza controllo.
    </P>
  </Problem>
);

const Sport: React.FC = () => (
  <Problem
    look={LIGHT}
    n={6}
    name="SPORT PER POCHI"
    source="Fonte: Istat, Fattori di rischio per la salute: peso, sedentarietà, fumo e alcol. Anno 2025."
    goal="muoversi non deve essere un privilegio."
  >
    <P size={60}>
      <B>17,7 milioni di italiani</B> non fanno sport né attività fisica nel
      tempo libero.
    </P>
    <P size={60}>
      Tra chi ha studiato meno i sedentari sono <B>il 50%</B>. Tra i laureati,{" "}
      <B>il 15%</B>.
    </P>
  </Problem>
);

const Finale: React.FC = () => (
  <Text
    look={DARK}
    last
    source="Dr. Michele Bonaccorso · Studio Bonaccorso, centro di medicina innovativa."
  >
    <div style={{ fontFamily: anton, fontSize: 110, lineHeight: 1.02 }}>
      NEL 2027
      <br />
      <span style={{ color: DARK.accent }}>PORTIAMOCI</span>
      <br />
      LA PREVENZIONE.
    </div>
    <P size={60} top={50}>
      Esami fatti per tempo, movimento, alimentazione, sonno.{" "}
      <B>E cure per chi ne ha bisogno.</B>
    </P>
    <P size={60} color={DARK.accent}>
      <B>Buon 2027, in salute.</B>
    </P>
  </Text>
);

export const ANNO2027_SLIDES = [
  { id: "Anno2027-1-Cover", component: Cover },
  { id: "Anno2027-2-Alzheimer", component: Alzheimer },
  { id: "Anno2027-3-Menopausa", component: Menopausa },
  { id: "Anno2027-4-Obesita", component: Obesita },
  { id: "Anno2027-5-Diabete", component: Diabete },
  { id: "Anno2027-6-Glp1", component: Glp1 },
  { id: "Anno2027-7-Sport", component: Sport },
  { id: "Anno2027-8-Finale", component: Finale },
];
