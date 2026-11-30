import { Composition, Folder } from "remotion";
import { TestFilm } from "./films/test/TestFilm";
import { YEAR_IN_BED_FRAMES, YearInBed } from "./films/year-in-bed/YearInBed";
import { ThumbBeforeAfter, ThumbWhyGetUp, ThumbYearLater } from "./films/year-in-bed/Thumbnails";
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
      <Folder name="YearInBed-Thumbnails">
        <Composition id="Thumb-BeforeAfter" component={ThumbBeforeAfter} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-WhyGetUp" component={ThumbWhyGetUp} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-YearLater" component={ThumbYearLater} durationInFrames={1} fps={30} width={1280} height={720} />
      </Folder>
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
