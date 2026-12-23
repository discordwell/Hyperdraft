// A hand that holds a container or a wreck may stow it: the owner's rule of 2026-12-23. It takes the hand's act, the thing is
// safe in a cubicle, and the hand is not limp but stays through the next turn with 2 less grip.

import { expect, test } from "vitest";
import { cubiclesIn, keys, racksIn, RULES } from "../fight/engine.ts";
import { resultOf } from "../fight/door.ts";
import type { State } from "../fight/types.ts";
import { allowed, board, end, K, press } from "./board.ts";

const stows = (s: State, every = false): string[] => keys(K, s, every).filter((k) => k.startsWith("stow:"));
const arm = (s: State, id: string) => s.arms.find((a) => a.id === id);
const free = (s: State): number[] => { const full = new Set(racksIn(s).values()); return cubiclesIn(s).filter((n) => !full.has(n)); };
/** A hand that has held a wreck since the last turn, and a few containers aboard. */
const holding = (grip: number, more: object = {}): State => board({ hand: [`palm:${grip}`, "palm:3"], deck: ["palm", "palm", "palm", "palm", "palm", "palm"], foes: [{ hull: 90, acts: [] }], things: [{ kind: "wreck", n: 6, of: "picket", in: "a0" }], crates: 3, cubicles: [0, 1, 4, 5, 8], ...more });

test("what a hand took this turn is stowed next turn at the earliest", () => {
  const s = board({ hand: ["palm:5"], foes: [{ hull: 90, acts: [] }], things: [{ kind: "wreck", n: 6, of: "picket" }], cubicles: [0, 1] }), id = s.things[0]!.id, took = press(s, `grab:a0:${id}`);
  expect([stows(s), stows(took)]).toEqual([[], []]);
  expect(stows(end(took)).length).toBeGreaterThan(0);
});

test("it is in the cubicle at once, and the hand is empty, has had its act, and stays through the next turn with 2 less grip and nobody new in its place", () => {
  const s = holding(5), id = s.things.find((x) => x.kind === "wreck")!.id, to = free(s)[0]!, t = press(s, `stow:${id}:${to}`);
  expect(racksIn(t).get(id)).toBe(to);
  expect(arm(t, "a0")).toMatchObject({ on: null, acted: true, limp: false, grip: 5 - RULES.stowing });
  expect(keys(K, t).some((k) => k.includes(":a0"))).toBe(false);
  const next = end(t), places = next.places.length;
  expect(arm(next, "a0")).toMatchObject({ on: null, acted: false, grip: 3 });
  // The other one was empty and went; as many come as there are places without the one that stayed.
  expect([next.arms.some((a) => a.id === "a1"), next.arms.length]).toEqual([false, Math.min(places, 1 + 4)]);
  expect(keys(K, next).some((k) => k.startsWith("grab:a0:"))).toBe(true);
  // The board knows over which cubicle it hangs, until it takes hold of something.
  expect(arm(next, "a0")?.memo["stowed"]).toBe(to);
  expect(arm(press(next, "grab:a0:f1"), "a0")?.memo["stowed"]).toBeUndefined();
  // It stays for that one turn alone.
  expect(arm(end(next), "a0")).toBeUndefined();
});

test("a hand never comes below 1 by it, or a fresh one would take its place for nothing", () => {
  for (const [grip, left] of [[1, 1], [2, 1], [3, 1], [4, 2]] as const) { const s = holding(grip), id = s.things.find((x) => x.kind === "wreck")!.id; expect(arm(end(press(s, stows(s)[0]!)), "a0")?.grip, `${grip}, ${id}`).toBe(left); }
});

test("one cubicle, one thing: with none free nothing is stowed, and a throw makes room", () => {
  const full = holding(5, { crates: 5 });
  expect(free(full)).toEqual([]);
  expect(stows(full, true)).toEqual([]);
  expect(allowed(full, `stow:${full.things.find((x) => x.kind === "wreck")!.id}:${cubiclesIn(full)[0]}`)).toBe(false);
  const room = press(holding(5, { crates: 5, hand: ["palm:5", "palm:3"] }), "grab:a1:c0");
  expect(free(room)).toHaveLength(1);
  expect(stows(room, true)).toHaveLength(1);
});

test("every free cubicle can be chosen, and one is named to whoever does not choose", () => {
  const s = holding(5), id = s.things.find((x) => x.kind === "wreck")!.id;
  expect(stows(s, true).sort()).toEqual(free(s).map((n) => `stow:${id}:${n}`).sort());
  expect(stows(s)).toHaveLength(1);
  expect(stows(s, true)).toContain(stows(s)[0]);
});

test("only containers and wrecks go in", () => {
  for (const kind of ["shell", "plate", "gun", "scrap"] as const) expect(stows(board({ hand: ["palm:5"], foes: [{ hull: 90, acts: [] }], things: [{ kind, n: 4, in: "a0" }], cubicles: [0, 1] }), true), kind).toEqual([]);
});

test("a wreck that is stowed pays like one that is held, with the cubicle it is in, and a hand can take it out again", () => {
  const s = holding(5), id = s.things.find((x) => x.kind === "wreck")!.id, to = free(s)[0]!, t = end(press(s, `stow:${id}:${to}`));
  expect(resultOf(K, { ...t, over: "won" }).wrecks).toMatchObject([{ foe: "picket", at: to }]);
  const out = press(t, `grab:a0:${id}`);
  expect([arm(out, "a0")?.on, racksIn(out).has(id)]).toEqual([id, false]);
});
