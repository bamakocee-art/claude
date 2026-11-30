import { Composition } from "remotion";
import { TestFilm } from "./films/test/TestFilm";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TestFilm"
        component={TestFilm}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
