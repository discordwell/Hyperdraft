// The alternative of bible part 1 section 9's forks that the engine itself
// reads here (Tuning.margin). It is off unless the tuning turns it on, so the
// game as written never reaches the code below.

import type { CardUid } from "../ids.ts";
import type { EncSim } from "../rules.ts";
import type { Sym } from "../symbols.ts";
import { pushEffect } from "./interpreter.ts";
import { effectiveSymbols } from "./triggers.ts";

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
