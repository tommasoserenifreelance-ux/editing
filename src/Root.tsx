import { Composition, Folder, Still } from "remotion";
import {
  ALLENAMENTO_DURATION,
  ALLENAMENTO_FPS,
  AllenamentoMenopausa,
} from "./AllenamentoMenopausa";
import {
  BoccaMenopausa,
  SLIDE_COUNT,
  SLIDE_HEIGHT,
  SLIDE_WIDTH,
} from "./BoccaMenopausa";
import { CIBO_DURATION, CIBO_FPS, CiboMedicina } from "./CiboMedicina";
import {
  CONGRESSO_DURATION,
  CONGRESSO_FPS,
  CongressoMenopausa,
} from "./CongressoMenopausa";
import {
  CONGRESSO2_DURATION,
  CONGRESSO2_FPS,
  CongressoMenopausa2,
} from "./CongressoMenopausa2";
import {
  CONGRESSO3_DURATION,
  CONGRESSO3_FPS,
  CongressoMenopausa3,
} from "./CongressoMenopausa3";
import { ORMONI_DURATION, ORMONI_FPS, OrmoniNelTempo } from "./OrmoniNelTempo";
import { CORPO_DURATION, CORPO_FPS, CorpoMenopausa } from "./CorpoMenopausa";
import { ESAMI_DURATION, ESAMI_FPS, EsamiMenopausa } from "./EsamiMenopausa";
import { HelloWorld } from "./HelloWorld";
import { NON_SOLO_OGGI_SLIDE_COUNT, NonSoloOggi } from "./NonSoloOggi";
import {
  PRECIPIZIO_SLIDE_COUNT,
  PrecipizioMenopausa,
} from "./PrecipizioMenopausa";
import {
  ORMONALE_DURATION,
  ORMONALE_FPS,
  TerapiaOrmonale,
} from "./TerapiaOrmonale";
import { OVAIE_SLIDE_COUNT, OvaieImmunitarie } from "./OvaieImmunitarie";
import { MenopausaPrecoce, PRECOCE_SLIDE_COUNT } from "./MenopausaPrecoce";
import {
  MENOPAUSA_ITALIA_SLIDE_COUNT,
  MenopausaItalia,
} from "./MenopausaItalia";
import {
  TERAPIA_JAMA_SLIDE_COUNT,
  TerapiaOrmonaleJama,
} from "./TerapiaOrmonaleJama";
import { ACOG_SLIDE_COUNT, LineeGuidaACOG } from "./LineeGuidaACOG";
import {
  MENTALI_DURATION,
  MENTALI_FPS,
  SintomiMentali,
} from "./SintomiMentali";
import { Logo } from "./HelloWorld/Logo";
import { Title } from "./HelloWorld/Title";
import {
  OVERLAY_DURATION,
  OVERLAY_FPS,
  PilatesOverlay,
} from "./PilatesOverlay";
import {
  SINTOMI_DURATION,
  SINTOMI_FPS,
  SintomiPerimenopausa,
} from "./SintomiPerimenopausa";
import { PILATES_DURATION, PilatesReformer } from "./PilatesReformer";

// Each <Composition> is an entry in the sidebar!

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Elements">
        <Composition
          id="Logo"
          component={Logo}
          durationInFrames={150}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            logoColor1: "#91EAE4",
            logoColor2: "#86A8E7",
          }}
        />
        <Composition
          id="Title"
          component={Title}
          durationInFrames={115}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            titleText: "Welcome to Remotion",
            titleColor: "#000000",
          }}
        />
      </Folder>
      <Composition
        // You can take the "id" to render a video:
        // bunx remotion render HelloWorld
        id="HelloWorld"
        component={HelloWorld}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        // You can override these props for each render:
        // https://www.remotion.dev/docs/parametrized-rendering
        defaultProps={{
          titleText: "Welcome to Remotion",
          titleColor: "#000000",
        }}
      />
      <Composition
        id="PilatesReformer"
        component={PilatesReformer}
        durationInFrames={PILATES_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PilatesOverlay"
        component={PilatesOverlay}
        durationInFrames={OVERLAY_DURATION}
        fps={OVERLAY_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CiboMedicina"
        component={CiboMedicina}
        durationInFrames={CIBO_DURATION}
        fps={CIBO_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="SintomiPerimenopausa"
        component={SintomiPerimenopausa}
        durationInFrames={SINTOMI_DURATION}
        fps={SINTOMI_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="SintomiMentali"
        component={SintomiMentali}
        durationInFrames={MENTALI_DURATION}
        fps={MENTALI_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="TerapiaOrmonale"
        component={TerapiaOrmonale}
        durationInFrames={ORMONALE_DURATION}
        fps={ORMONALE_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="EsamiMenopausa"
        component={EsamiMenopausa}
        durationInFrames={ESAMI_DURATION}
        fps={ESAMI_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CorpoMenopausa"
        component={CorpoMenopausa}
        durationInFrames={CORPO_DURATION}
        fps={CORPO_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="AllenamentoMenopausa"
        component={AllenamentoMenopausa}
        durationInFrames={ALLENAMENTO_DURATION}
        fps={ALLENAMENTO_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CongressoMenopausa"
        component={CongressoMenopausa}
        durationInFrames={CONGRESSO_DURATION}
        fps={CONGRESSO_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CongressoMenopausa2"
        component={CongressoMenopausa2}
        durationInFrames={CONGRESSO2_DURATION}
        fps={CONGRESSO2_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CongressoMenopausa3"
        component={CongressoMenopausa3}
        durationInFrames={CONGRESSO3_DURATION}
        fps={CONGRESSO3_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="OrmoniNelTempo"
        component={OrmoniNelTempo}
        durationInFrames={ORMONI_DURATION}
        fps={ORMONI_FPS}
        width={1080}
        height={1920}
      />
      <Folder name="BoccaMenopausa">
        {Array.from({ length: SLIDE_COUNT }, (_, i) => (
          <Still
            key={i}
            id={`BoccaMenopausa-${i + 1}`}
            component={BoccaMenopausa}
            width={SLIDE_WIDTH}
            height={SLIDE_HEIGHT}
            defaultProps={{ index: i }}
          />
        ))}
      </Folder>
      <Folder name="LineeGuidaACOG">
        {Array.from({ length: ACOG_SLIDE_COUNT }, (_, i) => (
          <Still
            key={i}
            id={`LineeGuidaACOG-${i + 1}`}
            component={LineeGuidaACOG}
            width={SLIDE_WIDTH}
            height={SLIDE_HEIGHT}
            defaultProps={{ index: i }}
          />
        ))}
      </Folder>
      <Folder name="TerapiaOrmonaleJama">
        {Array.from({ length: TERAPIA_JAMA_SLIDE_COUNT }, (_, i) => (
          <Still
            key={i}
            id={`TerapiaOrmonaleJama-${i + 1}`}
            component={TerapiaOrmonaleJama}
            width={SLIDE_WIDTH}
            height={SLIDE_HEIGHT}
            defaultProps={{ index: i }}
          />
        ))}
      </Folder>
      <Folder name="MenopausaItalia">
        {Array.from({ length: MENOPAUSA_ITALIA_SLIDE_COUNT }, (_, i) => (
          <Still
            key={i}
            id={`MenopausaItalia-${i + 1}`}
            component={MenopausaItalia}
            width={SLIDE_WIDTH}
            height={SLIDE_HEIGHT}
            defaultProps={{ index: i }}
          />
        ))}
      </Folder>
      <Folder name="MenopausaPrecoce">
        {Array.from({ length: PRECOCE_SLIDE_COUNT }, (_, i) => (
          <Still
            key={i}
            id={`MenopausaPrecoce-${i + 1}`}
            component={MenopausaPrecoce}
            width={SLIDE_WIDTH}
            height={SLIDE_HEIGHT}
            defaultProps={{ index: i }}
          />
        ))}
      </Folder>
      <Folder name="OvaieImmunitarie">
        {Array.from({ length: OVAIE_SLIDE_COUNT }, (_, i) => (
          <Still
            key={i}
            id={`OvaieImmunitarie-${i + 1}`}
            component={OvaieImmunitarie}
            width={SLIDE_WIDTH}
            height={SLIDE_HEIGHT}
            defaultProps={{ index: i }}
          />
        ))}
      </Folder>
      <Folder name="PrecipizioMenopausa">
        {Array.from({ length: PRECIPIZIO_SLIDE_COUNT }, (_, i) => (
          <Still
            key={i}
            id={`PrecipizioMenopausa-${i + 1}`}
            component={PrecipizioMenopausa}
            width={SLIDE_WIDTH}
            height={SLIDE_HEIGHT}
            defaultProps={{ index: i }}
          />
        ))}
      </Folder>
      <Folder name="NonSoloOggi">
        {Array.from({ length: NON_SOLO_OGGI_SLIDE_COUNT }, (_, i) => (
          <Still
            key={i}
            id={`NonSoloOggi-${i + 1}`}
            component={NonSoloOggi}
            width={SLIDE_WIDTH}
            height={SLIDE_HEIGHT}
            defaultProps={{ index: i }}
          />
        ))}
      </Folder>
    </>
  );
};
