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
  // Health by act; a first hit by act, as hard again for each blessing she held when she took his; doubling each turn he
  // stands: the owner's "kind of weak, but they scale very quickly" (LN621). Act 1's is weak because two may come after
  // her in the first fights (at 30 health and a hit of 4, a second gift lost 22 of 41 runs there). One gift she can pay
  // for costs little; it is the fourth and the sixth, unpaid, that hurt.
  // `door`, how many of them stand there as a fight opens: the act's number. A fight of the later acts is won in three
  // turns, so with one at the door no health or hit of his was felt (every gift won 50 runs of 100 on Hard at any of
  // them, none 35); two at the door, small, were felled with the room. Large and together they are the price (2026-12-23).
  // They take turns (`bailiff.ts` `lineUp`), one hit a turn: all of them at once was 40 to 120 on turn 2. One can be felled
  // or paid before his turn, so at the hits they had together (10, 20 and 24) they took less than half of what they did:
  // so each hits a quarter harder. Half as hard again, the first alone asked on turn 2 what two had (2026-12-23).
  // `room`: those a fight has in its own room come for no debt, and three of them stand in *The Bailiffs*, so they are
  // smaller. Regression (2026-12-23, a fresh player owing nothing): sized as a debt's own, they hit for 90 on turn 1 of a
  // plain fight, all the health there was. At 360 and 14 six decks of nine out of whole runs still fell there at 60
  // health; at 160 and 10, turn 1 waited out, the fight costs about 5.
  // Every act's weigh more than the last's. Act 4's were lighter than Act 3's, so the last two gifts were the cheapest of
  // all (2026-12-23, a fresh player), and a man of 600 health could be taken on beside Act 3's boss. Four of them stand at
  // the park, and a deck with eight gifts lands the Receiver's health in one or two landings: nobody was lost to them there.
  // `perBlessing` and `most`: as hard again for each blessing, a man who comes for the sixth opened with 150 on turn 2 of a
  // fight in Act 3, the Carver's with 225, and doubled from there. One blow of his ended 8 of 26 lost runs of a person's
  // habits on Hard, five of them from 55 to 72 health, 7 of 20 before that, and 4 of the strongest's first 10 (`players`,
  // 2026-12-23); every room that lasts longer made him worse. So he is weak at first again, a quarter more for each, doubles
  // as he did, and stops where one blow of his can't take all the health she can have.
  // At a first hit of 25 in Act 3 and 30 in Act 4 he still opened at his most, with the blessings she has by then: of the
  // strongest's fights at Lord Alabaster 10 of 21 with one at the door ended the run, 3 of 12 with none, four of them on one
  // blow of 31 to 50 on turn 2 or 3 (`players`, 2026-12-23). At 13 and 14 he hits for 26 to 38 on turn 2 and is at his most
  // from turn 3 or 4, so she has a turn to fell him or pay him.
  bailiff: { hp: [20, 180, 400, 600], hit: [2, 12, 13, 14], most: [40, 40, 60, 60], perBlessing: 1 / 4, times: 2, door: [1, 2, 3, 4], room: { hp: [20, 60, 160, 160], hit: [2, 6, 10, 6] } },
  // 2.8 (draft-1's sizes): the Carver's hit half again as hard; the Scab's rots half her Block; the Catch's takes 1 Grip.
  manners: { cut: 1.5, rot: 0.5, grip: 1 },
  // 2.10 (LN633): two rails' Bailiffs on Velvet's account, 20 health and a hit of 3 that doubles each turn they stand.
  park: { bailiffs: "rails", rails: 2, hp: 20, hit: 3 },
  // The two of the pump room take what a night there gives back, about 20. The weighing puts most blessings at 4 to 6
  // health in the last fight, so a run that is not made for one is better off without it.
  atOnce: { hp: 10 },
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
    loophole: { late: 2, bailiffs: 1 },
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
    // Read from what 440 fights took with debts owed and with none: he waits a fight's first turn out, and her Block or
    // the landing that pays or fells him stops most of what is left. Halved from Act 2 on, where two or more take turns.
    through: [0.3, 0.08, 0.04, 0.06],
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
