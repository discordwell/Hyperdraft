// A hand that holds a container or a wreck may stow it: the owner's rule of 2026-12-23. It takes the hand's act, the thing is
// safe in a cubicle, and the hand is not limp but stays through the next turn with 2 less grip. Since 2026-12-27 also in the turn it takes it, and
// with no cubicle free a wreck changes places with a container: it was these two rules that kept most wrecks out, and nobody saw it.

import { expect, test } from "vitest";
import { rules } from "../client/fight/rules.ts";
import { cubiclesIn, keys, racksIn, RULES } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { allowed, ask, board, end, K, press } from "./board.ts";

const arm = (s: State, id: string) => s.arms.find((a) => a.id === id);
const free = (s: State): number[] => { const full = new Set(racksIn(s).values()); return cubiclesIn(s).filter((n) => !full.has(n)); };
/** A hand that has held a wreck since the last turn, and a few containers aboard. */
const holding = (grip: number, more: object = {}): State => board({ hand: [`palm:${grip}`, "palm:3"], deck: ["palm", "palm", "palm", "palm", "palm", "palm"], foes: [{ hull: 90, acts: [] }], things: [{ kind: "wreck", n: 6, of: "picket", in: "a0" }], crates: 3, cubicles: [0, 1, 4, 5, 8], ...more });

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

test("a hand that breaks a ship with its last grip as the turn ends keeps the wreck for a turn, unless its card says that it slips", () => {
  // The wreck slipped out of it in the same moment, and nothing had said so (asked for so, 2026-12-24).
  const at = (hand: string, hull: number): State => board({ hand: [hand, "palm"], foes: [{ kind: "picket", hull }, { hull: 90, pull: 90, acts: [] }], on: { a0: "f1" } });
  const has = (s: State): [number | undefined, string | undefined] => { const a = s.arms.find((q) => q.id === "a0"); return [a?.grip, s.things.find((x) => x.id === a?.on)?.kind]; };
  const kept = end(at("palm:1", 1));
  expect(has(kept)).toEqual([1, "wreck"]);
  // It has its act there, and what holds no longer than that goes as ever.
  expect(keys(K, kept).some((k) => k.startsWith("stow:"))).toBe(true);
  expect(kept.things[0]?.left).toBeNull();
  expect(has(end(kept))).not.toEqual([1, "wreck"]);
  // One that breaks nothing slips, and one with more tires as ever.
  expect(end(at("palm:1", 50)).foes[0]).toMatchObject({ kind: "picket", hull: 49 });
  expect(ask(end(at("palm:1", 50))).holders("f1")).toEqual([]);
  expect(has(end(at("palm:3", 1)))).toEqual([2, "wreck"]);
  expect(end(at("coatHooks", 1)).things.map((x) => [x.kind, x.left])).toEqual([["wreck", RULES.drift - 1]]);
});

/** A wreck drifts, two empty hands, and cubicles for `crates` containers and `more`. */
const drifting = (crates: number, more = 0, o: object = {}): State => board({ hand: ["palm:5", "palm:3"], deck: ["palm", "palm", "palm", "palm", "palm", "palm"], foes: [{ kind: "picket", hull: 90, acts: [{ t: "shot", n: 6, rib: 1 }] }], things: [{ kind: "wreck", n: 6, of: "picket" }], crates, cubicles: [0, 4, 5, 8].slice(0, crates + more), ...o });
const wreckIn = (s: State): string => s.things.find((x) => x.kind === "wreck")!.id;

test("a hand stows what it took this turn, and once a turn", () => {
  const s = drifting(3, 1), id = wreckIn(s), took = press(s, `grab:a0:${id}`);
  // Nothing else can be done with it that could not before.
  expect(keys(K, took).some((k) => k.startsWith(`throw:${id}:`))).toBe(false);
  const t = press(took, `stow:${id}:8`);
  expect(racksIn(t).get(id)).toBe(8);
  expect(arm(t, "a0")).toMatchObject({ on: null, acted: true, limp: false, grip: 5 - RULES.stowing });
  // Out and in again in one turn would pay whoever counts stowings.
  expect(keys(K, press(s, "grab:a0:c0"), true).filter((k) => k.startsWith("stow:"))).toEqual([]);
  expect(keys(K, end(press(s, "grab:a0:c0")), true).filter((k) => k.startsWith("stow:c0:")).length).toBeGreaterThan(0);
});

test("with no cubicle free a wreck goes into the place of a container, and the same hand holds that before the bay it came from", () => {
  const s = press(drifting(3), `grab:a0:${wreckIn(drifting(3))}`), id = wreckIn(s), out = [...racksIn(s)].find(([, n]) => n === 5)![0];
  expect(keys(K, s, true).filter((k) => k.startsWith("stow:"))).toEqual([0, 4, 5].map((n) => `stow:${id}:${n}`));
  const t = press(s, `stow:${id}:5`);
  expect([racksIn(t).get(id), racksIn(t).get(out), arm(t, "a0")?.on]).toEqual([5, undefined, out]);
  expect(t.things.find((x) => x.id === out)).toMatchObject({ rib: 1, home: null, left: null });
  // Nothing is lost, and there is no going round: this hand has stowed for this turn.
  expect(t.things.length).toBe(s.things.length);
  expect(keys(K, t, true).filter((k) => k.startsWith("stow:"))).toEqual([]);
  // It stops the blow that comes there, and is hers again when it is brought back.
  expect(end(t).wounds[1]!.n).toBe(0);
  expect(ask(end(t)).holders(out).map((a) => a.id)).toEqual(["a0"]);
});

test("a container only changes places with a wreck, and with neither a cubicle nor a container there is no room", () => {
  const s = drifting(0, 0, { cubicles: [] }), id = wreckIn(s);
  expect(keys(K, press(s, `grab:a0:${id}`), true).filter((k) => k.startsWith("stow:"))).toEqual([]);
  const full = drifting(3, 0, { things: [{ kind: "crate", n: 6 }] }), box = full.things.find((x) => x.home === null)!.id;
  expect(allowed(press(full, `grab:a0:${box}`), `stow:${box}:5`)).toBe(false);
});

test("the page says of a wreck whether it goes in at once, what comes out for it, and when there is no room", () => {
  const says = (s: State): string => String(rules.tell(s as never, wreckIn(s))?.now), taken = (s: State): State => press(s, `grab:a0:${wreckIn(s)}`);
  expect(says(drifting(3, 1))).toContain("A hand can take it, and stow it at once.");
  expect(says(taken(drifting(3, 1)))).toContain("It can be stowed in a free cubicle.");
  expect(says(taken(drifting(3)))).toContain("stowed: then its hand comes out with a container.");
  expect(says(taken(drifting(0, 0, { cubicles: [] })))).toContain("No room: every place is an arm's.");
});
