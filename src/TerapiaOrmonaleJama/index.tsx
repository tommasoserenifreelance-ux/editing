import { AbsoluteFill, Img, staticFile } from "remotion";
import {
  inter,
  interTight,
  pinkColors as colors,
  Signature,
} from "../EleonoraPiccolo/brand";

// Editorial layout: sentence-case headlines in Inter Tight mixing light and
// bold, marker highlights, big light numbers and hairline rules instead of
// boxes and icons.

// Monthly US hormone-therapy prescriptions dispensed (millions), Jul 2023 to
// Jun 2026, read off the total-MHT line of the JAMA research letter.
const TOTAL = [
  2.0, 2.15, 2.05, 2.15, 2.12, 2.15, 2.2, 2.12, 2.25, 2.35, 2.42, 2.35, 2.52,
  2.58, 2.5, 2.75, 2.62, 2.82, 2.8, 2.62, 2.95, 3.05, 3.2, 3.22, 3.42, 3.45,
  3.55, 3.85, 3.65, 4.1, 4.0, 3.9, 4.4, 4.5, 4.55, 4.88,
];
const FDA_INDEX = 28; // November 2025

type Tone = "light" | "dark";
const ink = (tone: Tone) => (tone === "dark" ? colors.pink : colors.plum);
const text = (tone: Tone) => (tone === "dark" ? "#fff" : colors.plum);

const Slide: React.FC<{
  tone?: Tone;
  justify?: "center" | "flex-start";
  children: React.ReactNode;
}> = ({ tone = "light", justify = "center", children }) => (
  <AbsoluteFill
    style={{
      background: tone === "dark" ? colors.plum : colors.pink,
      fontFamily: inter,
      color: text(tone),
      justifyContent: justify,
      padding: justify === "center" ? "0 96px 90px" : "130px 96px 0",
    }}
  >
    <div style={{ position: "relative" }}>{children}</div>
    <Signature color={ink(tone)} fontFamily={inter} bottom={70} />
  </AbsoluteFill>
);

// Headline: light by default, <B> for the bold words.
const Head: React.FC<{
  tone?: Tone;
  size?: number;
  children: React.ReactNode;
}> = ({ tone = "light", size = 92, children }) => (
  <div
    style={{
      fontFamily: interTight,
      fontWeight: 300,
      fontSize: size,
      lineHeight: 1.02,
      letterSpacing: -size * 0.035,
      color: ink(tone),
    }}
  >
    {children}
  </div>
);

const B: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ fontWeight: 700 }}>{children}</span>
);

// Marker highlight behind a few words.
const Hi: React.FC<{ tone?: Tone; children: React.ReactNode }> = ({
  tone = "light",
  children,
}) => (
  <span
    style={{
      fontWeight: 700,
      backgroundImage: `linear-gradient(transparent 58%, ${
        tone === "dark" ? "rgba(246,193,204,0.38)" : "rgba(110,63,99,0.2)"
      } 58%, ${
        tone === "dark" ? "rgba(246,193,204,0.38)" : "rgba(110,63,99,0.2)"
      } 92%, transparent 92%)`,
      padding: "0 4px",
      margin: "0 -4px",
    }}
  >
    {children}
  </span>
);

const P: React.FC<{
  size?: number;
  top?: number;
  children: React.ReactNode;
}> = ({ size = 36, top = 44, children }) => (
  <div style={{ fontSize: size, lineHeight: 1.45, marginTop: top }}>
    {children}
  </div>
);

const Rule: React.FC<{ tone?: Tone; top?: number }> = ({
  tone = "light",
  top = 0,
}) => <div style={{ marginTop: top, color: ink(tone) }} />;

const Small: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontSize: 22, lineHeight: 1.4, color: colors.muted }}>
    {children}
  </div>
);

// ---------------------------------------------------------------- cover

const Cover: React.FC = () => (
  <AbsoluteFill
    style={{ background: colors.pink, fontFamily: inter, color: colors.plum }}
  >
    <Img
      src={staticFile("img/terapia-pillola.png")}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: 780,
        objectFit: "cover",
        objectPosition: "50% 60%",
      }}
    />
    <AbsoluteFill
      style={{
        background: `linear-gradient(transparent 520px, ${colors.pink} 780px)`,
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        top: 650,
      }}
    >
      <div
        style={{
          fontFamily: interTight,
          fontWeight: 700,
          fontSize: 210,
          letterSpacing: -10,
          lineHeight: 0.9,
          color: colors.plum,
        }}
      >
        +141%
      </div>
      <Head size={66}>
        Le prescrizioni di <B>terapia ormonale</B> sono più che raddoppiate.
      </Head>
      <P size={36} top={30}>
        E ora, in farmacia, <Hi>iniziano a mancare</Hi>.
      </P>
    </div>
    <Signature color={colors.plum} fontFamily={inter} bottom={70} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- chart

const Chart: React.FC = () => {
  const W = 888;
  const H = 470;
  const pad = { l: 10, r: 150, t: 60, b: 50 };
  const max = 5;
  const x = (i: number) =>
    pad.l + (i / (TOTAL.length - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const line = TOTAL.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  const area = `${line} L${x(TOTAL.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;
  const last = TOTAL.length - 1;
  return (
    <svg
      width={W}
      height={H}
      style={{ marginTop: 50, overflow: "visible", fontFamily: inter }}
    >
      <path d={area} fill={colors.plum} opacity={0.12} />
      <line
        x1={pad.l}
        x2={x(last)}
        y1={y(0)}
        y2={y(0)}
        stroke={colors.plum}
        strokeOpacity={0.35}
        strokeWidth={2}
      />
      <line
        x1={x(FDA_INDEX)}
        x2={x(FDA_INDEX)}
        y1={y(5.1)}
        y2={y(0)}
        stroke={colors.plum}
        strokeOpacity={0.5}
        strokeWidth={2}
        strokeDasharray="6 8"
      />
      <text
        x={x(FDA_INDEX) - 14}
        y={y(5.1) + 20}
        textAnchor="end"
        fontSize={25}
        fill={colors.plum}
      >
        FDA, nov 2025
      </text>
      <path
        d={line}
        fill="none"
        stroke={colors.plum}
        strokeWidth={7}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={x(0)} cy={y(TOTAL[0])} r={10} fill={colors.plum} />
      <circle cx={x(last)} cy={y(TOTAL[last])} r={12} fill={colors.plum} />
      <text
        x={x(0)}
        y={y(TOTAL[0]) - 30}
        fontSize={34}
        fontWeight={700}
        fill={colors.plum}
      >
        2 mln
      </text>
      <text
        x={x(last) + 26}
        y={y(TOTAL[last]) + 12}
        fontSize={40}
        fontWeight={700}
        fill={colors.plum}
      >
        4,9 mln
      </text>
      <text x={pad.l} y={H - 6} fontSize={25} fill={colors.muted}>
        luglio 2023
      </text>
      <text
        x={x(last)}
        y={H - 6}
        textAnchor="end"
        fontSize={25}
        fill={colors.muted}
      >
        giugno 2026
      </text>
    </svg>
  );
};

// ---------------------------------------------------------------- pieces

const Growth: React.FC<{
  label: string;
  note: string;
  factor: number;
  inside?: string;
  outside?: string;
  faded?: boolean;
}> = ({ label, note, factor, inside, outside, faded }) => (
  <div style={{ marginTop: 56 }}>
    <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
      <div style={{ fontSize: 40, fontWeight: 700, color: colors.plum }}>
        {label}
      </div>
      <div style={{ fontSize: 28, color: colors.plum, opacity: 0.7 }}>
        {note}
      </div>
    </div>
    <div
      style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 16 }}
    >
      <div
        style={{
          width: (factor / 4.06) * 888,
          height: 96,
          borderRadius: 48,
          background: faded ? "rgba(110,63,99,0.35)" : colors.plum,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          padding: "0 40px",
          boxSizing: "border-box",
          color: colors.pink,
          fontFamily: interTight,
          fontWeight: 700,
          fontSize: 44,
          letterSpacing: -1,
        }}
      >
        {inside}
      </div>
      {outside ? (
        <div
          style={{
            fontFamily: interTight,
            fontWeight: 700,
            fontSize: 44,
            letterSpacing: -1,
            color: colors.plum,
            opacity: 0.6,
          }}
        >
          {outside}
        </div>
      ) : null}
    </div>
  </div>
);

const YearRow: React.FC<{ when: string; children: React.ReactNode }> = ({
  when,
  children,
}) => (
  <>
    <div style={{ display: "flex", gap: 40, padding: "36px 0" }}>
      <div
        style={{
          width: 270,
          flexShrink: 0,
          fontFamily: interTight,
          fontWeight: 700,
          fontSize: 44,
          letterSpacing: -1,
          color: colors.plum,
          lineHeight: 1.15,
        }}
      >
        {when}
      </div>
      <div style={{ fontSize: 36, lineHeight: 1.4 }}>{children}</div>
    </div>
    <Rule />
  </>
);

const Advice: React.FC<{ lead: string; children: React.ReactNode }> = ({
  lead,
  children,
}) => (
  <>
    <div style={{ padding: "30px 0", fontSize: 35, lineHeight: 1.4 }}>
      <span style={{ fontWeight: 700, color: colors.plum }}>{lead}</span>{" "}
      {children}
    </div>
    <Rule />
  </>
);

// ---------------------------------------------------------------- slides

const SLIDES: React.FC[] = [
  Cover,
  () => (
    <Slide>
      <Head>
        Da 2 a quasi <B>5 milioni</B> di prescrizioni al mese.
      </Head>
      <P>
        Negli Stati Uniti, in tre anni, le prescrizioni di terapia ormonale in
        menopausa sono <Hi>più che raddoppiate</Hi>. Dopo anni di calo.
      </P>
      <Chart />
    </Slide>
  ),
  () => (
    <Slide>
      <Head>
        A crescere sono soprattutto <B>cerotti e gel</B>.
      </Head>
      <P size={32} top={24}>
        Quanto sono aumentate le prescrizioni, da luglio 2023 a giugno 2026.
      </P>
      <div style={{ marginTop: 30 }}>
        <Growth
          label="Cerotti e gel"
          note="estrogeni transdermici · +306%"
          factor={4.06}
          inside="4 volte tanto"
        />
        <Growth
          label="Creme e ovuli vaginali"
          note="estrogeni vaginali · +105%"
          factor={2.05}
          inside="il doppio"
        />
        <Growth
          label="Compresse"
          note="estrogeni per bocca"
          factor={1}
          outside="quasi invariate"
          faded
        />
      </div>
    </Slide>
  ),
  () => (
    <Slide>
      <Head>
        Le donne si sono mosse <B>prima delle regole</B>.
      </Head>
      <div style={{ marginTop: 50 }}>
        <Rule />
        <YearRow when="Inizio 2024">
          Le prescrizioni cominciano a salire.
        </YearRow>
        <YearRow when="Nov 2025">
          La FDA annuncia che rivedrà le avvertenze più allarmanti sulla terapia
          ormonale.
        </YearRow>
        <YearRow when="Giugno 2026">
          Si arriva a circa <b>4,9 milioni</b> di prescrizioni al mese.
        </YearRow>
      </div>
    </Slide>
  ),
  () => (
    <Slide tone="dark">
      <Head tone="dark" size={120}>
        Più richieste.
        <br />
        <B>Meno farmaci.</B>
      </Head>
      <P size={38} top={60}>
        La domanda di terapia ormonale cresce in tutto il mondo, più in fretta
        della produzione.
      </P>
      <P size={38} top={30}>
        È uno dei motivi principali della <Hi tone="dark">carenza</Hi> che tante
        donne stanno vivendo anche in Italia, soprattutto per cerotti e gel di
        estradiolo: proprio le terapie più richieste.
      </P>
    </Slide>
  ),
  () => (
    <Slide>
      <Head size={84}>
        In farmacia <B>non trovi la tua terapia?</B>
      </Head>
      <div style={{ marginTop: 44 }}>
        <Rule />
        <Advice lead="Non sospenderla da sola,">
          e non cambiare dose senza parlarne con il medico.
        </Advice>
        <Advice lead="Chiedi al farmacista">
          se c&apos;è un equivalente con lo stesso principio attivo e dosaggio.
        </Advice>
        <Advice lead="Senti il tuo medico:">
          spesso esiste un&apos;alternativa altrettanto valida, in un&apos;altra
          forma.
        </Advice>
      </div>
      <P size={36}>
        Non esiste una terapia uguale per tutte.{" "}
        <Hi>Quella giusta è costruita su di te.</Hi>
      </P>
    </Slide>
  ),
  () => (
    <Slide>
      <Head size={104}>
        È un progresso.
        <br />
        <B>Ora deve arrivare a tutte.</B>
      </Head>
      <P size={38} top={56}>
        Più donne seguite da chi conosce la menopausa. Più donne che ricevono la
        cura di cui hanno bisogno. Più donne informate, libere di scegliere.
      </P>
      <P size={38} top={44}>
        <Hi>Hai avuto difficoltà a trovare la tua terapia?</Hi> Raccontalo nei
        commenti.
      </P>
      <div style={{ marginTop: 70 }}>
        <Small>
          Fonte: Sarnak DO, Shen W, Alexander GC. Trends in Menopause Hormone
          Therapy. JAMA, 2026.
        </Small>
      </div>
    </Slide>
  ),
];

export const TERAPIA_JAMA_SLIDE_COUNT = SLIDES.length;

export const TerapiaOrmonaleJama: React.FC<{ index: number }> = ({ index }) => {
  const S = SLIDES[index];
  return <S />;
};
