// The taken rares and the parts with one place of their own: what a player sees each of them do, and each of its two ways.

import { describe, expect, it } from "vitest";
import { PARTS } from "../content/cards.ts";
import { CARRIES, GIVEN, lies, mayShow, PLACED, rests } from "../content/parts/found.ts";
import { SIGNALS } from "../content/signals.ts";
import { resultOf } from "../fight/door.ts";
import { start } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import type { Rank } from "../rules/types.ts";
import { allowed, ask, board as laid, end, events, K, night, press, stowKey, type Board } from "./board.ts";

type Shot = { readonly rib: number; readonly n: number; readonly t?: string; readonly in?: number };
type Post = { readonly hull?: number; readonly pull?: number; readonly shots?: readonly Shot[] };
/** A board of posts that shoot so each turn, in a fight of this rank and act; its hands are the parts u0, u1, ... of her deck. */
const board = ({ rank = "fight", act = 1, foes, ...o }: Omit<Board, "foes"> & { readonly foes: readonly Post[]; readonly rank?: Rank; readonly act?: number }): State => {
  const s = laid({ ...o, foes: foes.map(({ shots = [], ...f }) => ({ ...f, acts: shots.map((x) => ({ t: "shot", ...x })) })) });
  const uid = <A extends { readonly id: string }>(a: A) => ({ ...a, uid: `u${a.id.slice(1)}` });
  return { ...s, rank, act, arms: s.arms.map(uid), deck: s.deck.map(uid), gone: s.gone.map(uid) };
};
const hull = (s: State, id: string): number | undefined => s.foes.find((f) => f.id === id)?.hull;
const arm = (s: State, id: string) => s.arms.find((a) => a.id === id);
const thing = (s: State, id: string | null | undefined) => s.things.find((x) => x.id === id);
const back = (s: State): number => s.things.filter((x) => x.home !== null).length;
const wounds = (s: State): number[] => s.wounds.map((w) => w.n);
const caught = (s: State, id: string): boolean => { const f = ask(s); const g = f.foe(id); return g !== undefined && f.caught(g); };
const foes = (s: State): string[] => s.foes.map((f) => f.id);
/** How many wrecks the fight pays. */
const paid = (s: State): number => resultOf(K, s).wrecks.length;
/** Nobody fires until the next turn. */
const hush = (s: State): State => ({ ...s, foes: s.foes.map((f) => ({ ...f, acts: [] })) });

describe("Pair Line", () => {
  it("what hurts the ship it holds hurts the next one to the right as much, round to the first", () => {
    const s = board({ hand: ["halfABridge:2", "palm"], foes: [{}, {}, {}], crates: 1 });
    expect(foes(s).map((id) => hull(press(s, "grab:a0:f1", "grab:a1:f1", "end"), id))).toEqual([95, 95, 100]);
    expect(foes(s).map((id) => hull(press(s, "grab:a0:f3", "grab:a1:c0", "end", "throw:c0:f3"), id))).toEqual([100 - 2 - 7, 100, 100 - 2 - 7]);
  });
  it("alone, a ship is hurt once; what another ship loses does not come to the one it holds", () => {
    expect(hull(press(board({ hand: ["halfABridge:2"], foes: [{}] }), "grab:a0:f1", "end"), "f1")).toBe(98);
    const after = press(board({ hand: ["halfABridge:2", "palm"], foes: [{}, {}] }), "grab:a0:f1", "grab:a1:f2", "end");
    expect([hull(after, "f1"), hull(after, "f2")]).toEqual([98, 100 - 2 - 3]);
  });
  it("two of them on two ships do not answer each other", () => {
    const after = press(board({ hand: ["halfABridge:2", "halfABridge:2"], foes: [{}, {}] }), "grab:a0:f1", "grab:a1:f2", "end");
    expect([hull(after, "f1"), hull(after, "f2")]).toEqual([96, 96]);
  });
  it("Open Pair: what any other ship loses, held or not, it loses too", () => {
    const thrown = (way: string): State => press(board({ hand: [`halfABridge${way}:2`, "palm"], foes: [{}, {}, {}], crates: 1 }), "grab:a0:f1", "grab:a1:c0", "end", "throw:c0:f3");
    expect(foes(thrown("")).map((id) => hull(thrown(""), id))).toEqual([98, 98, 93]);
    expect(foes(thrown("+own")).map((id) => hull(thrown("+own"), id))).toEqual([98 - 7, 98, 93]);
  });
  it("Caught Together: catches its ship when another is caught", () => {
    const s = press(board({ hand: ["halfABridge+metal", "palm"], foes: [{ shots: [{ rib: 0, n: 9 }] }, { pull: 3 }] }), "grab:a0:f1");
    expect(caught(s, "f1")).toBe(false);
    const both = press(s, "grab:a1:f2");
    expect(caught(both, "f1")).toBe(true);
    expect(wounds(press(both, "end"))).toEqual([0, 0, 0, 0, 0]);
  });
  it("two that are Caught Together with nothing caught catch nothing", () => {
    const s = press(board({ hand: ["halfABridge+metal", "halfABridge+metal"], foes: [{}, {}] }), "grab:a0:f1", "grab:a1:f2");
    expect([caught(s, "f1"), caught(s, "f2")]).toEqual([false, false]);
  });
});
describe("Somebody's Anchor", () => {
  it("throws the hand it holds with all that hangs on it, and keeps it all", () => {
    const s = press(board({ hand: ["somebodysAnchor", "palm"], foes: [{}], crates: 1 }), "grab:a1:c0", "grab:a0:a1");
    expect(allowed(s, "use:a0:f1")).toBe(false);
    const after = press(s, "end", "use:a0:f1");
    expect(hull(after, "f1")).toBe(100 - 3 - 7);
    expect([arm(after, "a0")?.on, arm(after, "a1")?.on, thing(after, "c0")?.n]).toEqual(["a1", "c0", 7]);
  });
  it("Again: once for each hand in the chain", () => {
    const after = press(board({ hand: ["somebodysAnchor+own", "palm", "palm"], foes: [{}], crates: 1 }), "grab:a2:c0", "grab:a1:a2", "grab:a0:a1", "end", "use:a0:f1");
    expect(hull(after, "f1")).toBe(100 - 2 * (3 + 3 + 7));
  });
  it("Dropped Anchor: every hand of it now holds that foe, and what hung there drifts", () => {
    const after = press(board({ hand: ["somebodysAnchor+metal:4", "palm"], foes: [{}], crates: 1 }), "grab:a1:c0", "grab:a0:a1", "end", "use:a0:f1");
    expect(hull(after, "f1")).toBe(90);
    expect([arm(after, "a0")?.on, arm(after, "a1")?.on]).toEqual(["f1", "f1"]);
    expect(thing(after, "c0")?.left).not.toBeNull();
    expect(hull(press(after, "end"), "f1")).toBe(90 - 3 - 3);
  });
});

describe("Still Ticking", () => {
  it("throws a thing twice as hard for each turn it was held before, and never more than eight times", () => {
    const s = press(board({ hand: ["stillTicking:9"], foes: [{}], crates: 1 }), "grab:a0:c0", "end");
    expect(hull(press(s, "throw:c0:f1"), "f1")).toBe(100 - 14);
    expect(hull(press(s, "end", "throw:c0:f1"), "f1")).toBe(100 - 28);
    expect(hull(press(s, "end", "end", "end", "throw:c0:f1"), "f1")).toBe(100 - 56);
  });
  it("the turns go with the thing from hand to hand, and are gone when it drifts", () => {
    const s = press(board({ hand: ["palm", "stillTicking"], foes: [{}], crates: 1 }), "grab:a0:c0", "end");
    expect(hull(press(s, "pass:a1:c0:a0", "end", "throw:c0:f1"), "f1")).toBe(100 - 28);
    expect(hull(press(s, "drop:a0", "grab:a1:c0", "end", "throw:c0:f1"), "f1")).toBe(100 - 14);
  });
  it("Tick Tock: while it holds, so does every hand", () => {
    const s = press(board({ hand: ["stillTicking+own", "palm"], foes: [{}, {}], crates: 1 }), "grab:a0:f1", "grab:a1:c0", "end");
    expect(hull(press(s, "throw:c0:f2"), "f2")).toBe(100 - 14);
    expect(hull(press(s, "drop:a0", "throw:c0:f2"), "f2")).toBe(100 - 7);
  });
  it("Alarm: its squeeze grows with the turns as well", () => {
    const s = press(board({ hand: ["stillTicking+metal:3"], foes: [{}] }), "grab:a0:f1", "end");
    expect(hull(s, "f1")).toBe(100 - 3);
    expect(hull(press(s, "end"), "f1")).toBe(100 - 3 - 2 * 2);
  });
});

describe("Captain's Chair", () => {
  const shots = [{ rib: 0, n: 9 }];
  it("a caught foe in it fires at the weakest, itself when it is alone", () => {
    const two = press(board({ hand: ["captainsChair:4"], foes: [{ pull: 4, shots }, { hull: 50 }] }), "grab:a0:f1", "end");
    expect([hull(two, "f1"), hull(two, "f2"), wounds(two)[0]]).toEqual([96, 41, 0]);
    expect(hull(press(board({ hand: ["captainsChair:4"], foes: [{ pull: 4, shots }] }), "grab:a0:f1", "end"), "f1")).toBe(100 - 4 - 9);
  });
  // It struck once, however many hands had it (asked for so, 2026-12-24).
  it("a caught ship strikes once for each hand on it, and no more once it has broken itself", () => {
    const at = (own: number, foes: object[]): State => press(board({ hand: ["captainsChair:2", "palm:1", "palm:1"], foes: [{ hull: own, pull: 4, shots }, ...foes] }), "grab:a0:f1", "grab:a1:f1", "grab:a2:f1", "end");
    expect(hull(at(100, [{ hull: 50 }]), "f2")).toBe(50 - 3 * 9);
    const after = at(20, [{ hull: 50 }]);
    expect([hull(after, "f1"), hull(after, "f2")]).toEqual([undefined, 50]);
  });
  it("a foe it holds that is not caught fires as it always did", () => {
    const after = press(board({ hand: ["captainsChair"], foes: [{ shots }, { hull: 50 }] }), "grab:a0:f1", "end");
    expect([hull(after, "f2"), wounds(after)[0]]).toEqual([50, 9]);
  });
  it("a bomb that still counts down does not go off in it", () => {
    const after = press(board({ hand: ["captainsChair"], foes: [{ pull: 4, shots: [{ t: "blast", rib: 0, n: 30, in: 1 }] }, { hull: 50 }] }), "grab:a0:f1", "end");
    expect(hull(after, "f2")).toBe(50);
  });
  it("Full Ahead: so does every other caught foe", () => {
    const third = (way: string): number | undefined => hull(press(board({ hand: [`captainsChair${way}`, "palm"], foes: [{ pull: 4, shots }, { pull: 3, shots: [{ rib: 1, n: 5 }] }, { hull: 50 }] }), "grab:a0:f1", "grab:a1:f2", "end"), "f3");
    expect(third("")).toBe(41);
    expect(third("+own")).toBe(36);
  });
  it("Last Orders: a wreck in it fires what it last meant to, or its own number", () => {
    const broken = press(board({ hand: ["captainsChair+metal"], foes: [{ hull: 4, shots }, { hull: 50 }] }), "grab:a0:f1", "end");
    expect(hull(broken, "f2")).toBe(41);
    expect(hull(press(broken, "end"), "f2")).toBe(32);
    const old = board({ hand: ["captainsChair+metal"], foes: [{}], things: [{ kind: "wreck", n: 6 }] });
    expect(hull(press(old, `grab:a0:${old.things[0]?.id}`, "end"), "f1")).toBe(94);
  });
});

describe("The Bilge Pump", () => {
  const sinking = (way: string, crates: number, hullOf = 100): State => press(board({ hand: [`bilgePump${way}`], foes: [{ hull: hullOf }], crates, blood: 5, wounds: { 2: 20 } }), "grab:a0:w2");
  it("a container goes in place of her blood, and with none left she is lost", () => {
    const after = press(sinking("", 2), "end");
    expect([after.over, after.blood, back(after)]).toEqual([null, 1, 1]);
    expect(press(sinking("", 0), "end").over).toBe("lost");
  });
  it("does nothing while it holds nothing", () => {
    expect(press(board({ hand: ["bilgePump"], foes: [{}], crates: 2, blood: 5, wounds: { 2: 20 } }), "end").over).toBe("lost");
  });
  it("two of them take one container", () => {
    const after = press(board({ hand: ["bilgePump", "bilgePump"], foes: [{}], crates: 3, blood: 5, wounds: { 2: 30 } }), "grab:a0:w2", "grab:a1:f1", "end");
    expect([after.over, back(after)]).toEqual([null, 2]);
  });
  it("Bucket Brigade: she has its number as blood", () => {
    expect(press(sinking("+own", 2), "end").blood).toBe(7);
  });
  it("Overboard: it hits the weakest foe as it goes, and that can win", () => {
    expect(hull(press(sinking("+metal", 2), "end"), "f1")).toBe(93);
    expect(press(sinking("+metal", 2, 7), "end").over).toBe("won");
  });
});

describe("Throwing Iron", () => {
  const lies = (s: State) => s.things.find((x) => x.card?.card === "paperweight");
  // It is a thing before the ships come, so the first of them is f2.
  const { x: first, more } = PARTS["paperweight"]?.n as { x: number; more: number };
  /** Whichever hand is empty grabs it and throws it, and the turn ends. */
  const round = (s: State, to = "f2"): State => press(s, `grab:${s.arms.find((a) => a.on === null && !a.acted)?.id}:${lies(s)?.id}`, `throw:${lies(s)?.id}:${to}`, "end");
  it("lies there as a missile that any hand can grab and throw at once, and is larger each time it was thrown", () => {
    const s = board({ hand: ["paperweight:0", "palm", "palm"], foes: [{}] }), once = round(s), twice = round(once);
    expect([hull(once, "f2"), lies(once)?.n]).toEqual([100 - first, first + more]);
    expect([hull(twice, "f2"), lies(twice)?.n]).toEqual([100 - first - (first + more), first + 2 * more]);
  });
  it("thrown, it is the next hand she draws, however many lie in the deck", () => {
    const palms = Array.from({ length: 9 }, () => "palm");
    expect(lies(round(board({ hand: ["paperweight:0", "palm"], deck: palms, foes: [{}] })))?.n).toBe(first + more);
    expect(lies(press(board({ hand: ["paperweight:0", "palm"], deck: palms, foes: [{}] }), "end"))).toBeUndefined();
  });
  it("tells the page with what number it comes back, and is no larger for being let go", () => {
    const s = board({ hand: ["paperweight:0", "palm", "palm"], foes: [{}] }), id = lies(s)?.id, held = press(s, `grab:a1:${id}`);
    expect(events(held, `throw:${id}:f2`)).toContainEqual({ t: "home", id, n: first + more });
    expect(lies(press(held, "drop:a1", "end"))?.n).toBe(first);
  });
  it("thrown by a Casting Rod it lands late, and is larger all the same; back in the hand of a Long Lance it is larger at once", () => {
    const s = board({ hand: ["paperweight:0", "bigLoudOne", "palm"], foes: [{}] });
    expect([hull(round(s), "f2"), lies(round(s))?.n]).toEqual([100 - first, first + more]);
    const t = board({ hand: ["paperweight:0", "longNose"], foes: [{}] }), id = lies(t)?.id;
    expect(lies(press(t, `grab:a1:${id}`, `throw:${id}:f2`))?.n).toBe(first + more);
  });
  it("larger for each ship it hits: three, thrown by a Long Lance or by a Casting Rod that breaks up", () => {
    const by = (hand: string): number | undefined => lies(round(board({ hand: ["paperweight:0", hand], foes: [{}, {}, {}] })))?.n;
    expect([by("palm"), by("longNose"), by("bigLoudOne+own")]).toEqual([first + more, first + 3 * more, first + 3 * more]);
  });
  // The page asks what a press would do before it is made: that must leave the iron as it is (2026-12-24).
  it("is not larger for a throw that was only looked at", () => {
    const lie = board({ hand: ["paperweight+metal:0", "bigLoudOne"], foes: [{}] }), id = lies(lie)?.id, s = press(lie, `grab:a1:${id}`), aloft = press(s, `throw:${id}:f2`);
    night(aloft); night(aloft);
    expect(lies(press(aloft, "end"))?.n).toBe(first + more);
    expect(lies(press(s, "drop:a1", "end"))?.n).toBe(first);
  });
  it("takes a place, held or not; Hung Outside: none while it is held", () => {
    const s = board({ hand: ["paperweight", "palm"], foes: [{}] });
    const places = (way: string): number => { const t = board({ hand: [`paperweight${way}`, "palm"], foes: [{}] }); return ask(press(t, `grab:a1:${lies(t)?.id}`)).taken(); };
    expect(ask(s).taken()).toBe(2);
    expect(places("")).toBe(2);
    expect(places("+own")).toBe(1);
  });
  it("Gathers Iron: larger by the wreck of a ship it breaks, too", () => {
    const s = round(board({ hand: ["paperweight+metal:0", "palm"], foes: [{ hull: 5 }, {}] }));
    expect(lies(s)?.n).toBe(first + more + 6);
    expect(s.things.some((x) => x.kind === "wreck")).toBe(true);
  });
});

describe("Triple Edge", () => {
  it("squeezes its ship three times for each other hand that holds a ship, and catches it once", () => {
    const o = { hand: ["politeCough:2", "palm", "palm", "palm"], foes: [{ pull: 2 }, {}], crates: 1 }, alone = press(board(o), "grab:a0:f1");
    // By itself it holds, and that is all.
    expect([caught(alone, "f1"), hull(alone, "f1"), hull(press(alone, "end"), "f1")]).toEqual([true, 100, 100]);
    // One on its ship, one on the other, one on a container: two of them, and the Palm's own squeeze beside it.
    const many = press(alone, "grab:a1:f1", "grab:a2:f2", "grab:a3:c0", "end");
    expect([hull(many, "f1"), hull(many, "f2")]).toEqual([100 - 2 * 3 * 2 - 3, 97]);
    expect(hull(press(many, "end"), "f1"), "each with the grip it has left").toBe(85 - 2 * 3 * 1 - 2);
  });
  it("with three others on ships it does two containers more than a Palm in its place, and with none less", () => {
    const by = (card: string, others: number): number => { const s = press(board({ hand: [card, "palm", "palm", "palm"], foes: [{}, {}] }), "grab:a0:f1", ...["grab:a1:f1", "grab:a2:f2", "grab:a3:f2"].slice(0, others), "end", "end", "end"); return 200 - hull(s, "f1")! - hull(s, "f2")!; };
    expect(by("politeCough", 3) - by("palm", 3)).toBeGreaterThanOrEqual(14);
    expect(by("politeCough", 0)).toBeLessThan(by("palm", 0));
  });
  it("on a container it does nothing at once", () => {
    const s = press(board({ hand: ["politeCough"], foes: [{}], crates: 1 }), "grab:a0:c0");
    expect([thing(s, "c0")?.n, hull(s, "f1")]).toEqual([7, 100]);
  });
  it("In Step: once more for each other hand on that ship", () => {
    expect(hull(press(board({ hand: ["politeCough+own:2", "palm"], foes: [{}] }), "grab:a0:f1", "grab:a1:f1", "end"), "f1")).toBe(100 - (3 + 1) * 2 - 3);
  });
  it("Passing Cuts: a different ship each time, and round again", () => {
    const after = (n: number): (number | undefined)[] => { const t = press(board({ hand: ["politeCough+metal:2", "palm:1", "palm:1"], foes: Array.from({ length: n }, () => ({})) }), "grab:a0:f2", "grab:a1:f2", "grab:a2:f2", "end"); return foes(t).map((id) => hull(t, id)); };
    // Two others on ships, so six squeezes; the Palms squeeze theirs besides.
    expect(after(3)).toEqual([100 - 2 * 2, 100 - 2 * 2 - 2, 100 - 2 * 2]);
    expect(after(4)).toEqual([100 - 2, 100 - 2 * 2 - 2, 100 - 2 * 2, 100 - 2]);
  });
});
describe("Sunday Best", () => {
  it("sends the first hit back whole, and not the second", () => {
    const after = press(board({ hand: ["sundayBest"], foes: [{ shots: [{ rib: 0, n: 9 }, { rib: 0, n: 5 }] }], crates: 1 }), "grab:a0:c0", "end");
    expect([hull(after, "f1"), thing(after, "c0")?.n, wounds(after)[0]]).toEqual([91, 2, 0]);
  });
  it("sends a shell back to the foe that lobbed it", () => {
    const s = press(board({ hand: ["palm", "sundayBest"], foes: [{ shots: [{ t: "lob", rib: 0, n: 10 }] }], crates: 1 }), "grab:a1:c0", "end");
    const after = press(s, "end");
    expect([hull(after, "f1"), thing(after, "c0")?.n]).toEqual([90, 7]);
  });
  it("a hit sent back costs it nothing; grown its own way it sends back two", () => {
    const after = (way: string) => press(board({ hand: [`sundayBest${way}:2`], foes: [{ shots: [9, 5, 1].map((n) => ({ rib: 0, n })) }], crates: 1 }), "grab:a0:c0", "end");
    for (const [way, back, left] of [["", 9, 1], ["+own", 14, 6]] as const) expect([hull(after(way), "f1"), thing(after(way), "c0")?.n, arm(after(way), "a0")?.grip]).toEqual([100 - back, left, 1]);
  });
  it("Hall of Mirrors: the first at each thing she holds", () => {
    const at = (way: string): State => press(board({ hand: [`sundayBest${way}`, "palm", "palm"], foes: [{ shots: [{ rib: 0, n: 9 }, { rib: 1, n: 9 }] }], crates: 2 }), "grab:a1:c0", "grab:a2:c1", "end");
    expect([hull(at("+metal"), "f1"), thing(at("+metal"), "c0")?.n, thing(at("+metal"), "c1")?.n]).toEqual([82, 7, 7]);
    expect(hull(at(""), "f1")).toBe(100);
  });
  it("Hall of Mirrors does so though it holds nothing, one for each, grown both ways too", () => {
    const at = (way: string): (number | undefined)[] => {
      const s = press(board({ hand: [`sundayBest+${way}:2`, "palm", "palm"], foes: [{ shots: [0, 1, 1].map((rib) => ({ rib, n: 5 })) }], crates: 2 }), "grab:a1:c0", "grab:a2:c1", "end");
      return [hull(s, "f1"), ...["c0", "c1"].map((id) => thing(s, id)?.n)];
    };
    expect([at("metal"), at("both")]).toEqual([[90, 7, 2], [90, 7, 2]]);
  });
});

describe("Flaying Edge", () => {
  const { x, more, pull } = PARTS["goodSilver"]!.n as { readonly x: number; readonly more: number; readonly pull: number };
  /** Three hands on one ship; what they squeeze is one hurt. */
  const cut = (way: string): State => press(board({ hand: [`goodSilver${way}:2`, "palm", "palm"], foes: [{ pull: 30 }], crates: 1 }), "grab:a0:f1", "grab:a1:f1", "grab:a2:f1", "end");
  it("each hurt takes more for each hand on that ship, and all hands together are one hurt", () => {
    expect(hull(press(board({ hand: ["goodSilver:2"], foes: [{}] }), "grab:a0:f1", "end"), "f1")).toBe(100 - 2 - x);
    expect(hull(cut(""), "f1")).toBe(100 - (2 + 3 + 3) - 3 * x);
  });
  it("so does a throw at it, for the hands that are on it", () => {
    expect(hull(press(board({ hand: ["goodSilver:2", "sling"], foes: [{}], crates: 1 }), "grab:a0:f1", "grab:a1:c0", "throw:c0:f1"), "f1")).toBe(100 - 7 - x);
  });
  it("Opens Further: and more for each before it in the same turn", () => {
    const s = press(board({ hand: ["goodSilver+own:2", "palm", "palm"], foes: [{ pull: 30 }], crates: 2, on: { a0: "f1", a1: "c0", a2: "c1" } }), "throw:c0:f1", "throw:c1:f1");
    expect(hull(s, "f1")).toBe(100 - (7 + x) - (7 + x + more));
  });
  it("Engine Cut: each hurt takes pull off it", () => {
    expect(cut("+metal").foes[0]?.pull).toBe(30 - pull);
  });
});
describe("Breaker's Saw", () => {
  /** Every wreck: its number, and the hand that has it, a cubicle, or nobody. */
  const wrecks = (s: State): readonly (readonly [number, string])[] => s.things.filter((x) => x.kind === "wreck").map((x) => [x.n, s.arms.find((a) => a.on === x.id)?.id ?? (x.home !== null ? "cubicle" : "nobody")] as const);
  const two = [{ hull: 8 }, { hull: 90 }];
  it("comes as the first ship breaks, from the deck or the spent, and has one half; the hand that broke it has the other", () => {
    for (const lies of ["deck", "gone"] as const) {
      const s = press(board({ hand: ["palm:9"], [lies]: ["fishSlice"], foes: two }), "grab:a0:f1", "end");
      expect([lies, wrecks(s)]).toEqual([lies, [[3, "a0"], [3, "a1"]]]);
    }
  });
  it("in the moment a throw breaks it, too: then the other half is in a cubicle, or drifts if none is free", () => {
    const at = (cubicles: number[]) => wrecks(press(board({ hand: ["sling"], deck: ["fishSlice"], foes: [{ hull: 4 }, { hull: 90 }], crates: 1, cubicles, on: { a0: "c0" } }), "throw:c0:f1"));
    expect(at([0, 1])).toEqual([[3, "a1"], [3, "cubicle"]]);
    expect(at([]).map(([, where]) => where).sort()).toEqual(["a1", "nobody"]);
  });
  it("if it is out it takes the half, and if it is out and full that half goes to a cubicle", () => {
    expect(wrecks(press(board({ hand: ["palm:9", "fishSlice"], foes: two }), "grab:a0:f1", "end"))).toEqual([[3, "a0"], [3, "a1"]]);
    const full = press(board({ hand: ["palm:9", "fishSlice"], foes: two, crates: 1, cubicles: [0, 1], on: { a1: "c0" } }), "grab:a0:f1", "end");
    expect([wrecks(full), arm(full, "a1")?.on]).toEqual([[[3, "a0"], [3, "cubicle"]], "c0"]);
    expect(wrecks(press(board({ hand: ["fishSlice:9"], foes: two, cubicles: [0, 1] }), "grab:a0:f1", "end"))).toEqual([[3, "a0"], [3, "cubicle"]]);
  });
  it("both halves pay, also of the last ship", () => {
    const s = press(board({ hand: ["palm:9"], deck: ["fishSlice"], foes: [{ hull: 8 }] }), "grab:a0:f1", "end");
    expect([s.over, paid(s)]).toEqual(["won", 2]);
  });
  it("once a fight, and Full Strip at every ship", () => {
    const both = (way: string) => wrecks(press(board({ hand: ["palm:9", "palm:9"], deck: [`fishSlice${way}`], foes: [{ hull: 8 }, { hull: 14 }, { hull: 90 }], cubicles: [0, 1, 2] }), "grab:a0:f1", "grab:a1:f2", "end", "end"));
    expect(both("").map(([n]) => n)).toEqual([3, 3, 6]);
    expect(both("+own").map(([n]) => n)).toEqual([3, 3, 3, 3]);
  });
  it("a second one comes for the next ship, and a half is not cut again", () => {
    const s = press(board({ hand: ["palm:9", "palm:9"], deck: ["fishSlice", "fishSlice"], foes: [{ hull: 8 }, { hull: 14 }, { hull: 90 }], cubicles: [0, 1, 2] }), "grab:a0:f1", "grab:a1:f2", "end");
    expect(wrecks(s).map(([n]) => n)).toEqual([3, 3]);
    expect(wrecks(press(s, "end")).map(([n]) => n)).toEqual([3, 3, 3, 3]);
  });
  it("Loose Plate: what it squeezes off drifts as a shell", () => {
    const s = press(board({ hand: ["fishSlice+metal:4", "palm"], foes: [{}] }), "grab:a0:f1", "end");
    expect([hull(s, "f1"), s.things.map((x) => [x.kind, x.n])]).toEqual([96, [["shell", 4]]]);
  });
});

describe("After You", () => {
  const shots = [{ rib: 0, n: 9 }];
  it("gives a foe what it holds, and the foe does nothing this turn, and keeps it", () => {
    const s = press(board({ hand: ["afterYou", "palm"], foes: [{ shots, pull: 3 }], crates: 1 }), "grab:a0:c0");
    expect(allowed(s, "use:a0:f1")).toBe(false);
    const given = press(hush(s), "end", "use:a0:f1", "end");
    expect(wounds(given)[0]).toBe(0);
    expect(given.foes[0]?.has.map((x) => x.id)).toEqual(["c0"]);
    expect(wounds(press(given, "end"))[0]).toBe(9);
  });
  it("the gift does not come back when the foe is caught, only when it breaks", () => {
    const s = press(board({ hand: ["afterYou", "palm"], foes: [{ pull: 3, hull: 6 }, {}], crates: 1 }), "grab:a0:c0", "end", "use:a0:f1", "grab:a1:f1", "end");
    expect(s.foes[0]?.has.length).toBe(1);
    const broken = press(s, "end", "end");
    expect(foes(broken)).toEqual(["f2"]);
    expect(thing(broken, "c0")).toBeDefined();
  });
  it("I Insist: one turn for each seven in it", () => {
    const quiet = (way: string): number[] => {
      const s = board({ hand: [`afterYou${way}`], foes: [{ shots }], things: [{ kind: "crate", n: 15 }] });
      const t = press(hush(s), `grab:a0:${s.things[0]?.id}`, "end", "use:a0:f1", "end");
      return [wounds(t)[0] ?? 0, wounds(press(t, "end"))[0] ?? 0, wounds(press(t, "end", "end"))[0] ?? 0];
    };
    expect(quiet("")).toEqual([0, 9, 18]);
    expect(quiet("+own")).toEqual([0, 0, 9]);
  });
  it("Small Print: it goes off as the foe next acts", () => {
    const s = press(board({ hand: ["afterYou+metal"], foes: [{}], crates: 1 }), "grab:a0:c0", "end", "use:a0:f1", "end");
    expect(hull(s, "f1")).toBe(100);
    const after = press(s, "end");
    expect([hull(after, "f1"), after.foes[0]?.has.length]).toEqual([93, 0]);
  });
});

describe("Wisdom Tooth", () => {
  const won = (way: string, o: Partial<Parameters<typeof board>[0]>): State => press(board({ hand: [`wisdomTooth${way}`, "palm"], foes: [{ hull: 3 }], crates: 1, ...o }), "grab:a0:c0", "grab:a1:f1", "end");
  const out = [{ v: "lose", id: "wisdomTooth", uid: "u0" }, { v: "parts", family: "grown", rarity: "rare" }];
  it("comes out after a named ship, and a rare part grows there", () => {
    expect(won("", { rank: "hard" }).earned).toEqual(out);
    expect(won("", {}).earned).toEqual([]);
    expect(won("", { rank: "boss", act: 3 }).earned).toEqual([]);
  });
  it("does so wherever it lies: it had to hold, and the deck was gone through for it (asked for so, 2026-12-24)", () => {
    const at = (o: Partial<Parameters<typeof board>[0]>, ...keys: string[]): unknown => press(board({ hand: ["palm"], foes: [{ hull: 3 }], rank: "hard", ...o }), ...keys, "end").earned.map((u) => u.v);
    expect(at({ hand: ["palm", "wisdomTooth"] }, "grab:a0:f1")).toEqual(["lose", "parts"]);
    expect(at({ deck: ["wisdomTooth"] }, "grab:a0:f1")).toEqual(["lose", "parts"]);
    expect(at({ gone: ["wisdomTooth"] }, "grab:a0:f1")).toEqual(["lose", "parts"]);
    expect(at({ hand: ["giveAHand", "wisdomTooth"], foes: [{ hull: 8 }] }, "throw:a1:f1")).toEqual(["lose", "parts"]);
    expect(at({ hand: ["palm", "wisdomTooth", "wisdomTooth"] }, "grab:a0:f1")).toEqual(["lose", "parts", "lose", "parts"]);
  });
  it("a Mimic Bud that is its copy for this fight stays a Mimic Bud", () => {
    const s = press(board({ hand: ["growingPains", "wisdomTooth", "palm"], foes: [{ hull: 3 }], rank: "hard", crates: 1 }), "grab:a1:c0", "grab:a0:a1", "grab:a2:f1", "end");
    expect(s.earned.filter((u) => u.v === "lose")).toEqual([{ v: "lose", id: "wisdomTooth", uid: "u1" }]);
  });
  it("Early: after any fight that is won, but for the last of a run", () => {
    expect(won("+own", { turn: 1 }).earned).toEqual(out);
    expect(won("+own", { rank: "hard" }).earned).toEqual(out);
    expect(won("+own", { rank: "boss", act: 3 }).earned).toEqual([]);
  });
  it("Nested: never", () => {
    expect(won("+metal", { rank: "hard" }).earned).toEqual([]);
    expect(won("+both", {}).earned).toEqual(out);
  });
  it("Impacted: three more grip for each rare part she has, wherever it lies", () => {
    const s = press(board({ hand: ["wisdomTooth+metal:1"], deck: ["lap", "palm", "churchOrgan"], foes: [{}] }), "grab:a0:f1", "end");
    expect(hull(s, "f1")).toBe(100 - 1 - 6);
  });
  it("Impacted: a rare hand that lets go is still one she has, in that turn too", () => {
    const s = press(board({ hand: ["wisdomTooth+metal:1", "lap"], foes: [{}], crates: 1 }), "grab:a0:f1", "grab:a1:c0", "drop:a1", "end");
    expect(hull(s, "f1")).toBe(100 - 1 - 3);
  });
});

describe("Church Organ", () => {
  it("throws every container on her back after it, and the rest at the weakest", () => {
    const s = press(board({ hand: ["churchOrgan"], foes: [{}, { hull: 14 }], crates: 4 }), "grab:a0:c0", "end");
    const one = press(s, "throw:c0:f1");
    expect([hull(one, "f1"), back(one)]).toEqual([100 - 28, 0]);
    expect(hull(press(s, "throw:c0:f2"), "f1")).toBe(100 - 14);
  });
  it("what is not needed stays on her back; what was comes back if the foe breaks; Recall: also if it does not", () => {
    const s = (way: string, hull: number): State => press(board({ hand: [`churchOrgan${way}`], foes: [{ hull }, {}], crates: 4 }), "grab:a0:c0", "end", "throw:c0:f1");
    const alone = (way: string): number => back(press(board({ hand: [`churchOrgan${way}`], foes: [{ hull: 14 }], crates: 4 }), "grab:a0:c0", "end", "throw:c0:f1"));
    expect([alone(""), alone("+own")]).toEqual([3, 3]);
    // The first breaks at 10 and 4 of a container are left over; the other two hit the second foe, and come back too.
    const broke = s("", 10);
    expect([hull(broke, "f2"), back(broke), broke.things.filter((x) => x.kind === "crate").map((x) => x.n)]).toEqual([100 - 14, 3, [7, 7, 7]]);
    expect([back(s("", 60)), back(s("+own", 60))]).toEqual([0, 3]);
  });
  it("grown with metal: every wreck in her bays flies too, twice as large", () => {
    const s = board({ hand: ["churchOrgan+metal", "palm"], foes: [{}], crates: 2, things: [{ kind: "wreck", n: 5, in: "a1" }] }), k = s.things.find((x) => x.kind === "wreck")!.id;
    const t = press(press(s, "grab:a0:c0", stowKey(s, k)), "end", "throw:c0:f1");
    expect([hull(t, "f1"), t.things.length]).toEqual([100 - 7 - 7 - 10, 0]);
  });
});

describe("Never Let Go", () => {
  /** The next fight, with what the last one left; her deck is the same parts. */
  const next = (s: State, hand: readonly string[], containers = 0): State => start(K, {
    seed: 1, group: "", act: 1, rank: "fight", foes: ["picket"], deck: [...hand, "palm", "palm", "palm", "palm", "palm", "palm"].map((x, i) => { const [id = "", way] = x.split("+"); return { uid: `u${i}`, id, way: (way ?? null) as "own" | "metal" | null }; }),
    people: [], places: ["plain", "plain", "plain", "plain", "plain"], blood: 70, max: 70, containers, lights: 40, city: 0, hits: 1, begins: [], carry: s.carry,
  });
  const holding = (s: State, uid: string) => s.arms.find((a) => a.uid === uid);
  it("still holds a wreck in the next fight, with its own number, and it does not pay", () => {
    const s = board({ hand: ["neverLetGo", "palm"], foes: [{ hull: 3 }], things: [{ kind: "wreck", n: 20 }] });
    const won = press(s, `grab:a0:${s.things[0]?.id}`, "grab:a1:f1", "end");
    // The one wreck that pays is the foe she broke with the other hand.
    expect([won.over, paid(won)]).toEqual(["won", 1]);
    const n = next(won, ["neverLetGo", "palm"]);
    const kept = thing(n, holding(n, "u0")?.on);
    expect([kept?.kind, kept?.of, kept?.n, holding(n, "u0")?.grip]).toEqual(["wreck", "post", 6, 4]);
    expect(ask(n).taken()).toBe(5);
    expect(holding(next(n, ["neverLetGo", "palm"]), "u0")?.on ?? null).toBeNull();
  });
  it("a container it keeps is one of those she still has", () => {
    const won = press(board({ hand: ["neverLetGo", "palm"], foes: [{ hull: 3 }], crates: 2 }), "grab:a0:c0", "grab:a1:f1", "end");
    const n = next(won, ["neverLetGo", "palm"], 2);
    expect(resultOf(K, won).containers).toBe(2);
    expect([thing(n, holding(n, "u0")?.on)?.kind, back(n)]).toEqual(["crate", 1]);
  });
  it("keeps a hand, which comes empty; Whole Arm: with what that holds", () => {
    const kept = (way: string): State => next(press(board({ hand: [`neverLetGo${way}`, "greatArm", "palm"], foes: [{ hull: 3 }], crates: 1 }), "grab:a1:c0", "grab:a0:a1", "grab:a2:f1", "end"), [`neverLetGo${way}`, "greatArm", "palm"], 1);
    for (const [way, kind] of [["", undefined], ["+own", "crate"]] as const) {
      const n = kept(way);
      expect(holding(n, "u0")?.on).toBe(holding(n, "u1")?.id);
      expect(thing(n, holding(n, "u1")?.on)?.kind).toBe(kind);
    }
  });
  it("a thing never tires it; a foe, a wound and a hand do", () => {
    const grip = (on: string): number | undefined => arm(press(board({ hand: ["neverLetGo", "palm"], foes: [{}], crates: 2, wounds: { 2: 40 } }), "grab:a1:c1", `grab:a0:${on}`, "end"), "a0")?.grip;
    expect(["c0", "f1", "w2", "a1"].map(grip)).toEqual([4, 3, 3, 3]);
  });
  it("two of them on one wreck still hold one wreck", () => {
    const hand = ["neverLetGo+metal", "neverLetGo+metal", "palm"];
    const s = board({ hand, foes: [{ hull: 3 }], things: [{ kind: "wreck", n: 20 }] });
    const n = next(press(s, `grab:a0:${s.things[0]?.id}`, `grab:a1:${s.things[0]?.id}`, "grab:a2:f1", "end"), hand);
    expect([n.things.filter((x) => x.kind === "wreck").length, holding(n, "u1")?.on]).toEqual([1, holding(n, "u0")?.on]);
  });
  it("Have It Both Ways: after the first time the same wreck pays every other fight", () => {
    const hand = ["neverLetGo+metal"];
    // Every fight after the first is won without a wreck of its own.
    const over = (s: State): State => press({ ...s, foes: [], arms: s.arms.filter((a) => a.uid === "u0") }, "end");
    let s = press(board({ hand, foes: [{ hull: 4 }] }), "grab:a0:f1", "end");
    const pay = [paid(s)];
    for (let i = 0; i < 4; i++) pay.push(paid(s = over(next(s, hand))));
    expect(pay).toEqual([1, 0, 1, 0, 1]);
  });
  it("Have It Both Ways: the wreck pays, too", () => {
    const won = (way: string): State => press(board({ hand: [`neverLetGo${way}`], foes: [{ hull: 4 }] }), "grab:a0:f1", "end");
    expect(paid(won(""))).toBe(0);
    const s = won("+metal");
    expect(paid(s)).toBe(1);
    expect(holding(next(s, ["neverLetGo+metal"]), "u0")?.on?.[0]).toBe("k");
  });
  it("keeps nothing in the last fight", () => {
    expect(press(board({ hand: ["neverLetGo"], foes: [{ hull: 4 }], rank: "boss", act: 3 }), "grab:a0:f1", "end").carry).toEqual({});
  });
});

describe("Lap", () => {
  // Tam: as the third turn ends every foe is hurt by 9, and every hand on one lets go.
  const tam = (way: string, ...keys: readonly string[]): State => press(board({ hand: [`lap${way}`, "palm"], foes: [{}], people: ["tam"], turn: 3 }), "grab:a1:f1", ...keys, "end");
  it("somebody in it does everything twice", () => {
    expect(hull(tam(""), "f1")).toBe(100 - 3 - 9);
    expect(hull(tam("", "grab:a0:qtam"), "f1")).toBe(100 - 3 - 18);
  });
  it("On the Knee: and asks for nothing", () => {
    expect(arm(tam("", "grab:a0:qtam"), "a1")?.on ?? null).toBeNull();
    expect(arm(tam("+metal", "grab:a0:qtam"), "a1")?.on).toBe("f1");
  });
  it("Room for Two: two of them", () => {
    const s = (way: string): State => press(board({ hand: [`lap${way}`], foes: [{}], people: ["tam", "ulla"] }), "grab:a0:qtam", "end");
    expect([allowed(s(""), "grab:a0:qulla"), allowed(s("+own"), "grab:a0:qulla")]).toEqual([false, true]);
  });
  it("only it can hold them, and nobody can hold somebody who does nothing in a fight", () => {
    const s = board({ hand: ["lap", "palm"], foes: [{}], people: ["tam", "esperanza"] });
    expect([allowed(s, "grab:a0:qtam"), allowed(s, "grab:a1:qtam"), allowed(s, "grab:a0:qesperanza")]).toEqual([true, false, false]);
  });
});

describe("where parts are found", () => {
  const known = Object.keys(PARTS);
  it("every wreck and every signal gives a part there is, and no burden or starter", () => {
    for (const id of [...Object.values(CARRIES).flat(), ...Object.values(GIVEN).flatMap((g) => Object.values(g)), ...Object.keys(PLACED)]) expect(known).toContain(id);
    for (const id of Object.values(CARRIES).flat()) expect(PARTS[id]?.family).toBe("taken");
  });
  const shown = (id: string): string[] => (["port", "quiet", "graveyard", "signal"] as const).filter((at) => mayShow(id, at));
  it("a part with a place of its own is shown nowhere else", () => {
    expect([shown("fishSlice"), shown("wisdomTooth"), shown("lap"), shown("afterYou"), shown("churchOrgan")]).toEqual([["port"], ["port", "signal"], ["signal"], [], []]);
    // Two grown rares lie among the taken parts of a graveyard, from act 2.
    expect([1, 2, 3].map(lies)).toEqual([[], ["neverLetGo", "lap"], ["neverLetGo", "lap"]]);
    // And a Wisdom Tooth that comes out shows what a signal may.
    for (const id of lies(2)) expect([PARTS[id]?.family, PARTS[id]?.rarity, mayShow(id, "signal")]).toEqual(["grown", "rare", true]);
  });
  it("the boy on the picket has a Long Nose in his arms, and the dinner lays the Good Silver", () => {
    const gives = (signal: "asleep" | "dinner", choice: string) => SIGNALS[signal].choices.find((c) => c.id === choice)?.gain;
    expect([gives("asleep", "gun"), gives("dinner", "silver")]).toEqual([[{ v: "card", id: "longNose" }], [{ v: "card", id: "goodSilver" }]]);
  });
  it("a part with a wreck of its own is on no other", () => {
    expect(shown("tinOpener")).toEqual(["port", "quiet", "graveyard", "signal"]);
    const wrecks = (id: string): string[] => Object.entries(CARRIES).filter(([, parts]) => (parts as readonly string[]).includes(id)).map(([foe]) => foe);
    for (const [id, place] of Object.entries(PLACED)) expect(wrecks(id)).toEqual("wreck" in place && !rests(id) ? [place.wreck] : []);
  });
});

describe("grown both ways", () => {
  it("does each part of it once", () => {
    const anchor = press(board({ hand: ["somebodysAnchor+both:4", "palm", "palm"], foes: [{}], crates: 1 }), "grab:a2:c0", "grab:a1:a2", "grab:a0:a1", "end", "use:a0:f1");
    expect([hull(anchor, "f1"), ask(anchor).holders("f1").length]).toEqual([100 - 2 * 13, 3]);
    const pump = press(board({ hand: ["bilgePump+both:3"], foes: [{}], crates: 2, blood: 5, wounds: { 2: 20 } }), "grab:a0:w2", "end");
    expect([pump.blood, hull(pump, "f1"), back(pump)]).toEqual([7, 93, 1]);
    const cough = press(board({ hand: ["politeCough+both:2", "palm"], foes: [{}, {}] }), "grab:a0:f1", "grab:a1:f1", "end");
    // Three for the other hand and one more, as that one is on its own ship: four, by turns, and the Palm's.
    expect([hull(cough, "f1"), hull(cough, "f2")]).toEqual([100 - 4 - 3, 100 - 4]);
    const gift = press(board({ hand: ["afterYou+both:2"], foes: [{}], crates: 1 }), "grab:a0:c0", "end", "use:a0:f1", "end", "end");
    expect(hull(gift, "f1")).toBe(93);
    const organ = press(board({ hand: ["churchOrgan+both:4", "palm"], foes: [{ hull: 21 }], crates: 5 }), "grab:a0:c0", "grab:a1:c1", "end", "throw:c0:f1");
    expect([organ.foes.length, back(organ), arm(organ, "a1")?.on]).toEqual([0, 3, "c1"]);
  });
});
