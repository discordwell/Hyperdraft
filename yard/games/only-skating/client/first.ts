// What a fight waits for before the page gives way to it, and what is fetched ahead so that it need not: behind the title,
// once the city is here (skin/site.tsx), come the map where her run opens on it, the sets of the fights a run opens with,
// her body and those of who stands in those fights beside what is still before her of the story, the kerb and her first
// cards, and the bodies of the tutorial, which come before the fights' where nobody has played yet: there TUTORIAL is the
// lit button. Until these are here nothing of a later minute is fetched:
// not the wiki, not the track, no other picture.

import { useEffect } from "react";
import { sparing } from "../../../packages/shell/src/art/ahead.ts";
import { hasCome } from "../../../packages/shell/src/art/coming.ts";
import { preloadArt } from "../../../packages/shell/src/art/resolve.ts";
import { later } from "../../../packages/shell/src/app/later.ts";
import type { GameClient } from "../../../packages/shell/src/game.ts";
import { FIGHTS } from "../content/keys.ts";
import { bodiesAt, bodiesOf } from "./bodies.ts";
import { pageNeeds } from "./laid.tsx";
import { LESSON_FIGHTS, LESSON_FOES } from "./lesson.ts";
import { firstPictures, headsOf, neverPlayed, picturesOf } from "./next.ts";
import type { Shape } from "./shape.tsx";
import { comesFirst, fightNeeds, wantBodies, wantBodiesSoon, wantSets } from "./skin/site.tsx";
import type { SpotId } from "./spots.ts";
import { SPOT_IDS, spotOfFight } from "./spots.ts";
import { caseAt } from "./stop-figure.tsx";
import { encounterOf, placeIn } from "./table.tsx";

const spotsOf = (fights: readonly string[]): readonly SpotId[] => [...new Set(fights.map(spotOfFight).filter((s) => s !== null))];

/** The spots a run's first fight may stand in, each once: a new player's very first, and the others it may open on. */
export const FIRST_SPOTS: readonly SpotId[] = spotsOf(
  Object.entries(FIGHTS)
    .filter(([, f]) => f.act === 1 && (f.first || f.newcomer === true))
    .map(([key]) => key),
);

const HERS = bodiesOf(["player"]);
/** What the first fights stand on and in, and what the tutorial does. */
const FIGHT = { spots: FIRST_SPOTS, bodies: FIRST_SPOTS.flatMap(bodiesAt) } as const;
const TUTORIAL = { spots: spotsOf(LESSON_FIGHTS), bodies: bodiesOf(LESSON_FOES) } as const;

/**
 * The first minute, nearest first: the bodies of her first fight, hers before the others', and beside them the story,
 * picture by picture, for she may be past it before the next (one that does not come is left to the page that draws it);
 * then the kerb and her cards, and the tutorial's bodies. The bodies are most of what a slow line brings in that minute,
 * and whoever reads the story and goes on at once shall meet them. Where nobody has played yet the tutorial's come first.
 */
comesFirst(
  later(async () => {
    const asked = new Set<string>();
    const left = (list: readonly (string | null)[]): readonly string[] => list.filter((url): url is string => url !== null && !hasCome(url) && !asked.has(url));
    const [now, then] = neverPlayed() ? [TUTORIAL, FIGHT] : [FIGHT, TUTORIAL];
    if (!sparing()) await preloadArt(left(firstPictures().map));
    await wantSets(now.spots);
    const bodies = wantBodiesSoon([...HERS, ...now.bodies]);
    if (!sparing()) {
      for (let url = left(firstPictures().story)[0]; url !== undefined; url = left(firstPictures().story)[0]) {
        asked.add(url);
        await preloadArt([url]);
      }
    }
    await bodies;
    if (sparing()) return true;
    await preloadArt(left(firstPictures().fight));
    await wantSets(then.spots);
    await wantBodiesSoon(then.bodies);
    // A slow line has brought a first copy of her; the title stands her in the whole one.
    await wantBodies(HERS);
    return true;
  }),
);

/** While a run's last page is read, what the next one opens with comes: its first fights' sets and bodies, its map and her first cards. */
export function useNextRun(): void {
  useEffect(() => {
    void (async () => {
      await wantSets(FIGHT.spots);
      await wantBodiesSoon([...HERS, ...FIGHT.bodies]);
      if (!sparing()) await preloadArt([...firstPictures().map, ...firstPictures().fight].filter((url): url is string => url !== null && !hasCome(url)));
    })();
  }, []);
}

/** The fight that was waited for last: it is waited for once, as it begins. */
let waited: string | null = null;
/** The fight whose cards were asked for last. */
let dealt: string | null = null;

/** The shell's `GameClient.needs`: a page comes with what draws it (laid.tsx), and a fight with its place and who is in it. Its cards are dealt a second after it comes: their pictures and the heads of who comes are asked for beside all that, and nothing waits for them. */
export const needs: NonNullable<GameClient<Shape>["needs"]> = (page, obs) => {
  const drawn = pageNeeds(page);
  const enc = page.split(":")[0] === "fight" ? encounterOf(obs) : null;
  if (obs === null || enc === null) return drawn;
  const place = placeIn(enc, obs.run.act);
  const fight = `${obs.run.act}:${obs.run.map?.at ?? ""}:${enc.case.id}`;
  const parts = waited === fight ? null : fightNeeds(SPOT_IDS.find((id) => id === place) ?? null, enc.enemies.map((e) => e.enemy as string));
  if (parts === null) waited = fight;
  if (dealt !== fight) {
    dealt = fight;
    const foes = [enc.enemies, ...(caseAt({ case: String(enc.case.id) })?.waves ?? []).map((w) => w.enemies)].flat().map((e) => String(e.enemy));
    if (!sparing()) void preloadArt([...headsOf(foes), ...picturesOf(enc.hand)].filter((url) => !hasCome(url)));
  }
  return drawn === null ? parts : Promise.all([drawn, parts]);
};
