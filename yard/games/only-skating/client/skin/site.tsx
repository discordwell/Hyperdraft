// The painted stage (city.ts), as the page reads it: a part of the script of its own, fetched once the title has drawn (the
// shell's cinema/later.tsx). Until it is here the title has its picture and the still of her, and a fight says it is loading.
//
// The pictures of a fight are a part behind it: its place with everybody who fights there. The page fetches those of the
// first fights with the stage (first.ts) and of the fights the map offers (sets-ahead.ts), so they are here before the fight
// is; where they are not (a run gone on with, a slow line), the page before stays, then the page says that the fight is on
// its way, for `LONGEST` at the most from the press on: then it stands with whoever is here, and the others come up as their pictures do.

import { useCallback, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import type { Later, Now } from "../../../../packages/shell/src/app/later.ts";
import { behind, later } from "../../../../packages/shell/src/app/later.ts";
import { Moving } from "../../../../packages/shell/src/app/waiting.ts";
import { LONGEST_MS } from "../../../../packages/shell/src/app/whole.ts";
import { slowLine } from "../../../../packages/shell/src/art/line.ts";
import { ownStage, unavailable } from "../../../../packages/shell/src/cinema/available.ts";
import { laterPicture, laterTheatre } from "../../../../packages/shell/src/cinema/later.tsx";
import type { StageProps } from "../../../../packages/shell/src/game.ts";
import { StageBox, StageInPage } from "../../../../packages/shell/src/stage/Stage.tsx";
import { hasBeenFree } from "../done.ts";
import type { SpotId } from "../spots.ts";
import { spotOfPlate } from "../spots.ts";

type City = typeof import("./city.ts");
const CITY = later(() => import("./city.ts"));

const PARTS = new Map<string, Later<unknown>>();
/** What the stage fetches, as a part that comes behind it, each once by its name. */
function part(name: string, fetch: (city: City) => Promise<unknown>): Later<unknown> {
  const known = PARTS.get(name);
  if (known !== undefined) return known;
  const made = later<unknown>(async () => {
    if (!(await CITY.want())) throw new Error("the stage did not come");
    return fetch(CITY.now().it!);
  });
  PARTS.set(name, made);
  return made;
}
/** A spot's place and everybody who fights there; of the Last Park, which is no spot, with null. */
const setOf = (id: SpotId | null): Later<unknown> => part(`set ${id}`, (city) => city.fetchSet(id));
/** Those who stand in a fight, by their art keys: one may have come in from elsewhere, and she has on her what the gods made of her. */
const peopleOf = (keys: readonly string[]): Later<unknown> => part(`people ${[...new Set(keys)].sort().join(" ")}`, (city) => city.fetchPeople(keys));

/** Fetches the fights at these spots, and then these people, one after another, once nothing the page draws is on its way. */
export function fetchAhead(ids: readonly SpotId[], people: readonly string[] = []): void {
  if (!unavailable()) void behind([...ids.map(setOf), ...people.map((key) => peopleOf([key]))]);
}

/** The fights at these spots, one after another, each once the stage is here; whether they came or not. */
export async function wantSets(ids: readonly SpotId[]): Promise<void> {
  for (const id of ids) await setOf(id).want();
}

/** These people, by their art keys, the same way. */
export async function wantPeople(keys: readonly string[]): Promise<void> {
  if (keys.length > 0) await peopleOf(keys).want();
}

/** What comes behind the stage before anything else does (first.ts), and whether the page may draw the fight already. */
let first: Later<unknown> | null = null, mayStand: () => boolean = () => true;
export const comesFirst = (it: Later<unknown>, stands: () => boolean): void => void ([first, mayStand] = [it, stands]);

const COMING: Now<never> = { it: null, lost: false };
const settled = (it: Later<unknown>): boolean => it.now().it !== null || it.now().lost;
/** Whether these spots' fights are here, or will not come. */
export const setsCame = (spots: readonly SpotId[]): boolean => spots.every((id) => settled(setOf(id)));

/** What a fight at this spot is drawn with, these standing in it: only what is not here yet. */
function lacks(id: SpotId | null, keys: readonly string[]): readonly Later<unknown>[] {
  return [setOf(id), ...(CITY.now().it?.peopleHere(keys) === true ? [] : [peopleOf(keys)])].filter((it) => !settled(it));
}

/**
 * So long after the press a fight waits for its pictures, ms, and then it stands with whoever is here: a little less than the
 * page before it stands (the shell's app/whole.ts), so that no page with nothing on it comes between the two, for which that one
 * would stay five seconds more. Regression (130 KB a second, 2026-12-31): it waited for all of them, half a minute.
 */
const LONGEST = LONGEST_MS - 100;
/** When a fight at a spot was gone to, till it stands there; and that wait. */
const gone = new Map<SpotId | null, number>();
function waitFor(id: SpotId | null, keys: readonly string[]): readonly Later<unknown>[] {
  const waits = lacks(id, keys);
  // Gone to by a press on the page that stood before the script: nobody asked for it then, and that page stands five seconds more by the shell's own count.
  if (!gone.has(id) && slowLine()) return [];
  const from = gone.get(id) ?? performance.now(), left = from + LONGEST - performance.now();
  gone.set(id, from);
  if (waits.length === 0 || left <= 0) return [];
  // What will not come is known at once (`Standing`).
  return [later<unknown>(() => Promise.race([Promise.all(waits.map((w) => w.want())), new Promise((r) => setTimeout(r, left))]).then(() => true), [])];
}

/** Whether a fight at a spot has been waited for as long as one is: then nothing else holds it up either. */
export const waitedLong = (id: SpotId | null): boolean => performance.now() - (gone.get(id) ?? Infinity) >= LONGEST;

/** What the fight she stands in still lacks, while one does. */
let standing: readonly Later<unknown>[] = [];
const told = new Set<() => void>();
const tell = (): void => {
  for (const t of [...told]) t();
};
function standIn(parts: readonly Later<unknown>[]): void {
  if (parts.length === standing.length && parts.every((it, i) => it === standing[i])) return;
  standing = parts;
  for (const it of parts) void it.want().then(tell);
  tell();
}

/** What a fight is drawn with: the stage, and all it still lacks. */
const STAGE: Later<City> = {
  now: () => (standing.every(settled) && (CITY.now().it === null || mayStand()) ? CITY.now() : COMING),
  // Asked for in the same breath as the stage lands, so nothing of a later minute is fetched between the two.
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

/** What a fight at this spot is still waiting for, these standing in it (their art keys, hers among them), while it is on its way; null once it can stand there, or where it will not come. */
export function fightNeeds(spot: SpotId | null, keys: readonly string[]): Promise<unknown> | null {
  if (!ownStage()) return null;
  if (!gone.has(spot)) gone.set(spot, performance.now());
  // Who is in it is waited for behind the stage too: else what comes after them, her cards and the kerb, has the line before them.
  if (!settled(CITY)) return STAGE.want().then(() => fightNeeds(spot, keys));
  if (CITY.now().it === null) return null;
  const waits = waitFor(spot, keys);
  return waits.length === 0 ? null : Promise.all(waits.map((it) => it.want()));
}

const Here = laterTheatre(STAGE, (m) => m.Theatre);

/** Where a fight, or a run's last page, stands once its pictures are here: dark until then, and the page says that they are on their way. */
function Coming(props: StageProps) {
  return (
    <StageBox scene={props.scene} bleed={props.bleed}>
      <div data-stage="coming" style={{ position: "absolute", inset: 0, background: "var(--ground)", color: "var(--on-ground, var(--paper))" }}>
        {/* Where she will stand on a run's last page (stood.ts `STANDS`), clear of its words. */}
        <span style={{ position: "absolute", left: "28%", top: "50%", translate: "-50%" }}><Moving hot="var(--hot)" /></span>
      </div>
    </StageBox>
  );
}

function Standing(props: StageProps) {
  const { backdrop, figures } = props.scene, began = useRef<{ readonly at: string; readonly waits: readonly Later<unknown>[]; readonly all: readonly Later<unknown>[] } | null>(null);
  // What is waited for is settled as a fight begins: whoever comes in later is seen once his picture is here (cutouts/fight.ts), and nobody goes while he comes.
  if (began.current?.at !== backdrop) began.current = { at: backdrop, ...((id, keys) => ({ waits: waitFor(id, keys), all: lacks(id, keys) }))(spotOfPlate(backdrop), figures.map((f) => f.art)) };
  const { waits, all } = began.current;
  const subscribe = useCallback((t: () => void) => {
    const off = waits.map((it) => it.subscribe(t));
    return () => off.forEach((stop) => stop());
  }, [waits]);
  const here = useSyncExternalStore(subscribe, () => waits.every(settled), () => waits.every(settled));
  // The page is told before it is drawn, and says the fight is loading where something is not here (the shell's App.tsx).
  useLayoutEffect(() => standIn(waits), [waits]);
  useEffect(() => void (here && gone.delete(spotOfPlate(backdrop))), [here, backdrop]);
  if (!here) return <Coming {...props} />;
  // What will not come is drawn by the page itself, everybody in his place as he is cut out for the map.
  return all.some((it) => it.now().lost) ? <StageInPage {...props} /> : <Here {...props} />;
}

export const Theatre = Object.assign(Standing, { part: STAGE, ahead: Here.ahead! });

/** The title's picture: she as she is painted in the fights, which comes next behind the stage (first.ts). Until it is here, and where it will not come, the still of her stands. */
const HER = part("her", (city) => city.fetchHer(hasBeenFree()));
export const wantHer = (): Promise<boolean> => HER.want();
/** Whether nobody waits for her pictures any more: they are here or will not come, or this page draws none. */
export const herCame = (): boolean => !ownStage() || CITY.now().lost || settled(HER);
const TITLE: Later<City> = {
  now: () => (HER.now().it === null ? COMING : CITY.now()),
  want: () => CITY.want(),
  subscribe: (t) => {
    const off = [CITY.subscribe(t), HER.subscribe(t)];
    return () => off.forEach((stop) => stop());
  },
};
export const CoverPicture = laterPicture(TITLE, (m) => m.CoverPicture);

/** What a run's last page has her drawn by, fetched while the ending is read (over.tsx). */
export const wantLast = (her: string): void => void (unavailable() || Promise.all([setOf(null), peopleOf([her])].map((it) => it.want())));
