// What a card, a ship's line or the wiki says is what happens: places where the game once said one thing and did another
// (reported 2026-12-24). Each end of a turn here is held to what the page foretold of it.

import { describe, expect, it } from "vitest";
import { passes } from "../client/fight/drag.ts";
import type { Tried } from "../client/fight/seam.ts";
import { board, K, night, press as does } from "./board.ts";
import { GROUPS } from "../content/groups.ts";
import { NUMBERS } from "../content/numbers.ts";
import { Fight, start, step } from "../fight/engine.ts";
import type { Act, State } from "../fight/types.ts";
import { tell } from "../fight/words.ts";

/** A group of the pack as it begins, against twelve Palms. */
const meet = (group: string, more: Partial<Parameters<typeof start>[1]> = {}): State => {
  const g = GROUPS[group]!;
  return start(K, { seed: 5, group, act: g.act, rank: g.rank, foes: g.foes, deck: Array.from({ length: 12 }, (_, i) => ({ uid: `c${i}`, id: "palm", way: null })), people: [], places: Array.from({ length: NUMBERS.start.arms }, () => "plain"), blood: 900, max: 900, containers: 3, lights: 40, hits: 1, begins: [], carry: {}, ...more });
};
/** What a player sees of a board as a turn ends. */
const seen = (s: State): unknown => ({ blood: s.blood, wounds: s.wounds.map((w) => w.n), foes: s.foes.map((f) => [f.id, f.hull]), things: s.things.filter((x) => x.land === null).map((x) => [x.id, x.n]) });
/** Presses these one after another. The end of a turn is what was foretold. */
const press = (s: State, ...keys: readonly string[]): State => keys.reduce((at, key) => {
  if (key !== "end") return does(at, key);
  const is = step(K, at, key).state;
  expect(seen(night(at))).toEqual(seen(is));
  return is;
}, s);
const shot = (rib: number, n: number, more: Partial<Act> = {}): Act => ({ t: "shot", rib, n, ...more });
const thing = (s: State, id: string): State["things"][number] | undefined => s.things.find((x) => x.id === id);

describe("a container taken out goes to the unguarded bay that is struck hardest", () => {
  /** The first container, which lies at bay 0, in whatever hand is there. */
  const taken = (s: State): State => press(s, `grab:${s.arms[0]?.id}:c0`), at = (s: State): number | null | undefined => thing(taken(s), "c0")?.rib;
  /** The turn after the one in which such missiles were let go. */
  const missiles = (acts: readonly Act[]): State => press(board({ hand: [], deck: ["palm", "palm", "palm", "palm", "palm"], foes: [{ acts }], crates: 9, blood: 900 }), "end");
  it("also where a missile lands, and it stops that one", () => {
    // They were let go last turn, and land as this one ends; what is let go now lands a turn later.
    const s = missiles([1, 2, 4].map((rib) => shot(rib, 3 + rib, { t: "lob" })));
    expect(at(s)).toBe(4);
    const held = press(taken(s), "end");
    expect([held.wounds[4]?.n, held.wounds[2]?.n, thing(held, "c0")]).toEqual([0, 5, undefined]);
  });
  it("also where a Fuse goes off this turn, and not while it still burns", () => {
    const fuse = (left: number): State => board({ hand: ["palm"], foes: [{ kind: "fireship", acts: [{ t: "blast", rib: 3, n: 12, in: left, always: true }] }], crates: 9 });
    expect([at(fuse(0)), at(fuse(1))]).toEqual([3, 0]);
    expect(press(taken(fuse(0)), "end").blood).toBe(press(fuse(0), "end").blood + 7);
  });
  it("where the blows are drawn to, and not where they were meant for", () => {
    expect(at(board({ hand: ["palm", "readingLamp"], foes: [{ acts: [shot(3, 9)] }], crates: 9, wounds: { 1: 5 }, on: { a1: "w1" } }))).toBe(1);
  });
  it("adds up all that comes to a bay, and stays before its own if anything comes there", () => {
    expect(at(missiles([shot(1, 5, { t: "lob" }), shot(1, 4), shot(3, 8)]))).toBe(1);
    expect(at(missiles([shot(0, 1, { t: "lob" }), shot(3, 8)]))).toBe(0);
  });
});

describe("we know where the ship at the way out is thin", () => {
  /** A hand laid on this ship, and what that comes to: the grip there, and what the ship at the way out has left as the turn ends. */
  const on = (group: string, kind: string, thin: boolean): readonly number[] => {
    const f = new Fight(K, meet(group, thin ? { begins: ["weak"] } : {})), g = f.s.foes.find((x) => x.kind === kind)!, [a, b] = f.s.arms;
    f.puts(a!, g.id); f.puts(b!, g.id);
    return [f.gripOn(g.id), night(f.s).foes.find((x) => x.id === "f1")?.hull ?? 0];
  };
  it.each(Object.entries(GROUPS).flatMap(([id, g]) => (g.rank === "boss" ? [[id, id === "capstan" ? "chain" : g.foes[0]!] as const] : [])))("%s: the first hand on the %s has twice its grip", (group, kind) => {
    const [plain, left] = on(group, kind, false) as [number, number], [grip, less] = on(group, kind, true) as [number, number];
    expect(grip).toBe(plain * 1.5);
    // Nothing hurts Appeal, and it is caught the sooner. Talok is ready for hands. A pane that only cracks is whole again as the turn ends, and the one out of reach is squeezed from its tether on.
    if (group !== "appeal" && group !== "talok" && group !== "glasshouse") expect(less).toBe(Math.max(0, left - plain / 2));
  });
});

describe("a hand that throws has thrown, also when the thing comes back to it", () => {
  /** Thrown at the one ship there is, by a hand with a grip of 2, among these others that hold it. The rest of the hands are for a Shed Limb to throw. */
  const thrown = (by: string, others: readonly string[], more: Partial<Parameters<typeof board>[0]> = {}): { was: State; is: State } => {
    const hand = [`${by}:2`, "palm:3", ...others], limb = by.startsWith("giveAHand");
    const was = board({ hand, foes: [{}], crates: 1, on: { ...(limb ? {} : { a0: "c0", a1: "f1" }), ...Object.fromEntries(others.map((id, i) => [`a${i + 2}`, "f1"])) }, ...more });
    return { was, is: press(was, `throw:${limb ? "a1" : "c0"}:f1`) };
  };
  const hull = (s: State): number => s.foes[0]?.hull ?? 0;
  /** What the others add to the throw. */
  const adds = (by: string, others: readonly string[], more: Partial<Parameters<typeof board>[0]> = {}): number => hull(thrown(by, []).is) - hull(thrown(by, others, more).is);
  const THROWERS = ["sling", "longNose", "longNose+own", "longNose+metal"];
  it.each([...THROWERS, "giveAHand", "giveAHand+own"])("%s: a Parting Blow strikes once for the grip it had left, also from among the spent", (by) => {
    expect(adds(by, ["sorryGun"])).toBe(2);
    expect(adds(by, [], { gone: ["sorryGun+metal"] })).toBe(2);
  });
  it.each([...THROWERS, "giveAHand", "giveAHand+own"])("%s: a Chain Stopper takes a tighter grip, once", (by) => {
    const { was, is } = thrown(by, ["coldHands"]);
    expect((is.arms.find((a) => a.id === "a2")?.grip ?? 0) - (was.arms.find((a) => a.id === "a2")?.grip ?? 0)).toBe(1);
  });
  it.each(THROWERS)("%s: a Squeeze Engine squeezes, once", (by) => { expect(adds(by, ["goodBoots:3"])).toBe(3); });
  it.each(THROWERS)("%s: it is one more hand that has let go in this turn and in this fight, however often it throws", (by) => {
    const { is } = thrown(by, []);
    expect([is.now.let, is.lets]).toEqual([1, 1]);
  });
  it("holds what came back, and no ship by a Follow-Through beside it", () => {
    const s = press(board({ hand: ["longNose", "heaveHo+metal"], foes: [{}], crates: 1, on: { a0: "c0", a1: "c0" } }), "throw:c0:f1");
    expect(s.arms.map((a) => [a.on, ...a.also])).toEqual([["c0"], ["f1"]]);
  });
});

describe("what a part calls a squeeze is one to the ship, as a hand's is", () => {
  const hulls = (s: State): readonly number[] => s.foes.map((f) => f.hull);
  /** What the first ship loses as the turn ends, with a Triple Edge of 4 on it and a hand of 1 on another ship, so that it squeezes three times. */
  const triple = (kind: string, more: Partial<Parameters<typeof board>[0]> = {}, way = ""): readonly number[] => {
    const s = board({ hand: [`politeCough${way}:4`, "palm:1"], foes: [{ kind, hull: 100 }, { hull: 100 }], on: { a0: "f1", a1: "f2" }, blood: 900, ...more });
    return hulls(press(s, "end")).map((n) => 100 - n);
  };
  it("a Triple Edge hurts no Pardon, squeezes a Swift for half, and not the Edict on its turn without squeezing", () => {
    expect(triple("post")).toEqual([12, 1]);
    expect(triple("hospital")[0]).toBe(0);
    expect(triple("greaser")).toEqual([6, 1]);
    expect([1, 2, 3, 4].map((turn) => triple("weDontDoThatHere", { turn })[0])).toEqual([12, 12, 0, 12]);
  });
  it("on the chain it tears at The Winch, and hauls in a Tether by one length, like any hand", () => {
    const chained = board({ hand: ["politeCough:4", "palm:1"], foes: [{ kind: "capstan", hull: 300 }, "chain"], on: { a0: "f2", a1: "f2" }, blood: 900 });
    expect(hulls(press(chained, "end"))[0]).toBe(300 - 12 - 1);
    const tied = board({ hand: ["politeCough:4", "palm:1"], foes: ["properDistance", { kind: "cable", hull: 6 }], on: { a0: "f2", a1: "f2" }, blood: 900 });
    expect(hulls(press(tied, "end"))[1]).toBe(6 - 1 - 1);
  });
  it("its Passing Cuts leave out a ship that no hand can reach", () => {
    const s = board({ hand: ["politeCough+metal:4", "palm:1"], foes: [{ kind: "cable", hull: 6 }, { kind: "properDistance", hull: 80 }, { hull: 100 }], on: { a0: "f3", a1: "f3" }, blood: 900 });
    expect(hulls(press(s, "end"))).toEqual([6, 80, 100 - 12 - 1]);
  });
  /** What a One Contraction has done to this ship once it lets go, and what it said that would be. */
  const once = (kind: string, more: Partial<Parameters<typeof board>[0]> = {}): readonly number[] => {
    let s = press(board({ hand: ["boa+metal:6"], foes: [{ kind, hull: 100 }, {}], on: { a0: "f1" }, blood: 900, ...more }), "end");
    const says = /\d+/.exec(String(tell(K, s, "a0")?.now))?.[0];
    return [100 - hulls(press(s, "drop:a0"))[0]!, Number(says)];
  };
  it("a One Contraction is held to the same, and says before it lets go what it will do", () => {
    expect(once("post")).toEqual([12, 12]);
    expect(once("hospital")).toEqual([0, 0]);
    expect(once("weDontDoThatHere", { turn: 2 })).toEqual([0, 0]);
    expect(once("weDontDoThatHere", { turn: 3 })).toEqual([12, 12]);
  });
  it("neither shoves a ship into the hands by Norm, nor is a hit to a Tightening Line", () => {
    const s = (people: readonly string[], line = "dogLead"): State => press(board({ hand: ["politeCough:4", `${line}:3`, "palm:1"], foes: [{ hull: 100 }, { hull: 100 }], on: { a0: "f1", a1: "f1", a2: "f2" }, people }), "end");
    expect(hulls(s(["norm"]))).toEqual(hulls(s([])));
    expect(s([], "dogLead+metal").arms[1]?.grip).toBe(s([]).arms[1]?.grip);
    const cut = (people: readonly string[]): State => press(board({ hand: ["politeCough+metal:4", "palm:1"], foes: [{ hull: 100 }, { hull: 100 }], on: { a0: "f1", a1: "f2" }, people }), "end");
    expect(hulls(cut(["norm"]))).toEqual(hulls(cut([])));
  });
  it("a hit of a hand that holds the ship is no squeeze", () => {
    const s = (people: readonly string[]): State => press(board({ hand: ["sorryGun:2", "palm:3", "palm:5"], foes: [{ hull: 60 }], crates: 1, on: { a0: "f1", a1: "f1", a2: "c0" }, people }), "drop:a2");
    expect([hulls(s([])), hulls(s(["norm"]))]).toEqual([[55], [50]]);
  });
  it("what drifts as Loose Plate and what a Feeding Palm eats is what came off the ship", () => {
    const plate = (kind: string): number => press(board({ hand: ["fishSlice+metal:7"], foes: [{ kind, hull: 100 }], on: { a0: "f1" }, blood: 900 }), "end").things.find((x) => x.kind === "shell" && x.land === null)?.n ?? 0;
    expect([plate("post"), plate("greaser"), plate("hospital")]).toEqual([7, 4, 0]);
    const eats = (kind: string): number => { const s = (on: string): number => press(board({ hand: ["secondBreakfast:4", "palm:8"], foes: [{ kind, hull: 100, acts: [] }], on: { [on]: "f1", ...(on === "a0" ? { a1: "f1" } : {}) }, blood: 30 }), "end").blood; return s("a0") - s("a1"); };
    expect([eats("post"), eats("greaser")]).toEqual([4, 2]);
  });
});

describe("two hands on one thing do the same whichever came first", () => {
  /** What stands in front of the first bay is held by these two, and struck there so often in a turn. */
  const struck = (hands: readonly string[], blows: readonly number[]): State =>
    press(board({ hand: hands.map((x) => (x.includes(":") ? x : `${x}:9`)), foes: [{ hull: 200, acts: blows.map((n) => shot(0, n)) }], crates: 1, on: { a0: "c0", a1: "c0" }, blood: 900 }), "end");
  const hull = (s: State): number => s.foes[0]?.hull ?? 0;
  const STOPS = ["frontDoor", "sundayBest", "fatLip", "dogLead"].flatMap((id) => [id, `${id}+own`, `${id}+metal`]);
  it("whatever changes a blow, on a container and on a ship that stands there and strikes itself", () => {
    for (const [i, one] of STOPS.entries()) for (const two of STOPS.slice(i + 1)) {
      const both = [[one, two], [two, one]] as const;
      const [a, b] = both.map((hands) => { const s = struck(hands, [3, 2, 1]); return [seen(s), hull(press(s, "throw:c0:f1"))]; });
      expect(a, `${one}, ${two}`).toEqual(b);
      const [p, q] = both.map((hands) => seen(press(board({ hand: hands.map((x) => `${x}:9`), foes: [{ hull: 100, pull: 1, acts: [shot(2, 6, { always: true })] }, { hull: 100, acts: [shot(2, 5), shot(2, 4)] }], on: { a0: "f1", a1: "f1" }, blood: 900 }), "put:f1:2", "end")));
      expect(p, `${one}, ${two} on a ship`).toEqual(q);
    }
  });
});

describe("how hard a throw is does not hang on which hand came first", () => {
  /** What a throw of the container both hold takes off the ship, and what the page says of it before. */
  const throws = (hands: readonly string[], nights: number, blows: readonly number[] = []): readonly [number, readonly string[]] => {
    let s = board({ hand: hands.map((x) => `${x}:9`), foes: [{ hull: 999, acts: blows.map((n) => shot(0, n)) }], crates: 1, on: { a0: "c0", a1: "c0" }, blood: 900 });
    for (let i = 0; i < nights; i++) s = press(s, "end");
    const says = s.arms.flatMap((a) => /^Thrown: (\d+) now/.exec(String(tell(K, s, a.id).now))?.[1] ?? []);
    return [(s.foes[0]?.hull ?? 0) - (press(s, "throw:c0:f1").foes[0]?.hull ?? 0), says];
  };
  it("a Throwing Spar's throw lands as hard as that, with whatever else is thrown that turn on top", () => {
    const s = press(board({ hand: ["bigLoudOne:9", "stillTicking:9", "frontDoor:9", "sling:9"], foes: [{ hull: 999, acts: [shot(0, 5)] }], crates: 2, on: { a0: "c0", a1: "c0", a2: "c0" }, blood: 900 }), "end");
    expect(tell(K, s, "a1").now).toContain("Thrown: 19 now");
    const thrown = press(s, "throw:c0:f1"), lands = (t: State): number => (t.foes[0]?.hull ?? 0) - (press(t, "end").foes[0]?.hull ?? 0);
    expect(lands(thrown)).toBe(7 * 2 + 5);
    expect(lands(press(thrown, "grab:a3:c1", "throw:c1:f1"))).toBe(7 * 2 + 5 + 7);
  });
  it("whatever weighs in, two at a time, and the page says it before", () => {
    const WEIGH = ["stillTicking", "stillTicking+own", "heaveHo", "heaveHo+own", "frontDoor", "frontDoor+metal", "goodRiddance+metal", "giveAHand", "takeThis", "palm"];
    let said = 0;
    for (const [i, one] of WEIGH.entries()) for (const two of WEIGH.slice(i + 1)) {
      const [[a, says], [b, too]] = [throws([one, two], 2, [2]), throws([two, one], 2, [2])];
      expect(a, `${one}, ${two}`).toBe(b);
      for (const n of [...says, ...too]) { said++; expect(n, `${one}, ${two}`).toBe(`${a}`); }
    }
    expect(said).toBeGreaterThan(20);
  });
  it("a hand that is not on the container gives what it gives to every throw in the same order", () => {
    // Its own container is struck for 3, and theirs for 2, which the Ram Plate stops.
    const thrown = (far: readonly string[]): number => {
      const s = board({ hand: ["heaveHo:9", "palm:9", ...far.map((x) => `${x}:9`)], foes: [{ hull: 999, acts: [shot(1, 3), shot(3, 2)] }], crates: 2, blood: 900 });
      return 999 - (press(s, "grab:a0:c0", "grab:a1:c0", "grab:a2:c1", "grab:a3:c1", "end", "throw:c0:f1").foes[0]?.hull ?? 0);
    };
    for (const far of [["stillTicking+own", "frontDoor+metal"], ["frontDoor+metal", "stillTicking+own"]]) expect(thrown(far)).toBe((7 - 3) * 2 + 16 + 2);
  });
});

// Regression (reported 2026-12-27, from a run on Hard): the Ambush, caught by three Palms and set before the bay it strikes, hits itself; with a Hostage Line among the same hands its blow of 15 landed on her.
describe("a ship that strikes even caught, before the bay it strikes", () => {
  const met = (hand: string, rib: number, grip: number): { readonly end: State; readonly was: State; readonly told: boolean } => {
    const was = press(board({ hand: ["palm:4", "palm:4", "palm:4", hand], foes: [{ kind: "seenAndNotHeard", hull: 90, pull: grip, acts: [shot(rib, 15, { always: true })] }], on: { a0: "f1", a1: "f1", a2: "f1", a3: "f1" }, crates: 1, blood: 70 }), `put:f1:${rib}`);
    return { was, end: press(was, "end"), told: passes(step(K, was, "end") as unknown as Tried, "f1", rib) };
  };
  const wound = (s: State): number => s.wounds.reduce((n, w) => n + w.n, 0);
  it.each([["palm", 2], ["dogLead", 2], ["dogLead+own", 2], ["deadAhead", 0], ["breastbone", 2]] as const)("meets its own blow while it is caught, with a %s on it too", (hand, rib) => {
    const { end, was, told } = met(`${hand}:1`, rib, 12); expect(new Fight(K, was).caught(was.foes[0]!)).toBe(true);
    expect([end.blood, wound(end), told]).toEqual([70, 0, false]);
  });
  it.each([["dogLead", 2], ["deadAhead", 0], ["breastbone", 2]] as const)("and in a %s alone, not caught, its blow goes past it", (hand, rib) => {
    const { end, was, told } = met(`${hand}:1`, rib, 60); expect(new Fight(K, was).caught(was.foes[0]!)).toBe(false);
    expect([wound(end), told]).toEqual([was.foes[0]!.acts[0]!.n, true]);
  });
});
