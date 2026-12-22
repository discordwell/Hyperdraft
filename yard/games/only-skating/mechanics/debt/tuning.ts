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
  // LN569: the gods have seen it, in Act 1 (2.6).
  seen: "act1",
  // Health by act, a first hit by act, 35% more for each blessing she held when she took his, doubling each turn he stands.
  // Act 1's Bailiff is 20 health and hits for 2 (2026-12-22): at 30 and 4, taking a second gift lost 22 of 41 runs in Act 1,
  // most in the fight right after it; at these numbers, 1 of 10.
  // Act 4's hits for 4, not that attempt's 16 (2026-12-22): the last two blessings, which the secret ending needs, are taken
  // at the pump room and their Bailiffs stand at the park from its first turn. At 16 they hit 50 and 55 before she had two
  // hands of tricks, and no line of any deck lived to the 8x4. At 4 they hit 12 and 14 and still double: the owner's "kind
  // of weak, but they scale very quickly" (LN621).
  bailiff: { hp: [20, 70, 160, 220], hit: [2, 7, 14, 12], perBlessing: 0.35, times: 2 },
  // 2.8 (draft-1's sizes): the Carver's hit half again as hard; the Scab's rots half her Block; the Catch's takes 1 Grip.
  manners: { cut: 1.5, rot: 0.5, grip: 1 },
  // A Bailiff on her side hits for this much for each trick of his god's kind she has landed this fight, by act: next to
  // nothing at her first landing, and more at every one after it, as fast as her own deck is.
  yours: { per: [4, 10, 18, 20] },
  // 2.10 (LN633): two rails' Bailiffs on Velvet's account, 20 health and a hit of 3 that doubles each turn they stand.
  park: { bailiffs: "rails", rails: 2, hp: 20, hit: 3 },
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
    foresight: { grip: 1 },
    loophole: { late: 2 },
    upTheSleeve: { less: 1 },
  },
  // LN345: the weighing's table, what each fight is expected to cost by act and tier; `debt/weigh.ts` states the rule
  // that makes it. Read from the player of strong habits who walks past every gift, 16 runs on Hard, a lost fight at all
  // the health it began with.
  weigh: {
    fightCost: {
      "1": { plain: 3, hard: 5, boss: 9 },
      "2": { plain: 8, hard: 10, boss: 17 },
      "3": { plain: 9, hard: 8, boss: 14 },
      "4": { plain: 0, hard: 0, boss: 8 },
    },
    // Read from what 1,600 fights took with debts owed and with none: her Block and the landing that fells him stop most of it.
    through: [0.5, 0.4, 0.25, 0.4],
    // At twice and a half an average hand, the chances of `featChance` come to the debts 40 runs paid in the act they were
    // taken in: half of those of Act 2, one in eight of Act 3, one in twenty-five at the park.
    reach: 2.5,
    // A Bailiff on her side ends a fight sooner: this share of what it would have cost her.
    yours: 0.15,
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
