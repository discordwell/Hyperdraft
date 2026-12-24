// What a fight waits for before the page gives way to it, and what is fetched ahead so that it need not: behind the title,
// once the city is here (skin/site.tsx), come the map where her run opens on it, the sets of the fights a run opens with,
// what is still before her of the story, the kerb and her first cards, her body and those of who stands in those fights
// and in the lesson, the small before the large. Until these are here nothing of a later minute is fetched:
// not the wiki, not the track, no other picture.

import { sparing } from "../../../packages/shell/src/art/ahead.ts";
import { hasCome } from "../../../packages/shell/src/art/coming.ts";
import { preloadArt } from "../../../packages/shell/src/art/resolve.ts";
import { later } from "../../../packages/shell/src/app/later.ts";
import type { GameClient } from "../../../packages/shell/src/game.ts";
import { FIGHTS } from "../content/keys.ts";
import { bodiesAt, bodiesOf } from "./bodies.ts";
import { pageNeeds } from "./laid.tsx";
import { LESSON_FOES } from "./lesson.ts";
import { firstPictures, headsOf, picturesOf } from "./next.ts";
import type { Shape } from "./shape.tsx";
import { comesFirst, fightNeeds, wantBodies, wantSets } from "./skin/site.tsx";
import type { SpotId } from "./spots.ts";
import { SPOT_IDS, spotOfFight } from "./spots.ts";
import { caseAt } from "./stop-figure.tsx";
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

/**
 * The first minute, nearest first: the story, picture by picture, for she may be past it before the next (one that does not
 * come is left to the page that draws it); then the kerb and her cards; then the bodies, each as large as all of that: hers, whom
 * the title has as a picture until then, and those she meets, who may still come while the story lies over their fight
 * (skin/site.tsx `useBuiltWith`). A fight they are not here for stands in the figures drawn in code.
 */
comesFirst(
  later(async () => {
    const asked = new Set<string>();
    const left = (list: readonly (string | null)[]): readonly string[] => list.filter((url): url is string => url !== null && !hasCome(url) && !asked.has(url));
    if (!sparing()) await preloadArt(left(firstPictures().map));
    await wantSets(FIRST_SPOTS);
    if (sparing()) {
      await wantBodies([...bodiesOf(["player"]), ...FIRST_SPOTS.flatMap(bodiesAt)]);
      return true;
    }
    for (let url = left(firstPictures().story)[0]; url !== undefined; url = left(firstPictures().story)[0]) {
      asked.add(url);
      await preloadArt([url]);
    }
    await preloadArt(left(firstPictures().fight));
    await wantBodies([...bodiesOf(["player"]), ...FIRST_SPOTS.flatMap(bodiesAt)]);
    // The lesson lies over that fight, or is asked for at the title, and stands others there.
    await wantBodies(bodiesOf(LESSON_FOES));
    return true;
  }),
);

/** The fight that was waited for last: it is waited for once, as it begins. */
let waited: string | null = null;

/** The shell's `GameClient.needs`: a page comes with what draws it (laid.tsx), and a fight with its place and who is in it. Its cards are dealt a second later, so their pictures and the heads of who comes are asked for as it comes, and nothing waits for them. */
export const needs: NonNullable<GameClient<Shape>["needs"]> = (page, obs) => {
  const drawn = pageNeeds(page);
  const enc = page.split(":")[0] === "fight" ? encounterOf(obs) : null;
  if (obs === null || enc === null) return drawn;
  const place = placeIn(enc, obs.run.act);
  const fight = `${obs.run.act}:${obs.run.map?.at ?? ""}:${enc.case.id}`;
  const parts = waited === fight ? null : fightNeeds(SPOT_IDS.find((id) => id === place) ?? null, enc.enemies.map((e) => e.enemy as string));
  if (parts === null) {
    waited = fight;
    const foes = [enc.enemies, ...(caseAt({ case: String(enc.case.id) })?.waves ?? []).map((w) => w.enemies)].flat().map((e) => String(e.enemy));
    if (!sparing()) void preloadArt([...headsOf(foes), ...picturesOf(enc.hand)].filter((url) => !hasCome(url)));
  }
  return drawn === null ? parts : Promise.all([drawn, parts]);
};
