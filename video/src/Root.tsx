import { Composition } from "remotion";
import { MambaIntro } from "./MambaIntro";

export const Root = () => (
  <Composition
    id="MambaIntro"
    component={MambaIntro}
    durationInFrames={90}
    fps={30}
    width={1080}
    height={1920}
  />
);
