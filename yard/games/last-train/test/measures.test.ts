// The forks' measures and LN280's four numbers (players/measures.ts), read on made-up records: each count is checked
// against its definition in bible/forks.json and the T3 simulation's (synthesis 13.2), with no fight played.

import { describe, expect, it } from "vitest";
import * as M from "../players/measures.ts";
import type { DummyRecord, FightRecord, PaybackRecord, RunRecord, TurnRecord } from "../players/record.ts";

const turn = (o: Partial<TurnRecord> = {}): TurnRecord => ({ turn: 1, hp: 80, share: 1, cars: 0, flatcars: 3, drag: 0, heat: 0, played: 0, laid: [], lever: "end", idle: "lost", ...o });

const fight = (o: Partial<FightRecord> = {}): FightRecord => ({
  tag: "run", fight: "a1_gate", act: 1, tier: "normal", trouble: "ahead", deck: "starter", player: "reference", seed: 1, flatcars: 3,
  won: true, capped: false, hpStart: 80, hpEnd: 70, dealt: 50, carDealt: 10, block: 5, acts: 1, lost: 0, relaid: 0, hooked: [], turns: [turn()], ...o,
});

const run = (o: Partial<RunRecord> = {}): RunRecord => ({ tag: "run", seed: 1, deck: "starter", player: "reference", loadout: [], result: "lost", actsCleared: 0, fights: [], offers: [], berths: [], ...o });

const records = (o: Partial<M.Records> = {}): M.Records => ({ ...M.NO_RECORDS, ...o });

/** Turns 1 to n, the idle reading on each from `idleFrom` (with that turn's share), the plays on each. */
const turns = (n: number, idleFrom: number | null, share: number, plays: Partial<TurnRecord>[] = []): TurnRecord[] =>
  Array.from({ length: n }, (_, i) => turn({ turn: i + 1, share: i + 1 === idleFrom ? share : 1, idle: idleFrom === null || i + 1 < idleFrom ? "lost" : i + 1 === idleFrom ? "won" : null, ...(plays[i] ?? {}) }));

const W: M.Windows = { early: [1, 3], late: [7, 9] };
const dummy = (o: Partial<DummyRecord>): DummyRecord => ({ tag: "starter", deck: "starter", hand: [], player: "reference", seed: 1, fight: "a1_hangman", dealt: [], turns: 9, ...o });

describe("the train that plays the fight (LN280's second and third numbers)", () => {
  it("reads the first turn whose plain ends win, strict only where the foes held half their health then", () => {
    expect(M.reached(fight({ turns: turns(4, null, 1) }))).toEqual({ at: null, strict: false });
    expect(M.reached(fight({ turns: turns(4, 2, 0.6) }))).toEqual({ at: 2, strict: true });
    expect(M.reached(fight({ turns: turns(4, 3, 0.4) }))).toEqual({ at: 3, strict: false });
  });

  it("shares by act, hard fights apart, the act each run first reaches it, and the later turns that differ from doing nothing", () => {
    const strict = fight({ act: 1, turns: turns(3, 1, 0.9, [{}, { played: 1 }, {}]) });
    const literal = fight({ act: 2, tier: "boss", turns: turns(3, 2, 0.2, [{}, { laid: ["coal_shovel"] }, { lever: "highball" }]) });
    const none = fight({ act: 3, tier: "elite", turns: turns(3, null, 1) });
    const p = M.playsItself(records({ runs: [run({ fights: [strict, literal] }), run({ fights: [none] })] }));
    expect(p.byAct["1"]).toEqual({ literal: M.shareOf(1, 1), strict: M.shareOf(1, 1) });
    expect(p.byAct["2"]).toEqual({ literal: M.shareOf(1, 1), strict: M.shareOf(0, 1) });
    expect(p.byAct["3"].literal).toEqual(M.shareOf(0, 1));
    expect(p.hard["2"].literal).toEqual(M.shareOf(1, 1));
    expect(p.hard["3"].literal).toEqual(M.shareOf(0, 1));
    expect(p.firstAct.literal).toEqual({ "1": 1, "2": 0, "3": 0, never: 1 });
    expect(p.firstAct.strict).toEqual({ "1": 1, "2": 0, "3": 0, never: 1 });
    // The strict fight's turns 1 to 3 (one plays); the literal fight adds its turns 2 and 3 (both differ).
    expect(p.later.strict).toEqual(M.shareOf(1, 3));
    expect(p.later.literal).toEqual(M.shareOf(3, 5));
  });

  it("counts a turn as doing something when it plays, lays or pulls the lever", () => {
    expect(M.differs(turn())).toBe(false);
    expect(M.differs(turn({ played: 1 }))).toBe(true);
    expect(M.differs(turn({ laid: ["brace"] }))).toBe(true);
    expect(M.differs(turn({ lever: "highball" }))).toBe(true);
    expect(M.differs(turn({ lever: "wide" }))).toBe(true);
  });
});

describe("payback (LN280's first number)", () => {
  const pb = (card: string, arm: "couple" | "play", seed: number, cum: number[], from: number | null = 1): PaybackRecord => ({ card, arm, seed, fight: "a1_gate", from, cum });

  it("is the first turn from which coupling is ahead by half a point and stays level, on seeds read in both arms", () => {
    const xs = [pb("headbutt", "couple", 1, [2, 4, 6, 8]), pb("headbutt", "play", 1, [6, 6, 6, 6]), pb("headbutt", "couple", 2, [2, 4, 6, 8]), pb("headbutt", "play", 2, [6, 6, 6, 6])];
    expect(M.payback(xs)["headbutt"]).toMatchObject({ turn: 4, n: 2 });
    // A seed one arm never reached is left out of both.
    expect(M.payback([...xs, pb("headbutt", "couple", 3, [50, 50, 50, 50]), pb("headbutt", "play", 3, [], null)])["headbutt"]).toMatchObject({ turn: 4, n: 2 });
  });

  it("is null for a card whose coupling falls behind again", () => {
    expect(M.payback([pb("brace", "couple", 1, [3, 1, 0]), pb("brace", "play", 1, [1, 2, 3])])["brace"]!.turn).toBeNull();
  });
});

describe("every carriage against half (LN280's fourth number)", () => {
  it("reads health and wins the half train gives up, by act", () => {
    const s = M.spread([
      fight({ tag: "spread-full", act: 2, hpEnd: 60 }),
      fight({ tag: "spread-half", act: 2, hpEnd: 40 }),
      fight({ tag: "spread-half", act: 2, won: false, hpEnd: 0 }),
    ])["2"];
    expect(s.full.hpLost).toBe(20);
    expect(s.half.hpLost).toBe(60);
    expect(s.hpSpread).toBe(40);
    expect(s.winSpread).toBe(0.5);
  });

  it("are four, and the spread fights are not read as the train that plays itself", () => {
    const f = M.fourNumbers(records({ fights: [fight({ tag: "spread-full", turns: turns(2, 1, 1) })] }));
    expect(Object.keys(f).sort()).toEqual(["differs", "hard", "payback", "playsItself", "spread"]);
    expect(f.playsItself["1"].literal.n).toBe(0);
  });
});

describe("the forks' measures", () => {
  it("first-activate: the starter's growth, the hands that clear the line, Act 1's share", () => {
    const base = [dummy({ dealt: [10, 10, 10, 0, 0, 0, 20, 20, 20] })];
    const hand = (seed: number, late: number) => dummy({ tag: "hand", seed, hand: ["rivet_gun", "mail_car", "cowcatcher"], dealt: [10, 10, 10, 0, 0, 0, late, late, late] });
    const m = M.firstFire(records({ dummies: [...base, hand(1, 30), hand(2, 20)] }), W, 2.5);
    expect(m.starter).toBe(2);
    expect(m.hands).toMatchObject({ k: 1, n: 2, mean: 2.5 });
  });

  it("highball: the lever's pulls a fight, those at Wide open, and the share of turns with one that does not end the fight", () => {
    const f = fight({ turns: [turn({ turn: 1, lever: "wide" }), turn({ turn: 2 }), turn({ turn: 3, lever: "highball" })] });
    const h = M.highball(records({ runs: [run({ fights: [f] })] }))["1"];
    expect(h.aFight).toBe(2);
    expect(h.wide).toBe(1);
    expect(h.notEnding).toEqual(M.shareOf(1, 3));
  });

  it("car-hit: cars lost and laid again, and the cars' share of the damage in Alongside fights", () => {
    const c = M.carHit(records({ fights: [fight({ trouble: "alongside", dealt: 40, carDealt: 10, lost: 2, relaid: 1 }), fight({ trouble: "ahead", dealt: 40, carDealt: 40 })] }))["1"];
    expect(c).toMatchObject({ fights: 2, lost: 1, relaid: 0.5, carShareAlongside: 0.25 });
  });

  it("dining-car: a card's pick rate is takes over offers", () => {
    const offers = [{ offered: ["dining_car", "mail_car"], taken: "dining_car" }, { offered: ["dining_car"], taken: null }, { offered: ["mail_car"], taken: "mail_car" }];
    const d = M.diningCar(records({ runs: [run({ offers })] }), ["dining_car", "mail_car"]);
    expect(d["dining_car"]!.picked).toEqual(M.shareOf(1, 2));
    expect(d["mail_car"]!.picked).toEqual(M.shareOf(1, 2));
  });

  it("hook: the share of what the hook took that is a starter, and the Act 1 boss fight", () => {
    const h = M.hook(records({ fights: [fight({ tier: "boss", hooked: ["headbutt", "coal_shovel", "brace"], hpEnd: 50 })] }), (k) => k === "headbutt" || k === "brace");
    expect(h.starters).toEqual(M.shareOf(2, 3));
    expect(h.boss.hpLost).toBe(30);
  });

  it("stacking: what the first copy and the second save", () => {
    const fs = [fight({ tag: "stack", deck: "plain", hpEnd: 50 }), fight({ tag: "stack", deck: "crew-1", hpEnd: 60 }), fight({ tag: "stack", deck: "crew-2", hpEnd: 75 })];
    const s = M.stacking(records({ fights: fs }), { salvage_crew: ["plain", "crew-1", "crew-2"] });
    expect(s["salvage_crew"]).toMatchObject({ hpLost: [30, 20, 5], first: 10, second: 15 });
  });

  it("chain: the Works' best turn and growth, and fights at the turn cap", () => {
    const c = M.chain(records({ dummies: [dummy({ dealt: [5, 5, 5] }), dummy({ tag: "works", dealt: [5, 5, 5, 0, 0, 0, 15, 40, 20] })], fights: [fight({ capped: true, won: false })] }), W);
    expect(c.bestTurn.most).toBe(40);
    expect(c.growth).toBe(5);
    expect(c.capped).toEqual(M.shareOf(1, 1));
  });

  it("flying-switch: each fitting's lift in runs won over none", () => {
    const fs = M.flyingSwitch(records({ runs: [run({ loadout: ["flying_switch"], result: "won" }), run({ loadout: ["brass_bell"] }), run({ loadout: [], result: "lost" })] }));
    expect(fs.lift).toEqual({ flyingSwitch: 1, brassBell: 0 });
  });

  it("hopper: the Ash deck over its Rivet Gun twin, by player", () => {
    const late = (deck: string, player: string, n: number) => dummy({ tag: "ash", deck, player, dealt: [0, 0, 0, 0, 0, 0, n, n, n] });
    const h = M.hopper(records({ dummies: [late("ash", "reference", 12), late("ash-rivets", "reference", 10), late("ash", "highball", 9), late("ash-rivets", "highball", 10)] }), W);
    expect(h["reference"]!.over).toBe(2);
    expect(h["highball"]!.over).toBe(-1);
  });

  it("armour-plate: Block a fight by trouble mark", () => {
    const a = M.armourPlate(records({ fights: [fight({ tag: "armour", trouble: "aboard", block: 30 }), fight({ tag: "armour", trouble: "aboard", block: 20 }), fight({ tag: "armour", trouble: "ahead", block: 4 })] }));
    expect(a.byMark["aboard"]).toEqual({ fights: 2, block: 25 });
    expect(a.byMark["ahead"]).toEqual({ fights: 1, block: 4 });
  });

  it("town: fights run to the cap and won, by player and deck", () => {
    const t = M.town(records({ fights: [fight({ tag: "town", player: "train-only", deck: "act2", capped: true, won: false }), fight({ tag: "town", player: "train-only", deck: "act2" })] }));
    expect(t["train-only|act2"]!.capped).toEqual(M.shareOf(1, 2));
    expect(t["train-only|act2"]!.won).toEqual(M.shareOf(1, 2));
  });
});
