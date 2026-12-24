import {
  AbsoluteFill,
  continueRender,
  delayRender,
  Img,
  staticFile,
} from "remotion";
import { anton } from "../Menopausa/theme";

// Polemical Christmas carousel, 1080x1350, in the style of Michele's
// 25 November post: Anton cover, then text slides in a condensed sans that
// alternate dark slate and light paper, mixing regular and bold.

const barlow = "Barlow Condensed";
const handle = delayRender("Loading Barlow Condensed");
Promise.all(
  ["400", "700"].map((weight) =>
    new FontFace(
      barlow,
      `url(${staticFile(`fonts/barlow-condensed-latin-${weight}-normal.woff2`)})`,
      { weight },
    )
      .load()
      .then((font) => document.fonts.add(font)),
  ),
).then(() => continueRender(handle));

type Look = {
  bg: string;
  text: string;
  accent: string;
  source: string;
  grain: number;
};

const DARK: Look = {
  bg: "linear-gradient(180deg, #2A323E 0%, #3A4757 55%, #2C3441 100%)",
  text: "#FFFFFF",
  accent: "#8CC4F2",
  source: "rgba(255, 255, 255, 0.6)",
  grain: 0.08,
};
const LIGHT: Look = {
  bg: "#E8E6E1",
  text: "#151515",
  accent: "#3F96D8",
  source: "rgba(21, 21, 21, 0.55)",
  grain: 0.14,
};
const NIGHT = "#0C0C0E";

// Fine paper grain, as in the reference.
const Grain: React.FC<{ opacity: number }> = ({ opacity }) => (
  <svg
    width="1080"
    height="1350"
    style={{ position: "absolute", inset: 0, opacity }}
  >
    <filter id="grain">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.9"
        numOctaves={2}
        stitchTiles="stitch"
      />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#grain)" />
  </svg>
);

const Handle: React.FC<{ color: string }> = ({ color }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 56,
      textAlign: "center",
      fontFamily: barlow,
      fontWeight: 700,
      fontSize: 34,
      color,
    }}
  >
    @dr.michele.bonaccorso
  </div>
);

// "Swipe" cue: an arrow at the bottom right, on every slide but the last.
const Next: React.FC<{ color: string }> = ({ color }) => (
  <svg
    width="76"
    height="76"
    viewBox="0 0 76 76"
    style={{ position: "absolute", right: 70, bottom: 40 }}
  >
    <path
      d="M10 38 H64 M50 24 L64 38 L50 52"
      fill="none"
      stroke={color}
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const B: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <b style={{ fontWeight: 700 }}>{children}</b>
);

const Text: React.FC<{
  look: Look;
  source: string;
  last?: boolean;
  children: React.ReactNode;
}> = ({ look, source, last = false, children }) => (
  <AbsoluteFill
    style={{
      background: look.bg,
      color: look.text,
      fontFamily: barlow,
      fontWeight: 400,
      justifyContent: "center",
      padding: "0 100px 60px",
    }}
  >
    <Grain opacity={look.grain} />
    <div style={{ position: "relative" }}>{children}</div>
    <div
      style={{
        position: "absolute",
        left: 100,
        right: 100,
        bottom: 118,
        textAlign: "center",
        fontSize: 22,
        lineHeight: 1.3,
        color: look.source,
      }}
    >
      {source}
    </div>
    <Handle color={look.text} />
    {last ? null : <Next color={look.accent} />}
  </AbsoluteFill>
);

const P: React.FC<{
  size?: number;
  color?: string;
  top?: number;
  children: React.ReactNode;
}> = ({ size = 56, color, top = 40, children }) => (
  <div style={{ fontSize: size, lineHeight: 1.14, marginTop: top, color }}>
    {children}
  </div>
);

const Lead: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <P size={60} top={0}>
    <B>{children}</B>
  </P>
);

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
