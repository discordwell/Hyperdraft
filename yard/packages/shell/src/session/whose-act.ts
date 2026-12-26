// Whose act a block of the foes' turn is. The log says of one only its foe's name (packages/core/src/engine/enemy-turn.ts
// `enemyPhase`), so the page finds which foe it is by who stood in the row as that turn began.

import type { Block, GameEvent, Log } from "../engine.ts";
import { isBlock } from "../engine.ts";

/** A foe of a step's first observation, as far as its place in the turn goes. */
export type FoeThen = { readonly uid: number; readonly name: string; readonly justIn: boolean };

/** What changes a row, of core's events. */
type RowEvent = { readonly e: "arrived"; readonly enemy: number; readonly at?: number } | { readonly e: "defeated"; readonly enemy: number } | { readonly e: "moved"; readonly enemy: number; readonly at: number };

/** What changes the row in a log, up to where `block` opens. */
function rowEvents<E extends GameEvent>(log: Log<E>, block?: Block<E>): readonly RowEvent[] {
  const out: RowEvent[] = [];
  const reaches = (list: Log<E>): boolean =>
    list.some((x) => {
      if (x === block) return true;
      if (isBlock(x)) return reaches(x.children);
      if (x.e === "arrived" || x.e === "defeated" || x.e === "moved") out.push(x as unknown as RowEvent);
      return false;
    });
  reaches(log);
  return out;
}

/** The uids of the foes who act in `turn`, in their order: those of the first observation but one just in, without the felled, each where the step has moved it to. One called since sits the turn out. */
function rowAt<E extends GameEvent>(turn: Block<E>, first: readonly FoeThen[], log: Log<E>): readonly number[] {
  const row = first.map((f) => f.uid), acts = new Set(first.filter((f) => !f.justIn).map((f) => f.uid));
  for (const e of rowEvents(log, turn)) {
    const from = row.indexOf(e.enemy);
    if (from !== -1) row.splice(from, 1);
    if (e.e !== "defeated") row.splice(e.at ?? row.length, 0, e.enemy);
  }
  return row.filter((uid) => acts.has(uid));
}

/**
 * The foe whose act `act` is, by its uid, or null for nobody. `first`: the foes of the step's first observation; where there
 * is none it is the foe of `now`, the row as it stands, in the act's own place. Regression (the gold King's fight,
 * 2026-12-24): it always was, so with a Miner called in front of The King his blow was the Miner's to strike.
 */
export function actorIn<E extends GameEvent>(act: Block<E>, turn: Block<E> | undefined, at: { readonly first: readonly FoeThen[]; readonly now: readonly number[]; readonly log?: Log<E> | undefined }): number | null {
  const entries = turn?.children ?? [], isAct = (x: Log<E>[number]): x is Block<E> => isBlock(x) && x.block === "enemyAct";
  if (turn === undefined || at.first.length === 0) return at.now[Math.max(0, entries.filter(isAct).indexOf(act))] ?? at.now.at(-1) ?? null;
  const names = new Map(at.first.map((f) => [f.uid, f.name])), gone = new Set<number>();
  let waits = rowAt(turn, at.first, at.log ?? []), who: number | null = null;
  for (const x of entries) {
    if (isAct(x)) {
      // The next of its name, or the next at all where nobody left has that name. One who moves again when all have moved is the last who did.
      const left = waits.filter((uid) => !gone.has(uid));
      who = left.find((uid) => names.get(uid) === x.label) ?? left[0] ?? who;
      waits = waits.slice(waits.indexOf(who!) + 1);
      if (x === act) return who;
    }
    for (const e of rowEvents([x])) {
      if (e.e === "defeated") gone.add(e.enemy);
      else gone.delete(e.enemy);
    }
  }
  return null;
}
