import { Composition, Folder } from "remotion";
import { Cacao, CACAO_DURATION, CACAO_FPS } from "./Cacao";
import { Aids, AIDS_DURATION, AIDS_FPS } from "./Aids";
import { AidsCover } from "./Aids/Cover";
import { Cena, CENA_DURATION, CENA_FPS } from "./Cena";
import { Dieta, DIETA_DURATION, DIETA_FPS } from "./Dieta";
import {
  Ormoni,
  OrmoniTikTok,
  ORMONI_DURATION,
  ORMONI_FPS,
  ORMONI_TIKTOK_DURATION,
} from "./Ormoni";
import { Recap2026, RECAP_DURATION, RECAP_FPS } from "./Recap2026";
import { Collagene, COLLAGENE_DURATION, COLLAGENE_FPS } from "./Collagene";
import { Esosomi, ESOSOMI_DURATION, ESOSOMI_FPS } from "./Esosomi";
import { Geni, GENI_DURATION, GENI_FPS } from "./Geni";
import { Prebiotici, PREBIOTICI_DURATION, PREBIOTICI_FPS } from "./Prebiotici";
import { HelloWorld } from "./HelloWorld";
import { Logo } from "./HelloWorld/Logo";
import { Title } from "./HelloWorld/Title";
import {
  OVERLAY_DURATION,
  OVERLAY_FPS,
  PilatesOverlay,
} from "./PilatesOverlay";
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
        id="Cacao"
        component={Cacao}
        durationInFrames={CACAO_DURATION}
        fps={CACAO_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Prebiotici"
        component={Prebiotici}
        durationInFrames={PREBIOTICI_DURATION}
        fps={PREBIOTICI_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Geni"
        component={Geni}
        durationInFrames={GENI_DURATION}
        fps={GENI_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Esosomi"
        component={Esosomi}
        durationInFrames={ESOSOMI_DURATION}
        fps={ESOSOMI_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Collagene"
        component={Collagene}
        durationInFrames={COLLAGENE_DURATION}
        fps={COLLAGENE_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="AidsCover"
        component={AidsCover}
        durationInFrames={1}
        fps={25}
        width={1080}
        height={1920}
      />
      <Composition
        id="Aids"
        component={Aids}
        durationInFrames={AIDS_DURATION}
        fps={AIDS_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Recap2026"
        component={Recap2026}
        durationInFrames={RECAP_DURATION}
        fps={RECAP_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Ormoni"
        component={Ormoni}
        durationInFrames={ORMONI_DURATION}
        fps={ORMONI_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="OrmoniTikTok"
        component={OrmoniTikTok}
        durationInFrames={ORMONI_TIKTOK_DURATION}
        fps={ORMONI_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Dieta"
        component={Dieta}
        durationInFrames={DIETA_DURATION}
        fps={DIETA_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Cena"
        component={Cena}
        durationInFrames={CENA_DURATION}
        fps={CENA_FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
