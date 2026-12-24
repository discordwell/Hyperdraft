// Dead Ahead, Convoy Line, Pile-Up, Burning Glass and False Rib, each by a small fight: what the first try at breaking them found (asked for so, 2026-12-24).

import { describe, expect, test } from "vitest";
import type { State } from "../fight/types.ts";
import { allowed, ask, board, end, events, K, night, press } from "./board.ts";
import { tell } from "../fight/words.ts";
import { keys } from "../fight/engine.ts";

const hull = (s: State, id: string): number | undefined => s.foes.find((f) => f.id === id)?.hull;
const now = (s: State, id: string): string | undefined => tell(K, s, id).now;

describe("Dead Ahead", () => {
  const at = (hand: string, crates: number, rib = 0): State => press(board({ hand: [hand, "palm:9"], foes: [{ hull: 60, pull: 3, acts: [] }], crates, on: { a0: "f1", a1: "f1" } }), `put:f1:${rib}`);
  test("rams the ship it holds before the bay by her head, by the containers in her bays, and not a ship before another bay", () => {
    const s = at("deadAhead", 9);
    expect(now(s, "a0")).toBe("Rams for 9 now.");
    expect(hull(night(s), "f1")).toBe(60 - 2 - 9 - 9);
    expect(hull(night(at("deadAhead", 9, 1)), "f1")).toBe(60 - 2 - 9);
    expect(ask(s).seats("f1").map((q) => q.gains.map((g) => g.n["sum"]))).toEqual([[9], [], [], [], []]);
  });
  test("a container that is out is not among them", () => {
    const s = board({ hand: ["deadAhead", "palm:9", "palm"], foes: [{ hull: 60, pull: 3, acts: [] }], crates: 9, on: { a0: "f1", a1: "f1" } });
    expect(now(press(s, "put:f1:0", "grab:a2:c8"), "a0")).toBe("Rams for 8 now.");
  });
  test("the ram is no squeeze: a Slick takes all of it, and a Tightening Line gains by it", () => {
    const on = (foe: string | { hull: number; pull: number }): State => press(board({ hand: ["deadAhead", "dogLead+metal"], foes: [foe], crates: 9, on: { a0: "f1", a1: "f1" } }), "put:f1:0");
    expect((events(on("greaser"), "end") as { t: string; by?: string; n?: number }[]).find((e) => e.t === "hurt" && e.by === "ram")?.n).toBe(9);
    expect(night(on({ hull: 60, pull: 9 })).arms.find((a) => a.id === "a1")?.grip).toBe(3 + 2 - 1);
  });
  test("two of them ram twice, and Gathering Way grows by each turn in a row on the same ship", () => {
    const two = press(board({ hand: ["deadAhead", "deadAhead"], foes: [{ hull: 60, pull: 3, acts: [] }], crates: 9, on: { a0: "f1", a1: "f1" } }), "put:f1:0");
    expect(hull(night(two), "f1")).toBe(60 - 4 - 18);
    let s = board({ hand: ["deadAhead+metal:9", "palm:20"], foes: [{ hull: 200, pull: 3, acts: [] }], crates: 7, on: { a0: "f1", a1: "f1" } });
    s = press(s, "put:f1:0");
    expect(now(s, "a0")).toBe("Rams for 7 now.");
    s = end(s);
    expect(now(s, "a0")).toBe("Rams for 14 now.");
    expect(now(end(s), "a0")).toBe("Rams for 21 now.");
    expect(now(press(end(press(s, "put:f1:1")), "put:f1:0"), "a0")).toBe("Rams for 7 now.");
  });
});

describe("Dead Ahead, on a ship that is not caught", () => {
  const shot = (rib: number, n: number) => ({ t: "shot", rib, n }), wounds = (s: State): number[] => s.wounds.map((w) => w.n);
  const on = (acts: readonly object[], more: readonly object[] = []): State => board({ hand: ["deadAhead"], foes: [{ hull: 60, pull: 30, acts: acts as never }, ...(more as never[])], crates: 9, on: { a0: "f1" } });
  // It rammed only what was caught, and its words never said so: hardly a fight came to it (2026-12-24).
  test("it goes to the bay by her head and to no other, is rammed there each turn, and strikes all the same", () => {
    const s = on([shot(3, 8)]);
    expect([0, 1, 2, 3, 4].map((r) => allowed(s, `put:f1:${r}`))).toEqual([true, false, false, false, false]);
    expect(ask(s).seats("f1").map((q) => [q.rib, q.gains.map((g) => g.n["sum"]), q.loose])).toEqual([[0, [9], []]]);
    const led = press(s, "put:f1:0"), after = end(led);
    expect(now(led, "a0")).toBe("Rams for 9 now.");
    expect([hull(night(led), "f1"), wounds(night(led))]).toEqual([60 - 2 - 9, [0, 0, 0, 8, 0]]);
    expect(after.foes[0]!.rib).toBe(0);
    expect(hull(night(after), "f1")).toBe(60 - 2 - 9 - 1 - 9);
  });
  test("its own blow at that bay goes past it, another ship's hits it; once the hand lets go it stands nowhere", () => {
    const led = press(on([shot(0, 8)], [{ hull: 60, pull: 30, acts: [shot(0, 5)] }]), "put:f1:0");
    expect([hull(night(led), "f1"), wounds(night(led))]).toEqual([60 - 2 - 9 - 5, [8, 0, 0, 0, 0]]);
    expect(hull(night(press(led, "drop:a0")), "f1")).toBe(60);
  });
});

describe("Convoy Line", () => {
  const fleet = [{ hull: 60, pull: 3, acts: [] }, { hull: 60, pull: 8, acts: [] }, { hull: 60, pull: 24, acts: [] }];
  test("no ship has more pull than the one it holds, and a pull no grip reaches stays as it is and sets no limit", () => {
    const s = board({ hand: ["convoyLine", "palm"], foes: [...fleet, { hull: 60, pull: 99, acts: [] }], on: { a0: "f1", a1: "f3" } }), f = ask(s);
    expect(s.foes.map((x) => f.pullOf(x))).toEqual([3, 3, 3, 99]);
    expect(f.caught(s.foes[2]!)).toBe(true);
    const never = ask(board({ hand: ["convoyLine"], foes: [...fleet, { hull: 60, pull: 99, acts: [] }], on: { a0: "f4" } }));
    expect(never.s.foes.map((x) => never.pullOf(x))).toEqual([3, 8, 24, 99]);
  });
  test("two lines that ask of each other's ship end, at the smaller of the two", () => {
    const f = ask(board({ hand: ["convoyLine", "convoyLine"], foes: fleet, on: { a0: "f2", a1: "f1" } }));
    expect(f.s.foes.map((x) => f.pullOf(x))).toEqual([3, 3, 3]);
  });
  test("Long Convoy: for good only once a turn has ended on it", () => {
    const s = board({ hand: ["convoyLine+own"], foes: fleet, on: { a0: "f1" } }), f = ask(press(s, "drop:a0")), g = ask(press(end(s), "drop:a0"));
    expect(f.s.foes.map((x) => f.pullOf(x))).toEqual([3, 8, 24]);
    expect(g.s.foes.map((x) => g.pullOf(x))).toEqual([3, 3, 3]);
  });
  test("Burnt Out hurts each by the pull it lost, and goes on so where the line keeps it for good", () => {
    for (const way of ["metal", "both"]) {
      const s = board({ hand: [`convoyLine+${way}:9`], foes: fleet, on: { a0: "f1" } });
      expect(night(s).foes.map((x) => x.hull), way).toEqual([60 - 9, 55, 39]);
      expect(end(s, 2).foes.map((x) => x.hull), way).toEqual([60 - 17, 50, 18]);
    }
  });
});

describe("Pile-Up", () => {
  const shot = (rib: number, n: number) => ({ t: "shot", rib, n });
  const two = [{ hull: 10, pull: 3, acts: [shot(1, 5)] }, { hull: 50, pull: 9, acts: [shot(3, 8)] }];
  /** A ship is caught since last turn, by a Palm or by the Pile-Up itself, and thrown at the other. */
  const threw = (hand: readonly string[], on: Record<string, string>, foes = two): State => press(end(board({ hand, foes, on, wounds: { 0: 9 } })), "throw:f1:f2");
  test("the ship that is left does nothing this turn, whichever hand throws, and strikes again the next", () => {
    for (const s of [threw(["palm:9", "pileUp"], { a0: "f1", a1: "w0" }), threw(["pileUp:9"], { a0: "f1" })]) {
      expect(s.foes.map((f) => f.id)).toEqual(["f2"]);
      expect(night(s).wounds[3]!.n).toBe(night(threw(["palm:9"], { a0: "f1" })).wounds[3]!.n - 8);
      expect(end(s, 2).wounds[3]!.n).toBeGreaterThan(night(s).wounds[3]!.n);
    }
  });
  test("a hand that had let go before does nothing for it", () => {
    const s = press(end(board({ hand: ["palm:9", "pileUp"], foes: two, on: { a0: "f1", a1: "w0" }, wounds: { 0: 9 } })), "drop:a1", "throw:f1:f2");
    expect(s.foes[0]!.still).toBe(0);
  });
  // The one that was hit did nothing and could be thrown by nobody: a pile of two was the end (2026-12-24).
  test("the ship that is hit is caught, so a hand that throws a ship at once throws it at the next: a chain of three, and no fourth throw", () => {
    const foes = [{ hull: 30, pull: 3, acts: [shot(0, 5)] }, ...[1, 2, 3].map((rib) => ({ hull: 90, pull: 20, acts: [shot(rib, 8)] }))];
    const chain = (first: string, sling: string): State => press(end(board({ hand: ["palm:9", first, sling, sling], foes, on: { a0: "f1", a1: "w0" }, wounds: { 0: 30 }, places: ["plain", "plain", "plain", "plain"] })), "throw:f1:f2");
    let s = chain("pileUp", "sling+metal");
    expect(ask(s).caught(s.foes.find((f) => f.id === "f2")!)).toBe(true);
    const slings = (t: State): string[] => t.arms.filter((a) => a.card === "sling" && a.on === null && !a.acted).map((a) => a.id);
    s = press(s, `grab:${slings(s)[0]}:f2`, "throw:f2:f3"); s = press(s, `grab:${slings(s)[0]}:f3`, "throw:f3:f4");
    // Each that flew had less hull than the next, and broke.
    expect(s.foes.map((f) => [f.id, ask(s).caught(f)])).toEqual([["f4", true]]);
    expect(keys(K, s).filter((k) => k.startsWith("throw:"))).toEqual([]);
    expect(night(s).wounds.slice(1)).toEqual(s.wounds.slice(1));
    // Without the Pile-Up nobody holds the second ship, and a plain Sling throws no ship.
    const bare = chain("palm", "sling+metal"), plain = chain("pileUp", "sling");
    expect(allowed(press(bare, `grab:${slings(bare)[0]}:f2`), "throw:f2:f3")).toBe(false);
    expect(allowed(press(plain, `grab:${slings(plain)[0]}:f2`), "throw:f2:f3")).toBe(false);
  });
  test("Head-On in a chain: what a ship had ready is fired once", () => {
    const foes = [{ hull: 30, pull: 3, acts: [] }, { hull: 200, pull: 20, acts: [shot(1, 8)] }, { hull: 300, pull: 20, acts: [] }];
    const s = press(end(board({ hand: ["palm:3", "pileUp+own:3", "sling+metal"], foes, on: { a0: "f1", a1: "f1" } })), "throw:f1:f2"), sling = s.arms.find((a) => a.card === "sling" && a.on === null)!.id;
    const fired = events(press(s, `grab:${sling}:f2`), "throw:f2:f3") as { t: string }[];
    expect((events(end(board({ hand: ["palm:3", "pileUp+own:3", "sling+metal"], foes, on: { a0: "f1", a1: "f1" } })), "throw:f1:f2") as { t: string }[]).filter((e) => e.t === "gun").length).toBe(1);
    expect(fired.filter((e) => e.t === "gun").length).toBe(0);
  });
  test("Head-On: the last blows of the one that broke and its own hit the one that is left, once for two such hands", () => {
    const foes = [{ ...two[0]!, hull: 30 }, two[1]!], base = 50 - (30 - 3 - 3);
    expect(hull(threw(["palm:3", "palm:3"], { a0: "f1", a1: "f1" }, foes), "f2")).toBe(base);
    expect(hull(threw(["pileUp+own:3", "palm:3"], { a0: "f1", a1: "f1" }, foes), "f2")).toBe(base - 5 - 8);
    expect(hull(threw(["pileUp+own:3", "pileUp+own:3"], { a0: "f1", a1: "f1" }, foes), "f2")).toBe(base - 5 - 8);
  });
  test("Long Daze: nor the next turn", () => {
    const s = threw(["pileUp+metal:9"], { a0: "f1" });
    expect(end(s, 1).wounds[3]!.n).toBe(night(s).wounds[3]!.n);
    expect(end(s, 2).wounds[3]!.n).toBe(night(s).wounds[3]!.n);
    expect(end(s, 3).wounds[3]!.n).toBeGreaterThan(night(s).wounds[3]!.n);
  });
});

describe("Burning Glass", () => {
  const on = (hand: string, more: object = {}): State => board({ hand: [hand], foes: [{ hull: 90, pull: 3, acts: [] }, { hull: 90, pull: 9, acts: [] }], on: { a0: "f1" }, lights: 30, ...more });
  test("not in the turn it grabs; then once a fight, by the lights, three of which go out for the whole run", () => {
    expect(allowed(on("burningGlass"), "use:a0:f1")).toBe(false);
    const s = end(on("burningGlass")), was = hull(s, "f1")!, then = press(s, "use:a0:f1");
    expect(now(s, "a0")).toBe("30 now.");
    expect(hull(then, "f1")).toBe(was - 30);
    expect(then.lights).toBe(27);
    expect(then.earned).toContainEqual({ v: "lights", n: -3 });
    expect(now(then, "a0")).toBe("Not again in this fight.");
    expect(allowed(end(then), "use:a0:f1")).toBe(false);
  });
  test("it is the city's doing and no squeeze: Norm has every hand on that ship squeeze", () => {
    const s = end(on("burningGlass", { people: ["norm"] }));
    expect(hull(press(s, "use:a0:f1"), "f1")).toBe(hull(s, "f1")! - 30 - 2);
  });
  test("Dark Glass goes by the lights that are dark and puts out none; Passing Glare hurts the next ship as much", () => {
    const own = end(on("burningGlass+own")), dark = press(own, "use:a0:f1");
    expect([hull(own, "f1")! - hull(dark, "f1")!, dark.lights]).toEqual([10, 30]);
    const metal = press(end(on("burningGlass+metal")), "use:a0:f1");
    expect(hull(metal, "f2")).toBe(60);
  });
  test("with no light left there is nothing to call", () => expect(allowed(end(on("burningGlass", { lights: 0 })), "use:a0:f1")).toBe(false));
});

describe("False Rib", () => {
  const shot = (rib: number | null, n: number, more: object = {}) => ({ t: "shot", rib, n, ...more });
  const pair = [{ hull: 50, pull: 3, acts: [shot(2, 23)] }, { hull: 50, pull: 3, acts: [shot(2, 7)] }];
  const lit = (s: State): number[] => [0, 1, 2, 3, 4].filter((r) => allowed(s, `grab:a0:r${r}`));
  const hulls = (s: State): number[] => s.foes.map((f) => f.hull);
  test("grabs a bay that two ships strike, and they strike each other", () => {
    const s = board({ hand: ["falseRib"], foes: pair });
    expect(lit(s)).toEqual([2]);
    const then = night(press(s, "grab:a0:r2"));
    expect(hulls(then)).toEqual([43, 27]);
    expect(then.wounds[2]!.n).toBe(0);
  });
  test("no bay is lit by a blow that waits, a ship that is caught or kept still, a guarded bay or one ship alone", () => {
    const with2 = (acts: readonly object[], more: object = {}): number[] => lit(board({ hand: ["falseRib", "palm:9"], foes: [pair[0]!, { hull: 50, pull: 3, acts: acts as never }], ...more }));
    expect(with2([shot(2, 7, { in: 1 })])).toEqual([]);
    expect(with2([shot(2, 7)], { on: { a1: "f2" } })).toEqual([]);
    expect(with2([shot(2, 7, { always: true })], { on: { a1: "f2" } })).toEqual([2]);
    expect(with2([shot(2, 7)], { things: [{ kind: "crate", rib: 2, stands: true }] })).toEqual([]);
    expect(with2([shot(1, 7)])).toEqual([]);
    expect(lit(board({ hand: ["falseRib"], foes: [{ hull: 50, pull: 3, acts: [shot(2, 9), shot(2, 9)] }] }))).toEqual([]);
    expect(lit(board({ hand: ["falseRib", "kettleLid"], foes: pair, on: { a1: "f2" } }))).toEqual([]);
  });
  test("catching one of the two after it: the other's blow comes through", () => {
    const s = press(board({ hand: ["falseRib", "palm:9"], foes: pair }), "grab:a0:r2", "grab:a1:f2");
    expect(night(s).wounds[2]!.n).toBe(23);
    expect(night(s).foes[1]!.hull).toBe(50 - 9);
  });
  test("a missile that lands there is a blow of the ship that let it go, and one that goes off strikes too", () => {
    const s = end(board({ hand: ["falseRib"], foes: [{ hull: 50, pull: 3, acts: [{ t: "lob", rib: 1, n: 6 }] }, { hull: 50, pull: 3, acts: [shot(1, 9)] }], deck: ["falseRib"] })), mine = s.arms[0]!.id;
    expect(allowed(s, `grab:${mine}:r1`)).toBe(true);
    const then = night(press(s, `grab:${mine}:r1`));
    expect(hulls(then)).toEqual([hulls(s)[0]! - 9, hulls(s)[1]! - 6]);
    expect(then.wounds[1]!.n).toBeLessThanOrEqual(s.wounds[1]!.n);
    const off = board({ hand: ["falseRib"], foes: [{ hull: 50, pull: 3, acts: [{ t: "blast", rib: 2, n: 11 }] }, { hull: 50, pull: 3, acts: [shot(2, 9)] }] }), gone = night(press(off, "grab:a0:r2"));
    expect(hulls(gone)).toEqual([39]);
    expect(gone.wounds[2]!.n).toBe(0);
  });
  test("who breaks by it has struck too, and three strike in a ring", () => {
    expect(hulls(night(press(board({ hand: ["falseRib"], foes: [{ ...pair[0]!, hull: 5 }, pair[1]!] }), "grab:a0:r2")))).toEqual([27]);
    expect(hulls(night(press(board({ hand: ["falseRib"], foes: [...pair, { hull: 50, pull: 3, acts: [shot(2, 4)] }] }), "grab:a0:r2")))).toEqual([43, 46, 27]);
  });
  test("two on one bay do it once, and Wide Gap takes the blows of the bays beside it", () => {
    expect(allowed(press(board({ hand: ["falseRib", "falseRib"], foes: pair }), "grab:a0:r2"), "grab:a1:r2")).toBe(false);
    const wide = board({ hand: ["falseRib+own"], foes: [{ hull: 50, pull: 3, acts: [shot(1, 23)] }, { hull: 50, pull: 3, acts: [shot(3, 7)] }] });
    expect(lit(wide)).toEqual([2]);
    expect(hulls(night(press(wide, "grab:a0:r2")))).toEqual([43, 27]);
  });
  test("under a Lure Magnet all of them meet, and Locked Horns keeps each still for the next turn alone", () => {
    const all = board({ hand: ["falseRib", "readingLamp"], foes: [{ hull: 50, pull: 3, acts: [shot(0, 23)] }, { hull: 50, pull: 3, acts: [shot(4, 7)] }], wounds: { 2: 3 }, on: { a1: "w2" } });
    expect(lit(all)).toEqual([2]);
    const s = night(press(board({ hand: ["falseRib+metal"], foes: [{ hull: 90, pull: 3, acts: [shot(2, 23), shot(0, 5)] }, { hull: 90, pull: 3, acts: [shot(2, 7)] }] }), "grab:a0:r2"));
    expect(s.wounds[0]!.n).toBe(5);
    expect(s.foes.map((f) => f.still)).toEqual([1, 1]);
  });
});
