// What the cage pays, told before the choice (the owner's page brief, 2026-12-22): a cell pays its heads squared when the
// fight is won (value.ts `cellPay`), so three things shut together pay 9 and three shut apart pay 3. A player who read
// that on the reward page read it after he had chosen.

import type { CaseTier, FightOffer, Game } from "../../../../packages/core/src/index.ts";
import { caseDef } from "../../../../packages/core/src/index.ts";
import type { CagePort, CageState, RuleCtx, ThingView } from "../types.ts";
import { ruleCtx } from "./data.ts";
import { foeStays } from "./foes/index.ts";
import { isLetIn } from "./let-in.ts";
import { cagePort } from "./port.ts";
import { headsIn, headsOf, loose } from "./rules.ts";
import { cellPay } from "./value.ts";

/** What a cage would pay, the least and the most where it hangs on which things run in (a guest's heads). */
export type Pay = { readonly least: number; readonly most: number };

export type CagePays = {
  /** The things in the cage now that are paid for. */
  readonly at: number;
  /** What the cage would pay shut with one thing in it, with two, and on to everything loose: `rungs[at - 1]` is what it pays now. */
  readonly rungs: readonly Pay[];
  /** What each cell shut this fight pays, in the order they were shut. */
  readonly shut: readonly number[];
  /** How many in the room bring no prize money, for a card of his let them in (FREE PIZZA!, 2026-12-24): no rung is theirs. Absent: none. */
  readonly free?: number;
};

export function paysOf(s: CageState, port: CagePort, ctx: RuleCtx): CagePays {
  // A one-hand room pays by its own signs (one-hand.ts).
  if (s.oneHand !== undefined) return { at: 0, rungs: [], shut: [] };
  // Those a card of his let in bring no money, so they make no rung (FREE PIZZA!).
  const all = port.things().filter((th) => !isLetIn(s, th.uid));
  const free = port.things().length - all.length;
  const inside = s.inCage.flatMap((uid) => (foeStays(s, uid) ? [] : all.filter((th) => th.uid === uid)));
  const pay = (things: readonly ThingView[]): number => cellPay({ heads: things.reduce((n, th) => n + headsOf(s, th, ctx), 0) });

  const rungs: Pay[] = inside.map((_, k) => {
    const n = pay(inside.slice(0, k + 1));
    return { least: n, most: n };
  });
  const more = loose(s, port).filter((th) => !isLetIn(s, th.uid));
  const shut = s.cells.map(cellPay);
  // One head each: any of them makes the same rung.
  if (more.every((th) => headsOf(s, th, ctx) === 1)) {
    more.forEach((_, k) => {
      const n = pay([...inside, ...more.slice(0, k + 1)]);
      rungs.push({ least: n, most: n });
    });
    return { at: inside.length, rungs, shut, ...(free === 0 ? {} : { free }) };
  }
  // Each way to add one more of what is loose to the ways before it, so rung k holds every choice of k.
  let ways: readonly (readonly number[])[] = [[]];
  for (let k = 1; k <= more.length; k++) {
    ways = ways.flatMap((w) => more.flatMap((_, i) => (i > (w.at(-1) ?? -1) ? [[...w, i]] : [])));
    const pays = ways.map((w) => pay([...inside, ...w.map((i) => more[i]!)]));
    rungs.push({ least: Math.min(...pays), most: Math.max(...pays) });
  }
  return { at: inside.length, rungs, shut, ...(free === 0 ? {} : { free }) };
}

// The choice he gets is the cage he filled (2026-12-22, own.md): a won fight shows one card more than its fullest cell
// held, two at least and five at most, so each thing he dares to add up to the fourth shows a card more. As many as the
// cell held gave 2.2 a fight over 39 Hard runs, and one thing or two showed the same two. A hard room's resident and a
// boss are a full cell alone: three.

/** The least and the most cards a fight's fullest cell can earn. */
const CARDS = { least: 2, most: 5 } as const;

/** The fight's fullest cell as it stands: the open cage, or a shut cell by its place. A shut cell keeps it until the open cage holds more. */
export function fullestCell(s: CageState, port: CagePort, ctx: RuleCtx): { readonly heads: number; readonly on: "cage" | number } {
  let best: { heads: number; on: "cage" | number } = { heads: 0, on: "cage" };
  s.cells.forEach((c, on) => {
    if (c.heads > best.heads) best = { heads: c.heads, on };
  });
  const open = headsIn(s, port, ctx);
  return open > best.heads ? { heads: open, on: "cage" } : best;
}

const spanOf = (game: Game, tier: CaseTier): { readonly least: number; readonly most: number } => {
  const alone = game.content.economy.offerSize;
  return tier === "normal" ? CARDS : { least: alone, most: alone };
};

/** The cards a won fight gives (core `Mechanic.offer`): the fight's fan and the reward's cards are both this number. */
export const cageOffer: FightOffer = {
  now: (es, s) => {
    // A one-hand room pays by its rungs and shows no cards (one-hand.ts).
    if ((s as unknown as CageState).oneHand !== undefined) return 0;
    const { least, most } = spanOf(es.game, caseDef(es.game.content, es.enc.caseId).tier);
    return Math.min(most, Math.max(least, 1 + fullestCell(s as unknown as CageState, cagePort(es, null), ruleCtx(es)).heads));
  },
  span: spanOf,
  says: `One card more than your fullest cell held: ${CARDS.least} at least, ${CARDS.most} at most.`,
};
