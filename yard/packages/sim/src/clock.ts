// What time costs in a fight that has gone on too long. A leaf (eval.ts) prices health, foes and steps, and time not at
// all, so where nothing can hurt the player and a module of the game says the rest of the fight costs nothing, hitting the
// foe was worth no more than waiting: the search ended its turn with a hand of attacks, for ninety turns (2026-12-22).
//
// Past an ordinary length each turn owes the end a tenth of what still stands before it, and a leaf pays for what its
// turn fell short of that, more with every turn. A turn that brings the end nearer by itself (a slow burn) owes nothing,
// so a player who is right to wait goes on waiting. Before that length nothing here is read.
//
// Where one foe's fall alone ends the fight, that foe is all that stands before the end. With his helpers counted too, a
// boss who builds a bigger helper for each one felled was further from his end after every hit than after none.

import type { EncSim, EnemyUid } from "@yard/core";
import { enemyDef, loseHp, mechFellToWin } from "@yard/core";
import { simOf } from "./model.ts";

/** Turns that are an ordinary length: of the fights won in seven games, 99 of 100 had ended by turn 14. */
export const ORDINARY = 15;

/** The share of what is left that a turn past them owes: one in so many. */
const OWES = 10;
/** Turns past the ordinary after which falling short costs once more what it is worth in health. */
const GROWS = 10;
/** The most a turn can cost: a fight still open is worth more than a lost one, however long it has gone on. */
const MOST = 400;
/** Of two turns otherwise worth the same, the one that leaves less to do: what a point left weighs. */
const TIE = 0.01;

/** A fight past its ordinary length: by how many turns, the foes any one of whose falls ends it, and what stood before its end as the search began, in health. */
export type Clock = { readonly late: number; readonly last: readonly EnemyUid[]; readonly from: number };

/** The clock of a search that begins at `es`; undefined while the fight has an ordinary length. `left`: what stands before the end, given `last`. */
export function clockAt(es: EncSim, left: (last: readonly EnemyUid[]) => number): Clock | undefined {
  if (es.enc.turn <= ORDINARY) return undefined;
  const last = lastFoes(es);
  return { late: es.enc.turn - ORDINARY, last, from: left(last) };
}

/**
 * The foes whose fall alone would win the fight as it stands: those a module names (core `mechFellToWin`; its helpers may
 * leave only later in the turn), or else each felled on a copy. Health off one of two who share it is no way on.
 */
function lastFoes(es: EncSim): readonly EnemyUid[] {
  const named = mechFellToWin(es);
  if (named.length > 0) return named;
  const wins = (uid: EnemyUid, hp: number): boolean => {
    const copy = simOf(es.game, es.state);
    loseHp(copy, { unit: "enemy", uid }, hp);
    return copy.enc.outcome === "victory";
  };
  return es.enc.enemies.filter((e) => enemyDef(es.game.content, e.enemy).shares !== true && wins(e.uid, e.hp)).map((e) => e.uid);
}

/** What a leaf with `left` still before the end pays for the time. */
export function timeCost(clock: Clock, left: number): number {
  const short = Math.max(0, clock.from / OWES - (clock.from - left));
  return Math.min(MOST, (clock.late / GROWS) * short + TIE * Math.max(0, left));
}
