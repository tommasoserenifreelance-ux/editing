import { Composition, Folder, Still } from "remotion";
import { Slide, SLIDES } from "./Carosello/Slides";
import { PEDANA_SLIDES } from "./Pedana/Slides";
import {
  PedanaVideoSlide,
  VIDEO_SLIDE_DURATION,
  VIDEO_SLIDE_FPS,
} from "./Pedana/VideoSlide";
import {
  ELENA_FPS,
  ELENA_PANORAMA_DURATION,
  ElenaPanorama,
  PANORAMA_W,
} from "./Elena";
import { ACQUA_DURATION, ACQUA_FPS, Acqua, AcquaCover } from "./Acqua";
import { PROTEINE_DURATION, PROTEINE_FPS, Proteine } from "./Proteine";
import { COLAZIONE_DURATION, COLAZIONE_FPS, Colazione } from "./Colazione";
import { ColazioneCover } from "./Colazione/Cover";
import { HelloWorld } from "./HelloWorld";
import { TAPIS_DURATION, TAPIS_FPS, TapisCover, TapisVs } from "./TapisVs";
import { PERI_DURATION, PERI_FPS, Perimenopausa } from "./Perimenopausa";
import { Logo } from "./HelloWorld/Logo";
import { Title } from "./HelloWorld/Title";
import {
  OVERLAY_DURATION,
  OVERLAY_FPS,
  PilatesOverlay,
} from "./PilatesOverlay";
import { CAROSELLO_DURATION, CAROSELLO_FPS, Carosello } from "./Carosello";
import { PEDANA_DURATION, PEDANA_FPS, Pedana } from "./Pedana";
import { PIATTO_DURATION, PIATTO_FPS, Piatto } from "./Piatto";
import { PILATES_DURATION, PilatesReformer } from "./PilatesReformer";
import { TRUE_FALSE_DURATION, TrueFalse } from "./TrueFalse";
import { TRUE_FALSE_2_DURATION, TrueFalse2 } from "./TrueFalse2";
import { FPS as TRUE_FALSE_2_FPS } from "./TrueFalse2/config";
import { Cover } from "./TrueFalse/Cover";
import { FPS as TRUE_FALSE_FPS } from "./TrueFalse/config";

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
        id="TrueFalse"
        component={TrueFalse}
        durationInFrames={TRUE_FALSE_DURATION}
        fps={TRUE_FALSE_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="PiattoLongevity"
        component={Piatto}
        durationInFrames={PIATTO_DURATION}
        fps={PIATTO_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="PedanaCover"
        component={Pedana}
        durationInFrames={PEDANA_DURATION}
        fps={PEDANA_FPS}
        width={1080}
        height={1350}
      />
      {PEDANA_SLIDES.map((slide, i) =>
        slide.video ? (
          <Composition
            key={`pedana-${i}`}
            id={`PedanaSlide${i + 2}`}
            component={PedanaVideoSlide}
            durationInFrames={VIDEO_SLIDE_DURATION}
            fps={VIDEO_SLIDE_FPS}
            width={1080}
            height={1350}
          />
        ) : (
          <Still
            key={`pedana-${i}`}
            id={`PedanaSlide${i + 2}`}
            component={Slide}
            width={1080}
            height={1350}
            defaultProps={slide}
          />
        ),
      )}
      <Composition
        id="Proteine"
        component={Proteine}
        durationInFrames={PROTEINE_DURATION}
        fps={PROTEINE_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Acqua"
        component={Acqua}
        durationInFrames={ACQUA_DURATION}
        fps={ACQUA_FPS}
        width={1080}
        height={1920}
      />
      <Still id="AcquaCover" component={AcquaCover} width={1080} height={1920} />
      <Composition
        id="TapisVs"
        component={TapisVs}
        durationInFrames={TAPIS_DURATION}
        fps={TAPIS_FPS}
        width={1080}
        height={1920}
      />
      <Still id="TapisCover" component={TapisCover} width={1080} height={1920} />
      <Composition
        id="Perimenopausa"
        component={Perimenopausa}
        durationInFrames={PERI_DURATION}
        fps={PERI_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Colazione"
        component={Colazione}
        durationInFrames={COLAZIONE_DURATION}
        fps={COLAZIONE_FPS}
        width={1080}
        height={1920}
      />
      <Still
        id="ColazioneCover"
        component={ColazioneCover}
        width={1080}
        height={1920}
      />
      <Composition
        id="TrueFalse2"
        component={TrueFalse2}
        durationInFrames={TRUE_FALSE_2_DURATION}
        fps={TRUE_FALSE_2_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ElenaPanorama"
        component={ElenaPanorama}
        durationInFrames={ELENA_PANORAMA_DURATION}
        fps={ELENA_FPS}
        width={PANORAMA_W}
        height={1350}
      />
      <Composition
        id="CaroselloSlide1"
        component={Carosello}
        durationInFrames={CAROSELLO_DURATION}
        fps={CAROSELLO_FPS}
        width={1080}
        height={1350}
      />
      {SLIDES.map((slide, i) => (
        <Still
          key={i}
          id={`CaroselloSlide${i + 2}`}
          component={Slide}
          width={1080}
          height={1350}
          defaultProps={slide}
        />
      ))}
      <Composition
        id="CoverPiattoConLei"
        component={Piatto}
        durationInFrames={PIATTO_DURATION}
        fps={PIATTO_FPS}
        width={1080}
        height={1920}
        defaultProps={{ headlineBottom: 820, still: true }}
      />
      <Composition
        id="CoverPiattoDallAlto"
        component={Piatto}
        durationInFrames={PIATTO_DURATION}
        fps={PIATTO_FPS}
        width={1080}
        height={1920}
        defaultProps={{ headlineBottom: 300, still: true }}
      />
      <Still
        id="CoverProdottoInCamera"
        component={Cover}
        width={1080}
        height={1920}
        defaultProps={{ image: "prodotto-in-camera.png" }}
      />
      <Still
        id="CoverProdottoEViso"
        component={Cover}
        width={1080}
        height={1920}
        defaultProps={{ image: "prodotto-e-viso.png" }}
      />
    </>
  );
};
