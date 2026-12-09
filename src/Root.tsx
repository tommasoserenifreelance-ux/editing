import { Composition, Folder } from "remotion";
import { HelloWorld } from "./HelloWorld";
import { Logo } from "./HelloWorld/Logo";
import { Title } from "./HelloWorld/Title";
import {
  OVERLAY_DURATION,
  OVERLAY_FPS,
  PilatesOverlay,
} from "./PilatesOverlay";
import { PILATES_DURATION, PilatesReformer } from "./PilatesReformer";
import { IconSheet } from "./Zymerex/IconSheet";
import { PMS_DURATION, PMS_FPS, ZymerexPMS } from "./ZymerexPMS";
import { GP_DURATION, GP_FPS, ZymerexGP } from "./ZymerexGP";
import { PMS2_DURATION, PMS2_FPS, ZymerexPMS2 } from "./ZymerexPMS2";
import { MB_DURATION, MB_FPS, ZymerexMB } from "./ZymerexMB";
import { MBS_DURATION, MBS_FPS, ZymerexMBShort } from "./ZymerexMBShort";
import { SA_DURATION, SA_FPS, ZymerexSA } from "./ZymerexSA";
import { PRES_DURATION, PRES_FPS, ZymerexPres } from "./ZymerexPres";
import { AD_DURATION, AD_FPS, ZymerexAD } from "./ZymerexAD";
import { Zymerex, ZYMEREX_DURATION, ZYMEREX_FPS } from "./Zymerex";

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
        id="ZymerexIcons"
        component={IconSheet}
        durationInFrames={1}
        fps={24}
        width={1080}
        height={1920}
      />
      <Composition
        id="Zymerex"
        component={Zymerex}
        durationInFrames={ZYMEREX_DURATION}
        fps={ZYMEREX_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ZymerexPMS"
        component={ZymerexPMS}
        durationInFrames={PMS_DURATION}
        fps={PMS_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ZymerexGonfiorePlus"
        component={ZymerexGP}
        durationInFrames={GP_DURATION}
        fps={GP_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ZymerexMagnesioMalinteso"
        component={ZymerexPMS2}
        durationInFrames={PMS2_DURATION}
        fps={PMS2_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ZymerexBisglicinatoVerticale"
        component={ZymerexMB}
        durationInFrames={MB_DURATION}
        fps={MB_FPS}
        width={1080}
        height={1920}
        defaultProps={{ horizontal: false }}
      />
      <Composition
        id="ZymerexBisglicinatoOrizzontale"
        component={ZymerexMB}
        durationInFrames={MB_DURATION}
        fps={MB_FPS}
        width={1920}
        height={1080}
        defaultProps={{ horizontal: true }}
      />
      <Composition
        id="ZymerexBisglicinatoVerticale1min"
        component={ZymerexMBShort}
        durationInFrames={MBS_DURATION}
        fps={MBS_FPS}
        width={1080}
        height={1920}
        defaultProps={{ horizontal: false }}
      />
      <Composition
        id="ZymerexFAQ1SantarelliOrizzontale"
        component={ZymerexSA}
        durationInFrames={SA_DURATION}
        fps={SA_FPS}
        width={1920}
        height={1080}
        defaultProps={{ horizontal: true }}
      />
      <Composition
        id="ZymerexPresentazioneStorie"
        component={ZymerexPres}
        durationInFrames={PRES_DURATION}
        fps={PRES_FPS}
        width={1080}
        height={1920}
        defaultProps={{ horizontal: false }}
      />
      <Composition
        id="ZymerexAciditaOrizzontale"
        component={ZymerexAD}
        durationInFrames={AD_DURATION}
        fps={AD_FPS}
        width={1920}
        height={1080}
        defaultProps={{ horizontal: true }}
      />
    </>
  );
};
