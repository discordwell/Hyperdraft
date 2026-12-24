// What she sets out with, and the grown commons: what a player sees each of them do, and each of its two ways.

import { describe, expect, it } from "vitest";
import * as PARTS from "../content/parts/grown-common.ts";
import { resultOf } from "../fight/door.ts";
import { forecast, keys as keysOf, step } from "../fight/engine.ts";
import type { Part, State } from "../fight/types.ts";
import { tell } from "../fight/words.ts";
import { allowed, ask, board as lay, type Board, end, K, press, stowKey } from "./board.ts";

type Post = { readonly hull: number; readonly pull: number; readonly shots?: readonly { readonly rib: number; readonly n: number }[] };
const actsOf = (o: Pick<Post, "shots">) => (o.shots ?? []).map((x) => ({ t: "shot", ...x }));
/** Foes that stand there and shoot so every turn. `fill`: her five places are filled from the deck. */
function board({ foes, fill, ...o }: Omit<Board, "foes"> & { readonly foes: readonly Post[]; readonly fill?: true }): State {
  const f = ask(lay({ ...o, foes: foes.map((p) => ({ hull: p.hull, pull: p.pull, acts: actsOf(p) })) }));
  if (fill) f.draw(5 - f.taken());
  return f.s;
}
/** The same board, with the first foe shooting so from now on. */
function put(s: State, shots: NonNullable<Post["shots"]>): State {
  const f = ask(s);
  Object.assign(f.s.foes[0] as object, { acts: actsOf({ shots }), memo: { acts: JSON.stringify(actsOf({ shots })) } });
  return f.s;
}

/** A foe that only stands there, and one that shoots at this rib. */
const POST: Post = { hull: 100, pull: 99 };
const shoots = (rib: number, n: number, pull = 99): Post => ({ hull: 100, pull, shots: [{ rib, n }] });

describe("palm", () => {
  it("catches a foe and squeezes it", () => {
    const s = end(press(board({ hand: ["palm"], foes: [shoots(2, 5, 3)] }), "grab:a0:f1"));
    expect(s.foes[0]?.hull).toBe(97);
    expect(s.wounds[2]?.n).toBe(0);
  });
  // 2026-12-24: it had a grip for each other Palm she had, and five of them were the plan of every run.
  it("own: two Palms on one ship are a pair, and both have the more of it; a third ends it", () => {
    const x = Number(PARTS.palm.n.x), grips = (hand: string[], on: Record<string, string>): number[] => { const f = ask(board({ hand, foes: [POST, POST], crates: 1, on })); return f.s.arms.map((a) => f.power(a)); };
    expect(grips(["palm+own", "palm", "palm"], { a0: "f1", a2: "f2" }), "each on its own ship").toEqual([3, 3, 3]);
    expect(grips(["palm+own", "palm", "greatArm"], { a0: "f1", a1: "f1", a2: "f1" }), "with another hand there").toEqual([3 + x, 3 + x, 7]);
    expect(grips(["palm+own", "palm+own"], { a0: "f1", a1: "f1" }), "both Paired").toEqual([3 + x, 3 + x]);
    expect(grips(["palm+own", "palm", "palm+metal"], { a0: "f1", a1: "f1", a2: "f1" }), "a third").toEqual([3, 3, 3]);
    expect(grips(["palm+own", "palm", "palm+own", "palm"], { a0: "f1", a1: "f1", a2: "f2", a3: "f2" }), "two pairs").toEqual([3 + x, 3 + x, 3 + x, 3 + x]);
    expect(grips(["palm+own", "palm"], { a0: "c0", a1: "c0" }), "on a container").toEqual([3, 3]);
    expect(end(press(board({ hand: ["palm+own", "palm"], foes: [POST] }), "grab:a0:f1", "grab:a1:f1")).foes[0]?.hull).toBe(100 - 2 * (3 + x));
  });
  it("metal: hits, and has had its turn", () => {
    const s = press(board({ hand: ["palm+metal"], foes: [POST] }), "strike:a0:f1");
    expect(s.foes[0]?.hull).toBe(100 - 3 * 3);
    expect(() => press(s, "grab:a0:f1")).toThrow();
    expect(() => press(board({ hand: ["palm"], foes: [POST] }), "strike:a0:f1")).toThrow();
  });
});

describe("seam", () => {
  it("closes a wound by three times its grip", () => {
    const s = end(press(board({ hand: ["seam"], foes: [POST], wounds: { 2: 8 }, blood: 40 }), "grab:a0:w2"));
    expect([s.wounds[2]?.n, s.blood]).toEqual([2, 38]);
  });
  it("own: closes every other wound by its bare grip", () => {
    const s = end(press(board({ hand: ["seam+own:2"], foes: [POST], wounds: { 0: 5, 2: 8, 4: 1 } }), "grab:a0:w2"));
    expect(s.wounds.map((w) => w.n)).toEqual([3, 0, 2, 0, 0]);
  });
  it("metal: the weakest foe loses what was closed, and no more", () => {
    const s = board({ hand: ["seam+metal"], foes: [POST, { hull: 50, pull: 9 }], wounds: { 1: 4, 2: 20 } });
    expect(end(press(s, "grab:a0:w1")).foes.map((f) => f.hull)).toEqual([100, 46]);
    expect(end(press(s, "grab:a0:w2")).foes.map((f) => f.hull)).toEqual([100, 44]);
  });
});

describe("sling", () => {
  it("throws the turn it grabs, once", () => {
    const s = board({ hand: ["sling", "palm"], foes: [POST], crates: 2 });
    const thrown = press(s, "grab:a0:c0", "throw:c0:f1");
    expect(thrown.foes[0]?.hull).toBe(93);
    expect(() => press(thrown, "grab:a0:c1")).toThrow();
    expect(() => press(s, "grab:a1:c0", "throw:c0:f1")).toThrow();
  });
  it("own: does it a second time, and not a third", () => {
    const s = press(board({ hand: ["sling+own"], foes: [POST], crates: 3 }), "grab:a0:c0", "throw:c0:f1", "grab:a0:c1", "throw:c1:f1");
    expect(s.foes[0]?.hull).toBe(86);
    expect(() => press(s, "grab:a0:c2")).toThrow();
  });
  it("metal: throws a foe it has just caught, and not one it has not", () => {
    const foes = [POST, { hull: 9, pull: 2 }, { hull: 9, pull: 3 }];
    const s = press(board({ hand: ["sling+metal"], foes }), "grab:a0:f2", "throw:f2:f1");
    expect(s.foes.map((f) => f.hull)).toEqual([91, 9]);
    expect(() => press(board({ hand: ["sling+metal"], foes }), "grab:a0:f3", "throw:f3:f1")).toThrow();
    expect(() => press(board({ hand: ["sling"], foes }), "grab:a0:f2", "throw:f2:f1")).toThrow();
  });
});

describe("greatArm", () => {
  const deck = Array.from({ length: 9 }, () => "palm");
  it("takes two places", () => {
    expect(end(press(board({ hand: ["greatArm"], deck, foes: [POST] }), "grab:a0:f1")).arms).toHaveLength(4);
  });
  it("own: takes one, once it has held on for a turn", () => {
    expect(end(press(board({ hand: ["greatArm+own"], deck, foes: [POST] }), "grab:a0:f1")).arms).toHaveLength(5);
    expect(end(board({ hand: ["greatArm+own"], deck: [], foes: [POST] })).arms).toHaveLength(1);
  });
  it("metal: squeezes as it grabs, and again as the turn ends", () => {
    const s = press(board({ hand: ["greatArm+metal:7"], foes: [POST] }), "grab:a0:f1");
    expect(s.foes[0]?.hull).toBe(93);
    expect(end(s).foes[0]?.hull).toBe(86);
  });
});

describe("thickSkin", () => {
  it("grows a plate at an unguarded bay, wounded or not, as large as what is aimed there, and none where nothing is", () => {
    const s = board({ hand: ["thickSkin", "thickSkin"], foes: [shoots(2, 9), shoots(2, 6), shoots(1, 3)], wounds: { 2: 3 }, crates: 1 });
    const grown = press(s, "grab:a0:r2");
    expect(grown.things.filter((x) => x.kind === "plate").map((x) => [x.n, x.rib])).toEqual([[15, 2]]);
    expect(() => press(grown, "grab:a1:r2")).toThrow();
    expect(() => press(s, "grab:a0:r3")).toThrow();
    const after = end(grown);
    expect([after.wounds[2]?.n, after.things.filter((x) => x.kind === "plate")]).toEqual([3, []]);
  });
  it("grows by the blows that a Lure Magnet draws to that bay", () => {
    const s = press(board({ hand: ["readingLamp", "thickSkin"], foes: [shoots(2, 9), shoots(1, 3)], wounds: { 4: 2 } }), "grab:a0:w4");
    expect(press(s, "grab:a1:r4").things[0]?.n).toBe(12);
    expect(() => press(s, "grab:a1:r2")).toThrow();
  });
  it("own: a wound that closes in it is a plate, as large as the wound was at its largest", () => {
    // 10, squeezed to 1, hit for 4, and closed.
    const open = end(press(board({ hand: ["thickSkin+own:3", "seam"], foes: [shoots(2, 4)], wounds: { 2: 10 } }), "grab:a0:w2", "grab:a1:w2"));
    expect(open.wounds[2]?.n).toBe(5);
    const shut = end(put(open, []));
    expect(shut.wounds[2]?.n).toBe(0);
    expect(shut.things.map((x) => [x.kind, x.n, x.rib])).toEqual([["plate", 10, 2]]);
    expect(shut.arms.find((a) => a.id === "a0")?.on).toBe(shut.things[0]?.id);
  });
  it("own: one wound is one plate, though two of them are on it", () => {
    const s = end(press(board({ hand: ["thickSkin+own", "thickSkin+own"], foes: [POST], wounds: { 2: 6 } }), "grab:a0:w2", "grab:a1:w2"));
    expect(s.things.map((x) => x.n)).toEqual([6]);
  });
  it("metal: it stands before the bays beside it as well, and what is aimed there makes it larger", () => {
    const s = board({ hand: ["thickSkin+metal"], foes: [shoots(2, 9), shoots(1, 3), shoots(4, 5)] }), grown = press(s, "grab:a0:r2");
    expect(grown.things[0]?.n).toBe(12);
    expect(end(grown).wounds.map((w) => w.n)).toEqual([0, 0, 0, 0, 5]);
    expect(press(s, "grab:a0:r0").things[0]?.n).toBe(3);
  });
});

describe("everybodyPull", () => {
  it("has 4 more for each other hand that holds and takes no place, and nothing for the others", () => {
    const s = board({ hand: ["everybodyPull", "pinkie", "palm", "pinkie"], foes: [POST], crates: 3 });
    expect(end(press(s, "grab:a0:f1", "grab:a1:c0", "grab:a2:c1")).foes[0]?.hull).toBe(100 - 1 - 4);
  });
  it("says that it is worth nothing with these hands, and never \"+0 now\" where none of them can make it good", () => {
    const now = (hand: string[], ...keys: string[]): string | undefined => { const s = press(board({ hand, foes: [POST], crates: 3 }), ...keys); return tell(K, s, "a0").now; };
    expect(now(["everybodyPull", "palm", "palm"], "grab:a1:f1", "grab:a2:f1")).toBe("+0 with your hands.");
    expect(now(["everybodyPull", "pinkie"])).toBe("+0 now.");
    expect(now(["everybodyPull", "pinkie"], "grab:a1:f1")).toBe("+4 now.");
  });
  it("own: and 2 more for each other hand on the same thing", () => {
    const s = board({ hand: ["everybodyPull+own", "palm", "pinkie"], foes: [POST], crates: 3 });
    expect(end(press(s, "grab:a0:f1", "grab:a1:f1", "grab:a2:f1")).foes[0]?.hull).toBe(100 - 3 - 2 - (1 + 4 + 2 + 2));
  });
  it("metal: what lies in her bays pulls instead, a wreck more than a container, and nothing that a hand holds", () => {
    const power = (s: State): number => ask(s).power(s.arms[0]!), s = board({ hand: ["everybodyPull+metal", "palm"], foes: [POST], crates: 5, things: [{ kind: "wreck", n: 5, in: "a1" }] });
    expect(power(s)).toBe(1 + 2);
    expect(power(press(s, stowKey(s, s.things.find((x) => x.kind === "wreck")!.id)))).toBe(1 + 2 + 4);
    expect(power(press(board({ hand: ["everybodyPull+metal", "palm"], foes: [POST], crates: 4 }), "grab:a1:c3"))).toBe(1 + 1);
    expect(power(press(board({ hand: ["everybodyPull+both", "palm"], foes: [POST], crates: 5 }), "grab:a1:c4"))).toBe(1 + 2);
  });
});

describe("raw", () => {
  const wounds = { 0: 1, 1: 1 };
  it("has 5 more for each wound that no hand is on", () => {
    const s = board({ hand: ["raw:2", "palm"], foes: [POST], wounds });
    expect(end(press(s, "grab:a0:f1")).foes[0]?.hull).toBe(100 - 2 - 10);
    expect(end(press(s, "grab:a0:f1", "grab:a1:w0")).foes[0]?.hull).toBe(100 - 2 - 5);
  });
  it("own: those a hand is on count too", () => {
    expect(end(press(board({ hand: ["raw+own:2", "palm"], foes: [POST], wounds }), "grab:a0:f1", "grab:a1:w0")).foes[0]?.hull).toBe(100 - 2 - 10);
  });
  it("metal: squeezes again when a wound opens, and not when one grows", () => {
    const s = press(board({ hand: ["raw+metal:2"], foes: [shoots(3, 5)] }), "grab:a0:f1");
    expect(end(s).foes[0]?.hull).toBe(100 - 2 - 7);
    expect(end(press(board({ hand: ["raw+metal:2"], foes: [shoots(3, 5)], wounds: { 3: 1 } }), "grab:a0:f1")).foes[0]?.hull).toBe(100 - 7);
  });
});

describe("itchyPalm", () => {
  it("comes back with 4 more grip each time it has let go", () => {
    const once = end(press(board({ hand: ["itchyPalm"], foes: [POST], crates: 1 }), "grab:a0:c0", "drop:a0"));
    expect(once.arms[0]?.grip).toBe(1 + 4);
    expect(end(press(once, "grab:a0:f1", "drop:a0")).arms[0]?.grip).toBe(1 + 8);
  });
  it("own: grows each time a hand stows, itself too, and no more when one lets go", () => {
    const s = board({ hand: ["itchyPalm+own", "palm:5", "palm"], foes: [POST], things: [{ kind: "wreck", n: 5, in: "a1" }, { kind: "wreck", n: 6, in: "a0" }], cubicles: [0, 1, 2] }), grip = (t: State) => t.arms.find((a) => a.id === "a0")?.grip;
    expect(grip(press(s, "drop:a1"))).toBe(1);
    const one = press(s, stowKey(s, s.things[0]!.id));
    expect([grip(one), grip(press(one, stowKey(one, s.things[1]!.id)))]).toEqual([1 + 3, 1 + 3 - 2 + 3]);
  });
  it("metal: hurts the foe it lets go of, by what it has then, or comes back with", () => {
    const s = press(board({ hand: ["itchyPalm+metal"], foes: [POST] }), "grab:a0:f1");
    expect(press(s, "drop:a0").foes[0]?.hull).toBe(100 - 1 - 4);
    expect(end(end(s)).foes[0]?.hull).toBe(100 - 1 - 1 - 4);
  });
});

describe("whip", () => {
  const { x } = PARTS.whip.n as { readonly x: number };
  const foes = [{ hull: 100, pull: 6 }, { hull: 50, pull: 2 }];
  // It was 3 to each, whatever had gone before (asked for so, 2026-12-24).
  it("hurts every ship by as much for each hand that has let go in this fight, this one too", () => {
    const o = { hand: ["whip", "palm", "palm"], foes, crates: 3 };
    expect(press(board(o), "grab:a0:c0", "drop:a0").foes.map((f) => f.hull)).toEqual([100 - x, 50 - x]);
    expect(press(board(o), "grab:a0:c0", "grab:a1:c1", "grab:a2:c2", "drop:a1", "drop:a2", "drop:a0").foes.map((f) => f.hull)).toEqual([100 - 3 * x, 50 - 3 * x]);
  });
  it("remembers the hands of the turns before, one that slipped too, and a hand that lets go again is one more", () => {
    const s = press(board({ hand: ["whip:4", "palm:1", "palm:3"], foes: [{ hull: 100, pull: 6 }], crates: 3 }), "grab:a0:c0", "grab:a1:c1", "grab:a2:c2"), later = press(end(s), "drop:a2");
    expect(later.lets).toBe(2);
    expect(press(later, "drop:a0").foes[0]?.hull).toBe(100 - 3 * x);
  });
  it("goes on from none in a fight from before it was told", () => {
    const { lets: _, ...old } = press(board({ hand: ["whip", "palm"], foes, crates: 2 }), "grab:a1:c1", "drop:a1");
    expect(press(old, "grab:a0:c0", "drop:a0").foes.map((f) => f.hull)).toEqual([100 - x, 50 - x]);
  });
  it("own: 2 more for each hand that let go before it this turn", () => {
    const s = press(board({ hand: ["whip+own", "palm", "palm"], foes, crates: 3 }), "grab:a0:c0", "grab:a1:c1", "grab:a2:c2");
    expect(press(s, "drop:a0").foes[0]?.hull).toBe(100 - x);
    expect(press(s, "drop:a1", "drop:a2", "drop:a0").foes[0]?.hull).toBe(100 - 3 * x - 2 - 2);
  });
  it("metal: takes 2 off their pull, down to 1", () => {
    expect(press(board({ hand: ["whip+metal"], foes, crates: 1 }), "grab:a0:c0", "drop:a0").foes.map((f) => f.pull)).toEqual([4, 1]);
  });
});

describe("goodRiddance", () => {
  const s = (card: string) => press(board({ hand: [card, "palm", "palm"], foes: [POST], crates: 3 }), "grab:a1:c0", "grab:a2:c1");
  it("has 6 more for each hand that let go this turn after the first, before it grabbed or after", () => {
    expect(end(press(s("goodRiddance"), "drop:a1", "grab:a0:f1", "drop:a2")).foes[0]?.hull).toBe(100 - 7);
  });
  it("own: keeps what it had as it grabbed", () => {
    const three = press(board({ hand: ["goodRiddance+own:1", "palm", "palm", "palm"], foes: [POST], crates: 3 }), "grab:a1:c0", "grab:a2:c1", "grab:a3:c2");
    const first = end(press(three, "drop:a1", "drop:a2", "grab:a0:f1", "drop:a3"));
    expect(first.foes[0]?.hull).toBe(100 - (1 + 6 + 6));
    expect(end(first).foes[0]?.hull).toBe(100 - 13 - 6);
  });
  it("metal: throws by as much larger", () => {
    const held = end(press(board({ hand: ["goodRiddance+metal", "palm", "palm", "palm"], foes: [POST], crates: 3 }), "grab:a0:c0", "grab:a1:a0", "grab:a2:c1", "grab:a3:c2"));
    expect(press(held, "drop:a2", "drop:a3", "throw:c0:f1").foes[0]?.hull).toBe(100 - 7 - 6);
  });
});

describe("cork", () => {
  it("keeps a wound as it is, does not tire, and lets no other hand close it", () => {
    const s = end(press(board({ hand: ["cork", "seam"], foes: [POST], wounds: { 2: 10 }, blood: 40 }), "grab:a0:w2", "grab:a1:w2"));
    expect([s.wounds[2]?.n, s.blood, s.arms[0]?.grip]).toEqual([10, 40, 2]);
  });
  it("loses a grip for each hit that comes in under it, held or not, and then all of it bleeds", () => {
    const s = press(board({ hand: ["cork", "palm"], foes: [shoots(2, 4)], wounds: { 2: 10 }, blood: 60 }), "grab:a0:w2", "grab:a1:a0");
    const one = end(s);
    expect([one.wounds[2]?.n, one.blood, one.arms[0]?.grip]).toEqual([14, 60, 1]);
    const two = end(one);
    expect([two.wounds[2]?.n, two.blood]).toEqual([18, 60]);
    expect(end(two).blood).toBe(42);
  });
  it("sits down on a rib that nothing guards, so that a blow is let in there on purpose, and does not bleed", () => {
    const o = board({ hand: ["cork"], foes: [shoots(2, 9)], blood: 60, wounds: { 1: 6 }, things: [{ kind: "plate", n: 7, rib: 3, stands: true }] });
    const s = press(o, "grab:a0:r2");
    expect([s.wounds[2]?.n, s.arms[0]?.on]).toEqual([1, "w2"]);
    const one = end(s);
    expect([one.wounds[2]?.n, one.blood, one.arms[0]?.grip]).toEqual([10, 54, 1]);
    // A wound that is there grows by nothing, and where something stands there is no rib to be had.
    expect(press(o, "grab:a0:r1").wounds[1]?.n).toBe(6);
    expect(allowed(o, "grab:a0:r3")).toBe(false);
  });
  it("tires on anything else", () => {
    expect(end(press(board({ hand: ["cork"], foes: [POST] }), "grab:a0:f1")).arms[0]?.grip).toBe(1);
  });
  it("own: the wound grows by half", () => {
    const s = end(press(board({ hand: ["cork+own:2"], foes: [POST], wounds: { 2: 9 }, blood: 40 }), "grab:a0:w2"));
    expect([s.wounds[2]?.n, s.blood, s.arms[0]?.grip]).toEqual([14, 40, 2]);
  });
  it("metal: the wounds on both sides run into it, but not one under another Cork", () => {
    const s = board({ hand: ["cork+metal", "palm", "cork"], foes: [POST], wounds: { 1: 4, 2: 10, 3: 5, 4: 1 }, blood: 40 });
    const all = end(press(s, "grab:a0:w2", "grab:a1:w1"));
    expect([all.wounds.map((w) => w.n), all.blood]).toEqual([[0, 0, 19, 0, 1], 39]);
    expect(end(press(s, "grab:a0:w2", "grab:a2:w3")).wounds.map((w) => w.n)).toEqual([0, 0, 14, 5, 1]);
  });
});

describe("hug", () => {
  it("takes from a foe's pull for good, down to 1, and never from its hull", () => {
    const s = press(board({ hand: ["hug"], foes: [{ hull: 20, pull: 9 }] }), "grab:a0:f1");
    const one = end(s);
    expect([one.foes[0]?.pull, one.foes[0]?.hull]).toEqual([6, 20]);
    expect(end(end(one)).foes[0]?.pull).toBe(3);
    expect(end(press(board({ hand: ["hug"], foes: [{ hull: 20, pull: 2 }] }), "grab:a0:f1")).foes[0]?.pull).toBe(1);
  });
  it("own: with no pull left the ship breaks, however much hull it has, and its wreck is in that hand", () => {
    const s = press(board({ hand: ["hug+own"], foes: [shoots(2, 5, 8), shoots(3, 5, 9)] }), "grab:a0:f1", "end");
    expect(s.foes.map((f) => [f.id, f.hull, f.pull])).toEqual([["f1", 100, 3], ["f2", 100, 9]]);
    const broke = end(s);
    expect(broke.foes.map((f) => f.id)).toEqual(["f2"]);
    expect(broke.things.find((x) => x.id === broke.arms.find((a) => a.id === "a0")?.on)?.kind).toBe("wreck");
    // Alone, it was held caught for as long as she liked (asked for so, 2026-12-24).
    expect(end(press(board({ hand: ["hug+own"], foes: [shoots(2, 5, 5)] }), "grab:a0:f1")).over).toBe("won");
  });
  it("own: Appeal, which has no hull, stays caught instead, and still lets out whoever is to come", () => {
    const s = end(press(lay({ hand: ["hug+own:20", "palm"], foes: ["appeal", {}] }), "grab:a0:f1"));
    expect([s.foes.map((f) => f.kind), s.foes[0]?.pull, (s.foes[0]?.kept ?? 0) > 100]).toEqual([["appeal", "post"], 0, true]);
  });
  it("metal: every shot of it is smaller by what was taken, this one and the next", () => {
    const one = end(press(board({ hand: ["hug+metal"], foes: [shoots(2, 9)] }), "grab:a0:f1"));
    expect(one.wounds[2]?.n).toBe(9 - 3);
    const two = end(press(one, "drop:a0"));
    expect(two.wounds[2]?.n).toBe(6 + 6);
  });
});

describe("holdStill", () => {
  it("keeps a caught foe through the next turn, with every hand free", () => {
    const s = press(board({ hand: ["holdStill", "palm", "palm"], foes: [shoots(2, 5, 7)] }), "grab:a0:f1", "grab:a1:f1", "grab:a2:f1", "drop:a0", "drop:a1", "drop:a2");
    expect(end(s, 2).wounds[2]?.n).toBe(0);
    expect(end(s, 3).wounds[2]?.n).toBe(5);
  });
  it("the same when it slipped as the turn ended", () => {
    const slipped = end(press(board({ hand: ["holdStill"], foes: [shoots(2, 5, 1)] }), "grab:a0:f1"), 3);
    expect(slipped.arms.every((a) => a.on === null)).toBe(true);
    expect(end(slipped).wounds[2]?.n).toBe(0);
    expect(end(slipped, 2).wounds[2]?.n).toBe(5);
  });
  it("own: as many turns more as it held it, let go or slipped", () => {
    const held = press(board({ hand: ["holdStill+own:3"], foes: [shoots(2, 5, 1)] }), "grab:a0:f1");
    const free = press(end(held, 2), "drop:a0");
    expect(end(free, 3).wounds[2]?.n).toBe(0);
    expect(end(free, 4).wounds[2]?.n).toBe(5);
    expect(end(held, 6).wounds[2]?.n).toBe(0);
    expect(end(held, 7).wounds[2]?.n).toBe(5);
  });
  it("metal: a foe it had not caught does nothing this turn, one it had is kept as ever", () => {
    const s = (card: string, pull: number) => press(board({ hand: [card], foes: [shoots(2, 5, pull)] }), "grab:a0:f1", "drop:a0");
    expect(end(s("holdStill", 99)).wounds[2]?.n).toBe(5);
    expect(end(s("holdStill+metal", 99)).wounds[2]?.n).toBe(0);
    expect(end(s("holdStill+metal", 99), 2).wounds[2]?.n).toBe(5);
    expect(end(s("holdStill+metal", 3), 2).wounds[2]?.n).toBe(0);
    expect(end(s("holdStill+metal", 3), 3).wounds[2]?.n).toBe(5);
    // Stopping any ship for one act costs a new hand; keeping a caught one does not (2026-12-23).
    const comes = (pull: number, ...keys: string[]) => end(press(board({ hand: ["holdStill+metal"], deck: Array.from({ length: 9 }, () => "palm"), foes: [shoots(2, 5, pull)] }), ...keys)).arms.length;
    expect([comes(99, "grab:a0:f1", "drop:a0"), comes(3, "grab:a0:f1", "drop:a0"), comes(99)]).toEqual([4, 5, 5]);
  });
});

describe("pinkie", () => {
  const deck = Array.from({ length: 12 }, () => "palm");
  it("takes no place while it holds", () => {
    expect(end(press(board({ hand: ["pinkie"], deck, foes: [POST] }), "grab:a0:f1")).arms).toHaveLength(1 + 5);
    expect(board({ hand: ["pinkie"], deck, foes: [POST], fill: true }).arms).toHaveLength(5);
  });
  it("own: another one in the deck for each turn it holds", () => {
    const s = end(end(press(board({ hand: ["pinkie+own"], deck, foes: [POST] }), "grab:a0:f1")));
    expect([...s.arms, ...s.deck, ...s.gone].filter((a) => a.card === "pinkie" && a.way === "own")).toHaveLength(3);
  });
  it("metal: is there every turn, over and above the five, with its grip whole", () => {
    const s = board({ hand: ["pinkie+metal"], deck, foes: [POST], fill: true });
    expect(s.arms).toHaveLength(6);
    const held = end(press(s, "grab:a0:f1"));
    expect(held.arms[0]?.grip).toBe(1);
    const free = end(press(held, "drop:a0"));
    expect([free.arms[0]?.card, free.arms[0]?.grip, free.arms.length]).toEqual(["pinkie", 2, 6]);
  });
});

describe("pouch", () => {
  const o = { foes: [POST], things: [{ kind: "wreck", n: 5, of: "picket" }], cubicles: [0, 1] } as const;
  const stowed = (card: string, n = 5) => { const s = press(board({ ...o, hand: [card], things: [{ ...o.things[0], n }] }), "grab:a0:k2"); return press(s, stowKey(s, "k2")); };
  it("stows in the turn it grabs, at the price of any stowing, and only it", () => {
    const s = stowed("pouch");
    expect(s.things[0]).toMatchObject({ kind: "wreck", n: 5, left: null });
    expect(s.things[0]?.home).not.toBe(null);
    expect(s.arms[0]).toMatchObject({ on: null, acted: true, limp: false, grip: 1 });
    expect(end(s).arms[0]).toMatchObject({ card: "pouch", grip: 1 });
    expect(keysOf(K, press(board({ ...o, hand: ["palm"] }), "grab:a0:k2")).filter((k) => k.startsWith("stow:"))).toEqual([]);
  });
  it("lets go of a container like any other hand", () => {
    expect(press(board({ hand: ["pouch"], foes: [POST], crates: 1 }), "grab:a0:c0", "drop:a0").things[0]?.home).toBe(null);
  });
  it("own: has its full grip again; metal: what went in has its full number, and keeps a larger one", () => {
    expect([stowed("pouch+own").arms[0]?.grip, stowed("pouch+metal").arms[0]?.grip]).toEqual([4, 2]);
    const full = ask(stowed("pouch")).own(stowed("pouch").things[0]!);
    expect([2, 40].map((n) => [stowed("pouch", n).things[0]?.n, stowed("pouch+metal", n).things[0]?.n])).toEqual([[2, full], [40, 40]]);
  });
});

describe("mother", () => {
  const { x } = PARTS["mother"]!.n as { readonly x: number };
  // It was twice the grip of one hand, whatever hung on it (asked for so, 2026-12-24).
  it("gives the hand it holds so many times the grip of every hand in the chain, and that hand does not tire", () => {
    const o = { hand: ["mother", "palm:3", "greatArm:7", "palm:3"], foes: [POST] };
    const one = end(press(board(o), "grab:a1:f1", "grab:a0:a1"));
    expect(one.foes[0]?.hull).toBe(100 - 3 - x * 2);
    expect(one.arms.filter((a) => a.on !== null).map((a) => a.grip)).toEqual([1, 3]);
    // One beside it on that hand, and one that holds this one.
    expect(end(press(board(o), "grab:a1:f1", "grab:a0:a1", "grab:a2:a1", "grab:a3:a2")).foes[0]?.hull).toBe(100 - 3 - x * (2 + 7 + 3));
  });
  it("gives less as the chain tires, and nothing once it has slipped", () => {
    const s = press(board({ hand: ["mother", "palm:3"], foes: [POST] }), "grab:a1:f1", "grab:a0:a1");
    expect([1, 2, 3].map((n) => end(s, n).foes[0]?.hull)).toEqual([97 - x * 2, 94 - x * 3, 91 - x * 3]);
  });
  it("own: and every hand in another, though she holds none herself", () => {
    const s = (card: string) => end(press(board({ hand: [card, "palm:3", "palm:3"], foes: [POST] }), "grab:a2:f1", "grab:a1:a2")).foes[0]?.hull;
    expect([s("mother"), s("mother+own")]).toEqual([97, 97 - x * 3]);
  });
  it("own: all the way down a chain", () => {
    const s = (card: string) => end(press(board({ hand: [`${card}:2`, "palm:3", "palm:3", "palm:3"], foes: [POST] }), "grab:a3:f1", "grab:a2:a3", "grab:a1:a2", "grab:a0:a1")).foes[0]?.hull;
    expect([s("mother"), s("mother+own")]).toEqual([97, 97 - x * (3 + 3 + 2)]);
  });
  it("metal: the hand keeps what the chain gave it when she lets go", () => {
    const o = { hand: ["mother+metal:4", "palm:3", "greatArm:7"], foes: [POST] };
    const s = press(board(o), "grab:a1:f1", "grab:a0:a1", "drop:a0");
    expect(s.arms.find((a) => a.id === "a1")?.grip).toBe(3 + x * 4);
    expect(end(s).foes[0]?.hull).toBe(97 - x * 4);
    expect(press(board(o), "grab:a1:f1", "grab:a2:a1", "grab:a0:a1", "drop:a0").arms.find((a) => a.id === "a1")?.grip).toBe(3 + x * (7 + 4));
    // Slipped, with what it gave in its last squeeze.
    expect(end(press(board({ ...o, hand: ["mother+metal:1", "palm:3"] }), "grab:a1:f1", "grab:a0:a1")).arms.find((a) => a.id === "a1")?.grip).toBe(3 + x);
  });
  it("metal: only once in a fight, whichever Mother lets go", () => {
    const s = press(board({ hand: ["mother+metal:4", "palm:3", "mother+metal:4"], foes: [POST] }), "grab:a1:f1", "grab:a0:a1", "drop:a0", "grab:a2:a1", "drop:a2");
    expect(s.arms[1]?.grip).toBe(3 + x * 4);
  });
});

describe("handMeDown", () => {
  const s = (card: string) => board({ hand: [card, "palm"], deck: ["palm", "palm"], foes: [POST], crates: 1, wounds: { 2: 9 } });
  it("takes from another hand, and a new hand comes", () => {
    const t = press(s("handMeDown"), "grab:a1:c0", "pass:a0:c0:a1");
    expect([t.arms.length, t.arms[0]?.on]).toEqual([3, "c0"]);
  });
  it("takes a wound as well", () => {
    expect(press(s("handMeDown"), "grab:a1:w2", "pass:a0:w2:a1").arms[0]?.on).toBe("w2");
  });
  it("own: a new hand comes when it stows, too, once a turn", () => {
    const t = board({ hand: ["handMeDown+own", "palm"], deck: ["palm", "palm", "palm"], foes: [POST], things: [{ kind: "wreck", n: 5, in: "a0" }], places: ["crane", "plain"] }), one = press(t, stowKey(t, "k2"));
    expect([one.arms.length, one.arms.at(-1)?.acted, one.arms[0]?.on]).toEqual([3, false, null]);
    // At a Great Shoulder it can act twice.
    const two = ask(one); two.give(two.hand("a0")!, "k2"); two.again(two.hand("a0")!);
    expect(press(two.s, stowKey(two.s, "k2")).arms).toHaveLength(3);
  });
  it("metal: has the giver's grip beside its own", () => {
    expect(press(s("handMeDown+metal:2"), "grab:a1:f1", "pass:a0:f1:a1").arms[0]?.grip).toBe(5);
  });
});

describe("greenThumb", () => {
  it("makes what it holds 5 larger each turn, before it is hit", () => {
    const s = end(press(board({ hand: ["greenThumb"], foes: [shoots(0, 10)], crates: 1 }), "grab:a0:c0"));
    expect(s.things[0]?.n).toBe(2);
    expect(end(put(s, [])).things[0]?.n).toBe(7);
  });
  it("for each hand on it, and no squeeze takes anything off", () => {
    expect(end(press(board({ hand: ["greenThumb", "palm"], foes: [POST], crates: 1 }), "grab:a0:c0", "grab:a1:c0")).things[0]?.n).toBe(7 + 5 + 5);
  });
  it("own: a hand it holds gains 2 grip a turn", () => {
    const s = end(press(board({ hand: ["greenThumb+own", "palm"], foes: [POST] }), "grab:a1:f1", "grab:a0:a1"));
    expect([s.arms[1]?.grip, s.foes[0]?.hull]).toEqual([5, 97]);
  });
  it("metal: by 5, then 10, then 20, however many hands are on it", () => {
    let s = press(board({ hand: ["greenThumb+metal"], foes: [POST], crates: 1 }), "grab:a0:c0");
    expect([0, 0, 0].map(() => { s = end(s); return s.things[0]?.n; })).toEqual([12, 22, 42]);
  });
});

describe("a part that has grown both ways does what it does once, bent by both", () => {
  it("Everybody Pull, Whip, Hug", () => {
    const pull = board({ hand: ["everybodyPull+both:1", "palm", "palm"], foes: [POST], crates: 5 });
    expect(end(press(pull, "grab:a0:f1", "grab:a1:f1", "grab:a2:c0")).foes[0]?.hull).toBe(100 - 3 - (1 + 2 + 2));
    const whip = press(board({ hand: ["whip+both:2", "palm"], foes: [{ hull: 100, pull: 6 }], crates: 2 }), "grab:a0:c0", "grab:a1:c1", "drop:a1", "drop:a0");
    expect([whip.foes[0]?.hull, whip.foes[0]?.pull]).toEqual([100 - 2 * Number(PARTS.whip.n.x) - 2, 4]);
    const hug = end(press(board({ hand: ["hug+both:3"], foes: [shoots(2, 9, 4)] }), "grab:a0:f1"));
    expect([hug.foes[0]?.pull, hug.wounds[2]?.n]).toEqual([1, 6]);
    expect(end(hug).over).toBe("won");
  });
  it("Hold Still, Pouch, Hand-Me-Down", () => {
    const held = press(end(press(board({ hand: ["holdStill+both:3"], foes: [shoots(2, 5)] }), "grab:a0:f1"), 2), "drop:a0");
    expect(end(held).wounds[2]?.n).toBe(10);
    expect(end(held, 2).wounds[2]?.n).toBe(15);
    const took = press(board({ hand: ["pouch+both"], foes: [POST], things: [{ kind: "wreck", n: 2, of: "picket" }], cubicles: [0] }), "grab:a0:k2"), pouch = press(took, stowKey(took, "k2"));
    expect([pouch.arms[0]?.grip, pouch.things[0]?.n]).toEqual([4, ask(pouch).own(pouch.things[0]!)]);
    const down = press(board({ hand: ["handMeDown+both:2", "palm"], deck: ["palm", "palm"], foes: [POST], crates: 1 }), "grab:a1:c0", "pass:a0:c0:a1");
    expect([down.things[0]?.n, down.arms[0]?.grip, down.arms.length]).toEqual([7, 5, 3]);
  });
});

/** Every part, each of its ways, and both, as a board names them. */
const FACES = (Object.values(PARTS) as readonly Part[]).flatMap((p) => [p.id, `${p.id}+own`, `${p.id}+metal`, `${p.id}+both`]);
/** Plays one fight at random with these in it. What the page drew before each end of a turn must be what then happens. */
function play(faces: readonly string[], seed: number): void {
  let dice = seed * 7919 + 1;
  const roll = (k: number): number => { dice = (Math.imul(dice, 48271) >>> 0) % 2147483647; return dice % k; };
  const some = <T>(xs: readonly T[]): T => xs[roll(xs.length)] as T;
  const foes = Array.from({ length: 1 + roll(3) }, () => ({ hull: 15 + roll(40), pull: 2 + roll(9), shots: Array.from({ length: 1 + roll(2) }, () => ({ rib: roll(5), n: 3 + roll(9) })) }));
  let s = board({ hand: [], deck: [...faces, ...faces, "palm", "palm", "seam", "sling"], foes, crates: roll(10), wounds: { [roll(5)]: roll(12) }, seed, fill: true });
  const log: string[] = [];
  for (let acts = 0; s.over === null && s.turn < 13 && acts < 400; acts++) {
    const keys = keysOf(K, s);
    const key = roll(9) === 0 ? "end" : some(keys);
    log.push(key);
    const drawn = key === "end" ? forecast(K, s).events : [];
    const r = step(K, s, key);
    const told = `${faces.join(" ")} #${seed}: ${log.join(" ")}`;
    expect(r.events.some((e) => (e as { t: string }).t === "fuse"), told).toBe(false);
    expect(r.events.slice(0, drawn.length), told).toEqual(drawn);
    expect(r.state.foes.every((f) => f.hull > 0 && f.pull >= 0) && r.state.wounds.every((w) => w.n >= 0) && r.state.arms.every((a) => a.on === null || a.grip > 0), told).toBe(true);
    s = r.state;
  }
}
/** A few of the pairs each time; PARTS_BOARDS=5 plays every pair five times. */
const BOARDS = Number(process.env["PARTS_BOARDS"] ?? 0);
it("any two of them together: no throw, no endless turn, and the forecast is what happens", () => {
  let seed = 0;
  for (let n = 0; n < Math.max(1, BOARDS); n++) for (const [i, a] of FACES.entries()) for (const b of FACES.slice(i)) if (++seed % 11 === 0 || BOARDS > 0) play([a, b], seed);
}, 600_000);
