// The forks' measures, LN315's five readings and T5's rows (players/measures.ts), read on made-up records: each count is
// checked against its words in bible/forks.json and the late notes, with no fight played. Carried from round 1: the five
// readings, the parties' reading and the cruise; round 1's half turns, gifts, routes and their forks are gone.

import { describe, expect, it } from "vitest";
import * as M from "../players/measures.ts";
import type { DebtRecord, FightRecord, RunRecord, TurnRecord, WaitRecord } from "../players/record.ts";

const turn = (o: Partial<TurnRecord> = {}): TurnRecord => ({
  turn: 1, end: "land", cards: 2, bar: M.bar({}), deals: 10, seven20: false, signature: 0, ultimates: 0, letGo: 0, godTrick: null, closingHit: 0, heldIn: 0, held: 0, heldLanded: 0, grip: 0, wipedOut: false, decayed: 0, lost: 0, owed: 0, bailiff: false, neutral: null, ...o,
});

const fight = (o: Partial<FightRecord> = {}): FightRecord => ({
  tag: "run", fight: "a1_sacks", act: 1, tier: "normal", party: "conscripts", deck: "run", player: "reference", seed: 1, won: true, capped: false, hpStart: 60, hpEnd: 54, maxHpStart: 70, maxHpEnd: 70,
  blessings: 0, working: 0, owedStart: 0, seven20s: 0, ultimates: { spin: 0, grind: 0, hands: 0, flip: 0 }, letGo: 0, seen: 0, cut: 0, bailiffs: 0, bailiffHp: 0, velvet: false, receiver: false, skated: false, turns: [turn()], ...o,
});

const debt = (o: Partial<DebtRecord> = {}): DebtRecord => ({ id: 1, god: "spin", blessing: "frenzy", act: 1, from: "stash", end: "owed", cut: 0, toll: 0, ...o });

const run = (o: Partial<RunRecord> = {}): RunRecord => ({
  tag: "run", seed: 1, player: "reference", offer: "weighed", plan: null, result: "lost", act: 1, actsCleared: 0, fights: [], offers: [], debts: [], blessings: [], mostBlessings: 0, free: false,
  deck: [], deckBar: M.bar({}), lead: null, parts: [], maxHp: 70, skated: false, ...o,
});

const wait = (o: Partial<WaitRecord> = {}): WaitRecord => ({ tag: "wait", deck: "strict-grind", fight: "a1_sacks", act: 1, seed: 1, waited: 0, lostBy: [], heldBy: [], fellsAllBy: [], won: true, capped: false, hpEnd: 50, turns: 5, heldUnpaid: 0, ...o });

/** A feat on the bar: four of a kind (a made-up stand-in for mechanics/feats.ts, so these tests read the measure alone). */
const ctx: M.MeasureCtx = { featOn: (b) => M.KIND_LIST.some((k) => b[k] >= 4), perRun: 8, waitTurns: 8, waitAt: 4, waitCost: 1 };
const records = (o: Partial<M.Records>): M.Records => ({ ...M.NO_RECORDS, ...o });

describe("LN315's five readings", () => {
  const letGoAct1 = run({ seed: 1, result: "won", debts: [debt({ end: "letGo" })], fights: [fight({ act: 1, letGo: 1, seven20s: 1, hpEnd: 58 }), fight({ act: 2, hpStart: 58, hpEnd: 50 })] });
  const letGoAct2 = run({ seed: 2, debts: [debt({ from: "rest", cut: 4 })], fights: [fight({ act: 1, hpEnd: 50 }), fight({ act: 2, letGo: 2, seven20s: 2 })] });
  const never = run({ seed: 3, fights: [fight({ act: 1, tier: "boss", bailiffs: 2, bailiffHp: 10, won: false })] });
  const r = M.readings([letGoAct1, letGoAct2, never]);

  it("1: counts runs that let a debt go, the act of each first, debts let go and 720s a run", () => {
    expect(r.letGo.runs).toEqual({ k: 2, n: 3, share: 0.667 });
    expect(r.letGo.firstAct).toEqual({ "1": 1, "2": 1, "3": 0, "4": 0, never: 1 });
    expect(r.letGo.perRun).toBe(1);
    expect(r.letGo.seven20sPerRun).toBe(1);
  });

  it("2: sets the wins of runs that took a blessing against runs that never did; a debt a card opened is no blessing taken", () => {
    expect(r.power.took).toEqual({ k: 2, n: 3, share: 0.667 });
    expect(r.power.wonTook).toEqual({ k: 1, n: 2, share: 0.5 });
    expect(r.power.wonNever).toEqual({ k: 0, n: 1, share: 0 });
    expect(M.readings([run({ debts: [debt({ from: "card" })] })]).power.took.k).toBe(0);
  });

  it("3: reads Bailiffs at a boss and outside, the health each took, most health cut a run, and a plain fight's health with a blessing working and with none", () => {
    expect(r.debtCost.bailiffs).toEqual({ atBoss: 2, outside: 0 });
    expect(r.debtCost.hpPerBailiff).toBe(5);
    expect(r.debtCost.cutPerRun).toBe(1.33);
    const g = M.readings([run({ fights: [fight({ working: 1, hpEnd: 58 }), fight({ hpEnd: 50 })] })]);
    expect(g.debtCost.plainHealth).toEqual({ working: 2, none: 10 });
  });

  it("4: reads the cruise: an Act 1 let-go run's plain fights by act, and its wins, against the rest", () => {
    expect(r.cruise.act1.won).toEqual({ k: 1, n: 1, share: 1 });
    expect(r.cruise.act1.plain).toEqual({ "1": 2, "2": 8, "3": null, "4": null });
    expect(r.cruise.rest.won).toEqual({ k: 0, n: 2, share: 0 });
  });

  it("5: reads the parties only where turns were read against the neutral foes; a Bailiff standing counts for the Bailiffs' party too", () => {
    expect(r.parties).toBeNull();
    const p = M.parties([fight({ party: "nuns", turns: [turn({ end: "ride", neutral: "land", bailiff: true }), turn({ neutral: "land" })] })]);
    expect(p!.byParty["nuns"]).toEqual({ k: 1, n: 2, share: 0.5 });
    expect(p!.byParty[M.BAILIFFS]).toEqual({ k: 1, n: 1, share: 1 });
    expect(p!.fifthOrMore).toEqual([M.BAILIFFS, "nuns"].sort());
  });
});

describe("T5's rows", () => {
  it("LN641: wins by the deck's lead kind, and among runs that land no 720", () => {
    const rs = M.rows(
      [
        run({ seed: 1, result: "won", lead: "spin", fights: [fight({ seven20s: 1 })] }),
        run({ seed: 2, lead: "spin" }),
        run({ seed: 3, result: "won", lead: "grind" }),
        run({ seed: 4, lead: null }),
      ],
      ctx,
    );
    expect(rs.byLead).toEqual({ grind: { k: 1, n: 1, share: 1 }, none: { k: 0, n: 1, share: 0 }, spin: { k: 1, n: 2, share: 0.5 } });
    expect(rs.with720).toEqual({ k: 1, n: 1, share: 1 });
    expect(rs.no720).toEqual({ k: 1, n: 3, share: 0.333 });
    expect(rs.no720ByLead["spin"]).toEqual({ k: 0, n: 1, share: 0 });
  });

  it("LN642: blessings taken and offers refused by act, the most held, runs holding three and holding all", () => {
    const rs = M.rows(
      [
        run({ offers: [{ act: 1, at: "stash", shown: 2, taken: 2 }, { act: 2, at: "rest", shown: 2, taken: 0 }], debts: [debt({ id: 1 }), debt({ id: 2, blessing: "edge" }), debt({ id: 3, act: 2, from: "card", blessing: null })], mostBlessings: 8 }),
        run({ offers: [{ act: 1, at: "stash", shown: 2, taken: 0 }], mostBlessings: 3 }),
      ],
      ctx,
    );
    expect(rs.offers.takenByAct).toEqual({ "1": 2, "2": 0, "3": 0, "4": 0 });
    expect(rs.offers.refusedByAct["1"]).toEqual({ k: 1, n: 2, share: 0.5 });
    expect(rs.offers.refusedByAct["2"]).toEqual({ k: 1, n: 1, share: 1 });
    expect(rs.offers.most).toBe(8);
    expect(rs.offers.threeOrMore).toEqual({ k: 2, n: 2, share: 1 });
    expect(rs.offers.full).toEqual({ k: 1, n: 2, share: 0.5 });
    expect(rs.byBlessing).toEqual({ edge: 1, frenzy: 1 });
  });

  it("Q2: each god's debts and how they ended", () => {
    const rs = M.rows([run({ debts: [debt({ god: "grind", end: "letGo" }), debt({ id: 2, god: "grind", end: "owed", cut: 8 }), debt({ id: 3, god: "flip", end: "handedBack", toll: 10 })] })], ctx);
    expect(rs.debtsByGod.grind).toEqual({ opened: 2, letGo: 1, handedBack: 0, owed: 1, cut: 8, toll: 0 });
    expect(rs.debtsByGod.flip).toEqual({ opened: 1, letGo: 0, handedBack: 1, owed: 0, cut: 0, toll: 10 });
    expect(rs.debtsByGod.spin.opened).toBe(0);
  });

  it("LN647: by act, a landing with a feat on its bar against each fight's strongest landing with none", () => {
    const four = M.bar({ grind: 4 });
    const rs = M.rows(
      [
        run({
          fights: [
            fight({ act: 1, turns: [turn({ deals: 30, bar: four }), turn({ deals: 12 }), turn({ deals: 20 })] }),
            fight({ act: 1, turns: [turn({ deals: 8 }), turn({ end: "ride", deals: 0 })] }),
            fight({ act: 2, turns: [turn({ deals: 50, bar: four })] }),
          ],
        }),
      ],
      ctx,
    );
    expect(rs.featDamage["1"]).toEqual({ feat: { landings: 1, deals: 30 }, strongestOther: { fights: 2, deals: 14, most: 20 } });
    expect(rs.featDamage["2"]).toEqual({ feat: { landings: 1, deals: 50 }, strongestOther: { fights: 0, deals: null, most: null } });
  });

  it("LN350, LN655: how turns end, the rides each god trick covered, wipe-outs, Grip spent and held hits a won fight never paid", () => {
    const rs = M.rows(
      [
        run({
          fights: [
            fight({ turns: [turn({ end: "ride", godTrick: "lastRail", grip: 1 }), turn({ end: "ride", godTrick: "deadHang", wipedOut: true }), turn({ end: "land", heldIn: 6 })] }),
            fight({ won: false, turns: [turn({ end: "stay" }), turn({ end: "ride", heldIn: 9 })] }),
          ],
        }),
      ],
      ctx,
    );
    expect(rs.turns.ends.ride).toEqual({ k: 3, n: 5, share: 0.6 });
    expect(rs.turns.ends.stay).toEqual({ k: 1, n: 5, share: 0.2 });
    expect(rs.turns.coversPerRun).toEqual({ spin: 0, grind: 1, hands: 1, flip: 0 });
    expect(rs.turns.wipeOutsPerRun).toBe(1);
    expect(rs.turns.gripPerRun).toBe(1);
    expect(rs.turns.heldUnpaidPerRun).toBe(6);
  });

  it("LN655: fights by length, with their wins and health", () => {
    const l = M.fightLengths([fight({ turns: [turn()] }), fight({ turns: [turn(), turn(), turn(), turn(), turn()], won: false, hpStart: 40 }), fight({ turns: [turn(), turn()], hpEnd: 50 })]);
    expect(l["1"]).toEqual({ fights: 1, won: { k: 1, n: 1, share: 1 }, health: 6 });
    expect(l["4+"]).toEqual({ fights: 1, won: { k: 0, n: 1, share: 0 }, health: 40 });
    expect(l["2"].health).toBe(10);
    expect(l["3"].fights).toBe(0);
  });

  it("LN643: runs that skated with Velvet", () => {
    expect(M.rows([run({ skated: true }), run()], ctx).secret).toEqual({ k: 1, n: 2, share: 0.5 });
  });
});

describe("the starter-alone level (LN640)", () => {
  it("reads where each run ended, and the share that died in Act 1 or 2", () => {
    const l = M.level([run({ act: 1 }), run({ act: 2, actsCleared: 1 }), run({ act: 3, actsCleared: 2 }), run({ act: 3, result: "won", actsCleared: 3 })]);
    expect(l.endedIn).toEqual({ "1": 1, "2": 1, "3": 1, "4": 0 });
    expect(l.diedEarly).toEqual({ k: 2, n: 4, share: 0.5 });
    expect(l.won).toEqual({ k: 1, n: 4, share: 0.25 });
    expect(l.actsCleared).toBe(1.5);
  });
});

describe("paired by seed", () => {
  it("averages a seed's runs in each population first, and gives the mean difference in points with two standard errors", () => {
    const a = [run({ seed: 1, result: "won" }), run({ seed: 2, result: "won" }), run({ seed: 3 })];
    const b = [run({ seed: 1 }), run({ seed: 2, result: "won" }), run({ seed: 3 }), run({ seed: 4, result: "won" })];
    expect(M.paired(a, b)).toEqual({ points: 33.33, pm: 66.67, seeds: 3 });
    expect(M.paired(a, [])).toBeNull();
    const twoPlans = [run({ seed: 1, result: "won" }), run({ seed: 1 })];
    expect(M.paired(twoPlans, [run({ seed: 1 })])!.points).toBe(50);
  });
});

describe("the forks' measures", () => {
  it("bargain: the six questions, each from its population's tag", () => {
    const r = records({
      runs: [
        run({ seed: 1, result: "won", lead: "spin", free: true, mostBlessings: 8, debts: [debt({ end: "letGo" })], fights: [fight({ bailiffs: 1, bailiffHp: 7 }), fight({ tier: "boss", bailiffs: 2, bailiffHp: 20 })] }),
        run({ seed: 2, lead: "flip" }),
        run({ tag: "offer-never", seed: 1 }),
        run({ tag: "offer-never", seed: 2 }),
        run({ tag: "offer-always", seed: 1 }),
        run({ tag: "unbound", seed: 1, result: "won" }),
        run({ tag: "unbound", seed: 2, result: "won" }),
        run({ tag: "stall", seed: 1 }),
        run({ tag: "lookahead", seed: 1, result: "won", offers: [{ act: 1, at: "stash", shown: 2, taken: 1 }] }),
        run({ tag: "forced:edge", seed: 1, result: "won" }),
        run({ tag: "forced:frenzy", seed: 2 }),
      ],
      fights: [fight({ tag: "placed", deck: "strict-spin", fight: "a4_park", act: 3, velvet: true, receiver: true, won: true }), fight({ tag: "placed", deck: "strict-spin", fight: "a4_park", act: 3, velvet: true, skated: true, won: true })],
    });
    const m = M.bargain(r, ctx);
    expect(m.q1.outsideBoss).toEqual({ bailiffs: 0.5, health: 3.5 });
    expect(m.q1.stall.againstBase).toEqual({ points: -100, pm: 0, seeds: 1 });
    expect(m.q2.spin.letGo).toBe(1);
    expect(m.q3.unbound.againstNever).toEqual({ points: 100, pm: 0, seeds: 2 });
    expect(m.q3.bound.againstNever).toEqual({ points: 50, pm: 100, seeds: 2 });
    expect(m.q4.byOffer).toEqual({ weighed: { k: 1, n: 2, share: 0.5 }, always: { k: 0, n: 1, share: 0 }, never: { k: 0, n: 2, share: 0 }, lookahead: { k: 1, n: 1, share: 1 } });
    expect(m.q4.refusedByAct.lookahead["1"]).toEqual({ k: 0, n: 1, share: 0 });
    expect(m.q4.road).toEqual({ full: { k: 1, n: 2, share: 0.5 }, free: { k: 1, n: 2, share: 0.5 }, wonFree: { k: 1, n: 1, share: 1 } });
    expect(Object.keys(m.q4.forced)).toEqual(["edge", "frenzy"]);
    expect(m.q4.forced["edge"]!.againstNever).toEqual({ points: 100, pm: 0, seeds: 1 });
    expect(m.q5.placed["strict-spin@a4_park"]).toMatchObject({ fights: 2, velvet: { k: 2, n: 2, share: 1 }, receiver: { k: 1, n: 2, share: 0.5 }, skated: { k: 1, n: 2, share: 0.5 } });
    expect(m.q6.byLead["spin"]).toEqual({ k: 1, n: 1, share: 1 });
  });

  it("signature: one kind and a splash less a strict deck and less an even mix, paired by seed over the plans", () => {
    const r = records({
      runs: [
        run({ tag: "plan:splash-spin", seed: 1, result: "won" }),
        run({ tag: "plan:splash-grind", seed: 1, result: "won" }),
        run({ tag: "plan:strict-spin", seed: 1, result: "won" }),
        run({ tag: "plan:strict-grind", seed: 1 }),
        run({ tag: "plan:mix", seed: 1 }),
      ],
    });
    const m = M.signature(r, ctx);
    expect(m.families).toEqual({ strict: { k: 1, n: 2, share: 0.5 }, splash: { k: 2, n: 2, share: 1 }, mix: { k: 0, n: 1, share: 0 } });
    expect(m.splashLessStrict).toEqual({ points: 50, pm: 0, seeds: 1 });
    expect(m.splashLessMix).toEqual({ points: 100, pm: 0, seeds: 1 });
    expect(m.plans["mix"]).toEqual({ k: 0, n: 1, share: 0 });
    // Plans alone: no wait or census record, so neither reading counts anything.
    expect(m.waiters).toEqual({});
    expect(m.census).toEqual({});
  });

  it("signature carries god-tricks's waiters (closed at T5 r7): each waiter's health and held hit by waited turn, judged where fights.safe-wait reads a wait", () => {
    const r = records({
      runs: [run({ tag: "plan:strict-hands", result: "won" })],
      waits: [
        wait({ deck: "strict-hands", waited: 4, lostBy: [2, 3, 4, 4], heldBy: [0, 2, 6, 14], fellsAllBy: [false, false, true, true], won: true, heldUnpaid: 14 }),
        wait({ deck: "strict-hands", waited: 4, lostBy: [2, 3, 4, 6], heldBy: [0, 2, 6, 14], fellsAllBy: [false, false, false, true], won: true, heldUnpaid: 0 }),
        wait({ deck: "strict-grind", waited: 2, lostBy: [6, 70], heldBy: [0, 0], fellsAllBy: [false, false], won: false }),
      ],
    });
    const m = M.signature(r, ctx);
    const hands = m.waiters["strict-hands"] as ReturnType<typeof M.waiting>[string];
    expect(hands.byTurn[3]).toEqual({ turn: 4, fights: 2, lost: 5, middle: 5, held: 14, fellsAll: { k: 2, n: 2, share: 1 } });
    expect(hands.byTurn[2]!.fellsAll).toEqual({ k: 1, n: 2, share: 0.5 });
    expect(hands.heldNeverPaid).toBe(7);
    expect(hands.perTurn).toBe(1.25);
    expect(hands.pays).toBe(true);
    const grind = m.waiters["strict-grind"] as ReturnType<typeof M.waiting>[string];
    expect(grind.byTurn[2]!.fights).toBe(0);
    expect(grind.perTurn).toBeNull();
    expect(m.plans["strict-hands"]).toEqual({ k: 1, n: 1, share: 1 });
  });

  it("signature carries spin-on's 540 census (closed at T5 r7): how far each census deck's runs get, and the fight each fell to", () => {
    const r = records({
      runs: [
        run({ tag: "census:540", actsCleared: 1, act: 2, fights: [fight({ tier: "boss" }), fight({ fight: "a2_boss", tier: "boss", act: 2, won: false })] }),
        run({ tag: "census:540", actsCleared: 0, fights: [fight({ fight: "a1_boss", tier: "boss", won: false })] }),
        run({ tag: "census:starter", actsCleared: 0, fights: [fight({ won: false })] }),
        run({ result: "won" }),
      ],
    });
    const m = M.signature(r, ctx);
    expect(m.census["540"]).toMatchObject({ runs: 2, actsCleared: 0.5, fellTo: { a1_boss: 1, a2_boss: 1 } });
    expect(m.census["540"]!.beat["1"]).toEqual({ k: 1, n: 2, share: 0.5 });
    expect(m.census["starter"]!.fellTo).toEqual({ a1_sacks: 1 });
  });

  it("every fork in the forks file has a measure, and measuresOf reads the arm's base runs and the starter-alone level", () => {
    expect(Object.keys(M.FORK_MEASURES).sort()).toEqual(["bargain", "signature"]);
    const out = M.measuresOf("signature", records({ runs: [run({ result: "won" }), run({ tag: "starter-alone", act: 1 })] }), ctx);
    expect(out.readings.runs).toBe(1);
    expect(out.level.diedEarly).toEqual({ k: 1, n: 1, share: 1 });
    expect(() => M.measuresOf("no-such-fork", M.NO_RECORDS, ctx)).toThrow(/no measure for fork no-such-fork/);
  });
});
