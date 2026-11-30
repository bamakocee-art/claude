import { Composition, Folder } from "remotion";
import { TestFilm } from "./films/test/TestFilm";
import { YEAR_IN_BED_FRAMES, YearInBed } from "./films/year-in-bed/YearInBed";
import { ARTSTYLES, HOUSE_STYLE } from "./styles/styles";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="YearInBed"
        component={YearInBed}
        durationInFrames={YEAR_IN_BED_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="TestFilm"
        component={TestFilm}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
      />
      <Folder name="StyleTests">
        {ARTSTYLES.filter((s) => s.id !== HOUSE_STYLE.id).map((s) => (
          <Composition
            key={s.id}
            id={`TestFilm-${s.id}`}
            component={TestFilm}
            durationInFrames={300}
            fps={30}
            width={1920}
            height={1080}
            defaultProps={{ styleId: s.id }}
          />
        ))}
      </Folder>
    </>
  );
};
