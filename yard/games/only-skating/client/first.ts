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
import { DAEMONS } from "../mechanics/debt/daemons.ts";
import { FIGHTS, looksLike } from "../content/keys.ts";
import { pageNeeds } from "./laid.tsx";
import { LESSON_FIGHTS, LESSON_FOES } from "./lesson.ts";
import { lessonFirst, told } from "./newcomer.ts";
import { drawnWith, firstPictures, headsOf, picturesOf } from "./next.ts";
import { game } from "../content/index.ts";
import type { Model, Shape } from "./shape.tsx";
import { ART, heroArt, pageObs } from "./shape.tsx";
import { comesFirst, fetchAhead, fightNeeds, herCame, setsCame, waitedLong, wantHer, wantPeople, wantSets } from "./skin/site.tsx";
import type { SpotId } from "./spots.ts";
import { overNeeds } from "./over.tsx";
import { SPOT_IDS, spotOfFight } from "./spots.ts";
import { caseAt } from "./stop-figure.tsx";
import { stoodFor } from "./standing.ts";
import { encounterOf, godsHeld, placeIn } from "./table.tsx";

const spotsOf = (fights: readonly string[]): readonly SpotId[] => [...new Set(fights.map(spotOfFight).filter((s) => s !== null))];

/** What is waited for of some fights: where each stands, and who stands there as it begins. */
type Waited = { readonly name: string; readonly at: readonly { readonly spot: SpotId; readonly people: readonly string[] }[] };
const CASES = game.content.cases as unknown as Readonly<Record<string, { readonly enemies: readonly (string | { readonly enemy: string })[] }>>;
const drawnAs = (foe: string): string => ART.foe(looksLike(foe));
const atFight = (key: string): Waited["at"] => {
  const spot = spotOfFight(key);
  return spot === null ? [] : [{ spot, people: (CASES[key.replaceAll("-", "_")]?.enemies ?? []).map((e) => drawnAs(typeof e === "string" ? e : e.enemy)) }];
};
/** Those a run may open on: a new player's very first, and the others. */
const FIRST = Object.entries(FIGHTS).filter(([, f]) => f.act === 1 && (f.first || f.newcomer === true)).sort(([, a], [, b]) => Number(b.newcomer === true) - Number(a.newcomer === true)).map(([key]) => key);
const FIGHT: Waited = { name: "the fight", at: FIRST.flatMap(atFight) };
const TUTORIAL: Waited = { name: "the tutorial", at: spotsOf(LESSON_FIGHTS).map((spot, i) => ({ spot, people: i === 0 ? LESSON_FOES.map(drawnAs) : [] })) };
/** The one a run that has begun does open on, while its story is told; null before. */
function begun(): (Waited & { /** The heads of her foes, and the hand she is dealt. */ readonly dealt: readonly (string | null)[] }) | null {
  const at = told()?.getSnapshot(), obs = at?.shell.screen === "game" && at.model != null ? pageObs(at.model as Model) : null, enc = obs === null ? null : encounterOf(obs);
  const spot = enc === null ? undefined : SPOT_IDS.find((id) => id === placeIn(enc, obs!.run.act));
  return enc === null || spot === undefined ? null : { name: "her fight", at: [{ spot, people: enc.enemies.map((e) => drawnAs(e.enemy as string)) }], dealt: [...headsOf([...new Set(enc.enemies.map((e) => String(e.enemy)))]), ...picturesOf(enc.hand)] };
}

const missing = (list: readonly (string | null)[]): readonly string[] => list.filter((url): url is string => url !== null && !hasCome(url));
/** Fetches those of these pictures that are not here, for a page further on: the one she goes to now does not wait for them. */
const ahead = async (list: readonly (string | null)[]): Promise<void> => void (sparing() || (await preloadArt(missing(list), false)));

/** Whether what a new player waits for herself is here, every picture of the story still before her and her own: her track has the line after them (tune.ts). */
export const waitedForHere = (): boolean => missing(firstPictures().story).length === 0 && herCame();

/** Whether the places her first fight may stand in are here as well. */
export const firstFightHere = (): boolean => setsCame((begun() ?? FIGHT).at.map((a) => a.spot));

type Errand = { readonly name: string; readonly go: () => Promise<unknown> };
/**
 * The first minute as she stands now, in errands, nearest first. On the title: the map, the kerb, and each first fight, its
 * place with her in it and those who stand there; the tutorial's before them as long as TUTORIAL is the lit button; and her
 * cards. Once a run has begun its own fight is before all of it. On a slow line she comes whole, for the title, after that.
 */
function firstMinute(): readonly Errand[] {
  const { map, kerb, cards } = firstPictures(), now = begun(), slow = slowLine();
  const errandsOf = (of: Waited): readonly Errand[] => of.at.map(({ spot, people }) => ({ name: `${of.name} at ${spot}`, go: () => wantSets([spot]).then(() => wantPeople(people)) }));
  const hers: Errand = { name: "her on the title", go: wantHer }, dealt: Errand = { name: "her cards", go: () => ahead(cards) }, print: Errand = { name: "the map", go: () => ahead(map) };
  const stone: Errand = { name: "the kerb", go: () => ahead(kerb) };
  if (now !== null && told()?.inTutorial() === null) return [...errandsOf(now), stone, { name: "her hand", go: () => ahead(now.dealt) }, dealt, print, ...(slow || sparing() ? [] : [hers])];
  const [first, then] = lessonFirst() ? [TUTORIAL, FIGHT] : [FIGHT, TUTORIAL];
  return [print, stone, ...(slow ? [] : [hers]), ...errandsOf(first), ...(first === FIGHT ? [dealt] : []), ...(sparing() ? [] : [...errandsOf(then), dealt]), ...(slow ? [hers] : [])];
}

/** Beside them the story, picture by picture, for she may be past it before the next; one that does not come is left to the page that draws it. */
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
      if (next.name !== "the map" && next.name !== "the kerb") beside ??= story();
      gone.add(next.name);
      await next.go();
    }
    await beside;
    return true;
  }),
  // Under the story the fight is not drawn before its pictures are here: its page would ask for its cards' pictures at once, beside them on a slow line.
  () => {
    if (!slowLine()) return true;
    const shell = told()?.getSnapshot().shell;
    return shell?.screen !== "game" || !shell.intro || firstFightHere();
  },
);

/** While a run's last page is read, what the next one opens with comes: its first fights' places and people, its map and her first cards. */
export function useNextRun(): void {
  useEffect(() => {
    void (async () => {
      await wantSets(FIGHT.at.map((a) => a.spot));
      const { map, kerb, cards } = firstPictures();
      await ahead([...map, ...kerb, ...cards]);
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
  const parts = waited === fight ? null : fightNeeds(SPOT_IDS.find((id) => id === place) ?? null, [heroArt(godsHeld(obs.gods)), ...enc.enemies.map((e) => ART.foe(looksLike(e.enemy as string)))]);
  if (parts === null) waited = fight;
  // Whoever comes for what she owes walks in when he likes.
  if (parts === null && obs.gods.owed.length > 0) fetchAhead([], obs.gods.owed.map((d) => drawnAs(DAEMONS[d.god].small)));
  const foes = [enc.enemies, ...(caseAt({ case: String(enc.case.id) })?.waves ?? []).map((w) => w.enemies)].flat().map((e) => String(e.enemy));
  const spot = SPOT_IDS.find((id) => id === place) ?? null, pictures = [...firstPictures().kerb, ...headsOf(foes), ...picturesOf(enc.hand)];
  // Her cards are dealt after the page has come: on a line that has kept her waiting so long it does not wait for them too.
  const beside = (): readonly (string | null)[] => (waitedLong(spot) ? [] : pictures);
  return parts === null ? [script, ...beside()] : [script, parts.then(() => preloadArt(missing(beside())))];
};
