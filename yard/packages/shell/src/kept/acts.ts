// What a state of a run shows, for the runs kept: the game's own word for it, or read off the chassis's observation, whatever a
// game adds to it. And the maps of the acts a run has behind it, which its save keeps as it goes (session/past.ts `RunKept`): a run
// begun on an older build than it ended on can't be stepped again, and its last state has the map of the last act alone.

import type { GameClient, GameShape, ObsOf } from "../game.ts";
import type { MapFacts } from "../page.ts";
import { chassisOf } from "../ui/sort.ts";
import type { CardLook, RelicLook, RunLook } from "./look.ts";
import type { ActTold } from "./story.ts";

/** The parts of the chassis's observation that are read here. */
type CardSeen = CardLook & { readonly uid: number; readonly upgraded?: boolean };
type RunSeen = { readonly act: number; readonly day: number; readonly hp: number; readonly maxHp: number; readonly gold: number; readonly deck: readonly CardSeen[]; readonly relics: readonly RelicLook[]; readonly map?: MapFacts };
type Shelf<T> = readonly (T & { readonly sold?: boolean })[];
type ScreenSeen = {
  readonly view: string;
  readonly turn?: number;
  readonly enemies?: readonly { readonly enemy: string; readonly name: string; readonly uid?: number }[];
  readonly choice?: { readonly options: readonly unknown[] };
  readonly cards?: Shelf<{ readonly card: CardSeen }>;
  readonly secondShelf?: Shelf<{ readonly card: CardSeen }>;
  readonly relics?: Shelf<RelicLook>;
};

const isObj = (x: unknown): x is Readonly<Record<string, unknown>> => typeof x === "object" && x !== null && !Array.isArray(x);

const isCard = (x: unknown): x is CardSeen => isObj(x) && typeof x["card"] === "string" && typeof x["name"] === "string";
const isRelic = (x: unknown): x is RelicLook => isObj(x) && typeof x["relic"] === "string" && typeof x["name"] === "string";
const unsold = <T,>(shelf: Shelf<T> | undefined): readonly T[] => (shelf ?? []).filter((x) => x.sold !== true);

/** What a page of the chassis's lays out to take: a reward's cards and relics, a shop's shelf without what is sold. */
function laidOut(screen: ScreenSeen): Pick<RunLook, "offers"> {
  if (screen.view === "fence") return { offers: { shop: true, cards: [...unsold(screen.cards), ...unsold(screen.secondShelf)].map((c) => c.card), relics: unsold(screen.relics) } };
  if (screen.view !== "reward" || screen.choice === undefined) return {};
  const inner = screen.choice.options.map((o) => (isObj(o) && isCard(o["card"]) ? o["card"] : o));
  return { offers: { shop: false, cards: inner.filter(isCard), relics: inner.filter(isRelic) } };
}

/** What a state of the run shows, as the game says it or as the chassis's observation inside the game's has it; null for a game with neither. */
export function lookOf<G extends GameShape>(game: Pick<GameClient<G>, "sort" | "kept">, obs: ObsOf<G>): RunLook | null {
  if (game.kept?.look !== undefined) return game.kept.look(obs);
  const o: unknown = chassisOf(game, obs);
  for (const x of [o, ...(isObj(o) ? [o["inner"], o["core"], o["pack"]] : [])]) {
    if (!isObj(x) || !isObj(x["run"]) || !isObj(x["screen"]) || typeof x["screen"]["view"] !== "string") continue;
    if (!Array.isArray(x["run"]["deck"]) || !Array.isArray(x["run"]["relics"]) || typeof x["run"]["hp"] !== "number" || typeof x["run"]["gold"] !== "number") continue;
    const { act, day, hp, maxHp: most, gold, deck, relics, map } = x["run"] as unknown as RunSeen, screen = x["screen"] as unknown as ScreenSeen;
    const { turn, enemies } = screen, fight = turn === undefined && enemies === undefined ? {} : { fight: { turn: turn ?? 1, foes: (enemies ?? []).map((e) => ({ foe: e.enemy, name: e.name, ...(e.uid === undefined ? {} : { uid: e.uid }) })) } };
    return { act, day, hp, most, gold, deck, relics, ...(map === undefined ? {} : { map }), ...fight, ...laidOut(screen) };
  }
  return null;
}

/** The map without what only a player who still goes over it needs: what each stop pays, and where he may go. */
export const mapKept = (map: MapFacts): MapFacts => ({
  ...map,
  stops: map.stops.map(({ id, kind, row, col, been, name, lifted }) => ({ id, kind, ...(row === undefined ? {} : { row }), ...(col === undefined ? {} : { col }), ...(been === undefined ? {} : { been }), ...(name === undefined ? {} : { name }), ...(lifted === undefined ? {} : { lifted }) })),
  next: [],
});

/**
 * The acts behind a run that went from `was` to `now`: with the one it left, as it left it, where another has begun.
 * Regression (played by hand, 2026-12-28): a run won over several builds was kept with its last act alone.
 */
export function actsBehind<G extends GameShape>(game: Pick<GameClient<G>, "sort" | "kept">, acts: readonly ActTold[] | undefined, was: ObsOf<G>, now: ObsOf<G>): readonly ActTold[] | undefined {
  const left = lookOf(game, was), on = lookOf(game, now);
  return left?.map === undefined || on === null || on.act === left.act ? acts : [...(acts ?? []).filter((a) => a.act !== left.act), { act: left.act, map: mapKept(left.map) }];
}
