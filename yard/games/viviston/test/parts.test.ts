// Parts and people: what was once wrong with one of them. What holds for all of them, whatever they do, is in fight.test.ts.

import { describe, expect, it } from "vitest";
import { PARTS } from "../content/cards.ts";
import { resultOf } from "../fight/door.ts";
import { start } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { tell } from "../fight/words.ts";
import cut from "../look/faces.json" with { type: "json" };
import { cutFrom } from "../look/faces-from.ts";
import { FACES } from "../look/people.ts";
import { allowed, ask, board, end, K, night, press } from "./board.ts";

const POST = { hull: 100, pull: 99 };
const hulls = (s: State): number[] => s.foes.map((f) => f.hull);
const LAST = "everythingInItsPlace";

// 2026-12-24: the Shared Tendon said "+0 now", or counted the wrong hands.
it("what a card says is added to its grip now is what is added", () => {
  let added = 0;
  for (const id of Object.keys(PARTS)) for (const way of ["", "+own", "+metal"]) for (const on of ["f1", "w1"]) {
    const s = board({ hand: [id + way, "pinkie", "palm", "palm"], foes: [POST], crates: 5, wounds: { 1: 8, 3: 4 }, things: [{ kind: "wreck", in: "a3" }], on: { a0: on, a1: on, a2: on }, turn: 2 }), a = s.arms[0]!, said = /^\+(\d+) (?:now|with your hands)\./.exec(tell(K, s, "a0").now ?? "");
    if (said !== null) { expect(ask(s).power(a) - a.grip, `${id}${way} on ${on}`).toBe(Number(said[1])); added += Number(said[1]); }
  }
  expect(added).toBeGreaterThan(0);
});

describe("the last ship", () => {
  // Found by our own check of pairs, 2026-12-23.
  it("is hurt once, not twice, by a shutter of its own while a Hostage Line holds it", () => {
    const lost = (kind: string): number => {
      const b = board({ hand: ["dogLead"], foes: [{ kind }, { kind: "station" }] });
      // The shutter is open, and strikes the third bay.
      const s = press({ ...b, foes: b.foes.map((f) => (f.id === "f2" ? { ...f, acts: [{ t: "shot", rib: 2, n: 5 }] } : { ...f, memo: { ...f.memo, lit: "f2" } })) }, "grab:a0:f1", "put:f1:2");
      return hulls(s)[0]! - hulls(end(s))[0]!;
    };
    expect(lost("post") - lost(LAST)).toBe(5);
  });
  // Its pull is no number, and was taken for one: 99 of its 265 hull went in one grab (2026-12-23).
  it("loses no more to a Tin Opener that tears by the pull than to one that doesn't", () => {
    const left = (way: string): number => hulls(press(board({ hand: [`tinOpener${way}`], foes: [{ kind: LAST }] }), "grab:a0:f1"))[0]!;
    expect(left("+own")).toBe(left(""));
  });
  // Its mirrors' every turn made the last fight a short one (2026-12-23).
  it("is not shoved by Norm, whatever hurts it", () => {
    const at = (people: readonly string[], key: string): number[] => hulls(press(board({ hand: ["palm", "palm", "palm"], foes: [LAST, "station"], crates: 1, on: { a0: "c0", a1: "f1", a2: "f2" }, city: 9, turn: 2, people }), key));
    for (const key of ["throw:c0:f1", "end"]) expect(at(["norm"], key)).toEqual(at([], key));
  });
});

describe("a Locking Tendon", () => {
  /** The first turn of a fight of a run in which she has seven containers and has beaten a ship. */
  const first = (way: "own" | "metal" | "both" | null, carry: State["carry"] = {}, foes = ["post"]): State => start(K, {
    seed: 1, group: "", act: 1, rank: "fight", foes, deck: ["neverLetGo", "palm", "palm", "palm", "palm"].map((id, i) => ({ uid: `u${i}`, id, way: i === 0 ? way : null })),
    people: [], places: ["plain", "plain", "plain", "plain", "plain"], blood: 70, max: 70, containers: 7, lights: 40, city: 0, hits: 1, begins: [], beaten: ["picket"], carry,
  });
  // Nothing that is kept past a fight gets better by staying in it (asked for so, 2026-12-24).
  it("what it holds as a fight ends stays in that fight, and what it begins one with makes her no richer", () => {
    const b = board({ hand: ["neverLetGo", "palm"], foes: [{ hull: 3 }], things: [{ kind: "wreck", n: 20 }] }), s = press(b, `grab:a0:${b.things[0]?.id}`, "grab:a1:f1", "end");
    expect([s.over, s.carry]).toEqual(["won", {}]);
    for (const way of [null, "own", "metal", "both"] as const) { const { containers, wrecks } = resultOf(K, first(way)); expect([containers, wrecks.length], `${way}`).toEqual([7, 0]); }
  });
  // A saved run opens (2026-12-24).
  it("a run that was saved while it still kept what it held goes on, and that is gone", () => {
    const s = first(null, { "neverLetGo:u0": [{ kind: "wreck", of: "post", n: 6, bag: [], was: "k1", paid: true }] });
    expect([s.things.find((x) => x.id === s.arms.find((a) => a.uid === "u0")?.on)?.kind, Object.values(s.carry).filter((x) => x !== null)]).toEqual(["crate", []]);
  });
  // Of containers that are tied together one breaks, and the others come back (asked for so, 2026-12-25).
  it("thrown with containers tied together, it breaks one of them, however much the ship has", () => {
    const many = (s: State): number => s.things.reduce((n, x) => n + (x.kind === "crate" ? Math.max(1, x.bag.filter((b) => b === "crate").length) : 0), 0);
    const s = first("own", {}, ["post", "post"]), thrown = (hull: number): State => press({ ...s, foes: s.foes.map((f, i) => (i === 0 ? { ...f, hull } : f)) }, `throw:${s.arms.find((a) => a.uid === "u0")!.on}:f1`);
    expect([many(s), many(thrown(8)), many(thrown(90))]).toEqual([7, 6, 6]);
  });
});
// What she throws as the last ship breaks is hers again, whatever throws it (asked for so, 2026-12-24). For every other hand: stay.test.ts.
it.each(["", "+own"])("a Church Organ%s that breaks the last ship has all of its containers back", (way) => {
  const s = press(board({ hand: [`churchOrgan${way}`], foes: [{ hull: 14 }], crates: 4 }), "grab:a0:c0", "end", "throw:c0:f1");
  expect([s.foes.length, s.things.filter((x) => x.home !== null).length]).toEqual([0, 4]);
});

// The hands beside it let go first, the ship was free by then, and Hold Still kept nothing (2026-12-22).
it("Hold Still keeps what two hands had caught between them, whichever lets go first", () => {
  for (const hand of [["palm:9", "holdStill:9"], ["holdStill:9", "palm:9"]]) for (const o of [{ foes: [{ ...POST, pull: 14 }], turn: 3, people: ["tam"] }, { foes: [{ ...POST, pull: 14 }, { kind: "wipeYourFeet" }], turn: 2 }]) {
    const s = end(board({ hand, on: { a0: "f1", a1: "f1" }, ...o }));
    expect([s.arms.filter((a) => a.id === "a0" || a.id === "a1").some((a) => a.on !== null), ask(s).caught(s.foes[0]!)], hand.join()).toEqual([false, true]);
  }
});
// Her blood fell by 3 at the end of the first turn all the same (2026-12-22). What a caught ship still does, one kept still does not.
it("a ship that Sixtieth keeps still does nothing at all, and the board says so", () => {
  const s = press(board({ hand: ["palm"], foes: [{ kind: "tick", acts: [{ t: "shot", rib: 0, n: 4 }, { t: "graze", n: 3, always: true }] }], people: ["sixtieth"], blood: 50 }), "grab:a0:f1", "drop:a0"), after = night(s);
  expect([after.blood, after.wounds[0]!.n, tell(K, s, "f1").now]).toEqual([50, 0, "Does nothing this turn."]);
});
// She was spent on a cable, which nothing can catch, and the place was gone all the same (2026-12-22).
it("Bernadette is not spent on a ship that nothing can catch", () => {
  const s = press(board({ hand: ["palm", "palm", "palm"], deck: ["palm", "palm"], foes: [{ kind: "greaser" }, POST], people: ["bernadette"] }), "grab:a0:f1", "grab:a1:f2");
  expect(ask(s).caught(s.foes[1]!)).toBe(true);
});
// Given back the next turn, it had one ship caught for a whole fight (2026-12-23).
it.each(["luis", "usher"])("a Ship Hook that %s gives back is no use for a turn", (who) => {
  const s = end(board({ hand: ["coatHooks"], foes: [POST], on: { a0: "f1" }, people: [who], deck: Array.from({ length: 9 }, () => "palm") }));
  expect([s.arms.some((a) => a.id === "a0"), allowed(s, "grab:a0:f1"), allowed(end(s), "grab:a0:f1")]).toEqual([true, false, true]);
});
// Words brought it in all the same (2026-12-23).
it("with no cubicle free the Abernathys leave adrift what is adrift", () => {
  const home = (cubicles: readonly number[]): number => night(board({ hand: ["palm"], foes: [POST], things: [{ kind: "wreck", n: 4 }], cubicles, crates: 1, people: ["abernathys"] })).things.filter((x) => x.home !== null).length;
  expect([home([0, 1]), home([0])]).toEqual([2, 1]);
});

// A face of 34 dots in the bar was the whole painting of its person, 600 KB for one of them, and a fight waited for it (2026-12-24).
it("everybody small and round is cut out of today's painting (node look/faces.mjs makes them)", () => {
  expect(cut).toEqual(Object.fromEntries(Object.keys(FACES).map((id) => [id, cutFrom(id)])));
});
