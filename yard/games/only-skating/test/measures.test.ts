// The forks' measures, LN315's five readings and T5's rows (players/measures.ts), read on made-up records: each count is
// checked against its words in bible/forks.json and the late notes, with no fight played.

import { describe, expect, it } from "vitest";
import * as M from "../players/measures.ts";
import type { DummyRecord, FightRecord, OfferRecord, RunRecord, TurnRecord } from "../players/record.ts";

const turn = (o: Partial<TurnRecord> = {}): TurnRecord => ({ turn: 1, end: "land", tricks: 2, dealt: 10, half: 0, owed: 0, winded: false, bailiff: false, lost: 0, held: 0, bailed: 0, neutral: null, ...o });

const fight = (o: Partial<FightRecord> = {}): FightRecord => ({
  tag: "run", fight: "a1-sacks", act: 1, tier: "normal", party: "conscripts", deck: "run", player: "reference", seed: 1, won: true, capped: false, hpStart: 60, hpEnd: 54,
  gifts: [], free: [], owedStart: 0, seven20s: 0, letOffs: 0, opened: 0, paid: 0, bailiffs: 0, bailiffHp: 0, turns: [turn()], ...o,
});

const offer = (o: Partial<OfferRecord> = {}): OfferRecord => ({ act: 1, at: "rest", shown: ["nerve", "luck"], taken: [], menu: 0, ...o });

const run = (o: Partial<RunRecord> = {}): RunRecord => ({
  tag: "run", seed: 1, player: "reference", offer: "weighed", result: "lost", act: 1, actsCleared: 0, fights: [], offers: [], gifts: [], halvesMost: 0, routes: [], deck: [], free: [], dead: [], ...o,
});

const dummy = (o: Partial<DummyRecord> = {}): DummyRecord => ({ tag: "starter", deck: "starter", hand: [], handNo: -1, pool: "dev", player: "reference", seed: 1, fight: "a1-boss", dealt: [5, 5, 5, 5, 5, 5, 5, 5, 5], turns: 9, ...o });

const ctx: M.MeasureCtx = { windows: { early: [1, 3], late: [7, 9] }, line: 2, halvesFor: 5 };
const records = (o: Partial<M.Records>): M.Records => ({ ...M.NO_RECORDS, ...o });

describe("LN315's five readings", () => {
  const letOffAct1 = run({ seed: 1, result: "won", gifts: [{ act: 1, gift: "nerve", from: "stash" }], fights: [fight({ act: 1, letOffs: 1, seven20s: 1, hpEnd: 58 }), fight({ act: 2, hpStart: 58, hpEnd: 50 })] });
  const letOffAct2 = run({ seed: 2, gifts: [{ act: 1, gift: "luck", from: "rest" }], fights: [fight({ act: 1, hpEnd: 50 }), fight({ act: 2, letOffs: 2, seven20s: 2 })] });
  const never = run({ seed: 3, fights: [fight({ act: 1, tier: "boss", bailiffs: 2, bailiffHp: 10, paid: 1, won: false })] });
  const r = M.readings([letOffAct1, letOffAct2, never]);

  it("1: counts runs that let a debt go, the act of each first let-off, and 720s a run", () => {
    expect(r.letOff.runs).toEqual({ k: 2, n: 3, share: 0.667 });
    expect(r.letOff.firstAct).toEqual({ "1": 1, "2": 1, "3": 0, never: 1 });
    expect(r.letOff.perRun).toBe(1);
    expect(r.letOff.seven20sPerRun).toBe(1);
  });

  it("2: sets the wins of runs that took the power against runs that never did", () => {
    expect(r.power.took).toEqual({ k: 2, n: 3, share: 0.667 });
    expect(r.power.wonTook).toEqual({ k: 1, n: 2, share: 0.5 });
    expect(r.power.wonNever).toEqual({ k: 0, n: 1, share: 0 });
  });

  it("3: reads Bailiffs at a boss and outside, the health each took, gifts taken back, and a plain fight's health with a gift working and without", () => {
    expect(r.debtCost.bailiffs).toEqual({ atBoss: 2, outside: 0 });
    expect(r.debtCost.hpPerBailiff).toBe(5);
    expect(r.debtCost.takenBack).toBe(1);
    const g = M.readings([run({ fights: [fight({ gifts: ["nerve"], hpEnd: 58 }), fight({ hpEnd: 50 })] })]);
    expect(g.debtCost.plainHealth).toEqual({ withGift: 2, without: 10 });
  });

  it("4: reads the cruise: an Act 1 let-off run's plain fights by act, and its wins, against the rest", () => {
    expect(r.cruise.act1.won).toEqual({ k: 1, n: 1, share: 1 });
    expect(r.cruise.act1.plain).toEqual({ "1": 2, "2": 8, "3": null });
    expect(r.cruise.rest.won).toEqual({ k: 0, n: 2, share: 0 });
  });

  it("5: reads the parties only where turns were read against the neutral foes", () => {
    expect(r.parties).toBeNull();
    const p = M.readings([run({ fights: [fight({ party: "keepers", turns: [turn({ end: "ride", neutral: "land" }), turn({ end: "land", neutral: "land" })] })] })]).parties!;
    expect(p.byParty["keepers"]).toEqual({ k: 1, n: 2, share: 0.5 });
    expect(p.fifthOrMore).toEqual(["keepers"]);
  });
});

describe("the parties that change the turn's end (LN352; fork ride-pays)", () => {
  it("count a turn against its fight's party, and against the Bailiffs where one stood", () => {
    const p = M.parties([
      fight({ party: "nuns", turns: [turn({ neutral: "land" }), turn({ neutral: "land" }), turn({ neutral: "land" }), turn({ neutral: "land" }), turn({ neutral: "land", end: "ride", bailiff: true })] }),
      fight({ party: "brutes", turns: [turn({ neutral: "ride" })] }),
    ])!;
    expect(p.byParty).toEqual({ brutes: { k: 1, n: 1, share: 1 }, collectors: { k: 1, n: 1, share: 1 }, nuns: { k: 1, n: 5, share: 0.2 } });
    expect(p.fifthOrMore).toEqual(["brutes", "collectors", "nuns"]);
    expect(p.underTenth).toEqual([]);
  });
});

describe("T5's rows", () => {
  it("give wins by route, by no 720 and by fewer than five half turns (LN347)", () => {
    const x = M.rows([run({ result: "won", routes: ["seven-twenty"], halvesMost: 6, fights: [fight({ seven20s: 1 })] }), run({ routes: [], halvesMost: 2 }), run({ routes: ["long-line", "seven-twenty"], halvesMost: 5 })], 5);
    expect(x.byRoute).toEqual({ "long-line": { k: 0, n: 1, share: 0 }, none: { k: 0, n: 1, share: 0 }, "seven-twenty": { k: 1, n: 2, share: 0.5 } });
    expect(x.never720).toEqual({ k: 0, n: 2, share: 0 });
    expect(x.neverFive).toEqual({ k: 0, n: 1, share: 0 });
  });

  it("give wins by the offer's arm (LN348)", () => {
    expect(M.rows([run({ offer: "never", result: "won" }), run({ offer: "always" }), run({ offer: "never" })], 5).byOffer).toEqual({ always: { k: 0, n: 1, share: 0 }, never: { k: 1, n: 2, share: 0.5 } });
  });

  it("set the plain fights after a let-off against their twins with the freed gift dealt dead (LN349)", () => {
    const x = M.rows([run({ fights: [fight({ fight: "a2-seal", act: 2, hpEnd: 56 })], dead: [fight({ tag: "dead", fight: "a2-seal", act: 2, hpEnd: 50 })] })], 5);
    expect(x.dead).toEqual({ fights: 1, played: 4, dead: 10 });
  });

  it("give the riding share of all turn ends and of those with a line, bails a run and Bailiffs outside a boss (LN350)", () => {
    const x = M.rows([run({ fights: [fight({ bailiffs: 1, turns: [turn({ end: "ride", bailed: 1 }), turn({ end: "land" }), turn({ end: "none" }), turn({ end: "land" })] })] })], 5);
    expect(x.riding).toEqual({ ride: { k: 1, n: 4, share: 0.25 }, rideOfLines: { k: 1, n: 3, share: 0.333 }, bailsPerRun: 1, bailiffsOutsidePerRun: 1 });
  });

  it("count gifts by gift, the most taken and its share (LN351)", () => {
    const x = M.rows([run({ gifts: [{ act: 1, gift: "nerve", from: "stash" }, { act: 2, gift: "nerve", from: "rest" }, { act: 2, gift: "luck", from: "rest" }] })], 5);
    expect(x.gifts).toEqual({ byGift: { nerve: 2, luck: 1 }, top: "nerve", topShare: { k: 2, n: 3, share: 0.667 } });
  });

  it("count Winded turns and Hold spent a run (LN353)", () => {
    const x = M.rows([run({ fights: [fight({ turns: [turn({ winded: true, held: 2 }), turn({ winded: true })] })] }), run()], 5);
    expect(x.windedHeld).toEqual({ windedPerRun: 1, heldPerRun: 1, windedRuns: { k: 1, n: 2, share: 0.5 }, heldRuns: { k: 1, n: 2, share: 0.5 } });
  });
});

describe("the routes measure's reading", () => {
  const base = [dummy(), dummy({ seed: 2 })];
  const partners = [dummy({ tag: "seven-twenty", deck: "seven-twenty", dealt: [5, 5, 5, 5, 5, 5, 20, 20, 20] })];
  const alone = [dummy({ tag: "seven-twenty-alone", deck: "seven-twenty-alone", dealt: [5, 5, 5, 5, 5, 5, 5, 5, 5] })];
  const hand = (h: number, late: number) => dummy({ tag: "hand:seven-twenty", deck: "starter", handNo: h, hand: ["three_sixty"], dealt: [5, 5, 5, 5, 5, 5, late, late, late] });

  it("reads late damage over the starter's early, and the share of hands that clear the line", () => {
    const x = M.routeReading([...base, ...partners, ...alone, hand(0, 15), hand(1, 5), hand(2, 11)], "seven-twenty", ctx.windows, ctx.line);
    expect(x).toEqual({ line: 2, starter: 1, partners: 4, alone: 1, hands: { k: 2, n: 3, share: 0.667, mean: 2.07 } });
  });

  it("reads a fight only to the turns it reached", () => {
    expect(M.windowDealt([dummy({ dealt: [1, 2, 3], turns: 3 }), dummy({ dealt: [3, 4, 5, 9, 9, 9, 9], turns: 7 })], [1, 3])).toBe(3);
    expect(M.windowDealt([dummy({ turns: 6 })], [7, 9])).toBeNull();
  });

  it("keeps the confirm pool apart from the dev pool (fork quick-line)", () => {
    const conf = base.map((d) => ({ ...d, pool: "confirm" }));
    const x = M.quickLine(records({ dummies: [...base, ...conf, dummy({ tag: "quick-line", deck: "quick-line", pool: "confirm", dealt: [5, 5, 5, 5, 5, 5, 15, 15, 15] })] }), ctx);
    expect(x.dev.partners).toBeNull();
    expect(x.confirm.partners).toBe(3);
  });
});

describe("the forks' measures", () => {
  it("unwind: 720s a run for spin decks and for the rest", () => {
    const x = M.unwind(records({ runs: [run({ halvesMost: 6, fights: [fight({ seven20s: 2 })] }), run({ halvesMost: 5 }), run({ halvesMost: 4, fights: [fight({ seven20s: 1 })] })] }), ctx);
    expect(x.spin).toEqual({ runs: 2, perRun: 1, anyRun: { k: 1, n: 2, share: 0.5 } });
    expect(x.rest).toEqual({ runs: 1, perRun: 1, anyRun: { k: 1, n: 1, share: 1 } });
  });

  it("letoff-when: runs won under each offer the reference player played", () => {
    const x = M.letoffWhen(records({ runs: [run({ result: "won" }), run({ tag: "offer-always", offer: "always" }), run({ tag: "offer-never", offer: "never", result: "won" }), run({ tag: "lookahead", player: "lookahead", result: "won" })] }));
    expect(x.byOffer).toEqual({ always: { k: 0, n: 1, share: 0 }, never: { k: 1, n: 1, share: 1 }, weighed: { k: 1, n: 1, share: 1 } });
  });

  it("gift-size: the act after a run's first let-off against its Act 1 plain fights, and Act 1 let-off runs won", () => {
    const x = M.giftSize(records({ runs: [run({ result: "won", fights: [fight({ act: 1, hpEnd: 50, letOffs: 1 }), fight({ act: 2, hpEnd: 56 })] }), run({ fights: [fight({ act: 1, hpEnd: 56 })] })] }));
    expect(x.cruise).toEqual({ runs: 1, laterLessAct1: -6 });
    expect(x.act1LetOffWon).toEqual({ k: 1, n: 1, share: 1 });
  });

  it("breath: owed turns outside a boss, those followed by a Winded turn, those a hit took health on", () => {
    const f = fight({ bailiffs: 1, turns: [turn({ owed: 1, lost: 3 }), turn({ owed: 1, winded: true }), turn({ owed: 0, lost: 4 })] });
    const boss = fight({ tier: "boss", bailiffs: 3, turns: [turn({ owed: 2, lost: 9 })] });
    const x = M.breath(records({ runs: [run({ fights: [f, boss] })] }));
    expect(x.owedTurns).toBe(2);
    expect(x.winded).toEqual({ k: 1, n: 2, share: 0.5 });
    expect(x.hit).toEqual({ k: 1, n: 2, share: 0.5 });
    expect(x.bailiffsOutside).toBe(1);
  });

  it("ride-pays: the starter's riding share in Act 1's plain fights and the parties that change the turn's end", () => {
    const x = M.ridePays(records({ fights: [fight({ tag: "starter-act1", turns: [turn({ end: "ride" }), turn(), turn(), turn()] })], runs: [run({ fights: [fight({ turns: [turn({ neutral: "ride" })] })] })] }));
    expect(x.starter).toEqual({ k: 1, n: 4, share: 0.25 });
    expect(x.changing).toBe(1);
  });

  it("draw-grows: each deck against its smaller self", () => {
    const x = M.drawGrows(records({ fights: [fight({ tag: "grown", deck: "bargain-act2" }), fight({ tag: "smaller", deck: "bargain-act2-less", won: false })] }));
    expect(x["bargain-act2"]).toEqual({ grown: { won: { k: 1, n: 1, share: 1 }, health: 6 }, smaller: { won: { k: 0, n: 1, share: 0 }, health: 60 }, holds: true });
  });

  it("scout-twice: 720s a fight with none, one and two Scouts, and each Scout's gain", () => {
    const x = M.scoutTwice(records({ fights: [fight({ tag: "scout", deck: "spin-scout-0" }), fight({ tag: "scout", deck: "spin-scout-1", seven20s: 1 }), fight({ tag: "scout", deck: "spin-scout-2", seven20s: 3 })] }));
    expect(x).toEqual({ perFight: { none: 0, one: 1, two: 3 }, first: 1, second: 2, twoOverOne: 3 });
  });

  it("offer: for each player, wins, the share refused by act, gifts taken against the menu's answer", () => {
    const ref = run({ result: "won", gifts: [{ act: 1, gift: "nerve", from: "stash" }], offers: [offer({ at: "stash", shown: ["nerve"], taken: ["nerve"], menu: 1 }), offer({ act: 2 })] });
    const look = run({ tag: "lookahead", player: "lookahead", gifts: [{ act: 2, gift: "luck", from: "rest" }, { act: 2, gift: "nerve", from: "rest" }], offers: [offer({ act: 2, taken: ["nerve", "luck"], menu: 1 })] });
    const x = M.offer(records({ runs: [ref, look] })) as Record<string, ReturnType<typeof M.offer>[string]>;
    const r = x["reference"] as { won: M.Share; refused: Record<string, M.Share>; takenAll: M.Share; tookOverMenu: number };
    const l = x["lookahead"] as { refused: Record<string, M.Share>; takenAll: M.Share; tookOverMenu: number };
    expect(r.won).toEqual({ k: 1, n: 1, share: 1 });
    expect(r.refused).toEqual({ "1": { k: 0, n: 1, share: 0 }, "2": { k: 1, n: 1, share: 1 }, "3": { k: 0, n: 0, share: null } });
    expect(r.tookOverMenu).toBe(0);
    expect(l.takenAll).toEqual({ k: 1, n: 1, share: 1 });
    expect(l.tookOverMenu).toBe(1);
  });

  it("every fork has a measure, and an unknown fork is refused", () => {
    for (const id of ["step-720", "unwind", "letoff-when", "gift-size", "breath", "ride-pays", "hold-reader", "quick-line", "draw-grows", "scout-twice", "offer"]) expect(M.FORK_MEASURES[id], id).toBeTypeOf("function");
    expect(() => M.measuresOf("no-such-fork", M.NO_RECORDS, ctx)).toThrow(/no measure for fork no-such-fork/);
    const m = M.measuresOf("unwind", records({ runs: [run(), run({ tag: "offer-never", offer: "never" })] }), ctx);
    expect(m.readings.runs).toBe(1);
  });
});
