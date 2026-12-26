import { AbsoluteFill, Img, staticFile } from "remotion";
import {
  B,
  barlow,
  DARK,
  Handle,
  Lead,
  LIGHT,
  Next,
  P,
  Text,
} from "../Carosello/kit";
import { anton } from "../Menopausa/theme";

// Carousel on brain longevity, 1080x1350: "you worry about wrinkles at 60,
// but what about your memory at 80?". Same style as the 25 November post.

const SLATE = "#232A35";

const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: SLATE }}>
    <Img
      src={staticFile("img/rughe-viso.jpg")}
      style={{
        position: "absolute",
        left: 0,
        top: -250,
        width: 1080,
      }}
    />
    <AbsoluteFill
      style={{
        background: `linear-gradient(rgba(35,42,53,0) 50%, rgba(35,42,53,0.88) 64%, ${SLATE} 74%)`,
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        top: 850,
        fontFamily: anton,
        lineHeight: 1.04,
      }}
    >
      <div
        style={{
          fontFamily: barlow,
          fontWeight: 700,
          fontSize: 28,
          letterSpacing: 4,
          color: "#8CC4F2",
          marginBottom: 18,
        }}
      >
        LONGEVITÀ · SALUTE DEL CERVELLO
      </div>
      <div style={{ fontSize: 70, color: "#FFFFFF" }}>
        TI PREOCCUPI DELLE RUGHE
        <br />
        CHE AVRAI A 60 ANNI.
      </div>
      <div style={{ fontSize: 70, color: "#3FA7E6", marginTop: 14 }}>
        MA TI PREOCCUPI DELLA
        <br />
        MEMORIA CHE AVRAI A 80?
      </div>
    </div>
    <Handle color="#FFFFFF" />
    <Next color="#3FA7E6" />
  </AbsoluteFill>
);

// A brain picture on black, blended into the dark slide at the bottom right.
const BrainArt: React.FC<{ src: string; size: number; opacity: number }> = ({
  src,
  size,
  opacity,
}) => (
  <Img
    src={staticFile(`img/${src}`)}
    style={{
      position: "absolute",
      right: -60,
      bottom: 150,
      width: size,
      opacity,
      mixBlendMode: "screen",
      maskImage: "radial-gradient(circle, #000 55%, transparent 72%)",
    }}
  />
);

const Silenzio: React.FC = () => (
  <Text
    look={DARK}
    art={<BrainArt src="cervello-xray.jpg" size={560} opacity={0.4} />}
    source="Fonti: studi su biomarcatori dell’Alzheimer (NEJM; Harvard Aging Brain Study); ISS, EpiCentro Alzheimer."
  >
    <Lead>Il cervello invecchia in silenzio.</Lead>
    <P>Le rughe le vedi allo specchio. Il cervello no.</P>
    <P>
      Le alterazioni dell’Alzheimer possono iniziare{" "}
      <B>fino a 20 anni prima dei sintomi</B>.
    </P>
    <P>
      Quando la memoria comincia a cedere, <B>la malattia lavora da anni</B>.
    </P>
  </Text>
);

const Numeri: React.FC = () => (
  <Text
    look={LIGHT}
    source="Fonti: OMS, Dementia fact sheet; Alzheimer Europe, Dementia in Europe Yearbook 2025."
  >
    <Lead>Non è un problema di pochi.</Lead>
    <P>
      Nel mondo <B>57 milioni di persone vivono con una demenza</B>, e ogni anno
      si contano <B>quasi 10 milioni di nuovi casi</B>.
    </P>
    <P>
      In Italia sono <B>oltre 1,4 milioni</B>: la quota più alta d’Europa in
      rapporto alla popolazione.
    </P>
  </Text>
);

const Donne: React.FC = () => (
  <Text
    look={DARK}
    art={<BrainArt src="cervello-rosa.jpg" size={620} opacity={0.45} />}
    source="Fonti: Alzheimer’s Association, Alzheimer’s Disease Facts and Figures; Mosconi L. et al."
  >
    <Lead>E colpisce soprattutto le donne.</Lead>
    <P>
      Dopo i 45 anni <B>una donna su 5 svilupperà l’Alzheimer</B>. Per gli
      uomini è <B>1 su 10</B>.
    </P>
    <P>
      Il calo degli estrogeni in menopausa <B>riguarda anche il cervello</B>,
      non solo le vampate.
    </P>
  </Text>
);

const Prevenibile: React.FC = () => (
  <Text
    look={LIGHT}
    source="Fonti: Livingston G. et al., The Lancet Commission on dementia, 2024; OMS, linee guida 2026."
  >
    <Lead>La buona notizia?</Lead>
    <P>
      <B>Fino al 45% dei casi di demenza</B> si potrebbe prevenire o ritardare.
    </P>
    <P>
      Agendo su <B>14 fattori di rischio modificabili</B>, molti dei quali si
      misurano già a 40 e 50 anni.
    </P>
  </Text>
);

const FACTORS = [
  "Pressione alta",
  "Colesterolo LDL alto",
  "Diabete",
  "Obesità",
  "Sedentarietà",
  "Fumo",
  "Alcol in eccesso",
  "Depressione",
  "Isolamento sociale",
  "Perdita dell’udito",
  "Perdita della vista",
  "Traumi cranici",
  "Inquinamento dell’aria",
  "Bassa istruzione",
];

const Fattori: React.FC = () => (
  <Text
    look={DARK}
    source="Fonte: Livingston G. et al., The Lancet Commission on dementia prevention, 2024."
  >
    <Lead>I 14 fattori su cui puoi agire.</Lead>
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        columnGap: 40,
        marginTop: 36,
      }}
    >
      {FACTORS.map((f) => (
        <div
          key={f}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            fontSize: 40,
            padding: "12px 0",
            borderBottom: "2px solid rgba(255, 255, 255, 0.14)",
          }}
        >
          <span
            style={{
              flexShrink: 0,
              width: 12,
              height: 12,
              borderRadius: 6,
              background: DARK.accent,
            }}
          />
          {f}
        </div>
      ))}
    </div>
  </Text>
);

const Finale: React.FC = () => (
  <Text
    look={LIGHT}
    last
    source="Dr. Michele Bonaccorso · Studio Bonaccorso, centro di medicina innovativa."
  >
    <Lead>Il vero anti-aging parte anche dal cervello.</Lead>
    <P>
      Pressione, glicemia, colesterolo, udito, movimento, sonno, relazioni.{" "}
      <B>Si misurano e si curano oggi.</B>
    </P>
    <P color={LIGHT.accent}>
      <B>Le rughe si vedono. La memoria si protegge prima.</B>
    </P>
  </Text>
);

export const CERVELLO_SLIDES = [
  { id: "Cervello-1-Cover", component: Cover },
  { id: "Cervello-2-Silenzio", component: Silenzio },
  { id: "Cervello-3-Numeri", component: Numeri },
  { id: "Cervello-4-Donne", component: Donne },
  { id: "Cervello-5-Prevenibile", component: Prevenibile },
  { id: "Cervello-6-Fattori", component: Fattori },
  { id: "Cervello-7-Finale", component: Finale },
];
