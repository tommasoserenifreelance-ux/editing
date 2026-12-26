import { AbsoluteFill, Img, staticFile } from "remotion";
import {
  B,
  barlow,
  DARK,
  Handle,
  Lead,
  LIGHT,
  Next,
  NIGHT,
  P,
  Text,
} from "../Carosello/kit";
import { anton } from "../Menopausa/theme";

// Polemical Christmas carousel, 1080x1350, in the style of Michele's
// 25 November post (see ../Carosello/kit).

const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <Img
      src={staticFile("img/michele-natale.png")}
      style={{
        position: "absolute",
        left: 0,
        top: 430,
        width: 1080,
      }}
    />
    <AbsoluteFill
      style={{
        background: `linear-gradient(${NIGHT} 31%, rgba(12,12,14,0) 44%, rgba(12,12,14,0) 86%, ${NIGHT} 100%)`,
      }}
    />
    <div
      style={{
        position: "absolute",
        top: 90,
        left: 60,
        right: 60,
        textAlign: "center",
        fontFamily: anton,
        lineHeight: 1.02,
      }}
    >
      <div style={{ fontSize: 112, color: "#FFFFFF" }}>AUGURI DI</div>
      <div style={{ fontSize: 112, color: "#3FA7E6" }}>
        <span style={{ position: "relative", display: "inline-block" }}>
          BUON
          {/* Red X crossing out "BUON", drawn like a marker stroke. */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            style={{
              position: "absolute",
              left: "-8%",
              top: "4%",
              width: "116%",
              height: "96%",
              overflow: "visible",
            }}
          >
            <path
              d="M6 10 L94 92 M92 8 L8 94"
              fill="none"
              stroke="#E0302F"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              strokeWidth={16}
            />
          </svg>
        </span>{" "}
        NATALE.
      </div>
      <div
        style={{
          fontFamily: barlow,
          fontWeight: 700,
          fontSize: 46,
          color: "#FFFFFF",
          marginTop: 26,
        }}
      >
        Che di buono, per la nostra salute, non c’è niente.
      </div>
    </div>
    <Handle color="#FFFFFF" />
    <Next color="#3FA7E6" />
  </AbsoluteFill>
);

const Alzheimer: React.FC = () => (
  <Text
    look={DARK}
    source="Fonti: Alzheimer Europe, Dementia in Europe Yearbook 2025; ISS, Osservatorio Demenze."
  >
    <Lead>Quest’anno sotto l’albero c’è una memoria che si spegne.</Lead>
    <P>
      In Italia <B>oltre 1,4 milioni di persone vivono con una demenza</B>.
      Siamo il Paese europeo con la quota più alta.
    </P>
    <P>
      E <B>entro il 2050 i casi aumenteranno del 54%</B>. Non è sfortuna: è un
      Paese che invecchia senza prevenire.
    </P>
  </Text>
);

const Diabete: React.FC = () => (
  <Text
    look={LIGHT}
    source="Fonti: Istat 2025; Italian Barometer Diabetes Report 2026."
  >
    <Lead>C’è un diabete che non smette di crescere.</Lead>
    <P>
      Dal <B>4,2% del 2005 al 6,4% del 2025</B>: oggi sono{" "}
      <B>3,8 milioni di italiani</B>.
    </P>
    <P>
      E <B>più di un milione ha il diabete e non lo sa</B>. Lo scoprirà con un
      infarto, un problema ai reni o alla vista.
    </P>
  </Text>
);

const Obesita: React.FC = () => (
  <Text
    look={DARK}
    source="Fonte: Istat, Fattori di rischio per la salute: peso, sedentarietà, fumo e alcol. Anno 2025."
  >
    <Lead>C’è un’obesità raddoppiata.</Lead>
    <P>
      Gli adulti obesi sono passati <B>dal 5,9% del 1990 all’11,6% di oggi</B>.
    </P>
    <P>
      E tra le <B>donne sotto i 34 anni</B> l’obesità è{" "}
      <B>cresciuta del 75% in dieci anni</B>.
    </P>
    <P color={DARK.accent}>
      <B>Obesità oggi vuol dire diabete, cuore e demenza domani.</B>
    </P>
  </Text>
);

const Cuore: React.FC = () => (
  <Text look={LIGHT} source="Fonte: Istat, Cause di morte, anno 2023.">
    <Lead>C’è un cuore che resta il primo killer.</Lead>
    <P>
      Le malattie cardiovascolari sono{" "}
      <B>ancora la prima causa di morte in Italia</B>: più dei tumori.
    </P>
    <P>
      <B>206.119 morti in un solo anno</B>, quasi uno su tre. E nella maggior
      parte dei casi i fattori di rischio si potevano vedere prima.
    </P>
  </Text>
);

const Tos: React.FC = () => (
  <Text
    look={DARK}
    source="Fonti: Società Italiana di Endocrinologia; Fondazione Onda, indagine su donne di 50-70 anni, 2022."
  >
    <Lead>E ci sono le donne lasciate sole in menopausa.</Lead>
    <P>
      <B>Solo 5 su 100 fanno la terapia ormonale sostitutiva</B>, una terapia
      che esiste, è studiata e per molte è sicura.
    </P>
    <P>
      Le altre affrontano vampate, <B>ossa che si indeboliscono</B> e un{" "}
      <B>rischio cardiovascolare che sale</B>. Spesso senza che nessuno ne abbia
      mai parlato.
    </P>
  </Text>
);

const Finale: React.FC = () => (
  <Text
    look={LIGHT}
    last
    source="Dr. Michele Bonaccorso · Studio Bonaccorso, centro di medicina innovativa."
  >
    <Lead>Il regalo che nessuno ti fa? La prevenzione.</Lead>
    <P>
      Esami fatti per tempo, movimento, alimentazione, sonno.{" "}
      <B>Una menopausa seguita, non subita.</B>
    </P>
    <P>
      <B>Questi numeri non sono un destino.</B>
    </P>
    <P color={LIGHT.accent}>
      <B>Buon Natale, quello vero: in salute.</B>
    </P>
  </Text>
);

export const NATALE_SLIDES = [
  { id: "Natale-1-Cover", component: Cover },
  { id: "Natale-2-Alzheimer", component: Alzheimer },
  { id: "Natale-3-Diabete", component: Diabete },
  { id: "Natale-4-Obesita", component: Obesita },
  { id: "Natale-5-Cuore", component: Cuore },
  { id: "Natale-6-Tos", component: Tos },
  { id: "Natale-7-Finale", component: Finale },
];
