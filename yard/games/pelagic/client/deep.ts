// All that a fight is drawn with, and every picture of the game: the page of the fight, its stage, the figures, the cards'
// and keepsakes' drawings, and three. One part of the script, fetched behind the title (later.tsx), whose words and
// controls need none of it (2026-12-22: the owner's line brings 60 to 90 KB a second).

import "./bed.ts";

export { WaterStage, huntLearned, huntReady } from "./board/stage.tsx";
export { Fight, fightKeys } from "./fight.tsx";
export { cardWindowsLeft, drawing } from "./flat.tsx";
export { Won } from "./reward.tsx";
export { picturesIn } from "../skin/alive.ts";
export { bank } from "../skin/shore.ts";
export { HER, HIGH, herAlive, slopeAlive, wideFor } from "../skin/slope.ts";
export { frame as storyFrame } from "../skin/story/frame.ts";
export { stopPictures } from "../skin/map/stops.ts";
export { hoopArt, stonesArt, stopAlive } from "../skin/stops/index.ts";
export { unknownAlive } from "../skin/unknowns/index.ts";
export { storyAlive } from "../skin/story/index.ts";
export { nextWater, sceneOf } from "./table.tsx";
