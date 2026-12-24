// The city in 3D (city.ts), as the page reads it: a part of the script of its own, fetched once the title has drawn (the
// shell's cinema/later.tsx). Until it is here the title has the city's plate and her own final, and a fight says it is
// loading.
//
// A spot's set (skin/spots/) is a smaller part behind it. The page fetches the sets of the first fights with the city
// (first.ts) and of the fights the map offers (sets-ahead.ts), so one is here before its fight is; where it is not (a run
// gone on with, a slow line), the page before stays until it is (`fightNeeds`), and a set that will not come leaves the
// fight in its act's own place.

import { useLayoutEffect, useRef } from "react";
import type { Later, Now } from "../../../../packages/shell/src/app/later.ts";
import { behind, later, useLater } from "../../../../packages/shell/src/app/later.ts";
import { slowLine } from "../../../../packages/shell/src/art/line.ts";
import { ownStage, unavailable } from "../../../../packages/shell/src/cinema/available.ts";
import { laterPicture, laterTheatre } from "../../../../packages/shell/src/cinema/later.tsx";
import type { StageProps } from "../../../../packages/shell/src/game.ts";
import type { BodyId } from "../bodies.ts";
import { bodiesAt, bodiesOf } from "../bodies.ts";
import type { SpotId } from "../spots.ts";
import { spotOfPlate } from "../spots.ts";

type City = typeof import("./city.ts");
const CITY = later(() => import("./city.ts"));

const SETS = new Map<SpotId, Later<unknown>>();
/** A spot's set, as a part that comes. */
function setOf(id: SpotId): Later<unknown> {
  const known = SETS.get(id);
  if (known !== undefined) return known;
  const part = later<unknown>(async () => {
    if (!(await CITY.want())) throw new Error("the city did not come");
    return CITY.now().it!.fetchSet(id);
  });
  SETS.set(id, part);
  return part;
}

/** Fetches the sets of these spots one after another, once nothing the page draws is on its way. */
export function fetchSets(ids: readonly SpotId[]): void {
  if (ids.length > 0 && !unavailable()) void behind(ids.map(setOf));
}

const bodyPart = (fetch: (city: City) => Promise<unknown>): Later<unknown> =>
  later(async () => {
    if (!(await CITY.want())) throw new Error("the city did not come");
    return fetch(CITY.now().it!);
  });
const FIGURES = new Map<BodyId, Later<unknown>>();
/** Whose bodies are here or were on their way at least once. */
const begun = new Set<BodyId>();
/** A foe's body out of its file. Where it is not here as his fight begins, his outline stands there until it is (outline.ts). */
function bodyOf(id: BodyId): Later<unknown> {
  const known = FIGURES.get(id) ?? bodyPart((city) => (begun.add(id), city.fetchBody(id)));
  FIGURES.set(id, known);
  return known;
}
/** The first copies that were asked for (the shell's node/first-copy.ts). */
const FIRST = new Map<BodyId, Later<unknown>>();
/** What a fight waits for of a body: all of it, or the first copy where that was asked for and no more is here. */
const soonest = (id: BodyId): Later<unknown> => (bodyOf(id).now().it === null ? FIRST.get(id) : undefined) ?? bodyOf(id);

/** Fetches these bodies one after another, once nothing the page draws is on its way. */
export function fetchBodies(ids: readonly BodyId[]): void {
  if (ids.length > 0 && !unavailable()) void behind(ids.map(bodyOf));
}

/** The sets of these spots, one after another, each once the city is here; whether it came or not. */
export async function wantSets(ids: readonly SpotId[]): Promise<void> {
  for (const id of ids) await setOf(id).want();
}

/** These bodies, the same way. */
export async function wantBodies(ids: readonly BodyId[]): Promise<void> {
  for (const id of new Set(ids)) await bodyOf(id).want();
}

/** The same for the fight that is next: on a slow line the first copies of those that are not on their way yet, which are here in half the time. */
export async function wantBodiesSoon(ids: readonly BodyId[]): Promise<void> {
  if (!(await CITY.want())) return;
  if (slowLine()) for (const id of ids) if (!FIRST.has(id) && !begun.has(id)) FIRST.set(id, bodyPart((city) => city.fetchFirstCopy(id)));
  for (const id of new Set(ids)) await soonest(id).want();
}

/** What comes behind the city before anything else does (first.ts). */
let first: Later<unknown> | null = null;
export const comesFirst = (part: Later<unknown>): void => void (first = part);

const COMING: Now<never> = { it: null, lost: false };
const settled = (part: Later<unknown>): boolean => part.now().it !== null || part.now().lost;

/**
 * How long the page before a fight stands for what is in it, ms, from the press on: a slow line brings a body in ten seconds and more, and
 * nobody looks at a page that long. By then the fight opens, and whoever's body is not here comes into it as it comes (skin/theatre.tsx `makeCast`).
 */
const BODIES_MS = 6000;
const PLACES = new Map<string, Later<unknown>>();
/**
 * What the fight that begins at a spot waits for: its set, where the spot has one, and the bodies in it, hers, those of
 * whoever is met there and of whoever stands there now (`standing`), for one may have come in from elsewhere. The map has fetched
 * them all as a rule; a run gone on with has seen no map. Null: nothing.
 */
function placeOf(id: SpotId | null, standing: readonly BodyId[]): Later<unknown> | null {
  const all = [...new Set([...(id === null ? bodiesOf(["player"]) : bodiesAt(id)), ...standing])], under = `${id} ${all.join(" ")}`, known = PLACES.get(under), set = id === null ? null : setOf(id);
  if (known !== undefined) return known;
  if ((set === null || settled(set)) && all.every((b) => settled(soonest(b)))) return set;
  const place = later<unknown>(async () => {
    const opens = new Promise((r) => setTimeout(r, BODIES_MS));
    // One after another, hers first: side by side on a slow line, none would be here before the last is.
    const bodies = wantBodiesSoon(all);
    if (set !== null && !(await set.want())) throw new Error("its set did not come");
    await Promise.race([bodies, opens]);
    return true;
  }, []);
  PLACES.set(under, place);
  return place;
}

/** The set of the fight she stands in, while one does. */
let standing: Later<unknown> | null = null;
const told = new Set<() => void>();
const tell = (): void => {
  for (const t of [...told]) t();
};
function standIn(set: Later<unknown> | null): void {
  if (set === standing) return;
  standing = set;
  if (set !== null && !settled(set)) void set.want().then(tell);
  tell();
}

/** What a fight is drawn with: the city, and the set of the spot she stands in. */
const STAGE: Later<City> = {
  now: () => (standing === null || settled(standing) ? CITY.now() : COMING),
  // Asked for in the same breath as the city lands, so nothing of a later minute is fetched between the two.
  want: () =>
    CITY.want().then((came) => {
      if (came && first !== null && !settled(first)) void first.want();
      return came;
    }),
  subscribe: (t) => {
    told.add(t);
    const off = CITY.subscribe(t);
    return () => {
      told.delete(t);
      off();
    };
  },
};

/** The spot, where it has a set of its own, as far as is known. */
const ownSet = (spot: SpotId | null): SpotId | null => (spot === null || CITY.now().it?.drawn(spot) === false ? null : spot);

/** What a fight at this spot is still waiting for, these standing in it (their keys), while it is on its way; null once it can stand there, or where it will not come. */
export function fightNeeds(spot: SpotId | null, foes: readonly string[]): Promise<unknown> | null {
  if (!ownStage()) return null;
  if (!settled(CITY)) return STAGE.want();
  if (CITY.now().it === null) return null;
  const place = placeOf(ownSet(spot), bodiesOf(foes));
  return place === null || settled(place) ? null : place.want();
}

const NEVER: Later<City> = { now: () => COMING, want: () => Promise.resolve(false), subscribe: () => () => {} };

const Here = laterTheatre(STAGE, (m) => m.Theatre);
const Coming = laterTheatre(NEVER, (m) => m.Theatre);

function Standing(props: StageProps) {
  const { backdrop, figures } = props.scene, began = useRef<{ readonly at: string; readonly place: Later<unknown> | null } | null>(null);
  // What is waited for is settled as a fight begins: whoever comes in later stands as he can until his body is here, and nobody goes while he comes.
  if (began.current?.at !== backdrop) began.current = { at: backdrop, place: placeOf(ownSet(spotOfPlate(backdrop)), bodiesOf(figures.map((f) => f.art))) };
  const { place } = began.current;
  useLater(place ?? NEVER);
  // The page is told before it is drawn, and says the fight is loading where the set is not here (the shell's App.tsx).
  useLayoutEffect(() => standIn(place), [place]);
  return place === null || settled(place) ? <Here {...props} /> : <Coming {...props} />;
}

export const Theatre = Object.assign(Standing, { part: STAGE });

/** The title's picture: the city, and her in the body she has in the fights, which comes next behind it (first.ts). Until both are here, and where her body will not come, the still of her stands. */
const HER = bodyOf("scuff");
const TITLE: Later<City> = {
  now: () => (HER.now().it === null ? COMING : CITY.now()),
  want: () => CITY.want(),
  subscribe: (t) => {
    const off = [CITY.subscribe(t), HER.subscribe(t)];
    return () => off.forEach((stop) => stop());
  },
};
export const CoverPicture = laterPicture(TITLE, (m) => m.CoverPicture);
