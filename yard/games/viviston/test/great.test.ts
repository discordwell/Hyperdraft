// What the great ships do on Hard and not on Regular (asked for so, 2026-12-24).

import { expect, it } from "vitest";
import { PANE, PANES, ROW } from "../content/foes/glasshouse.ts";
import { KINDS } from "../content/foes.ts";
import type { State } from "../fight/types.ts";
import { board, type Board, end, events, press } from "./board.ts";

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
