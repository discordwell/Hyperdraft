// What a fight waits for before the page gives way to it, and what is fetched ahead so that it need not: behind the title,
// once the city is here (skin/site.tsx), comes the first minute (`firstMinute`), and beside it what is still before her of
// the story. Until these are here nothing of a later minute is fetched: not the wiki, not the track, no other picture.

import { useEffect } from "react";
import { sparing } from "../../../packages/shell/src/art/ahead.ts";
import { hasCome } from "../../../packages/shell/src/art/coming.ts";
import { preloadArt } from "../../../packages/shell/src/art/resolve.ts";
import { later } from "../../../packages/shell/src/app/later.ts";
import type { GameClient } from "../../../packages/shell/src/game.ts";
import { FIGHTS } from "../content/keys.ts";
import type { BodyId } from "./bodies.ts";
import { bodiesAt, bodiesOf } from "./bodies.ts";
import { pageNeeds } from "./laid.tsx";
import { LESSON_FIGHTS, LESSON_FOES } from "./lesson.ts";
import { firstPictures, headsOf, lessonFirst, mayBegin, picturesOf, storyNow } from "./next.ts";
import type { Shape } from "./shape.tsx";
import { cityAfter, comesFirst, fightNeeds, wantBodies, wantBodiesSoon, wantSets } from "./skin/site.tsx";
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

const missing = (list: readonly (string | null)[]): readonly string[] => list.filter((url): url is string => url !== null && !hasCome(url));

// Her run begins some hundred ms after she asked for it, and its story with it; for so long the city waits to see.
cityAfter(async () => {
  for (let looks = 0; looks < 20 && mayBegin(); looks++) await new Promise((r) => setTimeout(r, 50));
  const looked = missing(storyNow());
  for (const url of looked) await preloadArt([url]);
  // The last of them beside the city: she comes to it before all of that is here.
  if (looked.length > 0) void story();
});

type Errand = { readonly name: string; readonly go: () => Promise<unknown> };
/**
 * The first minute as she stands now, nearest first: the map; the place of her first fight, her body, the kerb, those who
 * stand there with her and her cards; and the tutorial's place and bodies, which come before the fight's as long as
 * TUTORIAL is the lit button. The bodies are most of what a slow line brings in that minute, and whoever reads the story
 * and goes on at once shall meet them. The fight waits for them and not for the kerb, which is a fifth of one of them: it
 * comes before the others' or it is a row of holes.
 */
function firstMinute(): readonly Errand[] {
  const [now, then] = lessonFirst() ? [TUTORIAL, FIGHT] : [FIGHT, TUTORIAL], { map, kerb, cards } = firstPictures();
  const set = (id: SpotId): Errand => ({ name: `the place ${id}`, go: () => wantSets([id]) });
  const body = (id: BodyId): Errand => ({ name: `the body ${id}`, go: () => wantBodiesSoon([id]) });
  const drawn = (name: string, list: readonly (string | null)[]): readonly Errand[] => (sparing() ? [] : [{ name, go: () => preloadArt(missing(list)) }]);
  return [
    ...drawn("the map", map),
    ...now.spots.map(set),
    ...HERS.map(body),
    ...drawn("the kerb", kerb),
    ...now.bodies.map(body),
    ...drawn("her cards", cards),
    // A slow line has brought a first copy of her; the title stands her in the whole one.
    ...(sparing() ? [] : [...then.spots.map(set), ...then.bodies.map(body), { name: "all of her", go: () => wantBodies(HERS) }]),
  ];
}

/** Beside the bodies the story, picture by picture, for she may be past it before the next; one that does not come is left to the page that draws it. */
async function story(): Promise<void> {
  const asked = new Set<string>();
  for (;;) {
    const url = missing(firstPictures().story).find((u) => !asked.has(u));
    if (url === undefined || sparing()) return;
    asked.add(url);
    await preloadArt([url]);
  }
}

comesFirst(
  later(async () => {
    const gone = new Set<string>();
    let told: Promise<void> | null = null;
    // Asked anew before each: she may have pressed REGULAR since, and then nothing of the tutorial comes before her fight.
    for (let next = firstMinute()[0]; next !== undefined; next = firstMinute().find((e) => !gone.has(e.name))) {
      if (next.name.startsWith("the body")) told ??= story();
      gone.add(next.name);
      await next.go();
    }
    await told;
    return true;
  }),
);

/** While a run's last page is read, what the next one opens with comes: its first fights' sets and bodies, its map and her first cards. */
export function useNextRun(): void {
  useEffect(() => {
    void (async () => {
      await wantSets(FIGHT.spots);
      await wantBodiesSoon([...HERS, ...FIGHT.bodies]);
      if (!sparing()) await preloadArt(missing([...firstPictures().map, ...firstPictures().kerb, ...firstPictures().cards]));
    })();
  }, []);
}

/** The fight that was waited for last: it is waited for once, as it begins. */
let waited: string | null = null;
/** The fight whose cards were asked for last. */
let dealt: string | null = null;

/** The shell's `GameClient.needs`: a page comes with what draws it (laid.tsx), and a fight with its place and who is in it. Its cards are dealt a second after it comes: their pictures, the kerb's and the heads of who comes are asked for beside all that, and nothing waits for them. */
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
    if (!sparing()) void preloadArt(missing([...headsOf(foes), ...firstPictures().kerb, ...picturesOf(enc.hand)]));
  }
  return drawn === null ? parts : Promise.all([drawn, parts]);
};
