// The debt's numbers and switches at the draft numbers of docs/yard/only-skating/mechanic/synthesis.md (sections 2.5,
// 5, 13.3 and 15.1 to 15.3) and the T3 simulation it cites (`sim7.py` in the T3 r2 revise seat's scratch: `SAVE`,
// `FIGHT_COST` and the `WEIGH*` numbers are its `weigh`'s, LN345). The pack states every key under
// `content.tuning.mech.debt`; the module reads them through `debtTuning`. Owned by the T4 architect.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { DebtTuning, GiftSizes, SkateGameTuning } from "../types.ts";

/** 2.5's table: each gift about a strong board part (round 2). */
const SMALL: GiftSizes = {
  speed: { energy: 1, everyTurn: false },
  air: { lands: 0.25 },
  grip: { hold: 1, pass: 2 / 3 },
  nerve: { block: 2 },
  luck: { cards: 1 },
};

/** 15.2's round 1 rules: fork gift-size's other table (LN349: measured with the Bailiff at round 1's size). */
const ROUND1: GiftSizes = {
  speed: { energy: 1, everyTurn: true },
  air: { lands: 0 },
  grip: { hold: 1, pass: 1 },
  nerve: { block: 5 },
  luck: { cards: 1 },
};

export const DEBT_TUNING: DebtTuning = {
  // 2.5 (LN321, LN322): an offer she may leave, ordered by the weighing. "unasked" is LN318's example as given: the
  // owner, 2026-12-13, "Alternately the Dark Gods will simply give you their gifts because that's a very chaos thing to
  // do." It is built as an arm of this switch; the default stays "weighed" on T3's measure (15.1: 13 and 17 runs of 200
  // against 26 and 31), and T5 reads both (forks.json `offer`).
  offer: "weighed",
  // 2.5: one wrapped gift at Act 1's stash, two at a Rest.
  shown: { stash: 1, rest: 2 },
  // 13.3's forks, each at its built arm.
  letoffWhen: "owes",
  gifts: "small",
  bar: "flat",
  sizes: { small: SMALL, round1: ROUND1 },
  breath: "winded",
  // 2.5: 20, 30 or 40 health, hits of 6, 9 or 12, half again for each other debt owed; round 1's are half again bigger.
  bailiff: { hp: [20, 30, 40], hit: [6, 9, 12], perOwed: 0.5, scale: 100 },
  // Promise 28: one card fewer, never two.
  winded: 1,
  // 2.5 and LN345: the weighing as simulated (sim7.py `weigh`).
  weigh: {
    // T5 r2 (looker-rules finding 6 with finding 3): once a Bailiff is priced by the turns he stands, the always-on
    // gifts are priced by the leaf's own prices too: Nerve's 2 Block a turn over a fight's four turns, half of it
    // meeting a hit, is 4 health, half an Act 1 to 3 plain fight's 6 to 10; Luck's card a turn at the leaf's 3, played
    // when the energy allows, two fifths. The ride's gifts keep theirs.
    share: { nerve: 0.5, grip: 0.2, luck: 0.4, speed: 0.2, air: 0.1 },
    airSpinCards: 3,
    fightCost: {
      "1": { plain: 6, hard: 8, boss: 30 },
      "2": { plain: 7, hard: 12, boss: 40 },
      "3": { plain: 10, hard: 25, boss: 50 },
    },
    // T5 fixer (finding 5): the chance is a fight's, read over the fights a let-off can come in. At 0.14 a deck that can
    // turn a 720 lets its debt go before the boss at 0.6 from the stash's six fights, as the simulation's flat p did.
    perFight: 0.14,
    pBlind: 0.05,
    halvesFor: 5,
    breath: 0.5,
    bailiffHits: 1.2,
    laterPlain: 4,
    margin: 0,
  },
  // Section 5: Bailiff's Receipt brings a Bailiff in at half health.
  receipt: 0.5,
};

/** The debt's tuning in this game: the content's `tuning.mech.debt` over the defaults. */
export function debtTuning(game: Game): DebtTuning {
  const own = (game.content.tuning as Partial<SkateGameTuning>).mech?.debt as Partial<DebtTuning> | undefined;
  return own === undefined ? DEBT_TUNING : { ...DEBT_TUNING, ...own };
}
