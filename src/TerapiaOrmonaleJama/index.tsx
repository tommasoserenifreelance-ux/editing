import { pinkColors as colors } from "../EleonoraPiccolo/brand";
import {
  Accent,
  Body,
  Frame,
  LIGHT,
  PHOTO,
  SlideDef,
  Title,
} from "../EleonoraPiccolo/carousel";

// Monthly US hormone-therapy prescriptions dispensed (millions), Jul 2023 to
// Jun 2026, read off the total-MHT line of the JAMA research letter.
const TOTAL = [
  2.0, 2.15, 2.05, 2.15, 2.12, 2.15, 2.2, 2.12, 2.25, 2.35, 2.42, 2.35, 2.52,
  2.58, 2.5, 2.75, 2.62, 2.82, 2.8, 2.62, 2.95, 3.05, 3.2, 3.22, 3.42, 3.45,
  3.55, 3.85, 3.65, 4.1, 4.0, 3.9, 4.4, 4.5, 4.55, 4.88,
];
const FDA_INDEX = 28; // November 2025

const Kicker: React.FC<{ color: string; children: React.ReactNode }> = ({
  color,
  children,
}) => (
  <div
    style={{
      fontSize: 30,
      fontWeight: 600,
      letterSpacing: 4,
      color,
      marginBottom: 30,
    }}
  >
    {children}
  </div>
);

const Source: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ marginTop: 50, fontSize: 22, color: colors.muted }}>
    {children}
  </div>
);

const Chart: React.FC = () => {
  const W = 880;
  const H = 520;
  const pad = { l: 70, r: 20, t: 30, b: 60 };
  const max = 5;
  const x = (i: number) =>
    pad.l + (i / (TOTAL.length - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const line = TOTAL.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(
    " ",
  );
  const area = `${line} L${x(TOTAL.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;
  const years = [
    { i: 0, label: "lug 2023" },
    { i: 12, label: "lug 2024" },
    { i: 24, label: "lug 2025" },
    { i: 35, label: "giu 2026" },
  ];
  return (
    <svg width={W} height={H} style={{ marginTop: 40, overflow: "visible" }}>
      {[0, 1, 2, 3, 4, 5].map((v) => (
        <g key={v}>
          <line
            x1={pad.l}
            x2={W - pad.r}
            y1={y(v)}
            y2={y(v)}
            stroke={colors.grid}
            strokeWidth={2}
          />
          <text
            x={pad.l - 16}
            y={y(v) + 9}
            textAnchor="end"
            fontSize={26}
            fill={colors.muted}
          >
            {v}
          </text>
        </g>
      ))}
      <path d={area} fill={colors.rose} opacity={0.14} />
      <line
        x1={x(FDA_INDEX)}
        x2={x(FDA_INDEX)}
        y1={y(5)}
        y2={y(0)}
        stroke={colors.rose}
        strokeWidth={3}
        strokeDasharray="10 8"
      />
      <text
        x={x(FDA_INDEX) - 14}
        y={y(4.75)}
        textAnchor="end"
        fontSize={26}
        fontWeight={600}
        fill={colors.rose}
      >
        nov 2025: la FDA
      </text>
      <text
        x={x(FDA_INDEX) - 14}
        y={y(4.75) + 32}
        textAnchor="end"
        fontSize={26}
        fontWeight={600}
        fill={colors.rose}
      >
        cambia le avvertenze
      </text>
      <path
        d={line}
        fill="none"
        stroke={colors.plum}
        strokeWidth={6}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={x(0)} cy={y(TOTAL[0])} r={11} fill={colors.plum} />
      <circle
        cx={x(TOTAL.length - 1)}
        cy={y(TOTAL[TOTAL.length - 1])}
        r={11}
        fill={colors.plum}
      />
      {years.map(({ i, label }) => (
        <text
          key={i}
          x={x(i)}
          y={H - 14}
          textAnchor={i === 0 ? "start" : i === 35 ? "end" : "middle"}
          fontSize={26}
          fill={colors.muted}
        >
          {label}
        </text>
      ))}
    </svg>
  );
};

const Stat: React.FC<{
  value: string;
  label: string;
  note: string;
  dim?: boolean;
}> = ({ value, label, note, dim }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 40,
      marginTop: 44,
      opacity: dim ? 0.75 : 1,
    }}
  >
    <div
      style={{
        width: 330,
        flexShrink: 0,
        background: dim ? "transparent" : colors.plum,
        border: `4px solid ${colors.plum}`,
        color: dim ? colors.plum : colors.pink,
        fontSize: 86,
        fontWeight: 700,
        letterSpacing: -3,
        textAlign: "center",
        padding: "22px 0",
        borderRadius: 22,
      }}
    >
      {value}
    </div>
    <div>
      <div style={{ fontSize: 38, fontWeight: 700, color: colors.plum }}>
        {label}
      </div>
      <div style={{ fontSize: 30, lineHeight: 1.35, marginTop: 6 }}>{note}</div>
    </div>
  </div>
);

const Step: React.FC<{ when: string; text: string; last?: boolean }> = ({
  when,
  text,
  last,
}) => (
  <div style={{ display: "flex", gap: 36 }}>
    <div
      style={{ display: "flex", flexDirection: "column", alignItems: "center" }}
    >
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: 17,
          border: `6px solid ${colors.rose}`,
          background: colors.pink,
          flexShrink: 0,
        }}
      />
      {last ? null : (
        <div style={{ width: 5, flex: 1, background: colors.grid }} />
      )}
    </div>
    <div style={{ paddingBottom: last ? 0 : 56 }}>
      <div style={{ fontSize: 36, fontWeight: 700, color: colors.rose }}>
        {when}
      </div>
      <div style={{ fontSize: 36, lineHeight: 1.35, marginTop: 6 }}>{text}</div>
    </div>
  </div>
);

const Plus: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ display: "flex", gap: 28, marginTop: 34, alignItems: "center" }}>
    <div
      style={{
        width: 58,
        height: 58,
        borderRadius: 29,
        background: colors.plum,
        color: colors.pink,
        fontSize: 46,
        fontWeight: 600,
        lineHeight: "54px",
        textAlign: "center",
        flexShrink: 0,
      }}
    >
      +
    </div>
    <div style={{ fontSize: 36, lineHeight: 1.35 }}>{children}</div>
  </div>
);

const SLIDES: SlideDef[] = [
  {
    theme: LIGHT,
    render: (t) => (
      <>
        <Kicker color={t.accent}>NUOVO STUDIO JAMA · NOVEMBRE 2026</Kicker>
        <Title theme={t} size={84}>
          Terapia ormonale in menopausa: le prescrizioni sono aumentate del
        </Title>
        <div
          style={{
            fontSize: 250,
            fontWeight: 700,
            letterSpacing: -10,
            lineHeight: 1,
            color: t.accent,
            marginTop: 30,
          }}
        >
          +141%
        </div>
        <Body size={40}>
          Dopo anni di paura e confusione, qualcosa sta davvero cambiando.
        </Body>
      </>
    ),
  },
  {
    theme: LIGHT,
    render: (t) => (
      <>
        <Title theme={t} size={70}>
          Da 2 a quasi <Accent theme={t}>5 milioni</Accent> al mese
        </Title>
        <Body size={34}>
          Negli Stati Uniti, tra luglio 2023 e giugno 2026, le prescrizioni
          mensili di terapia ormonale sono più che raddoppiate. Dopo anni in
          calo.
        </Body>
        <div
          style={{
            marginTop: 40,
            fontSize: 26,
            fontWeight: 600,
            color: colors.muted,
          }}
        >
          Prescrizioni dispensate al mese, in milioni
        </div>
        <Chart />
      </>
    ),
  },
  {
    theme: LIGHT,
    render: (t) => (
      <>
        <Title theme={t} size={70}>
          Quali terapie <Accent theme={t}>crescono</Accent> di più
        </Title>
        <Stat
          value="+306%"
          label="Estrogeni transdermici"
          note="Cerotti e gel, che passano attraverso la pelle."
        />
        <Stat
          value="+105%"
          label="Estrogeni vaginali"
          note="Creme e ovuli per la sindrome genito-urinaria."
        />
        <Stat
          dim
          value="="
          label="Estrogeni per bocca"
          note="Le compresse sono rimaste quasi invariate."
        />
      </>
    ),
  },
  {
    theme: LIGHT,
    render: (t) => (
      <>
        <Title theme={t} size={70}>
          Il cambiamento era <Accent theme={t}>già in corso</Accent>
        </Title>
        <div style={{ marginTop: 60 }}>
          <Step when="Inizio 2024" text="Le prescrizioni iniziano a salire." />
          <Step
            when="Novembre 2025"
            text="La FDA annuncia la modifica delle avvertenze più severe sulla terapia ormonale."
          />
          <Step
            last
            when="Giugno 2026"
            text="Si arriva a circa 4,9 milioni di prescrizioni al mese."
          />
        </div>
        <Body size={36}>
          Le donne avevano iniziato a chiedere informazioni{" "}
          <b>prima</b> che cambiassero le regole.
        </Body>
      </>
    ),
  },
  {
    theme: PHOTO,
    render: (t) => (
      <>
        <Kicker color={t.accent}>E IN FARMACIA?</Kicker>
        <Title theme={t} size={80}>
          Più richieste, <Accent theme={t}>meno farmaci</Accent>
        </Title>
        <Body size={38}>
          La domanda di terapia ormonale cresce in tutto il mondo, molto più in
          fretta della produzione.
          <br />
          <br />
          È uno dei motivi principali delle <b>carenze</b> di terapie ormonali
          che tante donne stanno vivendo anche in Italia, soprattutto per{" "}
          <b>cerotti e gel di estradiolo</b>: proprio le terapie che crescono di
          più.
        </Body>
      </>
    ),
  },
  {
    theme: LIGHT,
    render: (t) => (
      <>
        <Title theme={t} size={70}>
          Se non trovi la tua <Accent theme={t}>terapia</Accent>
        </Title>
        <Plus>
          <b>Non sospenderla da sola</b> e non cambiare dose senza parlarne.
        </Plus>
        <Plus>
          Chiedi al farmacista se esiste un <b>equivalente</b> con lo stesso
          principio attivo e dosaggio.
        </Plus>
        <Plus>
          Confrontati con il tuo medico: spesso esiste una{" "}
          <b>alternativa</b> altrettanto valida, in un&apos;altra forma.
        </Plus>
        <Plus>
          Non esiste una terapia uguale per tutte: quella giusta è costruita su
          di te.
        </Plus>
      </>
    ),
  },
  {
    theme: LIGHT,
    render: (t) => (
      <>
        <Title theme={t} size={76}>
          È un <Accent theme={t}>progresso</Accent>. E deve arrivare a tutte.
        </Title>
        <Plus>Più donne seguite da medici che conoscono la menopausa.</Plus>
        <Plus>Più donne che ricevono la terapia di cui hanno bisogno.</Plus>
        <Plus>Più donne informate, libere di scegliere per la loro salute.</Plus>
        <Body size={36}>
          Hai avuto difficoltà a trovare la tua terapia? Raccontalo nei
          commenti.
        </Body>
        <Source>
          Fonte: Sarnak DO, Shen W, Alexander GC. Trends in Menopause Hormone
          Therapy. JAMA, 19 novembre 2026.
        </Source>
      </>
    ),
  },
];

export const TERAPIA_JAMA_SLIDE_COUNT = SLIDES.length;

export const TerapiaOrmonaleJama: React.FC<{ index: number }> = ({ index }) => {
  const slide = SLIDES[index];
  return (
    <Frame theme={slide.theme} photo={slide.photo} bare={slide.bare}>
      {slide.render(slide.theme)}
    </Frame>
  );
};
