// Decided 2026-12-26: the weapons of each people have a word in common. Iron holds on, ceramic comes back, the Court gives orders.

import { describe, expect, test } from "vitest";
import { Fight } from "../fight/engine.ts";
import { board, end, events, K, press } from "./board.ts";

const idle = { kind: "post", hull: 200, pull: 99, acts: [] };
const grips = (s: ReturnType<typeof board>): readonly number[] => s.arms.map((a) => a.grip);

describe("Holds on", () => {
  test("beside another hand on the same ship it doesn't tire and a new hand comes in its place; alone it tires and keeps it", () => {
    const s = board({ hand: ["pileUp", "palm", "pileUp"], foes: [idle, idle], on: { a0: "f1", a1: "f1", a2: "f2" } }), was = grips(s), now = grips(end(s));
    expect([now[0], now[1], now[2]]).toEqual([was[0]!, was[1]! - 1, was[2]! - 1]);
    const next = (on: Record<string, string>): number => end(board({ hand: ["pileUp", "palm", "palm", "palm", "palm"], deck: Array.from({ length: 9 }, () => "palm"), foes: [idle], on })).arms.length;
    expect([next({ a0: "f1", a1: "f1" }), next({ a0: "f1" })]).toEqual([6, 5]);
  });
  test("when its ship breaks it is there again next turn, beside as many new hands; a Palm that was on it is spent", () => {
    const deck = Array.from({ length: 12 }, () => "palm"), s = board({ hand: ["palm", "pileUp", "palm", "palm", "palm"], deck, foes: [{ ...idle, hull: 4 }, idle], on: { a0: "f1", a1: "f1", a2: "f1" } }), then = end(s), there = (id: string) => then.arms.find((a) => a.id === id);
    expect(then.foes.map((f) => f.id)).toEqual(["f2"]);
    // One of the three has the wreck in it, and keeps its place.
    expect([there("a1")?.on, there("a1")?.acted, there("a2"), then.arms.length]).toEqual([null, false, undefined, 6]);
  });
  // Two of them on a container grew for as long as one waited, and a fight never ended (2026-12-26).
  test("on a container beside another hand it tires like any hand", () => {
    const s = board({ hand: ["pileUp", "palm"], foes: [idle], things: [{ kind: "crate", n: 7, in: "a0" }] }), id = s.things[0]!.id, both = { ...s, arms: s.arms.map((a) => ({ ...a, on: id })) };
    expect(end(both).arms.find((a) => a.id === "a0")?.grip).toBe(both.arms[0]!.grip - 1);
  });
});

describe("Comes back", () => {
  test("it lets go of its ship as the turn ends and is there again beside as many new hands, one weaker, until it has no grip", () => {
    const hand = ["tinOpener", "palm", "palm", "palm", "palm"], deck = Array.from({ length: 20 }, () => "palm");
    let s = board({ hand: ["looseOne", ...hand.slice(1)], deck, foes: [idle], on: { a0: "f1" } });
    const full = s.arms[0]!.grip;
    for (let left = full - 1; left > 0; left--) {
      s = end(s);
      const a = s.arms.find((b) => b.id === "a0");
      expect([a?.on, a?.grip, a?.acted, s.arms.length]).toEqual([null, left, false, 6]);
    }
    s = end(s);
    expect([s.arms.some((b) => b.id === "a0"), s.arms.length]).toEqual([false, 5]);
  });
  test("what it holds that is no ship it keeps", () => {
    const s = end(board({ hand: ["tinOpener", "palm"], foes: [idle], things: [{ kind: "wreck", n: 6, in: "a0" }] }));
    expect(s.arms.find((a) => a.id === "a0")?.on).toBe(s.things[0]?.id);
  });
});

describe("The Absolute", () => {
  // The Override on a last ship did nothing, and no word said so (2026-12-27).
  test("with an Override on it an open shutter strikes it, and not her, for each hand that is on it", () => {
    const struck = (...hand: string[]): readonly number[] => { const s = board({ hand, foes: ["everythingInItsPlace", ...Array.from({ length: 5 }, () => "station")], hard: true, blood: 900, on: Object.fromEntries(hand.map((_, i) => [`a${i}`, "f1"])) }), all = events(end(s), "end") as { t: string; by?: string; to?: string }[]; return [all.filter((e) => e.t === "gun" && e.to === "f1").length, all.filter((e) => e.t === "aim").length]; };
    const [none, one, three] = [struck("palm:9"), struck("captainsChair:9"), struck("captainsChair:9", "palm:9", "palm:9")];
    expect([none[0], one[0], three[0]]).toEqual([0, 1, 3]); expect([one[1]! - none[1]!, three[1]! - none[1]!]).toEqual([-1, -3]);
  });
  // It lay free the next turn and three new hands beside it, though it had been shut in (found 2026-12-27).
  test("what it shuts in stays there for its turns, whoever made it", () => {
    const now = end(board({ hand: ["looseOne:6", "palm"], foes: ["everythingInItsPlace", "station"], on: { a0: "f1" }, blood: 500 })).arms.find((a) => a.id === "a0");
    expect([now?.on, now?.stuck]).toEqual(["f1", "f1"]);
  });
});

describe("Gives orders", () => {
  test("put on a hand that has acted, that hand gets 3 stronger and can act again, each once a turn, and two of them end", () => {
    const start = board({ hand: ["kettleLid", "palm", "oneWithButtons", "kettleLid"], foes: [idle, idle] }), acted = press(start, "grab:a1:f1");
    expect(() => press(acted, "move:a1:f2")).toThrow();
    const ordered = press(acted, "grab:a0:a1");
    expect([ordered.arms[1]?.acted, ordered.arms[1]?.grip]).toEqual([false, acted.arms[1]!.grip + 3]);
    // The order was its act, and nobody can be sent twice.
    const again = press(press(ordered, "grab:a2:a0"), "move:a1:f2");
    expect(again.arms.find((a) => a.id === "a0")?.acted).toBe(false);
    expect(() => press(press(again, "grab:a3:a1"), "move:a1:f1")).toThrow();
  });
});

// Ruled 2026-12-26: a weak weapon gets what it lacks, and not a higher number.
describe("What six weapons lacked", () => {
  const deck = Array.from({ length: 12 }, () => "palm");
  test("whoever throws the Returning Blade can act again; a hand that has it back at once has had its act", () => {
    const thrown = (by: string, takes: "grab" | "move"): ReturnType<typeof board> => { const s = end(board({ hand: [by], deck: [...deck, "paperweight"], foes: [idle, idle], on: { a0: "f1" } })), blade = s.things.find((x) => x.card?.card === "paperweight")!.id; return press(press(s, `${takes}:a0:${blade}`), `throw:${blade}:f1`); };
    const palm = thrown("palm", "move");
    expect([palm.foes[0]!.hull, palm.arms.find((a) => a.id === "a0")?.acted]).toEqual([200 - 3 - 7, false]);
    const lance = thrown("longNose", "grab");
    expect(lance.arms.find((a) => a.id === "a0")?.acted ?? true).toBe(true);
  });
  test("the Returning Blade is there next turn beside as many new hands as without it", () => {
    const hand = ["palm", "palm", "palm", "palm", "palm"], s = end(board({ hand, deck: [...deck, "paperweight"], foes: [idle], on: { a0: "f1" } })), blade = s.things.find((x) => x.card?.card === "paperweight")!.id, before = s.arms.length, held = s.arms.find((a) => a.on === null)!.id;
    const then = end(press(press(s, `grab:${held}:${blade}`), `throw:${blade}:f1`));
    expect([then.things.filter((x) => x.card?.card === "paperweight").map((x) => x.n), then.arms.length]).toEqual([[14], before + 1]);
  });
  test("Rebel Radio can hurt a ship in the turn it grabs it, once a fight", () => {
    const s = press(board({ hand: ["burningGlass"], foes: [idle], lights: 12 }), "grab:a0:f1"), after = press(s, "use:a0:f1");
    expect([after.foes[0]!.hull, after.lights]).toEqual([188, 9]);
    expect(() => press(after, "use:a0:f1")).toThrow();
  });
  test("Speed Limit halves the pull of the ship it holds, and no other ship has more", () => {
    const pulls = (on: Record<string, string>): readonly number[] => { const s = board({ hand: ["convoyLine", "convoyLine"], foes: [{ ...idle, pull: 9 }, { ...idle, pull: 30 }], on }); return s.foes.map((f) => new Fight(K, s).pullOf(f)); };
    expect([pulls({}), pulls({ a0: "f1" }), pulls({ a0: "f2" }), pulls({ a0: "f1", a1: "f2" })]).toEqual([[9, 30], [5, 5], [9, 15], [5, 5]]);
  });
  test("Standing Limit: what it did stays when it lets go, for the ship it held as well, and no ship is halved twice", () => {
    let s = board({ hand: ["convoyLine+own"], deck: ["palm", "palm"], foes: [{ ...idle, pull: 9 }, { ...idle, pull: 30 }], on: { a0: "f1" } }); const pulls = (): readonly number[] => s.foes.map((f) => new Fight(K, s).pullOf(f));
    s = end(end(s)); expect(pulls()).toEqual([5, 5]);
    s = end(s); expect(pulls()).toEqual([5, 5]);
    s = press(s, "drop:a0"); expect(pulls()).toEqual([5, 5]);
  });
  test("Reprisal answers a blow on whatever stands in front of a bay, held or not, and none that goes through to a wound", () => {
    const struck = (rib: number): number => 200 - end(board({ hand: ["dinnerGong", "palm:4", "palm"], things: [{ kind: "crate", n: 7, in: "a2", rib }], foes: [idle, { kind: "post", hull: 200, pull: 99, acts: [{ t: "shot", n: 2, rib: 0 }] }], on: { a1: "f1" } })).foes[0]!.hull;
    expect([struck(1), struck(0)]).toEqual([4, 8]);
  });
});

// A ship it landed on did nothing at all, whatever it does though it is caught: the Absolute opened no shutter for as long as a wreck a turn was thrown (found 2026-12-27).
test("Pins Down catches a ship as the turn ends: it does not strike, but for what it does though it is caught, and nothing else is stopped", () => {
  const thrown = (kind: string, always = false): ReturnType<typeof board> => { const s = board({ hand: ["bigLoudOne+metal", "palm"], foes: [kind === "post" ? { ...idle, acts: [{ t: "shot", n: 5, rib: 0, ...(always ? { always: true } : {}) }] } : kind], hard: true, crates: 2, blood: 500, on: { a0: "c0" } }); return end(press(s, "throw:c0:f1")); };
  const lost = (s: ReturnType<typeof board>): number => 500 - s.blood + s.wounds.reduce((n, w) => n + w.n, 0);
  expect([lost(thrown("post")), lost(thrown("post", true)) > 0, thrown("everythingInItsPlace").foes.length]).toEqual([0, true, 6]);
});

// Three players on 2026-12-27 and 28 did what a card said, and it did not come.
describe("A card does what it says, whatever comes first", () => {
  test("a Heavy Lid keeps back the largest blow of the ship it lies on as the turn ends, also of one that slides out of every hand before it fires; pulled off before, it keeps back nothing", () => {
    const s = board({ hand: ["kettleLid", "palm"], foes: ["greaser"], on: { a0: "f1", a1: "f1" }, turn: 2 }), f = s.foes[0]!, blows = { ...s, foes: [{ ...f, acts: [{ t: "shot", rib: 1, n: 14 }, { t: "shot", rib: 2, n: 13 }] }] } as typeof s;
    const lands = (from: typeof s): readonly number[] => (events(from, "end") as unknown as readonly { readonly t: string; readonly by?: string; readonly n?: number }[]).flatMap((e) => (["wound", "batter"].includes(e.t) && e.by === "f1" ? [e.n ?? 0] : []));
    expect(lands(blows)).toEqual([13]); expect(lands(press(blows, "drop:a0"))).toEqual([14, 13]);
  });
  test("a Station Keeper acts again once a turn after it let go of something, or threw it", () => {
    const s = board({ hand: ["doorstop"], foes: [idle, idle], things: [{ kind: "wreck", n: 7, in: "a0" }] }), k = s.things[0]!.id;
    const thrown = press(s, `throw:${k}:f1`); expect(thrown.arms[0]?.acted).toBe(false); expect(press(thrown, "grab:a0:f2").arms[0]?.acted).toBe(true); expect(press(s, "drop:a0").arms[0]?.acted).toBe(false);
  });
  test("a hand in the Great Shoulder that takes a load of grip or blood off a hook may still act, and keeps what it took", () => {
    const s = board({ hand: ["palm", "palm"], foes: ["orchard"], places: ["crane", "plain", "plain", "plain"], turn: 1 });
    for (const of of ["fist", "drop"]) { const x = s.things.find((q) => q.kind === "fruit" && q.of === of)!, by = s.arms.find((a) => a.at === 0)!, took = press(s, `grab:${by.id}:${x.id}`), a = took.arms.find((q) => q.id === by.id)!; expect([of, a.acted, a.limp]).toEqual([of, false, false]); expect(press(took, `grab:${by.id}:f1`).arms.find((q) => q.id === by.id)?.grip).toBe(by.grip + (of === "fist" ? x.n : 0)); }
  });
});
