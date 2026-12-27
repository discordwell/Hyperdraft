// The battle over the city, by the owner's rules of 2026-12-26 (rules/siege.ts): how the lights grow, who has Swarmers and where they go, what the black brings, and how it ends.

import { describe, expect, test } from "vitest";
import { rules } from "../client/fight/rules.ts";
import type { Fight } from "../client/fight/seam.ts";
import { heldBy, start } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { EACH, growsAt, harderAt, putsOutAt } from "../rules/siege.ts";
import { allowed, ask, board, end, events, K, night, press } from "./board.ts";

/** A battle as it is laid before it begins. */
const lay0 = { seed: 3, group: "talok", act: 3, rank: "boss", containers: 0, blood: 70, max: 70, hits: 1, hulls: 1, battle: true, places: ["plain", "plain", "plain", "plain", "plain"], deck: Array.from({ length: 12 }, (_, i) => ({ uid: `c${i}`, id: "palm", way: null })), people: [], begins: [], carry: {} };
/** Ships that do nothing, held or loose. */
const ship = (pull: number, caught?: true) => ({ hull: 90, pull, acts: [], ...(caught && { caught }) });
const sent = (s: State): Record<string, number> => Object.fromEntries(ask(s).swarm());

describe("the lights", () => {
  test("grow by 1 a turn, from 10 on by 2, from 20 by 3, from 30 by 4 while every ship is held; the black does the same; and with too few for a single Swarmer nothing grows", () => {
    const by = (lights: number): number => end(board({ hand: ["palm"], foes: [ship(3, true)], battle: "f1", lights })).lights - lights;
    expect([EACH, 9, 10, 19, 20, 29, 30].map(by)).toEqual([1, 1, 2, 2, 3, 3, 4]);
    expect([-EACH, -9, -10, -19, -20, -29, -30].map(by)).toEqual([-1, -1, -2, -2, -3, -3, -4]);
    expect([EACH - 1, 0, 1 - EACH].map(by)).toEqual([0, 0, 0]);
    for (const lights of [EACH - 1, 0, 1 - EACH]) { const s = board({ hand: ["palm"], foes: [ship(3)], battle: true, lights }); expect([sent(s), end(s).blood]).toEqual([{}, 70]); }
  });
  test("a loose ship puts some out, and takes the light at the most: it never brings the black", () => {
    const s = board({ hand: ["palm"], foes: [ship(3, true), ship(99)], battle: "f1", lights: 25 });
    expect(end(s).lights).toBe(25 + 3 - putsOutAt(25));
    expect(end(board({ hand: ["palm"], foes: Array.from({ length: 5 }, () => ship(99)), battle: "f1", lights: 2 })).lights).toBe(0);
  });
  test("all 40 lit wins, whatever still stands; all 40 black loses, whatever blood she has", () => {
    const at = (lights: number) => end(board({ hand: ["palm"], foes: [ship(3, true), ship(3, true)], battle: "f1", lights }));
    expect([at(37), at(35)].map((s) => [s.over, s.lights, s.foes.length])).toEqual([["won", 40, 2], [null, 39, 2]]);
    // Whoever draws it is told by which way it is won, and who is left to turn and run.
    expect(events(board({ hand: ["palm"], foes: ["talok", ship(3, true)], battle: "f2", lights: 38 }), "end").find((e) => (e as { t: string }).t === "flees")).toEqual({ t: "flees", id: "f1", to: ["f2"], why: "lit" });
    expect([at(-37), at(-35)].map((s) => [s.over, s.lights])).toEqual([["lost", -40], [null, -39]]);
  });
});

// "I figured that if you had a position where you could get all 40 lights on, you were basically about to win. and no we are just starting phase 2" (the owner, 2026-12-27).
describe("for every 10 lights the city strikes the flagship once", () => {
  const hull = (s: State, id = "f1"): number => s.foes.find((f) => f.id === id)?.hull ?? 0;
  const over = (kind: string, lights: number, battle: object = {}): State => { const s = board({ hand: ["palm"], foes: [kind, ship(3, true)], battle: "f2", lights, blood: 900 }); return { ...s, max: 900, battle: { aim: "f2", ...battle } }; };
  test("a quarter of its whole hull goes, once at each mark", () => {
    for (const kind of ["talok", "everythingInItsPlace"]) {
      const s = over(kind, 39 - growsAt(39)), whole = hull(s), took = (x: State): number => events(x, "end").reduce<number>((n, e) => n + ((e as { t: string }).t === "storm" ? (e as { n: number }).n : 0), 0);
      const calm = (x: State): State => ({ ...x, foes: x.foes.map((f) => ({ ...f, kept: 9, still: 9 })) });
      expect([took(calm({ ...s, lights: 9 })), took(calm({ ...s, lights: 19 })), took(calm({ ...s, lights: 28 })), took(calm({ ...s, lights: 12 }))]).toEqual([Math.ceil(whole / 4), Math.ceil(whole / 4), Math.ceil(whole / 4), 0]);
      // It fell back and rose again: that mark is passed.
      expect(took(calm({ ...s, lights: 9, battle: { aim: "f2", stormed: 10 } }))).toBe(0);
    }
  });
  // Its hull fell from 431 to 146 in the look ahead, and two players took that for the work of the hand they had just laid on it (2026-12-27).
  test("the turn before, the ship it will strike says how much of that is the city's, and in every other turn it says nothing", () => {
    for (const kind of ["talok", "everythingInItsPlace"]) {
      const says = (lights: number): readonly unknown[] => { const s = board({ hand: ["palm"], foes: [kind, "picket"], battle: "f2", lights, blood: 900 }), f = { ...s, foes: s.foes.map((x) => ({ ...x, kept: 9, still: 9 })) } as unknown as Fight; return rules.signs(f, f.foes[0]!, rules.ends(f)).icons.filter((q) => q.icon === "missile").map((q) => q.n); };
      expect([says(8), says(9), says(12)]).toEqual([[], [`−${Math.ceil(hull(over(kind, 9)) / 4)}`], []]);
    }
  });
  test("what is lit as she lands strikes before her first turn, and in the dark nobody strikes", () => {
    const lands = (kind: string, lights: number): readonly number[] => { const s = start(K, { ...lay0, foes: [kind, ...(kind === "appeal" ? [] : ["picket"])], ...(kind === "appeal" ? { back: ["picket", "cutter", "monitor"].map((k) => ({ kind: k, blood: 0 })) } : {}), lights } as unknown as Parameters<typeof start>[1]); return s.foes.filter((f) => f.kind === kind || f.memo["blood"] !== undefined).filter((f) => f.kind !== "appeal").map((f) => 5 * Math.round((20 * f.hull) / f.max)); };
    expect(["talok", "everythingInItsPlace", "appeal"].map((kind) => [-12, 9, 14, 23, 31].map((lights) => lands(kind, lights)[0]))).toEqual(Array.from({ length: 3 }, () => [100, 100, 75, 50, 25]));
  });
  test("the board tells those strikes from the whole hull down to what is left of it, one after another", () => {
    for (const kind of ["talok", "everythingInItsPlace", "appeal"]) for (const [lights, many] of [[9, 0], [14, 1], [31, 3]] as const) {
      const s = start(K, { ...lay0, foes: [kind, ...(kind === "appeal" ? [] : ["picket"])], ...(kind === "appeal" ? { back: ["picket", "cutter", "monitor"].map((k) => ({ kind: k, blood: 0 })) } : {}), lights } as unknown as Parameters<typeof start>[1]), told = rules.strikesFirst!(s as unknown as Fight), hurts = told.filter((e) => e.t === "hurt");
      expect([kind, lights, told.filter((e) => e.t === "storm").length]).toEqual([kind, lights, many]); if (many === 0) continue;
      const struck = s.foes.find((f) => f.id === hurts[0]!.id)!; expect([hurts[0]!.left! + hurts[0]!.n!, hurts.at(-1)!.left]).toEqual([struck.max, struck.hull]);
    }
  });
  test("it can break it, and then the battle is won", () => {
    const s = over("talok", 19), then = end({ ...s, foes: s.foes.filter((f) => f.kind === "talok").map((f) => ({ ...f, hull: 9, kept: 9, still: 9 })) });
    expect([then.over, then.foes.length]).toEqual(["won", 0]);
  });
  test("what hurts a shutter hurts the Absolute as much", () => {
    const s = board({ hand: ["palm:5"], foes: ["everythingInItsPlace", "station"], on: { a0: "f2" }, battle: "f1", lights: 0, blood: 900 });
    expect(hull(s) - hull(end(s))).toBe(5);
  });
});

// One broke Talok's ship, did not know whether that wins, and bled to death before the Maul and the Looter in that same turn (a player, 2026-12-27).
describe("with the flagship gone the battle is won, whoever is left", () => {
  const others = ["ram", { hull: 90, pull: 9, acts: [{ t: "shot", rib: 1, n: 30 }] }] as const;
  test("broken in her own turn, the others run at once, nobody strikes any more, and the turn's end wins", () => {
    const s = board({ hand: ["palm"], foes: [{ kind: "talok", hull: 5 }, ...others], on: { a0: "c0" }, crates: 3, battle: "f1", lights: 0, blood: 30, wounds: { 2: 8 }, habit: { threw: 0, held: 5, kept: 0 } });
    const broke = press(s, "throw:c0:f1"), runs = events(s, "throw:c0:f1").find((e) => (e as { t: string }).t === "flees");
    expect([broke.foes, broke.over, runs]).toEqual([[], null, expect.objectContaining({ id: "f1", to: ["f2", "f3"] })]);
    expect([end(broke).over, end(broke).blood]).toEqual(["won", 30 - 8]);
  });
  test("broken by the squeeze as the turn ends, before her wounds bleed: she lives, and has won", () => {
    const s = board({ hand: ["palm:9"], foes: [{ kind: "talok", hull: 5 }, ...others], on: { a0: "f1" }, battle: "f2", lights: 5, blood: 6, wounds: { 2: 8 }, habit: { threw: 0, held: 0, kept: 5 } }), won = end(s);
    expect([won.over, won.blood]).toEqual(["won", 1]);
  });
  test("any other ship that breaks makes nobody run", () => {
    expect(end(board({ hand: ["palm:9"], foes: ["talok", { hull: 3, pull: 2, acts: [] }], on: { a0: "f2" }, battle: "f1", lights: 5, blood: 60 })).foes.map((f) => f.kind)).toContain("talok");
  });
});

describe("Swarmers, one for every so many lights, are sent to one thing a turn", () => {
  test("to a ship: as many as hold it, the others evenly over the other ships, and none of her hands changes that; they hold it, so that it neither acts nor puts out a light", () => {
    const o = { hand: ["palm", "palm"], foes: [{ hull: 90, pull: 4, acts: [{ t: "shot", rib: 2, n: 9 }] }, ship(9), ship(9)], battle: "f1", lights: 9 * EACH };
    const s = board(o);
    expect(sent(s)).toEqual({ f1: 4, f2: 3, f3: 2 });
    expect(sent(board({ ...o, on: { a0: "f1", a1: "f2" } }))).toEqual(sent(s));
    const then = end(s);
    expect([then.wounds[2]?.n, then.foes.map((f) => f.hull), then.lights]).toEqual([0, [86, 87, 88], 9 * EACH + growsAt(9 * EACH) - 2 * putsOutAt(9 * EACH)]);
  });
  test("what they hold a hand can set before a bay, and it stays there when the hand has let go", () => {
    const s = press(board({ hand: ["palm"], foes: [ship(4), { hull: 30, pull: 99, acts: [{ t: "shot", rib: 1, n: 5 }] }], battle: "f1", lights: 5 * EACH }), "grab:a0:f1", "put:f1:1", "drop:a0");
    expect(heldBy(s.arms[0]!)).toEqual([]);
    const then = end(s); expect([then.wounds[1]?.n, then.foes[0]?.hull]).toEqual([0, 90 - 4 - 5 - /* that blow is as much harder as the city is dark */ harderAt(5 * EACH)]);
    // Sent away from it, they leave it loose.
    expect(end(press(s, "swarm:f2")).wounds[1]?.n).toBe(5 + harderAt(5 * EACH));
  });
  test("to a wound: as many as close it, the others evenly over the other wounds, never more than closes one, and what is over goes to the ships; each on her gives 1 blood", () => {
    const o = { hand: ["palm"], foes: [ship(9), ship(9)], wounds: { 0: 5, 1: 2, 3: 4 }, blood: 40 };
    expect(sent(board({ ...o, battle: "w0", lights: 8 * EACH }))).toEqual({ w0: 5, w1: 2, w3: 1 });
    expect(sent(board({ ...o, battle: "w0", lights: 15 * EACH }))).toEqual({ w0: 5, w1: 2, w3: 4, f1: 2, f2: 2 });
    const s = board({ ...o, battle: "w0", lights: 8 * EACH, on: { a0: "w3" } }), then = night(s);
    expect([then.wounds.map((w) => w.n), then.blood]).toEqual([[0, 0, 0, 0, 0], 40 + 8]);
  });
  test("to her: all wounds alike, then the blood she lacks, and what is over goes to the ships", () => {
    const o = { hand: ["palm"], foes: [ship(9), ship(9)], wounds: { 0: 3, 4: 3 } };
    expect(sent(board({ ...o, battle: "her", lights: 4 * EACH }))).toEqual({ w0: 2, w4: 2 });
    expect(sent(board({ ...o, battle: "her", lights: 12 * EACH, blood: 62 }))).toEqual({ w0: 3, w4: 3, her: 2, f1: 2, f2: 2 });
    expect(allowed(board({ hand: ["palm"], foes: [ship(9)], battle: "f1", lights: 12 * EACH }), "swarm:her")).toBe(false);
  });
});

test("in the black they are theirs: X blood and a wound of X at a bay that nobody can know, whatever stands before it, and it can be seen before that it comes", () => {
  const s = board({ hand: ["palm", "palm", "palm", "palm", "palm"], foes: [ship(3, true)], crates: 5, battle: true, lights: -6 * EACH });
  const all = press(s, "grab:a0:c0", "grab:a1:c1", "grab:a2:c2", "grab:a3:c3", "grab:a4:c4"), bays = new Set<number>();
  for (let dice = 1; dice <= 30; dice++) { const then = end({ ...all, dice }); expect([then.blood, then.wounds.map((w) => w.n).filter((n) => n > 0)]).toEqual([70 - 6, [6]]); bays.add(then.wounds.findIndex((w) => w.n > 0)); }
  expect(bays.size).toBe(5);
  expect([night(all).blood, events(all, "end").find((e) => (e as { t: string }).t === "boards")]).toEqual([64, expect.objectContaining({ n: 6 })]);
});

// Of five who had not played this game, four took the number at a ship in pieces for all of its hull, and did not see why another was "the ship with the least hull" (found 2026-12-26).
test("the ship with the least hull is the one with the least number at it: of a ship in pieces, what is left of the piece this turn can break; with that piece gone it comes last", () => {
  const s = board({ hand: ["palm"], hard: true, foes: [{ kind: "ram", hull: 120 }, { hull: 70, acts: [] }], battle: "f2", lights: 0 });
  expect(ask(s).weakest()?.id).toBe("f1");
  const half = { ...s, foes: s.foes.map((f) => (f.id === "f1" ? { ...f, hull: 60, lost: 60 } : f)) };
  expect(ask(half).weakest()?.id).toBe("f2");
});
