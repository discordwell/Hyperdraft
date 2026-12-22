// What the cage pays, told before the choice (the owner's page brief, 2026-12-22): a cell pays its heads squared when the
// fight is won (value.ts `cellPay`), so three things shut together pay 9 and three shut apart pay 3. A player who read
// that on the reward page read it after he had chosen.

import type { CagePort, CageState, RuleCtx, ThingView } from "../types.ts";
import { headsOf, loose } from "./rules.ts";
import { cellPay } from "./value.ts";

/** What a cage would pay, the least and the most where it hangs on which things run in (their classes under Mixed Bag, a guest's heads). */
export type Pay = { readonly least: number; readonly most: number };

export type CagePays = {
  /** The things in the cage now. */
  readonly at: number;
  /** What the cage would pay shut with one thing in it, with two, and on to everything loose: `rungs[at - 1]` is what it pays now. */
  readonly rungs: readonly Pay[];
  /** What each cell shut this fight pays, in the order they were shut. */
  readonly shut: readonly number[];
};

export function paysOf(s: CageState, port: CagePort, ctx: RuleCtx): CagePays {
  const mixed = ctx.r.mixed_bag;
  const all = port.things();
  const inside = s.inCage.flatMap((uid) => all.filter((th) => th.uid === uid));
  const pay = (things: readonly ThingView[]): number => cellPay({ heads: things.reduce((n, th) => n + headsOf(s, th, ctx), 0), classes: things.map((th) => th.cls) }, mixed);
  const rungs: Pay[] = inside.map((_, k) => {
    const n = pay(inside.slice(0, k + 1));
    return { least: n, most: n };
  });
  const more = loose(s, port);
  const shut = s.cells.map((c) => cellPay(c, mixed));
  // One head each and no class counted: any of them makes the same rung.
  if (!mixed && more.every((th) => headsOf(s, th, ctx) === 1)) {
    more.forEach((_, k) => {
      const n = pay([...inside, ...more.slice(0, k + 1)]);
      rungs.push({ least: n, most: n });
    });
    return { at: inside.length, rungs, shut };
  }
  // Each way to add one more of what is loose to the ways before it, so rung k holds every choice of k.
  let ways: readonly (readonly number[])[] = [[]];
  for (let k = 1; k <= more.length; k++) {
    ways = ways.flatMap((w) => more.flatMap((_, i) => (i > (w.at(-1) ?? -1) ? [[...w, i]] : [])));
    const pays = ways.map((w) => pay([...inside, ...w.map((i) => more[i]!)]));
    rungs.push({ least: Math.min(...pays), most: Math.max(...pays) });
  }
  return { at: inside.length, rungs, shut };
}
