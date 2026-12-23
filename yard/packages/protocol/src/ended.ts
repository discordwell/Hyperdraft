// What a run's end is remembered by (the shell's session/past.ts): what beat the hero, and how far he got, read from
// what a player saw of the last step.

import type { LogEntry, Observation } from "../../core/src/index.ts";

/** What beat the hero, by the name the screen gives it, and the foe's content id for its picture (null: no foe did it). */
export type Beat = { readonly name: string; readonly foe: string | null };

/**
 * The foe whose act (the log's `enemyAct` block, labelled with its kind) took the last of the hero's health in the step
 * that ended the run. Where nobody's act did (a card's price, a lost bet), the fight by its name; null off a fight.
 */
export function whatBeat(log: readonly LogEntry[], before: Observation): Beat | null {
  if (before.screen.view !== "encounter") return null;
  let by: string | null = null;
  const walk = (xs: readonly LogEntry[], actor: string | null): void => {
    for (const x of xs)
      if ("block" in x) walk(x.children, x.block === "enemyAct" ? x.label : actor);
      else if (x.e === "hp" && x.unit.unit === "player" && x.delta < 0) by = actor;
  };
  walk(log, null);
  if (by === null) return { name: before.screen.case.name, foe: null };
  // Two of a kind stand under one name unless one alone is there to be named.
  const kind = before.screen.enemies.filter((e) => e.name === by);
  return { name: (kind.length === 1 ? kind[0]!.cast : null) ?? by, foe: kind[0]?.enemy ?? null };
}

const ACT = ["", "one", "two", "three", "four"] as const;
/** An act as a sentence names it: "act two". */
export const actSaid = (act: number): string => `act ${ACT[act] ?? String(act)}`;

/** How far along its act's map a run stands, counted in the game's own word for a stop: "5 rooms into act two"; "in act two" before its first. */
export function howFar(o: Pick<Observation, "run">, stop: { readonly one: string; readonly many: string }): string {
  const { act, map } = o.run;
  const row = map?.stops.find((s) => s.id === map.at)?.row;
  return row === undefined ? `in ${actSaid(act)}` : `${row + 1} ${row === 0 ? stop.one : stop.many} into ${actSaid(act)}`;
}
