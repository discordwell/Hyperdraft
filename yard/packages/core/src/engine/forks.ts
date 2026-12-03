// The alternatives of bible part 1 section 9's forks that the engine itself
// reads (Tuning.drunkPenalty, Tuning.margin). Each is off unless the tuning
// turns it on, so the game as written never reaches the code below.

import type { CardUid } from "../ids.ts";
import type { EncSim } from "../rules.ts";
import type { Sym } from "../symbols.ts";
import { pushEffect } from "./interpreter.ts";
import { effectiveSymbols, staticsOf } from "./triggers.ts";

/** Rule 84's excess: Drunk above the free level, or above Iron Liver's higher threshold; 0 at or below. */
export function drunkPast(es: EncSim): number {
  const free = es.game.content.tuning.drunkFree;
  const drunk = es.enc.player.drunk;
  if (drunk <= free) return 0;
  let threshold = free;
  for (const mod of staticsOf(es, "drunkThreshold")) threshold = Math.max(threshold, mod.threshold);
  return Math.max(0, drunk - threshold);
}

/** Whether Drunk now costs you by Fork 3's `kind` of penalty. */
export function drunkPenaltyIs(es: EncSim, kind: "sloshed" | "leftmost"): boolean {
  return es.game.content.tuning.drunkPenalty === kind && drunkPast(es) > 0;
}

/**
 * Draft C's margin (Fork 2): marks the symbols of a card whose play has
 * finished, wilds not counted (rule 2), and the first time this turn's marks
 * show `kinds` different symbols, scries and then draws.
 */
export function markMargin(es: EncSim, uid: CardUid): void {
  const margin = es.game.content.tuning.margin;
  if (margin === undefined || margin === null) return;
  const ts = es.enc.turnState;
  const before = ts.margin ?? [];
  const after = [...new Set<Sym>([...before, ...effectiveSymbols(es, uid).filter((s): s is Sym => s !== "wild")])];
  ts.margin = after;
  if (before.length >= margin.kinds || after.length < margin.kinds) return;
  pushEffect(es, [{ op: "scry", n: margin.scry }, { op: "draw", n: margin.draw }], { source: { src: "card", card: uid, attack: false }, target: null, subject: null, paired: false }, null);
}
