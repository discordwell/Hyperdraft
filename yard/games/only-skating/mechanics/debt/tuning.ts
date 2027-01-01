// The debt's numbers and switches. The pack states every key under `content.tuning.mech.debt`; the module reads them through
// `debtTuning`.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { DebtTuning, SkateGameTuning } from "../types.ts";

export const DEBT_TUNING: DebtTuning = {
  // LN321, LN322, LN324: an offer she may leave; the measuring players weigh it (fork arms `always` and `never` are T5's).
  offer: "weighed",
  // 2026-12-19, LN612: two blessings an act and eight a run at most, built as given; two shown at each offer (2.7).
  shown: 2,
  perAct: 2,
  perRun: 8,
  // The gods' daemons (docs/yard/only-skating/daemons.md has why, and the counts). Three numbers each, for Acts 1, 2 and 3; 0 where
  // he is never met. `road`: his health at his own stop, each of the small ones' his own; `gate`: beside the act's boss.
  // On the road stand the small ones in Act 1, the middle one from Act 2 on, the great one in Act 3; at the gate whoever is one size bigger.
  // `hit`: his blow, whatever he makes of it; `stepsIn`: what he hits for as he steps into the room his people have left.
  daemons: {
    skinner: { n: [3, 2, 2], road: [75, 160, 200], gate: [0, 0, 0], hit: [10, 15, 22], stepsIn: [0, 0, 0] },
    // One bar for all of them, so many times his number.
    weeper: { n: [3, 2, 2], road: [60, 160, 200], gate: [0, 0, 0], hit: [4, 15, 22], stepsIn: [0, 0, 0] },
    heel: { n: [3, 2, 2], road: [55, 160, 200], gate: [0, 0, 0], hit: [8, 15, 22], stepsIn: [0, 0, 0] },
    // Two of them in Act 1 and one later, for each leaves two halves.
    two_for_one: { n: [2, 1, 1], road: [75, 185, 230], gate: [0, 0, 0], hit: [7, 15, 22], stepsIn: [0, 0, 0], half: [24, 60, 80], halfHit: [4, 8, 12] },
    // `most`: where his blow stops doubling.
    hill_bomb: { road: [0, 1250, 1100], gate: [330, 0, 0], hit: [7, 28, 45], stepsIn: [0, 20, 30], most: [40, 75, 90] },
    good_boy: { road: [0, 1750, 1500], gate: [450, 0, 0], hit: [18, 50, 60], stepsIn: [0, 20, 30] },
    seen_it: { road: [0, 1250, 1100], gate: [330, 0, 0], hit: [20, 50, 60], stepsIn: [0, 20, 30] },
    // His hit is how many times over the last trick's points he has of her.
    fine_print: { road: [0, 1250, 1100], gate: [330, 0, 0], hit: [2, 5, 7], stepsIn: [0, 20, 30] },
    // `less` off the axe for each `per` landed on him in the turn it comes down.
    butchers_bill: { road: [0, 0, 2500], gate: [0, 1650, 4200], hit: [0, 75, 120], stepsIn: [0, 0, 30], whip: [0, 20, 45], less: [0, 10, 10], per: [0, 150, 300] },
    // A landing `under` that goes into his belly.
    old_bellyful: { road: [0, 0, 2500], gate: [0, 1650, 4200], hit: [0, 35, 60], stepsIn: [0, 0, 30], under: [0, 1200, 1500] },
    // Each of four arms.
    too_much: { road: [0, 0, 2500], gate: [0, 1650, 4200], hit: [0, 28, 45], stepsIn: [0, 0, 30] },
    told_you_so: { road: [0, 0, 2500], gate: [0, 1650, 4200], hit: [0, 48, 70], stepsIn: [0, 0, 30] },
  },
  // What a mark takes off her, past her Block: the axe and the whip have a blow, the flies and the hand have none.
  marks: { spin: [12, 20, 30], grind: [0, 0, 0], hands: [0, 0, 0], flip: [8, 12, 18] },
  // The owner, 2026-12: "My request is more to have more difficult/scaling clears of dark god debt". What wins runs is how many blessings she
  // holds and not which, so their price goes by their number (docs/yard/only-skating/daemons.md, 5). A blow that goes past her Block doesn't grow
  // (`debt/daemons.ts` `PAST`).
  perHeld: 0.25,
  // He gets one turn before his trick counts. Without it the trick sent home 64 in 100 of those met on Act 2's road, most of them before they had
  // done anything, and those cost her less than nobody (2027-01-01; docs/yard/only-skating/daemons.md, 5).
  looks: 1,
  // Double coin under a mark: of 162 times a test player could go round one, it went in 3 times (2027-01-01).
  markPays: 2,
  regular: { hp: 0.65, hit: 0.5 },
  // The twelve blessings, each one's numbers.
  blessings: {
    frenzy: { energy: 1 },
    edge: { spins: 1 },
    bloodIn: { share: 1 / 3, hp: 1 },
    callus: { block: 5 },
    overgrowth: { block: 8 },
    regrowth: { maxHp: 15, heal: 6 },
    more: { cards: 2 },
    again: { times: 2 },
    afterglow: { saves: 1, energy: 1 },
    foresight: { grip: 1, block: 2 },
    loophole: { late: 2, daemons: 1 },
    upTheSleeve: { less: 1 },
  },
  // LN345: the weighing's table, what each fight is expected to cost by act and tier; `debt/weigh.ts` states the rule
  // that makes it. Read from the player of strong habits who walks past every gift, 22 runs on Hard, a lost fight at all
  // the health it began with.
  weigh: {
    fightCost: {
      "1": { plain: 4, hard: 9, boss: 6 },
      "2": { plain: 5, hard: 5, boss: 16 },
      "3": { plain: 3, hard: 5, boss: 10 },
      "4": { plain: 0, hard: 0, boss: 21 },
    },
    // Counted by `players/daemons.ts` (docs/yard/only-skating/daemons.md, 5), a lost fight at all the health it began with.
    him: [5, 6, 8],
    mark: [3, 4, 5],
    gate: [8, 12, 15],
    last: 7,
    // Her line holds this many times an average hand's symbols by the turn she lands it: she rides, draws and picks.
    reach: 3.5,
    margin: 0,
  },
};

const whole = new WeakMap<object, DebtTuning>();

/** The debt's tuning in this game: the content's `tuning.mech.debt` over the defaults, laid once for each content. */
export function debtTuning(game: Game): DebtTuning {
  const own = (game.content.tuning as Partial<SkateGameTuning>).mech?.debt as Partial<DebtTuning> | undefined;
  if (own === undefined) return DEBT_TUNING;
  let t = whole.get(own);
  if (t === undefined) whole.set(own, (t = { ...DEBT_TUNING, ...own }));
  return t;
}
