// You Won a House! (2026-12-24): a loose thing moves out of the fight and waits for him in his next one, so that room
// holds one more and pays for one more. Who may move out, and where nobody can wait; who the run keeps waiting
// (`CageRun.housed`); and how they are in the next fight from its first moment, in the row beside its own.
//
// A room one hand long is no fight (one-hand.ts): it pays by its rungs, and everybody in it sleeps. Whoever waits is
// passed on to the fight after it.

import type { EncSim, Game, RunState } from "../../../../packages/core/src/index.ts";
import { addEnemy, aheadOf, arrivalOrigin, enemyDef, enemyId, mapRulesOf } from "../../../../packages/core/src/index.ts";
import type { CageRun, CageState, Housed } from "../types.ts";
import { oneHandOf } from "./one-hand.ts";

/** Why nobody can wait for him: the next fight is a boss's, it is in the next act, or there is none. */
export type NoHouse = "boss" | "act" | "last";

/**
 * Whether his next fight has room for one who moves out, as the plan says it: null where it has, and off a plan. Where no
 * fight is left on any way to the act's boss, that boss's is the next; and the last act's boss is the run's last fight.
 * Out of any other act's boss's room nobody comes along either (as asked, 2026-12-24): the next act's first room, made for
 * a deck that has just come there, cost two fifths more health with one more in it, over 58 decks on Hard.
 */
export function noHouse(game: Game, run: RunState): NoHouse | null {
  const { map } = run;
  const rules = mapRulesOf(game);
  if (map === undefined || map.at === null || rules === null) return null;
  const last = map.stops.at(-1)!;
  if (map.at === last.id) return game.content.acts.some((a) => a.act > run.act) ? "act" : "last";
  const ahead = aheadOf(map, map.at);
  // What is behind a question mark may be no fight, so it is not counted on.
  const fights = map.stops.some((s) => s.id !== last.id && ahead.has(s.id) && rules.kinds[s.kind]?.does.does === "fight" && rules.kinds[s.kind]?.hidden !== true);
  return fights ? null : "boss";
}

/** Whether a thing of this kind stays where it is, whatever it has won: a boss. */
export const staysHome = (game: Game, enemy: string): boolean => enemyDef(game.content, enemyId(enemy)).role === "boss";

/**
 * Those who waited come in with the room's own as the fight opens, each at the row's end; `caged`: of them, who is in the
 * cage from the start, calm, at the end of its nerve like anybody in there. None in a room one hand long.
 */
export function comeAlong(es: EncSim, kept: CageRun | null): { readonly all: NonNullable<CageState["cameAlong"]>; readonly caged: readonly number[] } {
  if (oneHandOf(es.game, es.enc.caseId) !== null) return { all: [], caged: [] };
  const all = (kept?.housed ?? []).map((who) => {
    const id = enemyId(who.enemy);
    return { who, uid: addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null, ...(who.caged === true ? { left: 0 } : {}) }) };
  });
  return { all: all.map((x) => ({ uid: x.uid, enemy: x.who.enemy })), caged: all.flatMap((x) => (x.who.caged === true ? [x.uid] : [])) };
}

/** Whether a thing came along from an earlier fight. */
export const cameWith = (s: Pick<CageState, "cameAlong">, uid: number): boolean => s.cameAlong?.some((x) => x.uid === uid) === true;

/**
 * Who is in each cell, by kind, without whoever came along from an earlier fight (You Won a House!, 2026-12-24): a bonus asks
 * for the room's own. A cell knows its kinds, so of two alike the first one shut in is the one who came along; `standing`: who
 * is on the board still.
 */
export function ownCells(s: Pick<CageState, "cells" | "cameAlong">, standing: readonly number[]): readonly (readonly string[])[] {
  if (s.cameAlong === undefined) return s.cells.map((c) => c.kinds);
  const along = s.cameAlong.filter((x) => !standing.includes(x.uid)).map((x) => x.enemy);
  const own = s.cells.map((c) => c.kinds.filter((k) => {
    const at = along.indexOf(k);
    if (at >= 0) along.splice(at, 1);
    return at < 0;
  }));
  return own.filter((kinds) => kinds.length > 0);
}

/**
 * Who came along, after some stepped back out of their cells under new numbers (Group Photo): `back`, each with its place
 * among all who were shut in, the cells one after another. Whom a cell holds of them is as `ownCells` has it.
 */
export function cameBack(s: Pick<CageState, "cells" | "cameAlong">, standing: readonly number[], back: readonly { readonly uid: number; readonly place: number }[]): Pick<CageState, "cameAlong"> {
  if (s.cameAlong === undefined) return {};
  const left: (string | null)[] = s.cells.flatMap((c) => c.kinds);
  return {
    cameAlong: s.cameAlong.map((x) => {
      const place = standing.includes(x.uid) ? -1 : left.indexOf(x.enemy);
      if (place >= 0) left[place] = null;
      return { ...x, uid: back.find((b) => b.place === place)?.uid ?? x.uid };
    }),
  };
}

/** Who waits for his next fight as this one closes: those who moved out of it, and those a room one hand long passed on. */
export function waitsOn(es: EncSim, s: CageState | null, kept: CageRun): Pick<CageRun, "housed"> {
  const housed: readonly Housed[] = [...(oneHandOf(es.game, es.enc.caseId) === null ? [] : (kept.housed ?? [])), ...(s?.movedOut ?? [])];
  return housed.length === 0 ? {} : { housed };
}
