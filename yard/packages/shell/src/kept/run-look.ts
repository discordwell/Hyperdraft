// What a run holds and what lies there for it to take, read off a state of it: the game's own word for it (`GameClient.kept.look`), or
// the chassis's observation (packages/core `Observation`) by its shape alone, as session/stood.ts does, whatever a game adds to
// it. A kept run is told by it (tell.ts), and a thing on offer says by it which of the player's cards it works with (ui/WorksWith.tsx).
// Pure: no DOM, no store.

import type { GameClient, GameShape, ObsOf } from "../game.ts";
import type { MapFacts } from "../page.ts";
import { chassisOf } from "../ui/sort.ts";
import type { CardLook, RelicLook, RunLook } from "./look.ts";

/** The parts of the chassis's observation that are read here. */
export type CardSeen = CardLook & { readonly uid: number; readonly upgraded?: boolean };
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
  // Two cards offered as one (core's `partner`) lie there both. Regression (a player by hand, 2026-12-28): of the pair a run began with only the first was framed as taken.
  const inner = screen.choice.options.flatMap((o) => (!isObj(o) ? [] : isCard(o["card"]) ? [o["card"]] : isCard(o["partner"]) ? [o, o["partner"]] : [o]));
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

/** How often a card was made better. */
export const tierOf = (c: CardLook & { readonly upgraded?: boolean }): number => c.tier ?? (c.upgraded === true ? 1 : 0);

/** Every card a state shows anywhere, by its id and how often it was made better: a card on offer has its words there as the rules have them, whatever its face draws. */
export function cardsIn(obs: unknown): ReadonlyMap<string, CardLook> {
  const all = new Map<string, CardLook>();
  const walk = (x: unknown): void => {
    if (Array.isArray(x)) return x.forEach(walk);
    if (!isObj(x)) return;
    if (isCard(x) && typeof x.text === "string" && typeof x.type === "string") {
      const key = `${x.card}+${tierOf(x)}`;
      if (!all.has(key)) all.set(key, x);
    }
    for (const v of Object.values(x)) if (typeof v === "object" && v !== null) walk(v);
  };
  walk(obs);
  return all;
}
