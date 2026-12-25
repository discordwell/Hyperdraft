// What the great ships do on Hard and not on Regular (asked for so, 2026-12-24).

import { expect, it } from "vitest";
import { PANE, PANES, ROW } from "../content/foes/glasshouse.ts";
import { KINDS } from "../content/foes.ts";
import type { State } from "../fight/types.ts";
import { Fight, keys } from "../fight/engine.ts";
import { broughtUpFight } from "../fight/older.ts";
import { board, type Board, end, events, K, press } from "./board.ts";

const on = (o: Omit<Board, "hand">, hard: boolean): State => board({ hand: Array.from({ length: 5 }, () => "palm:9"), deck: Array.from({ length: 20 }, () => "palm"), hits: 1.56, hulls: 1.3, blood: 500, hard, ...o });
const ship = (s: State, kind: string) => s.foes.find((f) => f.kind === kind)!;
/** How many bays it is about to strike this turn. */
const bays = (s: State, kind: string): number => ship(s, kind).acts.filter((a) => a.t === "shot" && (a.in ?? 0) === 0).length;

it("the Winter Garden strikes every bay for as long as its tether is out", () => {
  const met = on({ foes: ["properDistance", "cable"] }, true), hauled = end({ ...met, arms: met.arms.map((a) => ({ ...a, on: ship(met, "cable").id })) });
  expect([bays(met, "properDistance"), bays(end(met), "properDistance")]).toEqual([5, 5]);
  expect(hauled.foes.some((f) => f.kind === "cable")).toBe(false);
  expect(bays(hauled, "properDistance")).toBeLessThan(5);
  expect(bays(on({ foes: ["properDistance", "cable"] }, false), "properDistance")).toBeLessThan(5);
});

it("the Orchard strikes though it is caught, and on Regular it doesn't", () => {
  const struck = (hard: boolean): boolean => events(end(on({ foes: ["orchard"], on: { a0: "f1", a1: "f1", a2: "f1" } }, hard)), "end").some((e) => { const x = e as { t: string; by?: string }; return x.t === "aim" && x.by === "f1"; });
  expect([struck(true), struck(false)]).toEqual([true, false]);
});

it("the Glasshouse loses no more than a row of panes in a turn, and on Regular as many as are hit", () => {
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

it("Absolute breaks a piece at a time, and on Regular as fast as it is squeezed", () => {
  const turns = (hard: boolean): number => {
    let s = on({ foes: ["everythingInItsPlace", "station"] }, hard);
    for (let i = 1; i < 20; i++) { s = end({ ...s, blood: 500, arms: s.arms.map((a) => ({ ...a, on: "f1", grip: 999 })) }); if (s.over !== null) return i; }
    throw new Error("it stands");
  };
  expect(turns(true)).toBeGreaterThan(turns(false));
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

// What is marked is what happens (asked for so, 2026-12-25).
it("whom Absolute marks lets go and nobody else, and for as many turns as it says one new hand fewer comes for each", () => {
  const absolute = "everythingInItsPlace", lasts = KINDS[absolute]!.hard!.n!["turns"] as number, marked = (s: State): string[] => ship(s, absolute).acts.flatMap((a) => (a.t === "loosens" && a.id !== undefined ? [a.id] : [])).sort();
  const met = on({ foes: [absolute, "station"], on: { a0: "f1", a1: "f1", a2: "f1" } }, true), grips = [50, 60, 40, 70, 30], s = press({ ...met, arms: met.arms.map((a, i) => ({ ...a, grip: grips[i]! })) }, "grab:a4:f1");
  expect(marked(s)).toEqual(["a0", "a1"]);
  let now = press(s, "grab:a3:f1"); expect(marked(now)).toEqual(["a1", "a3"]);
  now = end(now); expect(now.arms.filter((a) => a.on === "f1").map((a) => a.id).sort()).toEqual(["a0", "a2", "a4"]);
  const fewer: number[] = []; for (let i = 0; i <= lasts; i++) { fewer.push(now.places.length - now.arms.length); now = end({ ...now, blood: 500, arms: now.arms.map((a) => ({ ...a, on: null })) }); }
  expect(fewer).toEqual([...Array.from({ length: lasts }, () => 2), 0]);
});

// Until 2026-12-25 it shut them in, and a fight can have been saved then.
it("a fight saved while Absolute had two hands shut in goes on: both are free, and those it had marked let go", () => {
  const met = on({ foes: ["everythingInItsPlace", "station"], on: { a0: "f1", a1: "f1", a2: "f1", a3: "f1" } }, true), marks = ["a2", "a3"];
  const saved: State = { ...met, arms: met.arms.map((a, i) => (i < 2 ? { ...a, stuck: "f1", out: 2 } : a)), foes: met.foes.map((f) => (f.id === "f1" ? { ...f, acts: [...f.acts.filter((a) => a.t !== "loosens"), ...marks.map((id) => ({ t: "shutsIn", id, always: true as const }))] } : f)) };
  const s = broughtUpFight(KINDS, saved), free = (id: string): boolean => keys(K, s).some((key) => key.split(":")[1] === id);
  expect(["a0", "a1"].every(free)).toBe(true);
  expect(end(s).arms.filter((a) => a.on === "f1").map((a) => a.id)).toEqual(["a0", "a1"]);
});
