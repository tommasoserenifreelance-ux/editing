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
import {
  Testosterone,
  TESTO_DURATION,
  TESTO_FPS,
} from "./Testosterone";
import {
  Nad,
  NAD_DURATION,
  NAD_FPS,
  NAD_YT_DURATION,
  NadYouTube,
} from "./Nad";
import { NADIG_DURATION, NADIG_FPS, NadInstagram } from "./NadIG";
import { ESTRO_DURATION, ESTRO_FPS, Estrogeni } from "./Estrogeni";
import { TIR_DURATION, TIR_FPS, Tiroide } from "./Tiroide";
import { Dhea, DHEA_DURATION, DHEA_FPS } from "./Dhea";
import { DheaUomo, DHEAU_DURATION, DHEAU_FPS } from "./DheaUomo";
import { GLIC_FPS, GLIC_IG_DURATION, GlicIG } from "./Glic";
import { GLIC_YT_DURATION, GlicYT } from "./Glic/youtube";
import { MET_FPS, MET_IG_DURATION, MetilazioneIG } from "./Metilazione";
import { MET_YT_DURATION, MetilazioneYT } from "./Metilazione/youtube";
import { ZS_FPS, ZS_IG_DURATION, ZincoSelenioIG } from "./ZincoSelenio";
import { INTEG_FPS, INTEG_IG_DURATION, IntegratoriIG } from "./Integratori";
import { INTEG_YT_DURATION, IntegratoriYT } from "./Integratori/youtube";
import { MAG_FPS, MAG_IG_DURATION, MAG_SHORT_DURATION, MagnesioIG, MagnesioShortIG } from "./Magnesio";
import { OMEGA_FPS, OMEGA_IG_DURATION, OmegaIG } from "./Omega";
import { OMEGA_YT_DURATION, OmegaYT } from "./Omega/youtube";
import {
  IV_DURATION,
  IV_FPS,
  IV_V_DURATION,
  IV_YT_DURATION,
  IvTherapy,
  IvTherapyInstagram,
  IvTherapyYouTube,
} from "./IvTherapy";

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
        id="LongevaTestosterone"
        component={Testosterone}
        durationInFrames={TESTO_DURATION}
        fps={TESTO_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="LongevaNad"
        component={Nad}
        durationInFrames={NAD_DURATION}
        fps={NAD_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="LongevaNadYouTube"
        component={NadYouTube}
        durationInFrames={NAD_YT_DURATION}
        fps={NAD_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="LongevaNadInstagram"
        component={NadInstagram}
        durationInFrames={NADIG_DURATION}
        fps={NADIG_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="LongevaEstrogeni"
        component={Estrogeni}
        durationInFrames={ESTRO_DURATION}
        fps={ESTRO_FPS}
        width={1080}
        height={1920}
      />
      <Composition id="LongevaIvTherapy" component={IvTherapy} durationInFrames={IV_DURATION} fps={IV_FPS} width={1920} height={1080} />
      <Composition id="LongevaIvTherapyYouTube" component={IvTherapyYouTube} durationInFrames={IV_YT_DURATION} fps={IV_FPS} width={1920} height={1080} />
      <Composition id="LongevaIvTherapyInstagram" component={IvTherapyInstagram} durationInFrames={IV_V_DURATION} fps={IV_FPS} width={1080} height={1920} />
      <Composition id="LongevaTiroide" component={Tiroide} durationInFrames={TIR_DURATION} fps={TIR_FPS} width={1080} height={1920} />
      <Composition id="LongevaOmegaYT" component={OmegaYT} durationInFrames={OMEGA_YT_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="LongevaOmegaIG" component={OmegaIG} durationInFrames={OMEGA_IG_DURATION} fps={OMEGA_FPS} width={1080} height={1920} />
      <Composition id="LongevaMetilazioneYT" component={MetilazioneYT} durationInFrames={MET_YT_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="LongevaMetilazioneIG" component={MetilazioneIG} durationInFrames={MET_IG_DURATION} fps={MET_FPS} width={1080} height={1920} />
      <Composition id="LongevaZincoSelenioIG" component={ZincoSelenioIG} durationInFrames={ZS_IG_DURATION} fps={ZS_FPS} width={1080} height={1920} />
      <Composition id="LongevaIntegratoriIG" component={IntegratoriIG} durationInFrames={INTEG_IG_DURATION} fps={INTEG_FPS} width={1080} height={1920} />
      <Composition id="LongevaIntegratoriYT" component={IntegratoriYT} durationInFrames={INTEG_YT_DURATION} fps={INTEG_FPS} width={1920} height={1080} />
      <Composition id="LongevaGlicazioneYT" component={GlicYT} durationInFrames={GLIC_YT_DURATION} fps={30} width={1920} height={1080} />
      <Composition id="LongevaMagnesioBreveIG" component={MagnesioShortIG} durationInFrames={MAG_SHORT_DURATION} fps={MAG_FPS} width={1080} height={1920} />
      <Composition id="LongevaMagnesioIG" component={MagnesioIG} durationInFrames={MAG_IG_DURATION} fps={MAG_FPS} width={1080} height={1920} />
      <Composition id="LongevaGlicazioneIG" component={GlicIG} durationInFrames={GLIC_IG_DURATION} fps={GLIC_FPS} width={1080} height={1920} />
      <Composition id="LongevaDheaUomo" component={DheaUomo} durationInFrames={DHEAU_DURATION} fps={DHEAU_FPS} width={1080} height={1920} />
      <Composition id="LongevaDhea" component={Dhea} durationInFrames={DHEA_DURATION} fps={DHEA_FPS} width={1080} height={1920} />
    </>
  );
};
