// The weighing (unit debt-hub; mechanics/debt/weigh.ts; 2.5, LN322, LN323, LN345): what a gift is worth against its
// debt, from the module's own terms, the fights left read from the run's map. It is checked against the T3
// simulation's own weighing (`sim7.py` `weigh`) on the same runs: the simulation's road (its `ACT_PATH`) laid as a map.

import { describe, expect, it } from "vitest";
import type { ActNo, Game, MapState, MapStop, RunState, StopKind } from "../../../packages/core/src/index.ts";
import { LAST_STOP, caseId, cardId, initialRun, relicId, seed, stopId } from "../../../packages/core/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { STARTER, part } from "../content/keys.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import { canTurn720, fightsLeft, healthAhead, landsATurn, weighGift, weighTerms, weighedTakes } from "../mechanics/debt/weigh.ts";
import type { Debt, DebtRun, Gift } from "../mechanics/types.ts";
import { DEBT } from "../mechanics/types.ts";
import { FX, fixture, withContent, withTuning } from "./helpers/fixture.ts";

// ---- a run planted on a map -------------------------------------------------------------------------------------------

/** The map's kinds, as the pack's map words them: fights by tier, the Stash a prize, the Rest rest or fix, the Shop. */
const KINDS = {
  first: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 0 },
  fight: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 6 },
  hard: { does: { does: "fight", tier: "elite" }, word: "Hard fight", weight: 3 },
  stash: { does: { does: "prize", relics: 2 }, word: "Stash", weight: 2 },
  rest: { does: { does: "either", of: ["rest", "study"] }, word: "Rest", weight: 2 },
  shop: { does: { does: "fence" }, word: "Shop", weight: 2 },
} as const;

/** The T3 simulation's road through an act (sim7.py `ACT_PATH`), its first fight an act's first: the stash at 2, Rests at 5 and 10, the boss after. */
const ROAD: readonly StopKind[] = ["first", "fight", "stash", "fight", "fight", "rest", "hard", "fight", "shop", "fight", "rest"];
const CASES: Readonly<Record<string, string>> = { first: FX.rail, fight: FX.carry, hard: FX.hard };

/** A game of three acts on the fixture, travelled on a map. */
const game3: Game = withContent((c) => ({
  ...c,
  map: { kinds: KINDS, last: { word: "Boss" }, rows: ROAD.length, width: [1, 4] },
  acts: [c.acts[0], { ...c.acts[0], act: 2 }, { ...c.acts[0], act: 3 }],
}));

/** A map of rows of stops, each row's stops leading to every stop of the next, then the boss. */
function mapOf(act: ActNo, rows: readonly (readonly StopKind[])[], at: string | null): MapState {
  const stops: MapStop[] = [];
  rows.forEach((row, r) =>
    row.forEach((kind, c) => {
      const next = r + 1 < rows.length ? rows[r + 1]!.map((_, i) => stopId(r + 1, i)) : [stopId(rows.length, 0)];
      stops.push({ id: stopId(r, c), row: r, col: c, kind, case: CASES[kind] === undefined ? null : caseId(CASES[kind]!), to: next });
    }),
  );
  stops.push({ id: stopId(rows.length, 0), row: rows.length, col: 0, kind: LAST_STOP, case: null, to: [] });
  return { act, stops, at, taken: at === null ? [] : [at], passed: [] };
}

/** A run of `act` with this deck, standing on the road's stop `si` (sim7's index), owing `owed` debts. */
function runAt(game: Game, act: ActNo, deck: readonly CardKey[], si: number, owed = 0, relics: readonly string[] = []): RunState {
  const run = initialRun(game, {
    seed: seed(1),
    difficulty: "regular",
    forced: {},
    deck: deck.map((k) => ({ card: cardId(k), upgraded: false, tier: 0 })),
    hp: 70,
    gold: 99,
    relics: relics.map((k) => relicId(k)),
    flags: [],
  });
  run.act = act;
  run.map = mapOf(act, ROAD.map((k) => [k]), stopId(si, 0));
  run.mech = { ...run.mech, [DEBT]: debtRun(owed) };
  return run;
}

const debtRun = (owed: number, extra: Partial<DebtRun> = {}): DebtRun => ({
  owed: Array.from({ length: owed }, (_, i): Debt => ({ id: i + 1, gift: null, from: "card" })),
  free: [],
  letOff: 0,
  nextId: owed + 1,
  offer: null,
  offers: [],
  ...extra,
});

/** sim7.py's decks: the starter, and the starter with a 540, a 360 and a Wind Up (six half turns). */
const SPIN: readonly CardKey[] = [...STARTER, "five_forty", "three_sixty", "wind_up"];
const DECKS: Readonly<Record<string, readonly CardKey[]>> = { starter: STARTER, spin: SPIN };

describe("the weighing", () => {
  it("LN345: reads the fights left before the boss from the map: each row's fights as their share of the stops a path reaches", () => {
    const run = runAt(game3, 1, STARTER, 0);
    run.map = mapOf(1, [["first"], ["fight", "fight", "rest"], ["hard", "shop"], ["rest"]], stopId(0, 0));
    expect(fightsLeft(game3, run)).toEqual({ plain: 2 / 3, hard: 1 / 2 });
    // From a stop of the middle row, only the rows after it; from the last Rest, nothing; before the first row, every row.
    run.map = { ...run.map, at: stopId(1, 2) };
    expect(fightsLeft(game3, run)).toEqual({ plain: 0, hard: 1 / 2 });
    run.map = { ...run.map, at: stopId(3, 0) };
    expect(fightsLeft(game3, run)).toEqual({ plain: 0, hard: 0 });
    run.map = { ...run.map, at: null };
    expect(fightsLeft(game3, run)).toEqual({ plain: 1 + 2 / 3, hard: 1 / 2 });
    // The road's stash: four plain fights and a hard one before the boss.
    expect(fightsLeft(game3, runAt(game3, 1, STARTER, 2))).toEqual({ plain: 4, hard: 1 });
  });

  it("LN345: prices the health ahead by the table, by act and tier: the fights left, the boss, and every later act", () => {
    const t = DEBT_TUNING.weigh.fightCost;
    const later = (a: "2" | "3") => t[a].plain + t[a].hard + t[a].boss + DEBT_TUNING.weigh.laterPlain * t[a].plain;
    expect(healthAhead(game3, runAt(game3, 1, STARTER, 2))).toEqual({ before: 4 * t["1"].plain + t["1"].hard, boss: t["1"].boss, later: later("2") + later("3"), fights: 6 });
    expect(healthAhead(game3, runAt(game3, 3, STARTER, 10))).toEqual({ before: 0, boss: t["3"].boss, later: 0, fights: 1 });
    // Standing on the boss (its fight under way): no boss of this act ahead, and no fight of it; the later acts' still are
    // (the T4 verifier's finding 16, W05).
    const atBoss = runAt(game3, 1, STARTER, 10);
    atBoss.map = { ...atBoss.map!, at: stopId(ROAD.length, 0) };
    expect(healthAhead(game3, atBoss)).toEqual({ before: 0, boss: 0, later: later("2") + later("3"), fights: 0 });
  });

  // sim7.py `weigh(run, g, act, si, 0)` with `R2=on`, on these runs (the T4 debt-hub seat's scratch, simweigh.py):
  // act, deck, the stop on ACT_PATH, debts owed, the gift, and what the simulation weighed it at. The spin deck's rows
  // moved at T5 (finding 5): the chance a 720 lets a debt go is read over the fights left in the act (`perFight`), so
  // at the stash's six fights it is the simulation's 0.6 and at the last Rest one fight's 0.14; and a debt owed beside
  // others costs what it adds to every Bailiff at the boss (finding 14). The rows owing none, at `pBlind`, are the
  // simulation's still.
  const SIM: readonly (readonly [ActNo, string, number, number, Gift, number])[] = [
    [1, "starter", 2, 0, "nerve", 3.465],
    [1, "starter", 5, 2, "speed", -46.83],
    [1, "starter", 10, 0, "nerve", -3.6975],
    [1, "spin", 2, 1, "speed", 4.826],
    [1, "spin", 10, 0, "nerve", 3.507],
    [1, "spin", 10, 0, "air", -3.269],
    [2, "starter", 2, 1, "air", -34.01],
    [2, "spin", 5, 0, "nerve", 22.7684],
    [2, "spin", 10, 2, "speed", -81.1865],
    [3, "starter", 2, 0, "nerve", 3.645],
    [3, "starter", 10, 2, "nerve", -102.3375],
    [3, "spin", 5, 1, "air", -36.3266],
    [3, "spin", 10, 0, "speed", -11.449],
  ];

  it("weighs each gift as the T3 simulation's weighing does on the same run (sim7.py `weigh`), the fights left read at T5", () => {
    // The simulation stood every Bailiff `bailiffHits` turns; the weighing stands him the turns the deck needs to fell
    // him, never fewer (T5 r2, looker-rules finding 6). With Bailiffs of 1 health the floor holds, and the simulation's
    // numbers are the weighing's; with the act's Bailiffs each debt costs as much or more, so each gift is worth as much
    // or less.
    // The simulation's shares too: T5 r2 priced Nerve and Luck by the leaf's own prices (tuning.ts `weigh.share`).
    const SIM_SHARE = { nerve: 0.3, grip: 0.2, luck: 0.2, speed: 0.2, air: 0.1 };
    const sim7 = withTuning({}, game3, { bailiff: { ...DEBT_TUNING.bailiff, hp: [1, 1, 1] }, weigh: { ...DEBT_TUNING.weigh, share: SIM_SHARE } });
    const stood = withTuning({}, game3, { weigh: { ...DEBT_TUNING.weigh, share: SIM_SHARE } });
    for (const [act, deck, si, owed, gift, v] of SIM) {
      const at = `act ${act}, ${deck}, stop ${si}, owing ${owed}, ${gift}`;
      expect(weighGift(sim7, runAt(sim7, act, DECKS[deck]!, si, owed), debtRun(owed), gift, 0), at).toBeCloseTo(v, 3);
      expect(weighGift(stood, runAt(stood, act, DECKS[deck]!, si, owed), debtRun(owed), gift, 0), at).toBeLessThanOrEqual(v + 1e-9);
    }
  });

  it("counts a 720 the deck can turn: five half turns of spin cards, Wind Ups and Bell-Metal Bearings; a half turn more each let-off under the rising bar", () => {
    expect(canTurn720(game3, runAt(game3, 1, STARTER, 2))).toBe(false);
    expect(canTurn720(game3, runAt(game3, 1, SPIN, 2))).toBe(true);
    // A 540 and a Kick Turn are four; Bell-Metal Bearings makes five.
    const four: CardKey[] = [...STARTER, "five_forty", "kick_turn"];
    expect(canTurn720(game3, runAt(game3, 1, four, 2))).toBe(false);
    expect(canTurn720(game3, runAt(game3, 1, four, 2, 0, [part("bell_metal_bearings")]))).toBe(true);
    const rise = withTuning({}, game3, { bar: "rise" });
    const five = runAt(rise, 1, [...four, "wind_up"], 2);
    expect(canTurn720(rise, five)).toBe(true);
    five.mech = { ...five.mech, [DEBT]: debtRun(0, { letOff: 1 }) };
    expect(canTurn720(rise, five)).toBe(false);
  });

  it("doubles Air's share in a deck of three spin cards", () => {
    const w = DEBT_TUNING.weigh;
    const share = (deck: readonly CardKey[], g: Gift) => weighTerms(game3, runAt(game3, 1, deck, 2)).share(g);
    expect(share(SPIN, "air")).toBe(w.share.air);
    expect(share([...SPIN, "frontside_180"], "air")).toBe(2 * w.share.air);
    expect(share([...SPIN, "frontside_180"], "nerve")).toBe(w.share.nerve);
  });

  it("prices a Bailiff at his hits by the act, and one more debt at what it adds to every Bailiff at the boss (T5 finding 14)", () => {
    const cost = (act: ActNo, others: number) => weighTerms(game3, runAt(game3, act, STARTER, 2)).bailiff(others);
    const one = cost(1, 0);
    // He stands the turns the starter needs to fell him, Winded (T5 r2, looker-rules finding 6), never under the floor.
    const stand = (act: ActNo) => Math.max(DEBT_TUNING.weigh.bailiffHits, DEBT_TUNING.bailiff.hp[act - 1]! / landsATurn(game3, runAt(game3, act, STARTER, 2)));
    expect(stand(1)).toBeGreaterThan(DEBT_TUNING.weigh.bailiffHits);
    expect(one).toBeCloseTo(stand(1) * DEBT_TUNING.bailiff.hit[0], 9);
    // Three Bailiffs at the boss, each half again bigger in hit and health for each of the other two: 3 x (2 x 2), less
    // two at 1.5 x 1.5 each: 12 - 4.5, seven and a half times the first.
    const all = (n: number) => n * (1 + DEBT_TUNING.bailiff.perOwed * (n - 1)) ** 2;
    expect(cost(1, 2)).toBeCloseTo(one * (all(3) - all(2)), 9);
    expect(cost(1, 2) / one).toBeCloseTo(7.5, 9);
    // The debts priced one by one add up to all of them together.
    expect(cost(1, 0) + cost(1, 1) + cost(1, 2)).toBeCloseTo(one * all(3), 9);
    expect(cost(3, 0)).toBeCloseTo(stand(3) * DEBT_TUNING.bailiff.hit[2], 9);
  });

  it("takes a second gift at one offer only if it is still worth its debt with the first owed", () => {
    const run = runAt(game3, 1, SPIN, 10);
    const r = debtRun(0);
    // Best first: Nerve's share is the largest.
    const both = weighedTakes(game3, run, r, ["speed", "nerve"]);
    expect(both[0]).toBe("nerve");
    expect(weighGift(game3, run, r, "speed", 1)).toBeLessThan(weighGift(game3, run, r, "speed", 0));
    expect(both.includes("speed")).toBe(weighGift(game3, run, r, "speed", 1) > DEBT_TUNING.weigh.margin);
    // The starter at the last Rest takes neither.
    expect(weighedTakes(game3, runAt(game3, 1, STARTER, 10), r, ["speed", "nerve"])).toEqual([]);
    // With a margin Speed clears alone and not with Nerve owed ahead of it, Nerve is taken and Speed is not (the T4
    // verifier's finding 16, W11: each gift weighed as the first taken took both).
    const alone = weighGift(game3, run, r, "speed", 0);
    const after = weighGift(game3, run, r, "speed", 1);
    const margin = (alone + after) / 2;
    expect(weighGift(game3, run, r, "nerve", 0)).toBeGreaterThan(margin);
    const tight = withTuning({}, game3, { weigh: { ...DEBT_TUNING.weigh, margin } });
    expect(weighedTakes(tight, run, r, ["speed", "nerve"])).toEqual(["nerve"]);
  });

  it("weighs on the map of the fixture game's own act when the run has no map: nothing before the boss", () => {
    const run = initialRun(fixture, { seed: seed(1), difficulty: "regular", forced: {}, hp: 70, gold: 99, relics: [], flags: [] });
    expect(fightsLeft(fixture, run)).toEqual({ plain: 0, hard: 0 });
    expect(Number.isFinite(weighGift(fixture, run, debtRun(0), "nerve", 0))).toBe(true);
  });
});
