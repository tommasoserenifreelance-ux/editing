import {
  AbsoluteFill,
  continueRender,
  delayRender,
  Img,
  staticFile,
} from "remotion";

// Polemical Christmas carousel, 1080x1350, two slides like the 25 November
// post: photo cover with a provocative title, then a list on a light slide.
// Michele's brand blue replaces the plum and pink.

const inter = "Inter";
const handle = delayRender("Loading Inter");
Promise.all(
  ["400", "600", "700"].map((weight) =>
    new FontFace(
      inter,
      `url(${staticFile(`fonts/inter-latin-${weight}-normal.woff2`)})`,
      { weight },
    )
      .load()
      .then((font) => document.fonts.add(font)),
  ),
).then(() => continueRender(handle));

const c = {
  night: "#0C0C0E",
  navy: "#16324F",
  blue: "#2F8FD0",
  sky: "#7CC4F2",
  light: "#E4F2FC",
  grid: "#BFDDF3",
};

const Signature: React.FC<{ color: string }> = ({ color }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 70,
      textAlign: "center",
      color,
      fontWeight: 600,
      fontSize: 36,
      letterSpacing: 1,
    }}
  >
    Dr. Michele Bonaccorso
  </div>
);

const Title: React.FC<{
  color: string;
  size: number;
  children: React.ReactNode;
}> = ({ color, size, children }) => (
  <div
    style={{
      fontSize: size,
      fontWeight: 700,
      lineHeight: 1.08,
      letterSpacing: -1.5,
      textTransform: "uppercase",
      color,
    }}
  >
    {children}
  </div>
);

const Cover: React.FC = () => (
  <AbsoluteFill
    style={{
      background: c.night,
      fontFamily: inter,
      color: "#fff",
      justifyContent: "flex-end",
      padding: "0 100px 165px",
    }}
  >
    <Img
      src={staticFile("img/michele-natale.png")}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: "top",
      }}
    />
    <AbsoluteFill
      style={{
        background: `linear-gradient(transparent 52%, ${c.night} 80%)`,
      }}
    />
    <div style={{ position: "relative" }}>
      <Title color="#fff" size={78}>
        Auguri di buon Natale.{" "}
        <span style={{ color: c.sky }}>Che di buono non c’è niente.</span>
      </Title>
      <div style={{ fontSize: 40, lineHeight: 1.45, marginTop: 36 }}>
        Almeno per la salute degli italiani.
      </div>
    </div>
    <Signature color="#fff" />
  </AbsoluteFill>
);

const ITEMS = [
  "Alzheimer e demenze in aumento: 1,4 milioni di persone",
  "+54% di casi di demenza attesi entro il 2050",
  "Diabete in aumento: dal 4,2% al 6,4% in vent’anni",
  "Oltre un milione di diabetici che non sa di esserlo",
  "Obesità raddoppiata dal 1990",
  "Obesità +75% tra le donne under 34 in dieci anni",
  "Malattie cardiovascolari: ancora la prima causa di morte",
  "Un decesso su tre per cuore e vasi",
  "Solo 7 donne su 100 in menopausa fanno la TOS",
  "Le altre 93: vampate, ossa fragili e «è normale»",
  "Una terapia che esiste, ma di cui nessuno parla",
  "E la prevenzione rimandata «a dopo le feste»",
];

const List: React.FC = () => (
  <AbsoluteFill
    style={{
      background: c.light,
      fontFamily: inter,
      color: c.navy,
      justifyContent: "center",
      padding: "0 100px 80px",
    }}
  >
    <div style={{ position: "relative" }}>
      <Title color={c.navy} size={64}>
        Sotto l’albero <span style={{ color: c.blue }}>quest’anno</span>:
      </Title>
      <div style={{ marginTop: 30 }}>
        {ITEMS.map((item) => (
          <div
            key={item}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              fontSize: 30,
              lineHeight: 1.25,
              padding: "11px 0",
              borderBottom: `2px solid ${c.grid}`,
            }}
          >
            <span
              style={{
                flexShrink: 0,
                width: 12,
                height: 12,
                borderRadius: 6,
                background: c.blue,
              }}
            />
            {item}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 28, fontSize: 26 }}>
        Il regalo più bello? <b>La prevenzione.</b> Fonti: ISTAT, ISS, Alzheimer
        Europe, Fondazione Onda.
      </div>
    </div>
    <Signature color={c.navy} />
  </AbsoluteFill>
);

export const NATALE_SLIDES = [
  { id: "Natale-1-Cover", component: Cover },
  { id: "Natale-2-Lista", component: List },
];
