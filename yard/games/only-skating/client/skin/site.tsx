// The city in 3D (city.ts), as the page reads it: a part of the script of its own, fetched once the title has drawn (the
// shell's cinema/later.tsx). Until it is here the title has the city's plate and her own final, and a fight says it is
// loading.
//
// A spot's set (skin/spots/) is a smaller part behind it. The page fetches the sets of the first fights with the city
// (first.ts) and of the fights the map offers (sets-ahead.ts), so one is here before its fight is; where it is not (a run
// gone on with, a slow line), the page before stays until it is (`fightNeeds`), and a set that will not come leaves the
// fight in its act's own place.

import { useLayoutEffect } from "react";
import type { Later, Now } from "../../../../packages/shell/src/app/later.ts";
import { behind, later, useLater } from "../../../../packages/shell/src/app/later.ts";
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

const FIGURES = new Map<BodyId, Later<unknown>>();
/** A foe's body out of its file. Where it is not here as his fight begins, he stands as he is drawn in code. */
function bodyOf(id: BodyId): Later<unknown> {
  const known = FIGURES.get(id);
  if (known !== undefined) return known;
  const part = later<unknown>(async () => {
    if (!(await CITY.want())) throw new Error("the city did not come");
    return CITY.now().it!.fetchBody(id);
  });
  FIGURES.set(id, part);
  return part;
}

/** Fetches these bodies one after another, once nothing the page draws is on its way. */
export function fetchBodies(ids: readonly BodyId[]): void {
  if (ids.length > 0 && !unavailable()) void behind(ids.map(bodyOf));
}

/** The sets of these spots, one after another, each once the city is here; whether it came or not. */
export async function wantSets(ids: readonly SpotId[]): Promise<void> {
  for (const id of ids) await setOf(id).want();
}

/** The bodies of the foes met at these spots, the same way. */
export async function wantBodies(ids: readonly SpotId[]): Promise<void> {
  for (const id of new Set(ids.flatMap(bodiesAt))) await bodyOf(id).want();
}

/** What comes behind the city before anything else does (first.ts). */
let first: Later<unknown> | null = null;
export const comesFirst = (part: Later<unknown>): void => void (first = part);

const COMING: Now<never> = { it: null, lost: false };
const settled = (part: Later<unknown>): boolean => part.now().it !== null || part.now().lost;

/** How much longer than for its place a fight waits for its foes' bodies, ms. */
const BODIES_MS = 4000;
const PLACES = new Map<string, Later<unknown>>();
/**
 * What the fight at a spot waits for: its set. One whose set is not here as it begins (a run gone on with) says it is
 * loading in any case, so it waits there for its foes' bodies too, as no map was there to fetch them from; `standing`: those
 * of whoever stands there now, for one may have come in from elsewhere.
 */
function placeOf(id: SpotId, standing: readonly BodyId[]): Later<unknown> {
  const all = [...new Set([...bodiesAt(id), ...standing])], under = `${id} ${all.join(" ")}`, known = PLACES.get(under), set = setOf(id);
  if (known !== undefined) return known;
  if (settled(set)) return set;
  const place = later<unknown>(async () => {
    const bodies = Promise.all(all.map((b) => bodyOf(b).want()));
    if (!(await set.want())) throw new Error("its set did not come");
    await Promise.race([bodies, new Promise((r) => setTimeout(r, BODIES_MS))]);
    return set.now().it;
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

/** What a fight at this spot is still waiting for, these standing in it (their keys), while it is on its way; null once it can stand there, or where it will not come. */
export function fightNeeds(spot: SpotId | null, foes: readonly string[]): Promise<unknown> | null {
  if (!ownStage()) return null;
  if (!settled(CITY)) return STAGE.want();
  if (spot === null || CITY.now().it?.drawn(spot) !== true) return null;
  const place = placeOf(spot, bodiesOf(foes));
  return settled(place) ? null : place.want();
}

const NEVER: Later<City> = { now: () => COMING, want: () => Promise.resolve(false), subscribe: () => () => {} };

const Here = laterTheatre(STAGE, (m) => m.Theatre);
const Coming = laterTheatre(NEVER, (m) => m.Theatre);

function Standing(props: StageProps) {
  const spot = spotOfPlate(props.scene.backdrop);
  const set = spot === null || CITY.now().it?.drawn(spot) === false ? null : placeOf(spot, bodiesOf(props.scene.figures.map((f) => f.art)));
  useLater(set ?? NEVER);
  // The page is told before it is drawn, and says the fight is loading where the set is not here (the shell's App.tsx).
  useLayoutEffect(() => standIn(set), [set]);
  return set === null || settled(set) ? <Here {...props} /> : <Coming {...props} />;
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
