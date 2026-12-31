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
import { LONGEST_MS } from "../../../../packages/shell/src/app/whole.ts";
import { slowLine } from "../../../../packages/shell/src/art/line.ts";
import { ownStage, unavailable } from "../../../../packages/shell/src/cinema/available.ts";
import { laterPicture, laterTheatre } from "../../../../packages/shell/src/cinema/later.tsx";
import type { StageProps } from "../../../../packages/shell/src/game.ts";
import type { BodyId } from "../bodies.ts";
import { bodiesAt, bodiesOf } from "../bodies.ts";
import { hasBeenFree } from "../done.ts";
import type { SpotId } from "../spots.ts";
import { spotOfPlate } from "../spots.ts";

type City = typeof import("./city.ts");
const CITY = later(() => import("./city.ts"));

const SETS = new Map<SpotId | null, Later<unknown>>();
/** A spot's set, as a part that comes; of a fight in no spot of its own (null), the pictures of its people. */
function setOf(id: SpotId | null): Later<unknown> {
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

/**
 * The same for the fight that is next: on a slow line the first copies of those that are not on their way yet, which are here in half the time.
 * The next is asked for as the last has come over the line and not once it is unpacked, or the line stands still meanwhile and for a way there
 * and back. `free`: called then, as the line is free of the last of these.
 */
export async function wantBodiesSoon(ids: readonly BodyId[], free: () => void = () => {}): Promise<void> {
  if (!(await CITY.want())) return;
  const { cameOver } = CITY.now().it!, reads: Promise<unknown>[] = [];
  if (slowLine()) for (const id of ids) if (!FIRST.has(id) && !begun.has(id)) FIRST.set(id, bodyPart((city) => city.fetchFirstCopy(id)));
  for (const id of new Set(ids)) {
    const read = soonest(id).want();
    reads.push(read);
    await cameOver(id, read);
  }
  free();
  await Promise.all(reads);
  tell();
}

/** What comes behind the city before anything else does (first.ts), and whether the page may draw the fight already. */
let first: Later<unknown> | null = null, mayStand: () => boolean = () => true;
export const comesFirst = (part: Later<unknown>, stands: () => boolean): void => void ([first, mayStand] = [part, stands]);
/** Whether these spots' sets and these bodies are here, or will not come. */
export const allCame = (spots: readonly SpotId[], bodies: readonly BodyId[]): boolean => spots.every((id) => settled(setOf(id))) && allHere(bodies);

/** Whether nobody waits for these bodies any more: they are here or will not come, or this page draws none. */
export const bodiesCame = (bodies: readonly BodyId[]): boolean => !ownStage() || CITY.now().lost || allHere(bodies);

const COMING: Now<never> = { it: null, lost: false };
const settled = (part: Later<unknown>): boolean => part.now().it !== null || part.now().lost;

/**
 * How long a fight's place waits for the bodies in it, ms, from the press on: just less than the page before it stands (the shell's app/whole.ts). A slow
 * line brings a body in ten seconds and more: by then the fight opens, and whoever's body is not here comes into it as it comes (skin/theatre.tsx `makeCast`).
 */
const BODIES_MS = LONGEST_MS - 100;
/** Done once these bodies are here, and `BODIES_MS` after it is asked for at the latest. One after another, hers first: side by side on a slow line, none would be here before the last is. */
const soonHere = async (all: readonly BodyId[]): Promise<true> => {
  await Promise.race([wantBodiesSoon(all), new Promise((r) => setTimeout(r, BODIES_MS))]);
  return true;
};
/** The bodies in a fight: hers, those of whoever is met at the spot and of whoever stands there now (`standing`), for one may have come in from elsewhere. */
const bodiesThere = (id: SpotId | null, standing: readonly BodyId[]): readonly BodyId[] => [...new Set([...(id === null ? bodiesOf(["player"]) : bodiesAt(id)), ...standing])];

const allHere = (bodies: readonly BodyId[]): boolean => bodies.every((b) => settled(soonest(b)));

/** One part for a spot and who is there. */
const oneOf = (all: Map<string, Later<unknown>>, id: SpotId | null, bodies: readonly BodyId[], make: () => Later<unknown>): Later<unknown> => {
  const under = `${id} ${bodies.join(" ")}`, part = all.get(under) ?? make();
  all.set(under, part);
  return part;
};
const PLACES = new Map<string, Later<unknown>>(), BARS = new Map<string, Later<unknown>>();
/**
 * What the fight that begins at a spot is drawn with: its set, where the spot has one, and the bodies in it. The map has fetched
 * them all as a rule; a run gone on with has seen no map. Null: nothing.
 */
function placeOf(id: SpotId | null, bodies: readonly BodyId[]): Later<unknown> | null {
  const set = setOf(id);
  if (settled(set) && allHere(bodies)) return set;
  return oneOf(PLACES, id, bodies, () =>
    later(async () => {
      const here = soonHere(bodies);
      if (!(await set.want())) throw new Error("its set did not come");
      return here;
    }, []),
  );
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
  now: () => ((standing === null || settled(standing)) && (CITY.now().it === null || mayStand()) ? CITY.now() : COMING),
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
  // Who is in it is waited for behind the city too: else what comes after them, her cards and the kerb, has the line before them.
  if (!settled(CITY)) return STAGE.want().then(() => fightNeeds(spot, foes));
  if (CITY.now().it === null) return null;
  const id = ownSet(spot), bodies = bodiesThere(id, bodiesOf(foes)), place = placeOf(id, bodies);
  // The stage may have stood under the story for longer than it waits by itself: the page that is pressed away waits its own time.
  const bar = allHere(bodies) ? null : oneOf(BARS, id, bodies, () => later(() => soonHere(bodies), []));
  const waits = [place, bar].filter((part) => part !== null && !settled(part));
  return waits.length === 0 ? null : Promise.all(waits.map((part) => part!.want()));
}

const NEVER: Later<City> = { now: () => COMING, want: () => Promise.resolve(false), subscribe: () => () => {} };

const Here = laterTheatre(STAGE, (m) => m.Theatre);
const Coming = laterTheatre(NEVER, (m) => m.Theatre);

function Standing(props: StageProps) {
  const { backdrop, figures } = props.scene, began = useRef<{ readonly at: string; readonly place: Later<unknown> | null } | null>(null);
  // What is waited for is settled as a fight begins: whoever comes in later stands as he can until his body is here, and nobody goes while he comes.
  if (began.current?.at !== backdrop) {
    const id = ownSet(spotOfPlate(backdrop));
    began.current = { at: backdrop, place: placeOf(id, bodiesThere(id, bodiesOf(figures.map((f) => f.art)))) };
  }
  const { place } = began.current;
  useLater(place ?? NEVER);
  // The page is told before it is drawn, and says the fight is loading where the set is not here (the shell's App.tsx).
  useLayoutEffect(() => standIn(place), [place]);
  return place === null || settled(place) ? <Here {...props} /> : <Coming {...props} />;
}

export const Theatre = Object.assign(Standing, { part: STAGE, ahead: Here.ahead! });

/** The title's picture: the city, and her as she is painted in the fights, which comes next behind it (first.ts). Until both are here, and where her pictures will not come, the still of her stands. */
const HER = bodyPart((city) => city.fetchHer(hasBeenFree()));
export const wantHer = (): Promise<boolean> => HER.want();
const TITLE: Later<City> = {
  now: () => (HER.now().it === null ? COMING : CITY.now()),
  want: () => CITY.want(),
  subscribe: (t) => {
    const off = [CITY.subscribe(t), HER.subscribe(t)];
    return () => off.forEach((stop) => stop());
  },
};
export const CoverPicture = laterPicture(TITLE, (m) => m.CoverPicture);
