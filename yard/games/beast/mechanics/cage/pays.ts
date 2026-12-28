// What the cage pays, told before the choice (the owner's page brief, 2026-12-22): a cell pays its heads squared when the
// fight is won (value.ts `cellPay`), so three things shut together pay 9 and three shut apart pay 3. A player who read
// that on the reward page read it after he had chosen.

import type { CaseTier, EncSim, FightOffer, Game } from "../../../../packages/core/src/index.ts";
import { caseDef } from "../../../../packages/core/src/index.ts";
import type { CagePort, CageState, RuleCtx } from "../types.ts";
import { ruleCtx } from "./data.ts";
import { foeStays } from "./foes/index.ts";
import { isLetIn } from "./let-in.ts";
import { cagePort } from "./port.ts";
import { headsIn, headsOf, loose } from "./rules.ts";
import { cellPay } from "./value.ts";
import { sits, sitsHeads } from "./videos.ts";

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

/**
 * What the cage pays. `goneIn`: the cage once a loose thing has run in (rules.ts `onceIn`), for that can change how many heads it counts as there.
 * Regression (a reader, 2026-12-26): under Funhouse Mirror, where whoever runs in after the first counts as 2, one more was said to make it 4 and made it 9.
 */
export function paysOf(s: CageState, port: CagePort, ctx: RuleCtx, goneIn: (uid: number, from: CageState) => CageState): CagePays {
  // A one-hand room pays by its own signs (one-hand.ts).
  if (s.oneHand !== undefined) return { at: 0, rungs: [], shut: [] };
  // Those a card of his let in bring no money, so they make no rung (FREE PIZZA!).
  const board = port.things().filter((th) => !sits(s, th.uid)), all = board.filter((th) => !isLetIn(s, th.uid));
  const free = board.length - all.length;
  const inside = s.inCage.flatMap((uid) => (foeStays(s, uid) || sits(s, uid) ? [] : all.filter((th) => th.uid === uid)));
  const rungs: Pay[] = [];
  const rung = (least: number, most: number): void => void rungs.push({ least: cellPay({ heads: least }), most: cellPay({ heads: most }) });
  let heads = sitsHeads(s);
  for (const th of inside) {
    heads += headsOf(s, th, ctx);
    rung(heads, heads);
  }

  // Of each that is loose, the heads it counts as where it is the next to run in, and where another has run in ahead of it.
  const more = loose(s, port).filter((th) => !isLetIn(s, th.uid)), then = more.map((th) => goneIn(th.uid, s));
  const next = more.map((th, i) => headsOf(then[i]!, th, ctx));
  const after = more.map((th, i) => (more.length === 1 ? 0 : headsOf(goneIn(th.uid, then[i === 0 ? 1 : 0]!), th, ctx)));
  /** The fewest or the most heads that `k` of them make: one of them first, then the smallest or the largest of the others. */
  const sums = (k: number, by: 1 | -1): readonly number[] => next.map((n, first) => after.filter((_, i) => i !== first).sort((a, b) => by * (a - b)).slice(0, k - 1).reduce((a, b) => a + b, n));
  more.forEach((_, k) => rung(heads + Math.min(...sums(k + 1, 1)), heads + Math.max(...sums(k + 1, -1))));
  const shut = s.cells.map(cellPay);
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
  const shuts = headsIn(s, port, ctx), open = shuts === 0 ? 0 : shuts + sitsHeads(s);
  return open > best.heads ? { heads: open, on: "cage" } : best;
}

const spanOf = (game: Game, tier: CaseTier): { readonly least: number; readonly most: number } => {
  const alone = game.content.economy.offerSize;
  return tier === "normal" ? CARDS : { least: alone, most: alone };
};

/** Whether the cards this fight gives grow with its fullest cell. */
export function offerGrows(es: EncSim): boolean {
  const { least, most } = spanOf(es.game, caseDef(es.game.content, es.enc.caseId).tier);
  return least < most;
}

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
