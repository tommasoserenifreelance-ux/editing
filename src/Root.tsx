import { Composition, Folder, Still } from "remotion";
import { CONTO_DURATION, CONTO_FPS, ContoGenerali } from "./ContoGenerali";
import { ContoGeneraliCover } from "./ContoGenerali/Cover";
import {
  GeneraliPensione,
  PENSIONE_DURATION,
  PENSIONE_FPS,
} from "./GeneraliPensione";
import { GeneraliPensioneCover } from "./GeneraliPensione/Cover";
import {
  ACCUMULO_DURATION,
  ACCUMULO_FPS,
  PianoAccumulo,
} from "./PianoAccumulo";
import { PianoAccumuloCover } from "./PianoAccumulo/Cover";
import { RC_DURATION, RC_FPS, RcCapofamiglia } from "./RcCapofamiglia";
import { RcCapofamigliaCover } from "./RcCapofamiglia/Cover";
import { SARA_DURATION, SARA_FPS, Sara } from "./Sara";
import { NETWORK_DURATION, NETWORK_FPS, NetworkCard } from "./NetworkCard";
import { NetworkCardCover } from "./NetworkCard/Cover";
import { SaraCover } from "./Sara/Cover";
import { NATALE_DURATION, NATALE_FPS, Natale } from "./Natale";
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
        id="ContoGenerali"
        component={ContoGenerali}
        durationInFrames={CONTO_DURATION}
        fps={CONTO_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="GeneraliPensione"
        component={GeneraliPensione}
        durationInFrames={PENSIONE_DURATION}
        fps={PENSIONE_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="PianoAccumulo"
        component={PianoAccumulo}
        durationInFrames={ACCUMULO_DURATION}
        fps={ACCUMULO_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="RcCapofamiglia"
        component={RcCapofamiglia}
        durationInFrames={RC_DURATION}
        fps={RC_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Sara"
        component={Sara}
        durationInFrames={SARA_DURATION}
        fps={SARA_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="NetworkCard"
        component={NetworkCard}
        durationInFrames={NETWORK_DURATION}
        fps={NETWORK_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Natale"
        component={Natale}
        durationInFrames={NATALE_DURATION}
        fps={NATALE_FPS}
        width={1080}
        height={1920}
      />
      <Still id="SaraCover" component={SaraCover} width={1080} height={1920} />
      <Still
        id="NetworkCardCover"
        component={NetworkCardCover}
        width={1080}
        height={1920}
      />
      <Still
        id="RcCapofamigliaCover"
        component={RcCapofamigliaCover}
        width={1080}
        height={1920}
      />
      <Still
        id="PianoAccumuloCover"
        component={PianoAccumuloCover}
        width={1080}
        height={1920}
      />
      <Still
        id="GeneraliPensioneCover"
        component={GeneraliPensioneCover}
        width={1080}
        height={1920}
      />
      <Still
        id="ContoGeneraliCover"
        component={ContoGeneraliCover}
        width={1080}
        height={1920}
      />
    </>
  );
};
