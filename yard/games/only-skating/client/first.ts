// What a fight waits for before the page gives way to it, and what is fetched ahead so that it need not: behind the title,
// once the city is here (skin/site.tsx), come the sets of the fights a run opens with and the bodies of who stands there,
// what is still before her of the story, her first cards and who stands in the lesson, in the order she sees them. Until these are here nothing of a
// later minute is fetched: not the wiki, not the track, no other picture.

import { sparing } from "../../../packages/shell/src/art/ahead.ts";
import { hasCome } from "../../../packages/shell/src/art/coming.ts";
import { preloadArt } from "../../../packages/shell/src/art/resolve.ts";
import { later } from "../../../packages/shell/src/app/later.ts";
import type { GameClient } from "../../../packages/shell/src/game.ts";
import { FIGHTS } from "../content/keys.ts";
import { bodiesAt, bodiesOf } from "./bodies.ts";
import { LESSON_FOES } from "./lesson.ts";
import { firstPictures, picturesOf } from "./next.ts";
import type { Shape } from "./shape.tsx";
import { comesFirst, fightNeeds, wantBodies, wantSets } from "./skin/site.tsx";
import type { SpotId } from "./spots.ts";
import { SPOT_IDS, spotOfFight } from "./spots.ts";
import { encounterOf, placeIn } from "./table.tsx";

/** The spots a run's first fight may stand in, each once: a new player's very first, and the others it may open on. */
export const FIRST_SPOTS: readonly SpotId[] = [
  ...new Set(
    Object.entries(FIGHTS)
      .filter(([, f]) => f.act === 1 && (f.first || f.newcomer === true))
      .map(([key]) => spotOfFight(key))
      .filter((s) => s !== null),
  ),
];

/** The first minute, nearest first. The story comes picture by picture, for she may be past it before the next; one that does not come is left to the page that draws it. */
comesFirst(
  later(async () => {
    await wantSets(FIRST_SPOTS);
    await wantBodies(FIRST_SPOTS.flatMap(bodiesAt));
    if (sparing()) return true;
    const asked = new Set<string>();
    const left = (list: readonly (string | null)[]): readonly string[] => list.filter((url): url is string => url !== null && !hasCome(url) && !asked.has(url));
    for (let url = left(firstPictures().story)[0]; url !== undefined; url = left(firstPictures().story)[0]) {
      asked.add(url);
      await preloadArt([url]);
    }
    await preloadArt(left(firstPictures().cards));
    // The lesson lies over that fight, or is asked for at the title, and stands others there.
    await wantBodies(bodiesOf(LESSON_FOES));
    return true;
  }),
);

/** How long a fight that could stand there waits for its hand's pictures at most, in ms: five of them on a line of 75 KB a second. */
const PICTURES_AT_MOST = 1500;
/** The fight whose pictures were waited for last: they are waited for once. */
let waited: string | null = null;

/** The shell's `GameClient.needs`: a fight stands there whole or not yet, with its place, who is in it and the pictures in her hand. Every other page is here with the script. */
export const needs: NonNullable<GameClient<Shape>["needs"]> = (page, obs) => {
  const enc = page.split(":")[0] === "fight" ? encounterOf(obs) : null;
  if (obs === null || enc === null) return null;
  const place = placeIn(enc, obs.run.act);
  const parts = fightNeeds(SPOT_IDS.find((id) => id === place) ?? null, enc.enemies.map((e) => e.enemy as string));
  const fight = `${obs.run.act}:${obs.run.map?.at ?? ""}:${enc.case.id}`;
  const left = waited === fight || sparing() ? [] : picturesOf(enc.hand).filter((url) => !hasCome(url));
  const pictures = left.length === 0 ? null : preloadArt(left);
  if (parts !== null) return parts;
  waited = fight;
  return pictures === null ? null : Promise.race([pictures, new Promise((late) => setTimeout(late, PICTURES_AT_MOST))]);
};
