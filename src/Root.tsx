import { Composition, Folder } from "remotion";
import { XMAS_DURATION, XMAS_FPS, XmasSponsor } from "./XmasSponsor";
import { ClassReel, REEL_DURATION, REEL_FPS } from "./ClassReel";
import { DistrettoWall, WALL_DURATION, WALL_FPS } from "./DistrettoWall";
import { AGHI, CORTISOLO, COVER_AGHI, COVER_CORTISOLO, COVER_FEBBRE, COVER_MOUNJARO, COVER_OZONO, GaiCover, GaiReel, FEBBRE, MOUNJARO, OZONO, VENE, DISINF, PAPILLOMA, ESAMI, reelDuration } from "./GliAltriInfermieri";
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
        id="ClassReel"
        component={ClassReel}
        durationInFrames={REEL_DURATION}
        fps={REEL_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="DistrettoWall"
        component={DistrettoWall}
        durationInFrames={WALL_DURATION}
        fps={WALL_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="DistrettoWall-16x9"
        component={DistrettoWall}
        durationInFrames={WALL_DURATION}
        fps={WALL_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="XmasSponsor"
        component={XmasSponsor}
        durationInFrames={XMAS_DURATION}
        fps={XMAS_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="GAI-Cortisolo"
        component={GaiReel}
        durationInFrames={reelDuration(CORTISOLO)}
        fps={24}
        width={1080}
        height={1920}
        defaultProps={{ config: CORTISOLO }}
      />
      <Composition
        id="GAI-Aghi"
        component={GaiReel}
        durationInFrames={reelDuration(AGHI)}
        fps={24}
        width={1080}
        height={1920}
        defaultProps={{ config: AGHI }}
      />
      <Composition
        id="GAI-Mounjaro"
        component={GaiReel}
        durationInFrames={reelDuration(MOUNJARO)}
        fps={24}
        width={1080}
        height={1920}
        defaultProps={{ config: MOUNJARO }}
      />
      <Composition
        id="GAI-Febbre"
        component={GaiReel}
        durationInFrames={reelDuration(FEBBRE)}
        fps={24}
        width={1080}
        height={1920}
        defaultProps={{ config: FEBBRE }}
      />
      <Composition
        id="GAI-Ozono"
        component={GaiReel}
        durationInFrames={reelDuration(OZONO)}
        fps={24}
        width={1080}
        height={1920}
        defaultProps={{ config: OZONO }}
      />
      <Composition
        id="GAI-Vene"
        component={GaiReel}
        durationInFrames={reelDuration(VENE)}
        fps={24}
        width={1080}
        height={1920}
        defaultProps={{ config: VENE }}
      />
      <Composition
        id="GAI-Disinfettante"
        component={GaiReel}
        durationInFrames={reelDuration(DISINF)}
        fps={24}
        width={1080}
        height={1920}
        defaultProps={{ config: DISINF }}
      />
      <Composition
        id="GAI-Papilloma"
        component={GaiReel}
        durationInFrames={reelDuration(PAPILLOMA)}
        fps={24}
        width={1080}
        height={1920}
        defaultProps={{ config: PAPILLOMA }}
      />
      <Composition
        id="GAI-Esami"
        component={GaiReel}
        durationInFrames={reelDuration(ESAMI)}
        fps={24}
        width={1080}
        height={1920}
        defaultProps={{ config: ESAMI }}
      />
      <Composition id="GAI-Cover-Cortisolo" component={GaiCover} durationInFrames={1} fps={24} width={1080} height={1920} defaultProps={COVER_CORTISOLO} />
      <Composition id="GAI-Cover-Mounjaro" component={GaiCover} durationInFrames={1} fps={24} width={1080} height={1920} defaultProps={COVER_MOUNJARO} />
      <Composition id="GAI-Cover-Febbre" component={GaiCover} durationInFrames={1} fps={24} width={1080} height={1920} defaultProps={COVER_FEBBRE} />
      <Composition id="GAI-Cover-Ozono" component={GaiCover} durationInFrames={1} fps={24} width={1080} height={1920} defaultProps={COVER_OZONO} />
      <Composition id="GAI-Cover-Aghi" component={GaiCover} durationInFrames={1} fps={24} width={1080} height={1920} defaultProps={COVER_AGHI} />
    </>
  );
};
