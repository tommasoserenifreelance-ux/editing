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
import { Venus2, VENUS2_DURATION, VENUS2_FPS, venus2Defaults } from "./Venus2";
import { Venus3, VENUS3_DURATION, VENUS3_FPS } from "./Venus3";
import { Venus4, VENUS4_DURATION, VENUS4_FPS } from "./Venus4";
import { Venus5, VENUS5_DURATION, VENUS5_FPS } from "./Venus5";
import {
  Nightlife,
  NIGHTLIFE_DURATION,
  NIGHTLIFE_FPS,
  nightlifeDefaults,
} from "./Nightlife";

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
        id="Nightlife"
        component={Nightlife}
        durationInFrames={NIGHTLIFE_DURATION}
        fps={NIGHTLIFE_FPS}
        width={1080}
        height={1920}
        defaultProps={nightlifeDefaults}
      />
      <Composition
        id="Venus2"
        component={Venus2}
        durationInFrames={VENUS2_DURATION}
        fps={VENUS2_FPS}
        width={1080}
        height={1920}
        defaultProps={venus2Defaults}
      />
      <Composition
        id="Venus3"
        component={Venus3}
        durationInFrames={VENUS3_DURATION}
        fps={VENUS3_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Venus4"
        component={Venus4}
        durationInFrames={VENUS4_DURATION}
        fps={VENUS4_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Venus5"
        component={Venus5}
        durationInFrames={VENUS5_DURATION}
        fps={VENUS5_FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
