// Talok, the last ship that waits for what she always does (asked for so, 2026-12-26).

import { expect, it } from "vitest";
import { effect } from "../client/fight/drag.ts";
import { rules } from "../client/fight/rules.ts";
import { type Fight, moveOf } from "../client/fight/seam.ts";
import { BATTLE } from "../client/words.ts";
import type { State } from "../fight/types.ts";
import { KINDS } from "../content/foes.ts";
import { fullHull } from "../fight/types.ts";
import { EACH } from "../rules/siege.ts";
import { allowed, ask, board, type Board, end, night, press } from "./board.ts";

const HE = KINDS["talok"]!, hits = HE.n["hit"] as number;
const at = (o: Partial<Board>): State => board({ hand: ["palm:9", "palm:9", "palm:9"], foes: ["talok", { hull: 90, pull: 3, acts: [] }], crates: 6, battle: "f2", lights: 1, ...o });
const his = (s: State) => s.foes.find((f) => f.kind === "talok")!, lost = (a: State, b: State): number => his(a).hull - his(b).hull;
const ready = (s: State): string => his(s).acts[0]!.t, past = (s: State): boolean => his(s).acts.some((a) => a.t === "past");
const THREW = { threw: 5, held: 1, kept: 1 }, HELD = { threw: 1, held: 5, kept: 1 }, KEPT = { threw: 1, held: 1, kept: 5 };

it("in the first turn he is ready for what she has done most in the whole run, and after that for what she did most in the turn before; a turn in which she did nothing changes nothing", () => {
  expect([THREW, HELD, KEPT].map((habit) => ready(at({ habit })))).toEqual(["threw", "held", "kept"]);
  const s = end(press(at({ habit: HELD }), "grab:a0:c0", "grab:a1:c1", "grab:a2:f1"));
  expect([ready(s), ready(end(s))]).toEqual(["kept", "kept"]);
  expect(s.habit).toEqual({ threw: 1, held: 6, kept: 3 });
});

it("whatever hurts his ship hurts it twice as much while she has done something else most, and he shows it", () => {
  const first = at({ habit: HELD, on: { a0: "c0", a1: "c1" } }), hit = press(first, "throw:c0:f1");
  expect([past(first), past(hit), lost(first, hit)]).toEqual([false, true, 2 * 7]);
  // Two ships caught since, and it is holding again.
  const more = press(hit, "grab:a2:f2", "drop:a1"); expect(past(more)).toBe(true);
  // Ready for throwing, he loses to the second throw what any ship would.
  const one = press(at({ habit: THREW, on: { a0: "c0", a1: "c1" } }), "throw:c0:f1"); expect(lost(one, press(one, "throw:c1:f1"))).toBe(7);
});

it("ready for throwing: the first thing thrown at any of his ships is caught, and is back next turn as a missile of the same number; the second hits", () => {
  const s = press(at({ habit: THREW, on: { a0: "c0", a1: "c1" } }), "throw:c0:f2");
  expect([s.foes[1]?.hull, his(s).has.map((x) => x.n)]).toEqual([90, [7]]);
  const two = press(s, "throw:c1:f2"); expect(two.foes[1]?.hull).toBe(90 - 7);
  const next = end(s); expect([his(next).has.length + next.things.filter((x) => x.id === "c0").length, his(next).acts.filter((a) => a.t === "lob").map((a) => a.n)]).toEqual([0, [7]]);
});

it("ready for holding: no hand's squeeze hurts any of his ships, though it catches them; Swarmers hurt them all the same", () => {
  const o = { habit: HELD, on: { a0: "f1", a1: "f1", a2: "f2" } }, s = at({ ...o, lights: 1 });
  expect([ask(s).caught(his(s)), ask(s).caught(s.foes[1]!)]).toEqual([false, true]);
  const none = night(s); expect([lost(s, none), none.foes[1]?.hull]).toEqual([0, 90]);
  const sent = at({ ...o, lights: 6 * EACH, battle: "f1" }); expect(lost(sent, night(sent))).toBe(6);
  // Not ready for it, the same hands hurt.
  const other = at({ ...o, habit: KEPT }); expect(lost(other, night(other))).toBeGreaterThan(0);
});

it("ready for guarding: his blows go to bays where nothing stands, wherever she sets something, and they land though he is caught", () => {
  let s = at({ habit: KEPT, on: { a0: "c0", a1: "c1" } });
  const shots = (x: State): number[] => his(x).acts.flatMap((a) => (a.t === "shot" ? [a.rib as number] : []));
  for (const box of ["c0", "c1"]) { const rib = shots(s)[0]!; s = press(s, `put:${box}:${rib}`); expect(shots(s)).not.toContain(rib); }
  const free = shots(s), then = night({ ...s, foes: s.foes.map((f) => ({ ...f, kept: 9 })) });
  expect(free.every((r) => then.wounds[r]!.n >= hits)).toBe(true);
  // Ready for something else, they stay where they were.
  const t = at({ habit: HELD, on: { a0: "c0" } }), rib = shots(t).find((r) => allowed(t, `put:c0:${r}`))!; expect(shots(press(t, `put:c0:${rib}`))).toContain(rib);
});

it("he can be broken while the others stand, says one thing once at half his hull, and calls a Raider every third turn, whatever is lit", () => {
  const s = at({ habit: KEPT, crates: 0 }), low = { ...s, foes: s.foes.map((f) => (f.kind === "talok" ? { ...f, hull: Math.floor(f.max / 2) + 1 } : f)) };
  expect(his(s).max).toBe(fullHull(HE, 1));
  const said = end(press(low, "grab:a0:f1", "grab:a1:f1", "grab:a2:f1")); expect([his(low).memo["said"], his(said).memo["said"]]).toEqual([undefined, 1]);
  expect(his(end(said)).memo["said"]).toBe(1);
  const comes = (lights: number): number => { const x = at({ lights, hits: 0 }), n = HE.n as { first: number }; return end(x, n.first).foes.filter((f) => f.kind === "picket").length; };
  expect([-12, 1, 12, 34].map(comes)).toEqual([1, 1, 1, 1]);
});

// Held in front of a bay with a Lure Magnet on it, he shot at nobody but himself: the strongest decks lost no blood to him from the first turn to the last (found 2026-12-27).
it("on Hard a Lure Magnet on his own ship does not draw his blows to it, and on Regular it does", () => {
  const blood = (hard: boolean): number => {
    const s = at({ hard, blood: 900, hand: ["readingLamp:99", "palm:99"], crates: 0, on: { a0: "f1", a1: "f1" } }), then = end({ ...s, foes: s.foes.map((f) => (f.id === "f1" ? { ...f, rib: 2, tame: true } : f)) });
    return then.wounds.reduce((n, w) => n + w.n, 0) + s.blood - then.blood;
  };
  expect([blood(true) > 0, blood(false)]).toEqual([true, 0]);
});

// Three hands were laid on him for nothing, before a finger on the sign said why (a player, 2026-12-27).
it("what is lost because he is ready for it is said at the hand before it is let go of, and nothing is said of any other act", () => {
  const says = (s: State, key: string): readonly string[] => { const f = s as unknown as Fight, it = rules.tries(f, key); const text = effect(moveOf(key)!, f, it, rules.ends(it.state), rules, { brief: true }); return Object.entries(BATTLE.lost).flatMap(([what, q]) => (text.includes(q) ? [what] : [])); };
  const all = (habit: NonNullable<Board["habit"]>): readonly (readonly string[])[] => {
    const s = at({ habit, foes: ["talok", "lighter"], on: { a0: "c0" } }), rib = his(s).acts.find((a) => a.t === "shot")!.rib!;
    return [says(s, "throw:c0:f2"), says(s, "grab:a1:f1"), says(s, `put:c0:${rib}`)];
  };
  expect([THREW, HELD, KEPT].map(all)).toEqual([[["threw"], [], []], [[], ["held"], []], [[], [], ["kept"]]]);
});
