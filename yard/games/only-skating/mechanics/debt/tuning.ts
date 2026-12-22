// The debt's numbers and switches at the draft numbers of docs/yard/only-skating/mechanic/synthesis.md (round 5:
// sections 2.7, 2.8, 2.10, 3) and each attempt's rules (attempts/session/rules.json, attempts/codex/rules.json). The
// pack states every key under `content.tuning.mech.debt`; the module reads them through `debtTuning`. Owned by the T4
// architect.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { DebtTuning, SkateGameTuning } from "../types.ts";

export const DEBT_TUNING: DebtTuning = {
  // The switch (synthesis 3, LN636): `session` is built first and the checks read it until ask T3-arm-read is answered.
  bargain: "session",
  // LN321, LN322, LN324: an offer she may leave; the measuring players weigh it (fork arms `always` and `never` are T5's).
  offer: "weighed",
  // 2026-12-19, LN612: two blessings an act and eight a run at most, built as given; two shown at each offer (2.7).
  shown: 2,
  perAct: 2,
  perRun: 8,
  // LN569: the gods have seen it, in Act 1 (2.6).
  seen: "act1",
  // Synthesis 3, the session arm: health by act, a first hit by act, 35% more for each blessing she held when she took
  // his, doubling each turn he stands.
  // Act 1's Bailiff is 20 health and hits for 2 (2026-12-22): at 30 and 4, taking a second gift lost 22 of 41 runs in Act 1,
  // most in the fight right after it; at these numbers, 1 of 10.
  // Act 4's hits for 4, not that attempt's 16 (2026-12-22): the last two blessings, which the secret ending needs, are taken
  // at the pump room and their Bailiffs stand at the park from its first turn. At 16 they hit 50 and 55 before she had two
  // hands of tricks, and no line of any deck lived to the 8x4. At 4 they hit 12 and 14 and still double: the owner's "kind
  // of weak, but they scale very quickly" (LN621).
  bailiff: { hp: [20, 60, 120, 180], hit: [2, 6, 8, 4], perBlessing: 0.35, times: 2 },
  // 2.8 (draft-1's sizes): the Carver's hit half again as hard; the Scab's rots half her Block; the Catch's takes 1 Grip.
  manners: { cut: 1.5, rot: 0.5, grip: 1 },
  // What a won fight takes for each debt it leaves unpaid, never under the floor. It was 4 (synthesis 3, the session arm): a
  // player who takes every gift, as a person does, stood at 30 most health before Act 3 in 9 runs of 12, so the gifts cost
  // more runs than they won. Early risk pays by Act 3.
  cut: { maxHp: 2, floor: 30 },
  // Synthesis 3, the codex arm: 6 health and 6 most health at taking; a toll of 10, 14, 18, 20; his line of hands of
  // three, five hands at most, hitting 3, 4, 5, 4 by act and 2, 3, 4, 9 more a ride. Waits on asks T3-judge-line,
  // T3-rest-service and T3-reward-first.
  codex: { priceHp: 6, priceMaxHp: 6, toll: [10, 14, 18, 20], handSize: 3, hands: 5, lineHit: [3, 4, 5, 4], lineHitPerRide: [2, 3, 4, 9] },
  // 2.10 (LN633): two rails' Bailiffs on Velvet's account, 20 health and a hit of 3 that doubles each turn they stand.
  park: { bailiffs: "rails", rails: 2, hp: 20, hit: 3 },
  // The session arm's twelve blessings (attempts/session/rules.json `gods.blessings`), each one's numbers.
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
  // that makes it. T5 r7 read it again on the levelled acts (content/level.ts; LN640): the reference player drafting by
  // its run policy, 100 dev seeds, a lost fight at all the health it began with. Act 4's boss is the draft's.
  weigh: {
    fightCost: {
      "1": { plain: 5, hard: 8, boss: 7 },
      "2": { plain: 6, hard: 16, boss: 14 },
      "3": { plain: 15, hard: 14, boss: 8 },
      "4": { plain: 0, hard: 0, boss: 60 },
    },
    // T5 r7: one turn. On the levelled acts the reference player's fights with a Bailiff in Act 1 took 4.3 health a
    // fight from his hits (108 fights, 100 dev seeds; his first hit is 4): the landing that carries through the foes fells
    // him, or pays his feat, in her first turn. At two the weighing priced every Act 1 offer below its debt for the run
    // policy (0 of 164 taken over 20 seeds) while the lookahead's rollouts took 24 (hub.test, promise 24's run).
    bailiffTurns: 1,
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
