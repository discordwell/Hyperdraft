// The blow that fells a foe. The engine says the blow, the health it took and the fall one after another, and the replay
// gives each its time, so a foe with nothing left stood for half a second before it went (filmed 2026-12-23). What is
// seen and heard of a fall begins with its blow.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { Block } from "../../../packages/shell/src/game.ts";

type Entry = GameEvent | Block<GameEvent>;
type Of<E extends GameEvent["e"]> = Extract<GameEvent, { readonly e: E }>;
type Within = readonly Block<GameEvent>[];

const isHit = (x: Entry): x is Of<"hit"> => !("children" in x) && x.e === "hit";
const isFall = (x: Entry): x is Of<"defeated"> => !("children" in x) && x.e === "defeated" && x.how !== "fled" && x.up === undefined;
const by = (hit: Of<"hit">, fall: Of<"defeated">): boolean => hit.target.unit === "enemy" && hit.target.uid === fall.enemy;

/** The fall a blow brings with it, before the next blow is struck; null for a blow its foe is still up after. */
export function fallBy(hit: Of<"hit">, within: Within): Of<"defeated"> | null {
  const log = within.at(-1)?.children ?? [], rest = log.slice(log.indexOf(hit) + 1), next = rest.findIndex(isHit);
  return (next < 0 ? rest : rest.slice(0, next)).filter(isFall).find((f) => by(hit, f)) ?? null;
}

/** Whether a foe fell to a blow that was seen to land, as `fallBy` finds it from the blow. */
export function felledByBlow(fall: Of<"defeated">, within: Within): boolean {
  const log = within.at(-1)?.children ?? [], last = log.slice(0, log.indexOf(fall)).filter(isHit).at(-1);
  return last !== undefined && by(last, fall);
}

/** How long after the blow it begins to go down, in ms: the blow is felt first. */
export const FELT_MS = 150;
