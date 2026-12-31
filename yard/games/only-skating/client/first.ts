// What a fight waits for before the page gives way to it, and what is fetched ahead so that it need not: behind the title,
// once the city is here (skin/site.tsx), comes the first minute (`firstMinute`), and beside it what is still before her of
// the story. Until these are here nothing of a later minute is fetched: not the wiki, not the track, no other picture.

import { useEffect } from "react";
import { sparing } from "../../../packages/shell/src/art/ahead.ts";
import { hasCome } from "../../../packages/shell/src/art/coming.ts";
import { slowLine } from "../../../packages/shell/src/art/line.ts";
import { preloadArt } from "../../../packages/shell/src/art/resolve.ts";
import { later } from "../../../packages/shell/src/app/later.ts";
import type { GameClient } from "../../../packages/shell/src/game.ts";
import { FIGHTS } from "../content/keys.ts";
import { bodiesAt, bodiesOf } from "./bodies.ts";
import { pageNeeds } from "./laid.tsx";
import { LESSON_FIGHTS, LESSON_FOES } from "./lesson.ts";
import { lessonFirst, told } from "./newcomer.ts";
import { drawnWith, firstPictures, headsOf, picturesOf } from "./next.ts";
import type { Model, Shape } from "./shape.tsx";
import { allCame, bodiesCame, comesFirst, fightNeeds, wantBodies, wantBodiesSoon, wantHer, wantSets } from "./skin/site.tsx";
import type { SpotId } from "./spots.ts";
import { overNeeds } from "./over.tsx";
import { SPOT_IDS, spotOfFight } from "./spots.ts";
import { caseAt } from "./stop-figure.tsx";
import { stoodFor } from "./standing.ts";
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
const FIGHT = { name: "the fight", spots: FIRST_SPOTS, bodies: FIRST_SPOTS.flatMap(bodiesAt) } as const;
const TUTORIAL = { name: "the tutorial", spots: spotsOf(LESSON_FIGHTS), bodies: bodiesOf(LESSON_FOES) } as const;

const missing = (list: readonly (string | null)[]): readonly string[] => list.filter((url): url is string => url !== null && !hasCome(url));
/** Fetches those of these pictures that are not here, for a page further on: the one she goes to now does not wait for them. */
const ahead = async (list: readonly (string | null)[]): Promise<void> => void (sparing() || (await preloadArt(missing(list), false)));

/** Whether what a new player waits for herself is here, every picture of the story still before her and her body: her track has the line after them (tune.ts). */
export const waitedForHere = (): boolean => missing(firstPictures().story).length === 0 && bodiesCame(HERS);
/** Whoever she meets first as she stands now: she may have pressed REGULAR while her own body came. */
const foesNext = (): void => void wantBodiesSoon((lessonFirst() ? TUTORIAL : FIGHT).bodies);

type Errand = { readonly name: string; readonly go: () => Promise<unknown> };
/**
 * The first minute as she stands now, in errands, nearest first: the map; the place of her first fight with her body and the
 * kerb; those who stand there with her; her cards; and the tutorial's place and bodies, which come before the fight's as
 * long as TUTORIAL is the lit button. The bodies are most of what a slow line brings in that minute, and whoever reads the
 * story and goes on at once shall meet them. The fight waits for them and not for the kerb, which is a fifth of one of them:
 * it comes before the others' or it is a row of holes. Her cards are dealt two seconds after the fight has come, so they
 * wait for the bodies.
 */
function firstMinute(): readonly Errand[] {
  const { map, kerb, cards } = firstPictures();
  const errandsOf = (of: typeof FIGHT | typeof TUTORIAL): readonly Errand[] => [
    { name: `the place of ${of.name}`, go: () => Promise.all([ahead(kerb), wantHer(), wantBodiesSoon(HERS, foesNext), wantSets(of.spots)]) },
    { name: `who is in ${of.name}`, go: () => wantBodiesSoon(of.bodies).then(() => ahead(of === FIGHT ? cards : [])) },
  ];
  const [now, then] = lessonFirst() ? [TUTORIAL, FIGHT] : [FIGHT, TUTORIAL];
  // In a run on a slow line what comes after its first fight has the line: she has a first copy of herself, and whoever goes to the tutorial after all waits for it there.
  const inRun = slowLine() && told()?.getSnapshot().shell.screen === "game" && told()?.inTutorial() === null;
  return [
    { name: "the map", go: () => ahead(map) },
    ...errandsOf(now),
    // A slow line has brought a first copy of her; the title stands her in the whole one.
    ...(sparing() || inRun ? [] : [...errandsOf(then), { name: "all of her", go: () => wantBodies(HERS) }]),
  ];
}

/** Beside the bodies the story, picture by picture, for she may be past it before the next; one that does not come is left to the page that draws it. */
async function story(): Promise<void> {
  const asked = new Set<string>();
  for (;;) {
    const url = missing(firstPictures().story).find((u) => !asked.has(u));
    if (url === undefined || sparing()) return;
    asked.add(url);
    await ahead([url]);
  }
}

comesFirst(
  later(async () => {
    const gone = new Set<string>();
    let beside: Promise<void> | null = null;
    // Asked anew before each: she may have pressed REGULAR since, and then nothing of the tutorial comes before her fight.
    for (let next = firstMinute()[0]; next !== undefined; next = firstMinute().find((e) => !gone.has(e.name))) {
      if (next.name !== "the map") beside ??= story();
      gone.add(next.name);
      await next.go();
    }
    await beside;
    return true;
  }),
  // Under the story the fight is not drawn before the bodies are here: its page would ask for its cards' pictures at once, beside them on a slow line.
  () => {
    if (!slowLine()) return true;
    const shell = told()?.getSnapshot().shell;
    return shell?.screen !== "game" || !shell.intro || allCame(FIGHT.spots, [...HERS, ...FIGHT.bodies]);
  },
);

/** While a run's last page is read, what the next one opens with comes: its first fights' sets and bodies, its map and her first cards. */
export function useNextRun(): void {
  useEffect(() => {
    void (async () => {
      await wantSets(FIGHT.spots);
      await wantBodiesSoon([...HERS, ...FIGHT.bodies]);
      const { map, kerb, cards } = firstPictures();
      await ahead([...map, ...kerb, ...cards]);
      // The title he goes back to stands her in the whole copy.
      await wantBodies(HERS);
    })();
  }, []);
}

/** The fight that was waited for last: it is waited for once, as it begins. */
let waited: string | null = null;
/** The shell's `GameClient.needs`: a page comes with what draws it (laid.tsx), a picture of the story with its painting (over.tsx), a page between two fights with what it is drawn with (next.ts `drawnWith`), and a fight with its place and who is in it. Its cards are dealt once it has come, so the page shows none of their pictures yet: they are named here, with the kerb's and the heads of who comes, and have the line behind the bodies. */
export const needs: NonNullable<GameClient<Shape>["needs"]> = (page, obs) => {
  const script = pageNeeds(page), model = page.startsWith("over:") ? (told()?.getSnapshot().model as Model | undefined) : undefined;
  if (model !== undefined) return overNeeds(page, model);
  if (obs === null) return script;
  const enc = page.split(":")[0] === "fight" ? encounterOf(obs) : null;
  if (enc === null) return stoodFor(obs) ? script : [script, ...drawnWith(page, obs)];
  const place = placeIn(enc, obs.run.act);
  const fight = `${obs.run.act}:${obs.run.map?.at ?? ""}:${enc.case.id}`;
  const parts = waited === fight ? null : fightNeeds(SPOT_IDS.find((id) => id === place) ?? null, enc.enemies.map((e) => e.enemy as string));
  if (parts === null) waited = fight;
  const foes = [enc.enemies, ...(caseAt({ case: String(enc.case.id) })?.waves ?? []).map((w) => w.enemies)].flat().map((e) => String(e.enemy));
  const pictures = [...firstPictures().kerb, ...headsOf(foes), ...picturesOf(enc.hand)];
  return parts === null ? [script, ...pictures] : [script, parts.then(() => preloadArt(missing(pictures)))];
};
