// A thread of the two tools (tools.ts): what becomes of a line on one deal, and what is left of her after a fight. A fight against a
// captain takes the quick player half a second, and a look has seventy of them.

import type { LookDid, LookPiece } from "../../../sim/src/ahead.ts";
import { lookPiece } from "../../../sim/src/ahead.ts";
import type { Fight, Her, Ponderous } from "../../../sim/src/doors/broadside.ts";
import { ponderous } from "../../../sim/src/doors/broadside.ts";
import type { FightDoor } from "../../../sim/src/fight-door.ts";
import { serve } from "../threads.ts";
import { cardName, openShip } from "./game.ts";
import type { Run, Ship } from "./game.ts";

/** Who waits in a trial fight: `as` he is in the game; as the map `told` him; or `bigger` than that, for who comes after the act and is not told. */
export type Foe = { readonly id: string; readonly as: "is" | "told" | "bigger" };
export type Trial = { readonly foe: Foe; readonly her: Her; readonly hard: Run["hard"]; readonly seed: number };
export type Order = { readonly run: Run; readonly piece: LookPiece; readonly goes: Parameters<typeof lookPiece>[3] } | { readonly trial: Trial };
export type Did = LookDid | number;

const count = (n: number, one: string): string => `${n} ${one}${n === 1 ? "" : "s"}`;
/** What a fight that is won leaves in the run besides her hull, in the words of the stop after it. */
function leaves(g: Ship, run: Run, f: Fight): string {
  const won = g.run.stands(run, f as unknown as NonNullable<Run["fight"]>, true).here?.won;
  if (won === undefined) return "";
  return [
    ...(won.away ? [`${won.steel ?? 0} steel and nothing to choose, for they got away`] : []),
    ...(won.lost ?? []).map((id) => `${cardName(g, id)} lost for good`), ...(won.prizes ?? []).map((kind) => `${g.called(kind, g.words)} taken`), ...((won.jammed ?? 0) > 0 ? [`${count(won.jammed!, "Jammed card")} in her deck`] : []),
  ].join(", ");
}

/** The door to the fight that a run is in, with what only the run says of it. Its foes are called as the session calls them. */
export function doorOf(g: Ship, { door }: Ponderous, run: Run): FightDoor<Fight> {
  const last = run.act === g.table.ACTS.length - 1 && g.run.stopAt(run).kind === "end";
  return { ...door, foes: (s) => door.foes(s).map((f) => (f.id === "him" ? f : { ...f, name: f.name.replace(/ (\d+)$/, " f$1") })), last: () => last, leaves: (s) => leaves(g, run, s) };
}

/** So much more hull than a captain of this act, and every card refitted: who holds the next one, where the map does not tell him. From act to act the captains have a quarter to a third more. */
const BIGGER = 1.3;
/** Turns of a trial fight: after so many it is given up, and what she has left counts. */
const LONG = 30;
type Captain = { readonly hull: number; readonly deck: readonly string[]; readonly at: unknown };
/**
 * A captain by what the map says of him: his hull, deck and parts. Where he lies as it begins, and what he has out by then, it does not say:
 * so he lies as some other captain of the game does, another one each time, with nothing out.
 */
function told(g: Ship, all: Readonly<Record<string, Captain | undefined>>, { id, as }: Foe, seed: number): Captain {
  const { brings: _, laid: __, sent: ___, loaded: ____, ...him } = all[id] as Captain & Readonly<Record<"brings" | "laid" | "sent" | "loaded", unknown>>, others = Object.values(all).flatMap((c) => (c === undefined ? [] : [c.at]));
  return { ...him, at: others[seed % others.length], ...(as === "bigger" && { hull: Math.round(him.hull * BIGGER), deck: him.deck.map((card) => g.run.refitted(card)) }) };
}
/** 1: won with all her hull; 0: with none of it left; below that lost, by how much of them was still there. */
export function scoreOf(g: Ship, { door, rules, playOut }: Ponderous, { foe, her, hard, seed }: Trial): number {
  const captains = rules.CAPTAIN_OF as unknown as Record<string, Captain | undefined>, him = captains[foe.id];
  // The game begins a match with whoever stands in its table, so for this one start somebody else stands there.
  if (him !== undefined && foe.as !== "is") captains[foe.id] = told(g, captains, foe, seed);
  let s: Fight;
  try { s = rules.start(seed, foe.id, hard, her); } finally { captains[foe.id] = him; }
  const end = playOut(s, LONG), { you, youMax, foes, foesMax } = door.health(end);
  return door.over(end) === "lost" ? -foes / Math.max(1, foesMax) : you / youMax;
}

serve<Order, Did>(async () => {
  const g = await openShip(), at = await ponderous();
  return (o) => ("trial" in o ? scoreOf(g, at, o.trial) : lookPiece(doorOf(g, at, o.run), o.run.fight as unknown as Fight, o.piece, o.goes));
});
