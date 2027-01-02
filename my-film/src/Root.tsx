import { Composition, Folder } from "remotion";
import { TestFilm } from "./films/test/TestFilm";
import { YEAR_IN_BED_FRAMES, YearInBed } from "./films/year-in-bed/YearInBed";
import { ELEVATOR_FRAMES, Elevator } from "./films/elevator/Elevator";
import { ThumbDay1Day22, ThumbTenThousand, ThumbTrapped } from "./films/elevator/Thumbnails";
import { TRENCH_FRAMES, Trench } from "./films/trench/Trench";
import { ThumbCracking, ThumbDepth, ThumbNotAlone } from "./films/trench/Thumbnails";
import { NOSLEEP_FRAMES, NoSleep } from "./films/no-sleep/NoSleep";
import { ThumbDay1Day11, ThumbHours, ThumbWhoIsThat } from "./films/no-sleep/Thumbnails";
import { GROCERY_FRAMES, Grocery } from "./films/grocery/Grocery";
import { ThumbCansLeft, ThumbCansLeftExtreme, ThumbDay1000, ThumbDay1000Extreme, ThumbLockedIn, ThumbLockedInExtreme } from "./films/grocery/Thumbnails";
import { NeverFeelPain, PAIN_FRAMES } from "./films/never-feel-pain/NeverFeelPain";
import { ThumbPainSplit, ThumbPainSingle } from "./films/never-feel-pain/Thumbnails";
import { Shrinking, SHRINK_FRAMES } from "./films/shrinking/Shrinking";
import { ThumbShrinkSplit, ThumbShrinkSingle } from "./films/shrinking/Thumbnails";
import { Growing, GROW_FRAMES } from "./films/growing/Growing";
import { ThumbGrowSplit, ThumbGrowSingle } from "./films/growing/Thumbnails";
import { IQ_FRAMES, IQDoubling } from "./films/iq/IQ";
import { ThumbIQSingle, ThumbIQSplit } from "./films/iq/Thumbnails";
import { RaisedByWolves, WOLVES_FRAMES } from "./films/wolves/Wolves";
import { ThumbWolvesSingle } from "./films/wolves/Thumbnails";
import { TrappedInGame, GAME_FRAMES } from "./films/game/Game";
import { ThumbGameSingle } from "./films/game/Thumbnails";
import { RaisedByApes, APES_FRAMES } from "./films/apes/Apes";
import { RaisedByLions, LIONS_FRAMES } from "./films/lions/Lions";
import { AnimalWar, ANIMALWAR_FRAMES } from "./films/animalwar/AnimalWar";
import { SwallowedBlackHole, BLACKHOLE_FRAMES } from "./films/blackhole/BlackHole";
import { AntimatterBody, ANTIMATTER_FRAMES } from "./films/antimatter/Antimatter";
import { LavaBlood, LAVA_FRAMES } from "./films/lava/Lava";
import { EveryLieTrue, LIES_FRAMES } from "./films/lies/Lies";
import { RaisedByPolarBears, POLAR_FRAMES } from "./films/polar/Polar";
import { RaisedByDinosaurs, DINOS_FRAMES } from "./films/dinos/Dinos";
import { MoonCrash, MOON_FRAMES } from "./films/moon/Moon";
import { ThumbLiesSingle } from "./films/lies/Thumbnails";
import { ThumbPolarSingle } from "./films/polar/Thumbnails";
import { ThumbDinosSingle } from "./films/dinos/Thumbnails";
import { RaisedByOrcas, ORCAS_FRAMES } from "./films/orcas/Orcas";
import { WishMachineFilm, WISH_FRAMES } from "./films/wish/Wish";
import { AbyssFilm, ABYSS_FRAMES } from "./films/abyss/Abyss";
import { DogsFilm, DOGS_FRAMES } from "./films/dogs/Dogs";
import { CrocFilm, CROC_FRAMES } from "./films/croc/Croc";
import { WealthFilm, WEALTH_FRAMES } from "./films/wealth/Wealth";
import { CorruptionFilm, CORRUPTION_FRAMES } from "./films/corruption/Corruption";
import { ShortCorruptionSeven, ShortCorruptionBribe, ShortCorruptionWallet, corruptionShortFrames } from "./films/corruption/Shorts";
import { ThumbCorruptionA, ThumbCorruptionB, ThumbCorruptionC } from "./films/corruption/Thumbnails";
import { ShortWealthPenny, ShortWealthCrash, ShortWealthBillion, wealthShortFrames } from "./films/wealth/Shorts";
import { ThumbWealthA, ThumbWealthB, ThumbWealthC, ThumbWealthD, ThumbWealthE } from "./films/wealth/Thumbnails";
import { ShortCrocJaws, ShortCrocMother, ShortCrocScar, crocShortFrames } from "./films/croc/Shorts";
import { ThumbCrocA, ThumbCrocB, ThumbCrocC, ThumbCrocD, ThumbCrocE, ThumbCrocF } from "./films/croc/Thumbnails";
import { ThumbDogsA, ThumbDogsB, ThumbDogsC, ThumbDogsD } from "./films/dogs/Thumbnails";
import { ShortDogsStandoff, ShortDogsWinter, ShortDogsMetro, dogsShortFrames } from "./films/dogs/Shorts";
import { ThumbAbyssA, ThumbAbyssB, ThumbAbyssC } from "./films/abyss/Thumbnails";
import { ShortAbyssAngler, ShortAbyssPower, ShortAbyssPressure, abyssShortFrames } from "./films/abyss/Shorts";
import { ThumbWishA, ThumbWishB, ThumbWishC, ThumbWishD } from "./films/wish/Thumbnails";
import { ShortWishMissing, ShortWishPepper, ShortWishPizza, wishShortFrames } from "./films/wish/Shorts";
import { ThumbOrcasA, ThumbOrcasB, ThumbOrcasC } from "./films/orcas/Thumbnails";
import { ShortOrcasCharge, ShortOrcasGone, ShortOrcasOffer, orcaShortFrames } from "./films/orcas/Shorts";
import { ShortDinosTRex, ShortDinosAsteroid, ShortDinosBirds, dinoShortFrames } from "./films/dinos/Shorts";
import { ThumbMoonSingle } from "./films/moon/Thumbnails";
import { ThumbLavaSingle } from "./films/lava/Thumbnails";
import { ThumbAntimatterSingle } from "./films/antimatter/Thumbnails";
import { ThumbBlackHoleSingle } from "./films/blackhole/Thumbnails";
import { ThumbAnimalWarSingle } from "./films/animalwar/Thumbnails";
import { ThumbLionsSingle } from "./films/lions/Thumbnails";
import { ThumbApesSingle } from "./films/apes/Thumbnails";
import { ChannelAvatar, ChannelBanner, ChannelBannerGuides } from "./channel/ChannelArt";
import { NeonChannelAvatar, NeonChannelBanner, NeonChannelBannerGuides } from "./channel/NeonChannelArt";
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
      <Composition id="NeverFeelPain" component={NeverFeelPain} durationInFrames={PAIN_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="Shrinking" component={Shrinking} durationInFrames={SHRINK_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="Growing" component={Growing} durationInFrames={GROW_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="MoonCrash" component={MoonCrash} durationInFrames={MOON_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="RaisedByOrcas" component={RaisedByOrcas} durationInFrames={ORCAS_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="WishMachine" component={WishMachineFilm} durationInFrames={WISH_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="RaisedByCrocodiles" component={CrocFilm} durationInFrames={CROC_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="SevenLevelsOfWealth" component={WealthFilm} durationInFrames={WEALTH_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="SevenLevelsOfCorruption" component={CorruptionFilm} durationInFrames={CORRUPTION_FRAMES} fps={30} width={1920} height={1080} />
      <Folder name="SevenLevelsOfCorruption-Shorts">
        <Composition id="Short-Corruption-Seven" component={ShortCorruptionSeven} durationInFrames={corruptionShortFrames("seven")} fps={30} width={1080} height={1920} />
        <Composition id="Short-Corruption-Bribe" component={ShortCorruptionBribe} durationInFrames={corruptionShortFrames("bribe")} fps={30} width={1080} height={1920} />
        <Composition id="Short-Corruption-Wallet" component={ShortCorruptionWallet} durationInFrames={corruptionShortFrames("wallet")} fps={30} width={1080} height={1920} />
      </Folder>
      <Folder name="SevenLevelsOfCorruption-Thumbnails">
        <Composition id="Thumb-CorruptionA" component={ThumbCorruptionA} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-CorruptionB" component={ThumbCorruptionB} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-CorruptionC" component={ThumbCorruptionC} durationInFrames={1} fps={30} width={1280} height={720} />
      </Folder>
      <Folder name="SevenLevelsOfWealth-Shorts">
        <Composition id="Short-Wealth-Penny" component={ShortWealthPenny} durationInFrames={wealthShortFrames("penny")} fps={30} width={1080} height={1920} />
        <Composition id="Short-Wealth-Crash" component={ShortWealthCrash} durationInFrames={wealthShortFrames("crash")} fps={30} width={1080} height={1920} />
        <Composition id="Short-Wealth-Billion" component={ShortWealthBillion} durationInFrames={wealthShortFrames("billion")} fps={30} width={1080} height={1920} />
      </Folder>
      <Folder name="SevenLevelsOfWealth-Thumbnails">
        <Composition id="Thumb-WealthA" component={ThumbWealthA} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-WealthB" component={ThumbWealthB} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-WealthC" component={ThumbWealthC} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-WealthD" component={ThumbWealthD} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-WealthE" component={ThumbWealthE} durationInFrames={1} fps={30} width={1280} height={720} />
      </Folder>
      <Folder name="RaisedByCrocodiles-Shorts">
        <Composition id="Short-Croc-Jaws" component={ShortCrocJaws} durationInFrames={crocShortFrames("jaws")} fps={30} width={1080} height={1920} />
        <Composition id="Short-Croc-Scar" component={ShortCrocScar} durationInFrames={crocShortFrames("scar")} fps={30} width={1080} height={1920} />
        <Composition id="Short-Croc-Mother" component={ShortCrocMother} durationInFrames={crocShortFrames("mother")} fps={30} width={1080} height={1920} />
      </Folder>
      <Folder name="RaisedByCrocodiles-Thumbnails">
        <Composition id="Thumb-CrocA" component={ThumbCrocA} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-CrocB" component={ThumbCrocB} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-CrocC" component={ThumbCrocC} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-CrocD" component={ThumbCrocD} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-CrocE" component={ThumbCrocE} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-CrocF" component={ThumbCrocF} durationInFrames={1} fps={30} width={1280} height={720} />
      </Folder>
      <Composition id="RaisedByDogs" component={DogsFilm} durationInFrames={DOGS_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="Abyss" component={AbyssFilm} durationInFrames={ABYSS_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="RaisedByDinosaurs" component={RaisedByDinosaurs} durationInFrames={DINOS_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="RaisedByPolarBears" component={RaisedByPolarBears} durationInFrames={POLAR_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="EveryLieTrue" component={EveryLieTrue} durationInFrames={LIES_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="LavaBlood" component={LavaBlood} durationInFrames={LAVA_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="AntimatterBody" component={AntimatterBody} durationInFrames={ANTIMATTER_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="SwallowedBlackHole" component={SwallowedBlackHole} durationInFrames={BLACKHOLE_FRAMES} fps={30} width={1920} height={1080} />
        <Folder name="MoonCrash-Thumbnails">
        <Composition id="Thumb-MoonSingle" component={ThumbMoonSingle} durationInFrames={1} fps={30} width={1280} height={720} />
      </Folder>
        <Folder name="RaisedByOrcas-Shorts">
          <Composition id="Short-Orcas-Charge" component={ShortOrcasCharge} durationInFrames={orcaShortFrames("charge")} fps={30} width={1080} height={1920} />
          <Composition id="Short-Orcas-Gone" component={ShortOrcasGone} durationInFrames={orcaShortFrames("gone")} fps={30} width={1080} height={1920} />
          <Composition id="Short-Orcas-Offer" component={ShortOrcasOffer} durationInFrames={orcaShortFrames("offer")} fps={30} width={1080} height={1920} />
        </Folder>
        <Folder name="WishMachine-Shorts">
          <Composition id="Short-Wish-Pizza" component={ShortWishPizza} durationInFrames={wishShortFrames("pizza")} fps={30} width={1080} height={1920} />
          <Composition id="Short-Wish-Missing" component={ShortWishMissing} durationInFrames={wishShortFrames("missing")} fps={30} width={1080} height={1920} />
          <Composition id="Short-Wish-Pepper" component={ShortWishPepper} durationInFrames={wishShortFrames("pepper")} fps={30} width={1080} height={1920} />
        </Folder>
        <Folder name="WishMachine-Thumbnails">
          <Composition id="Thumb-WishA" component={ThumbWishA} durationInFrames={1} fps={30} width={1280} height={720} />
          <Composition id="Thumb-WishB" component={ThumbWishB} durationInFrames={1} fps={30} width={1280} height={720} />
          <Composition id="Thumb-WishC" component={ThumbWishC} durationInFrames={1} fps={30} width={1280} height={720} />
          <Composition id="Thumb-WishD" component={ThumbWishD} durationInFrames={1} fps={30} width={1280} height={720} />
        </Folder>
        <Folder name="RaisedByDogs-Shorts">
          <Composition id="Short-Dogs-Standoff" component={ShortDogsStandoff} durationInFrames={dogsShortFrames("standoff")} fps={30} width={1080} height={1920} />
          <Composition id="Short-Dogs-Winter" component={ShortDogsWinter} durationInFrames={dogsShortFrames("winter")} fps={30} width={1080} height={1920} />
          <Composition id="Short-Dogs-Metro" component={ShortDogsMetro} durationInFrames={dogsShortFrames("metro")} fps={30} width={1080} height={1920} />
        </Folder>
        <Folder name="RaisedByDogs-Thumbnails">
          <Composition id="Thumb-DogsA" component={ThumbDogsA} durationInFrames={1} fps={30} width={1280} height={720} />
          <Composition id="Thumb-DogsB" component={ThumbDogsB} durationInFrames={1} fps={30} width={1280} height={720} />
          <Composition id="Thumb-DogsC" component={ThumbDogsC} durationInFrames={1} fps={30} width={1280} height={720} />
          <Composition id="Thumb-DogsD" component={ThumbDogsD} durationInFrames={1} fps={30} width={1280} height={720} />
        </Folder>
        <Folder name="Abyss-Shorts">
          <Composition id="Short-Abyss-Angler" component={ShortAbyssAngler} durationInFrames={abyssShortFrames("angler")} fps={30} width={1080} height={1920} />
          <Composition id="Short-Abyss-Power" component={ShortAbyssPower} durationInFrames={abyssShortFrames("power")} fps={30} width={1080} height={1920} />
          <Composition id="Short-Abyss-Pressure" component={ShortAbyssPressure} durationInFrames={abyssShortFrames("pressure")} fps={30} width={1080} height={1920} />
        </Folder>
        <Folder name="Abyss-Thumbnails">
          <Composition id="Thumb-AbyssA" component={ThumbAbyssA} durationInFrames={1} fps={30} width={1280} height={720} />
          <Composition id="Thumb-AbyssB" component={ThumbAbyssB} durationInFrames={1} fps={30} width={1280} height={720} />
          <Composition id="Thumb-AbyssC" component={ThumbAbyssC} durationInFrames={1} fps={30} width={1280} height={720} />
        </Folder>
        <Folder name="RaisedByOrcas-Thumbnails">
          <Composition id="Thumb-OrcasA" component={ThumbOrcasA} durationInFrames={1} fps={30} width={1280} height={720} />
          <Composition id="Thumb-OrcasB" component={ThumbOrcasB} durationInFrames={1} fps={30} width={1280} height={720} />
          <Composition id="Thumb-OrcasC" component={ThumbOrcasC} durationInFrames={1} fps={30} width={1280} height={720} />
        </Folder>
        <Folder name="RaisedByDinosaurs-Shorts">
          <Composition id="Short-Dinos-TRex" component={ShortDinosTRex} durationInFrames={dinoShortFrames("trex")} fps={30} width={1080} height={1920} />
          <Composition id="Short-Dinos-Asteroid" component={ShortDinosAsteroid} durationInFrames={dinoShortFrames("asteroid")} fps={30} width={1080} height={1920} />
          <Composition id="Short-Dinos-Birds" component={ShortDinosBirds} durationInFrames={dinoShortFrames("birds")} fps={30} width={1080} height={1920} />
        </Folder>
        <Folder name="RaisedByDinosaurs-Thumbnails">
        <Composition id="Thumb-DinosSingle" component={ThumbDinosSingle} durationInFrames={1} fps={30} width={1280} height={720} />
      </Folder>
        <Folder name="RaisedByPolarBears-Thumbnails">
        <Composition id="Thumb-PolarSingle" component={ThumbPolarSingle} durationInFrames={1} fps={30} width={1280} height={720} />
      </Folder>
        <Folder name="EveryLieTrue-Thumbnails">
        <Composition id="Thumb-LiesSingle" component={ThumbLiesSingle} durationInFrames={1} fps={30} width={1280} height={720} />
      </Folder>
      <Folder name="LavaBlood-Thumbnails">
        <Composition id="Thumb-LavaSingle" component={ThumbLavaSingle} durationInFrames={1} fps={30} width={1280} height={720} />
      </Folder>
      <Folder name="AntimatterBody-Thumbnails">
        <Composition id="Thumb-AntimatterSingle" component={ThumbAntimatterSingle} durationInFrames={1} fps={30} width={1280} height={720} />
      </Folder>
      <Folder name="SwallowedBlackHole-Thumbnails">
          <Composition id="Thumb-BlackHoleSingle" component={ThumbBlackHoleSingle} durationInFrames={1} fps={30} width={1280} height={720} />
        </Folder>
      <Composition id="AnimalWar" component={AnimalWar} durationInFrames={ANIMALWAR_FRAMES} fps={30} width={1920} height={1080} />
        <Folder name="AnimalWar-Thumbnails">
          <Composition id="Thumb-AnimalWarSingle" component={ThumbAnimalWarSingle} durationInFrames={1} fps={30} width={1280} height={720} />
        </Folder>
      <Composition id="RaisedByLions" component={RaisedByLions} durationInFrames={LIONS_FRAMES} fps={30} width={1920} height={1080} />
        <Folder name="RaisedByLions-Thumbnails">
          <Composition id="Thumb-LionsSingle" component={ThumbLionsSingle} durationInFrames={1} fps={30} width={1280} height={720} />
        </Folder>
      <Composition id="RaisedByApes" component={RaisedByApes} durationInFrames={APES_FRAMES} fps={30} width={1920} height={1080} />
        <Folder name="RaisedByApes-Thumbnails">
          <Composition id="Thumb-ApesSingle" component={ThumbApesSingle} durationInFrames={1} fps={30} width={1280} height={720} />
        </Folder>
      <Composition id="TrappedInGame" component={TrappedInGame} durationInFrames={GAME_FRAMES} fps={30} width={1920} height={1080} />
        <Folder name="TrappedInGame-Thumbnails">
          <Composition id="Thumb-GameSingle" component={ThumbGameSingle} durationInFrames={1} fps={30} width={1280} height={720} />
        </Folder>
      <Composition id="RaisedByWolves" component={RaisedByWolves} durationInFrames={WOLVES_FRAMES} fps={30} width={1920} height={1080} />
        <Folder name="RaisedByWolves-Thumbnails">
          <Composition id="Thumb-WolvesSingle" component={ThumbWolvesSingle} durationInFrames={1} fps={30} width={1280} height={720} />
        </Folder>
        <Composition id="IQDoubling" component={IQDoubling} durationInFrames={IQ_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="Grocery" component={Grocery} durationInFrames={GROCERY_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="NoSleep" component={NoSleep} durationInFrames={NOSLEEP_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="Trench" component={Trench} durationInFrames={TRENCH_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="Elevator" component={Elevator} durationInFrames={ELEVATOR_FRAMES} fps={30} width={1920} height={1080} />
      <Folder name="Elevator-Thumbnails">
        <Composition id="Thumb-TenThousand" component={ThumbTenThousand} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-Trapped" component={ThumbTrapped} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-Day1Day22" component={ThumbDay1Day22} durationInFrames={1} fps={30} width={1280} height={720} />
      </Folder>
      <Folder name="Trench-Thumbnails">
        <Composition id="Thumb-Depth" component={ThumbDepth} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-Cracking" component={ThumbCracking} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-NotAlone" component={ThumbNotAlone} durationInFrames={1} fps={30} width={1280} height={720} />
      </Folder>
      <Folder name="NoSleep-Thumbnails">
        <Composition id="Thumb-Hours" component={ThumbHours} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-Day1Day11" component={ThumbDay1Day11} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-WhoIsThat" component={ThumbWhoIsThat} durationInFrames={1} fps={30} width={1280} height={720} />
      </Folder>
      <Folder name="Grocery-Thumbnails">
        <Composition id="Thumb-LockedIn" component={ThumbLockedIn} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-CansLeft" component={ThumbCansLeft} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-Day1000" component={ThumbDay1000} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-LockedIn-Extreme" component={ThumbLockedInExtreme} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-CansLeft-Extreme" component={ThumbCansLeftExtreme} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-Day1000-Extreme" component={ThumbDay1000Extreme} durationInFrames={1} fps={30} width={1280} height={720} />
      </Folder>
      <Folder name="NeverFeelPain-Thumbnails">
        <Composition id="Thumb-PainSplit" component={ThumbPainSplit} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-PainSingle" component={ThumbPainSingle} durationInFrames={1} fps={30} width={1280} height={720} />
      </Folder>
      <Folder name="Shrinking-Thumbnails">
        <Composition id="Thumb-ShrinkSplit" component={ThumbShrinkSplit} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-ShrinkSingle" component={ThumbShrinkSingle} durationInFrames={1} fps={30} width={1280} height={720} />
      </Folder>
      <Folder name="Growing-Thumbnails">
        <Composition id="Thumb-GrowSplit" component={ThumbGrowSplit} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-GrowSingle" component={ThumbGrowSingle} durationInFrames={1} fps={30} width={1280} height={720} />
      </Folder>
      <Folder name="IQDoubling-Thumbnails">
        <Composition id="Thumb-IQSplit" component={ThumbIQSplit} durationInFrames={1} fps={30} width={1280} height={720} />
        <Composition id="Thumb-IQSingle" component={ThumbIQSingle} durationInFrames={1} fps={30} width={1280} height={720} />
      </Folder>
      <Folder name="Channel-Art">
        <Composition id="Channel-Avatar" component={ChannelAvatar} durationInFrames={1} fps={30} width={800} height={800} />
        <Composition id="Channel-Banner" component={ChannelBanner} durationInFrames={1} fps={30} width={2560} height={1440} />
        <Composition id="Channel-Banner-Guides" component={ChannelBannerGuides} durationInFrames={1} fps={30} width={2560} height={1440} />
        <Composition id="Channel-Avatar-Neon" component={NeonChannelAvatar} durationInFrames={1} fps={30} width={800} height={800} />
        <Composition id="Channel-Banner-Neon" component={NeonChannelBanner} durationInFrames={1} fps={30} width={2560} height={1440} />
        <Composition id="Channel-Banner-Neon-Guides" component={NeonChannelBannerGuides} durationInFrames={1} fps={30} width={2560} height={1440} />
      </Folder>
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
