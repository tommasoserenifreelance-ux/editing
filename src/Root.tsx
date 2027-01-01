import { Composition, Folder, Still } from "remotion";
import { HelloWorld } from "./HelloWorld";
import { Logo } from "./HelloWorld/Logo";
import { Title } from "./HelloWorld/Title";
import {
  OVERLAY_DURATION,
  OVERLAY_FPS,
  PilatesOverlay,
} from "./PilatesOverlay";
import { MENOPAUSA_SLIDES } from "./Menopausa";
import { CERVELLO_SLIDES } from "./Cervello";
import { GLP1_SLIDES } from "./Glp1";
import { CoverVideo, QUOTA_SLIDES, QUOTA_VIDEO_FRAMES } from "./Quota";
import { NATALE_SLIDES } from "./Natale";
import { ANNO2027_SLIDES } from "./Anno2027";
import { TestSangue } from "./News/TestSangue";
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
      <Folder name="Menopausa">
        {MENOPAUSA_SLIDES.map(({ id, component }) => (
          <Still
            key={id}
            id={id}
            component={component}
            width={1080}
            height={1350}
          />
        ))}
      </Folder>
      <Folder name="News">
        <Still
          id="News-TestSangue"
          component={TestSangue}
          width={1080}
          height={1350}
        />
      </Folder>
      <Folder name="Natale">
        {NATALE_SLIDES.map(({ id, component }) => (
          <Still
            key={id}
            id={id}
            component={component}
            width={1080}
            height={1350}
          />
        ))}
      </Folder>
      <Folder name="Cervello">
        {CERVELLO_SLIDES.map(({ id, component }) => (
          <Still
            key={id}
            id={id}
            component={component}
            width={1080}
            height={1350}
          />
        ))}
      </Folder>
      <Folder name="Glp1">
        {GLP1_SLIDES.map(({ id, component }) => (
          <Still
            key={id}
            id={id}
            component={component}
            width={1080}
            height={1350}
          />
        ))}
      </Folder>
      <Folder name="Quota">
        <Composition
          id="Quota-Cover-Video"
          component={CoverVideo}
          durationInFrames={QUOTA_VIDEO_FRAMES}
          fps={30}
          width={1080}
          height={1350}
        />
        {QUOTA_SLIDES.map(({ id, component }) => (
          <Still
            key={id}
            id={id}
            component={component}
            width={1080}
            height={1350}
          />
        ))}
      </Folder>
      <Folder name="Anno2027">
        {ANNO2027_SLIDES.map(({ id, component }) => (
          <Still
            key={id}
            id={id}
            component={component}
            width={1080}
            height={1350}
          />
        ))}
      </Folder>
    </>
  );
};
