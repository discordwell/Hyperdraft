// Players for a game with rules of its own (`"rules": "own"` in its game.json), which core's players cannot read. All they
// know of it is what the shell knows, its client's `Engine`: a run to begin, the actions on offer, a step, an end.
//
// One picks from whatever is offered. The other sees further where the pack has a `door` to its fight (`FightDoor`,
// packages/run/src/fight-door.ts: `forecast`, the fight if the turn ended now, and `value`, how good that is for the
// player). It takes the action after which the turn's end is worth most, so it wins fights and meets the later acts.

import { rand } from "../packages/sim/src/index.ts";
import type { ActionKey, Engine, GameShape, StateOf } from "../packages/shell/src/engine.ts";

export type E = Engine<GameShape>;
export type S = StateOf<GameShape>;
/** What picks the next keys of a run from a state. */
export type Pick = (s: S) => readonly ActionKey[];
/** The pack's door to its fight, as far as a player looks through it. */
export type Door = { forecast(fight: unknown): unknown; value(fight: unknown): number };

export const legalOf = (e: E, s: S): readonly ActionKey[] => e.legal(e.observe(s)).map((l) => l.key);

/** Any kind of action on offer, then any of that kind, the kinds read off the keys' first words. */
export function anyPick(e: E, seed: number): Pick {
  const r = rand(seed);
  return (s) => {
    const legal = legalOf(e, s);
    const kinds = [...new Set(legal.map((k) => k.split(":")[0]!))];
    if (kinds.length === 0) return [];
    const of = legal.filter((k) => k.split(":")[0] === kinds[r.below(kinds.length)]);
    return [of[r.below(of.length)] ?? legal[0]!];
  };
}

/** The door a pack's module gives (`game.content.door`), or null. */
export function doorOf(pack: unknown): Door | null {
  const door = (pack as { readonly content?: { readonly door?: Partial<Door> } } | null)?.content?.door;
  return typeof door?.forecast === "function" && typeof door.value === "function" ? (door as Door) : null;
}

/** The fight a state stands in, where nothing is asked before it goes on, or null. A run of a game's own may say its place in a word, with the fight beside it. */
export const fightOf = (s: S): unknown => {
  const { place, fight, asks } = s as { readonly place?: string | { readonly at?: string; readonly fight?: unknown }; readonly fight?: unknown; readonly asks?: readonly unknown[] };
  const at = typeof place === "string" ? { at: place, fight } : place;
  return at?.at === "fight" && (asks?.length ?? 0) === 0 ? (at.fight ?? null) : null;
};

type Offered = ReturnType<E["legal"]>;
/** The key that ends a turn, as a fight's acts name it (`FightAct.kind`), or the game's own. */
const endIn = (legal: Offered): ActionKey | undefined => legal.find((l) => ((a) => (a.fight ?? a).kind === "end")(l.action as { readonly kind?: string; readonly fight?: { readonly kind?: string } | null }))?.key;
/** The key that ends the turn from a state, where one is offered. */
export const endOf = (e: E, s: S): ActionKey | undefined => endIn(e.legal(e.observe(s)));

/** From what a page offers alone, with no state to look ahead in: the turn's end where there is one, else anything. */
export const lastPick = (seed: number): ((legal: Offered) => ActionKey | null) => {
  const r = rand(seed);
  return (legal) => endIn(legal) ?? legal[r.below(Math.max(1, legal.length))]?.key ?? null;
};

/** The most actions of a turn it tries, and the most it takes in one before it ends it. */
const TRIED = 24;
const TAKEN = 20;

/** Looks one action ahead in a fight, by the door; elsewhere it picks from what is offered. */
export function doorPick(e: E, door: Door, seed: number): Pick {
  const r = rand(seed);
  const any = anyPick(e, seed);
  let taken = 0;
  return (s) => {
    const fight = fightOf(s);
    if (fight === null) return any(s);
    const end = endOf(e, s);
    const rest = legalOf(e, s).filter((k) => k !== end);
    while (rest.length > TRIED) rest.splice(r.below(rest.length), 1);
    let best: { key: ActionKey | undefined; worth: number } = { key: end, worth: end === undefined ? -Infinity : door.value(door.forecast(fight)) };
    if (end === undefined || taken < TAKEN)
      for (const key of rest) {
        const next = e.step(s, key);
        if (!next.ok) return [key]; // offered and refused: taken, so that whoever plays the run finds it
        const now = fightOf(next.state);
        const worth = now !== null ? door.value(door.forecast(now)) : e.ended(next.log) === "lost" ? -Infinity : Infinity;
        if (worth > best.worth) best = { key, worth };
      }
    taken = best.key === end ? 0 : taken + 1;
    return best.key === undefined ? any(s) : [best.key];
  };
}

/** A short run that still meets each page: it wins its first fight as `ahead` plays, goes on, and ends every turn of the fights after it until one is lost. */
export function shortPick(e: E, ahead: Pick): Pick {
  let fighting = false;
  let won = false;
  return (s) => {
    const inFight = fightOf(s) !== null;
    if (fighting && !inFight) won = true;
    fighting = inFight;
    const end = inFight && won ? endOf(e, s) : undefined;
    return end === undefined ? ahead(s) : [end];
  };
}
