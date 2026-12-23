// What Hard adds in the Offices and the Yard, over the nerve, the healing and the card that core keeps for it
// (content/index.ts `economy.hard`). 2026-12-23: the strongest test player won 48 of 60 runs on Hard, where the owner asks
// for about one in four. Its decks played the same rooms again with a guard at the door and the push: 43 rooms of Act 2 cost
// 9 health each where they cost 2, and 37 in 100 were free where 65 were; 32 of Act 3 cost 12 where they cost 5, and 28 in
// 100 were free where 34 were. One more of a room's smallest kind in Act 3 left more of them free, not fewer. He stands in
// the rooms those 60 runs mostly had for nothing (`Piece.hardDoor`), and the others are left to breathe.

import type { CaseDef, EnemyId, Way } from "../../../packages/core/src/index.ts";
import { wayId } from "../../../packages/core/src/index.ts";

/** How much harder each thing pushes the bars, by act (mechanics/cage/port.ts `pushOn`). */
export const HARD_PUSH = [0, 1, 1] as const;

/** The turn it comes in on. A room shut in sooner lets it in at once. */
const COMES_ON = 2;
/** Where it stands until then: the far end of the room, a spot no other way in has. */
const DOOR = { x: 0.95, lift: 0.05 };
export const AT_THE_DOOR: Way = { id: wayId("at_the_door"), at: DOOR };
/** Whether one that comes in from this spot of the picture waited at the door (core `arrived.from`). */
export const fromTheDoor = (from: Way["at"] | null): boolean => typeof from === "object" && from?.x === DOOR.x && from.lift === DOOR.lift;

type Room<K> = { readonly kind: string; readonly things: readonly [K, ...K[]]; readonly hardDoor?: true | K };

/**
 * Who stands at the door of a room that has somebody there: a guard of the act, whose rule is about the cards or the bars
 * of a strong hand. Every run meets a middle room, and a second guard in Act 2's ended 11 Hard runs of 64, so there it is
 * one more of the room's own smallest kind. A room that names somebody has that one (2026-12-23: the rooms that share a row
 * with the middle room or the last guard post weigh on Hard what those do). Null for a room with nobody at its door.
 */
export function atTheDoor<K extends string>(p: Room<K>, guard: K, nerve: (key: K) => number): K | null {
  if (p.hardDoor !== true) return p.hardDoor ?? null;
  return p.kind === "middle" ? p.things.reduce((least, k) => (nerve(k) < nerve(least) ? k : least)) : guard;
}

/** A room's waves on Hard alone, and the way they come in by; none for a room with nobody at its door. */
export function hardWaveOf(who: EnemyId | null): { readonly ways: readonly Way[]; readonly waves: Pick<CaseDef, "hardWaves"> } {
  if (who === null) return { ways: [], waves: {} };
  return { ways: [AT_THE_DOOR], waves: { hardWaves: [{ enemies: [{ enemy: who, cast: null, ownStep: null }], turn: COMES_ON, via: AT_THE_DOOR.id }] } };
}
