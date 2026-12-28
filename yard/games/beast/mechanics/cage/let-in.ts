// FREE PIZZA! (as asked, 2026-12-24): a card of his own lets D-Class into the fight. Each is a D-Class like any other: it
// runs in behind whoever runs in, it pushes and it hits, and it counts for every card, for a bet and for how many cards he
// chooses from. But nobody pays for it, and it is none of the room's own: a room's bonus does not ask for it, and what the
// Doorman loses for each he let in himself he does not lose for this one.

import type { EncSim, EnemyId } from "../../../../packages/core/src/index.ts";
import { caseHere } from "../../../../packages/core/src/index.ts";
import { thingId } from "../../content/keys.ts";
import type { CageState, Cell } from "../types.ts";

/** Who comes for the pizza. */
export const COMES: EnemyId = thingId("moth");

/** The most things a fight has a place on the floor for, all told: as many as SCP-3199's room holds, the most a phone can still show each number of. */
export const PLACES = 8;

/**
 * How many more the floor of this fight has a place for: everybody in the room has one, in a cell of his own too, and so has
 * whoever still comes in once the room is clear. At the front gate the shut cells stand at the side.
 */
export function placesLeft(es: EncSim, s: Pick<CageState, "cells" | "gate">): number {
  const c = caseHere(es);
  const toCome = es.enc.waves.reduce((n, w, i) => n + (w.came === 0 ? (c.waves[i]?.enemies.length ?? 0) : 0), 0);
  const shut = s.gate !== undefined ? 0 : s.cells.reduce((n, cell) => n + cell.kinds.length, 0);
  return Math.max(0, PLACES - es.enc.enemies.length - toCome - shut);
}

/** Whether a card of his own let this thing in. */
export const isLetIn = (s: Pick<CageState, "letIn">, uid: number): boolean => s.letIn?.includes(uid) === true;

/** Whether whoever has this place in a cell came for a pizza. */
export const cameFree = (cell: Pick<Cell, "letIn">, at: number): boolean => cell.letIn?.at.includes(at) === true;

/** The kinds of a cell that are the room's own, in their order: the one who sat down in the cage as it shut is one (videos.ts). */
export const ownKinds = (cell: Pick<Cell, "kinds" | "letIn" | "with">): readonly string[] => [...(cell.with?.own === true ? [cell.with.enemy] : []), ...cell.kinds.filter((_, i) => !cameFree(cell, i))];
