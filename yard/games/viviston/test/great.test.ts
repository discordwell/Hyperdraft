// What the great ships do on Hard and not on Regular (asked for so, 2026-12-24).

import { expect, it } from "vitest";
import { PANE, PANES, ROW } from "../content/foes/glasshouse.ts";
import { KINDS } from "../content/foes.ts";
import type { State } from "../fight/types.ts";
import { resultOf } from "../fight/door.ts";
import { Fight, keys } from "../fight/engine.ts";
import { board, type Board, end, events, K, press } from "./board.ts";

const on = (o: Omit<Board, "hand">, hard: boolean): State => board({ hand: Array.from({ length: 5 }, () => "palm:9"), deck: Array.from({ length: 20 }, () => "palm"), hits: 1.56, hulls: 1.3, blood: 500, hard, ...o });
const ship = (s: State, kind: string) => s.foes.find((f) => f.kind === kind)!;
/** How many bays it is about to strike this turn. */
const bays = (s: State, kind: string): number => ship(s, kind).acts.filter((a) => a.t === "shot" && (a.in ?? 0) === 0).length;

it("The Heron strikes some bays in the first turn of its tether, and every bay for as long as it stays out after that", () => {
  const met = on({ foes: ["properDistance", "cable"] }, true), hauled = end({ ...met, arms: met.arms.map((a) => ({ ...a, on: ship(met, "cable").id })) });
  expect(bays(met, "properDistance")).toBeLessThan(5);
  expect(bays(end(met), "properDistance")).toBe(5);
  expect(hauled.foes.some((f) => f.kind === "cable")).toBe(false);
  expect(bays(hauled, "properDistance")).toBeLessThan(5);
  expect(bays(on({ foes: ["properDistance", "cable"] }, false), "properDistance")).toBeLessThan(5);
});

it("The Haul strikes though it is caught, and on Regular it doesn't", () => {
  const struck = (hard: boolean): boolean => events(end(on({ foes: ["orchard"], on: { a0: "f1", a1: "f1", a2: "f1" } }, hard)), "end").some((e) => { const x = e as { t: string; by?: string }; return x.t === "aim" && x.by === "f1"; });
  expect([struck(true), struck(false)]).toEqual([true, false]);
});

it("The Shieldwall loses no more than a row of plates in a turn, and on Regular as many as are hit", () => {
  const left = (hard: boolean): number => {
    const s = on({ foes: ["glasshouse"], turn: 3, things: Array.from({ length: ROW + 1 }, (_, i) => ({ kind: "wreck" as const, of: "picket", n: PANE, in: `a${i}` })) }, hard);
    ship(s, "glasshouse").hull = PANES * PANE;
    return PANES - ship(press(s, ...s.things.filter((x) => x.kind === "wreck").map((x) => `throw:${x.id}:f1`)), "glasshouse").hull / PANE;
  };
  expect([left(true), left(false)]).toEqual([ROW, ROW + 1]);
});

it("Sentence comes apart in pieces, no more than one in a turn, and on Regular it can go at once", () => {
  const turns = (hard: boolean): number => {
    let s = on({ foes: ["sentence"], blood: 9999 }, hard), n = 0;
    for (; s.over === null && n < 20; n++) s = end({ ...s, arms: s.arms.map((a) => ({ ...a, on: "f1", grip: 999 })) });
    return n;
  };
  expect([turns(true), turns(false)]).toEqual([KINDS["sentence"]!.hard!.pieces, 1]);
});

it("Absolute breaks a piece at a time, on Regular as on Hard", () => {
  const turns = (hard: boolean): number => {
    let s = on({ foes: ["everythingInItsPlace", "station"] }, hard);
    for (let i = 1; i < 20; i++) { s = end({ ...s, blood: 500, arms: s.arms.map((a) => ({ ...a, on: "f1", grip: 999 })) }); if (s.over !== null) return i; }
    throw new Error("it stands");
  };
  expect([turns(true), turns(false)]).toEqual([KINDS["everythingInItsPlace"]!.hard!.pieces, KINDS["everythingInItsPlace"]!.pieces]);
});

it("a shutter pulls harder with each turn that a hand holds it, and as at first after a turn without one", () => {
  const pull = (s: State): number => new Fight(K, s).pullOf(s.foes.find((f) => f.id === "f2")!);
  const held = (s: State, by: string | null): State => ({ ...s, foes: s.foes.map((f) => ({ ...f, hull: f.max })), arms: s.arms.map((a) => (a.id === "a0" ? { ...a, on: by, grip: 9 } : a)) });
  const pulls = (hard: boolean): readonly number[] => {
    const one = held(on({ foes: ["everythingInItsPlace", "station"] }, hard), "f2"), two = held(end(one), "f2"), three = held(end(two), "f2");
    return [one, two, three, end(held(three, null))].map(pull);
  };
  const [one = 0, two = 0, three = 0, free = 0] = pulls(true);
  expect([two > one, three > two, free === one]).toEqual([true, true, true]);
  expect(new Set(pulls(false)).size).toBe(1);
});

// Whoever broke them all was never struck (asked for so, 2026-12-25).
it("on Hard an open shutter strikes where it showed, even if it is broken, and the turn after there are as many again as the line of Absolute says", () => {
  const met = end(on({ foes: ["everythingInItsPlace", "station", "station", "station"] }, true)), opens = met.foes.find((f) => f.acts.some((a) => a.t === "shot"))!, blow = opens.acts.find((a) => a.t === "shot")!;
  const held = { ...met, arms: met.arms.map((a) => ({ ...a, on: opens.id, grip: 99 })) }, struck = (events(held, "end") as readonly { t: string; rib?: number; n?: number; by?: string }[]).filter((e) => ["block", "batter", "wound"].includes(e.t) && e.by === "f1");
  expect(end(held).foes.some((f) => f.id === opens.id)).toBe(false);
  expect([struck.map((e) => e.rib), struck.reduce((n, e) => n + (e.n ?? 0), 0)]).toEqual([struck.map(() => blow.rib), blow.n]);
  expect(end(held, 2).foes.filter((f) => f.kind === "station").length).toBe(KINDS["everythingInItsPlace"]!.n["most"]);
});

// What is marked is what happens (asked for so, 2026-12-25).
it("whom Absolute marks it shuts in and nobody else: they do nothing for as many turns as it says, stay on it, and are free after that", () => {
  const absolute = "everythingInItsPlace", marked = (s: State): string[] => ship(s, absolute).acts.flatMap((a) => (a.t === "shutsIn" && a.id !== undefined ? [a.id] : [])).sort();
  const works = (s: State, id: string): boolean => keys(K, s).some((key) => key.split(":")[1] === id), lasts = KINDS[absolute]!.hard!.n!["turns"] as number;
  const met = on({ foes: [absolute, "station"], on: { a0: "f1", a1: "f1", a2: "f1" } }, true), grips = [50, 60, 40, 70, 30], s = press({ ...met, arms: met.arms.map((a, i) => ({ ...a, grip: grips[i]! })) }, "grab:a4:f1");
  expect(marked(s)).toEqual(["a0", "a1"]);
  let now = press(s, "grab:a3:f1"); const shut = marked(now); expect(shut).toEqual(["a1", "a3"]);
  now = end(now); expect(["a0", "a2", "a4"].every((id) => works(now, id))).toBe(true);
  for (let i = 0; i < lasts; i++) { expect(shut.filter((id) => works(now, id) || !now.arms.some((a) => a.id === id && a.on === "f1"))).toEqual([]); now = end({ ...now, blood: 500 }); }
  expect(shut.every((id) => works(now, id))).toBe(true);
});

// Regression (reported 2026-12-26): both who beat The Winch had their hands on its chain, saw its wreck of 16 float beside them, and the fight was over before a hand could take it.
it("the wreck of the last ship waits one turn for a hand if none held that ship, and that turn costs nothing", () => {
  const winch = (more: object = {}): State => board({ hand: ["palm:3", "greatArm:7"], deck: ["palm", "palm", "palm"], foes: [{ kind: "capstan", hull: 8 }, "chain"], on: { a0: "f2", a1: "f2" }, wounds: { 1: 4 }, crates: 3, turn: 20, lights: 20, ...more });
  const s = press(winch(), "end"), wreck = s.things.find((x) => x.kind === "wreck")!; expect([s.over, s.foes.length, wreck.home]).toEqual([null, 0, null]);
  const took = press(press(s, `grab:${s.arms.find((a) => a.on === null)!.id}:${wreck.id}`), "end"), left = press(s, "end");
  expect([took, left].map((q) => [q.over, q.blood, q.lights, resultOf(K, q).wrecks.length])).toEqual([["won", s.blood, s.lights, 1], ["won", s.blood, s.lights, 0]]);
  // Whoever holds the ship has it at once, as ever.
  expect(press(board({ hand: ["palm:9"], foes: [{ kind: "picket", hull: 5 }], on: { a0: "f1" }, crates: 3 }), "end").over).toBe("won");
});
