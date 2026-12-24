// What ships of act 2 do on Hard and not on Regular, asked for so on 2026-12-24: their rule goes on though they are caught.

import { describe, expect, it } from "vitest";
import { GROUPS } from "../content/groups.ts";
import type { State } from "../fight/types.ts";
import { groupOn } from "../rules/reckon.ts";
import { type Board, board, end, press } from "./board.ts";

const SHOT = { t: "shot", rib: 2, n: 9 } as const;
const lost = (o: Board): number => { const s = board(o); return s.blood - end(s).blood; };
const wounded = (s: State): number => s.wounds.reduce((n, w) => n + w.n, 0);
const both = <T>(f: (hard: { readonly hard?: true }) => T): { readonly regular: T; readonly hard: T } => ({ regular: f({}), hard: f({ hard: true }) });

describe("the Adjutant", () => {
  const with_ = (bosun: object, more: Partial<Board> = {}) => both((hard) => wounded(end(board({ hand: ["palm"], foes: [{ kind: "bosun", ...bosun }, { acts: [SHOT], caught: true }], ...more, ...hard }))) > 0);
  it("has whoever is caught strike too, on Hard", () => expect(with_({})).toEqual({ regular: false, hard: true }));
  it("but not while it is caught itself", () => expect(with_({ caught: true })).toEqual({ regular: false, hard: false }));
  it("nor once it is broken, by a throw or as the hands squeeze", () => {
    const o: Board = { hand: ["palm"], foes: [{ kind: "bosun", hull: 3 }, { acts: [SHOT], caught: true }], things: [{ kind: "crate", n: 7, in: "a0" }], hard: true }, s = board(o);
    const broken = press(s, `throw:${s.things[0]!.id}:f1`);
    expect([broken.foes.map((f) => f.kind), wounded(end(broken))]).toEqual([["post"], 0]);
    const squeezed = end(board({ hand: ["palm:5"], on: { a0: "f1" }, foes: [{ kind: "bosun", hull: 3 }, { acts: [SHOT], caught: true }], hard: true }));
    expect([squeezed.foes.map((f) => f.kind), wounded(squeezed)]).toEqual([["post"], 0]);
  });
});

it("the Rookery lets a Rook out though it is caught, on Hard", () => {
  expect(both((hard) => end(board({ hand: ["palm"], foes: [{ kind: "loft", caught: true }], ...hard })).foes.filter((f) => f.kind === "pigeon").length)).toEqual({ regular: 0, hard: 1 });
});

it("the Shrike cuts the strongest hand that holds though it is caught, on Hard", () => {
  const cut = both((hard) => end(board({ hand: ["palm:2", "palm:9"], on: { a0: "f2", a1: "f2" }, foes: [{ kind: "cutter", caught: true }, {}], ...hard })).arms.map((a) => [a.id, a.on]));
  expect(cut.regular).toEqual(expect.arrayContaining([["a0", "f2"], ["a1", "f2"]]));
  expect(cut.hard).toEqual(expect.arrayContaining([["a0", "f2"], ["a1", null]]));
});

it("a ship has the hull and the pull of its Hard form, there alone", () => {
  expect(both((hard) => board({ hand: ["palm"], foes: ["cutter"], ...hard }).foes[0]!.max)).toEqual({ regular: 35, hard: 28 });
});

it("at Loudhailer nobody but the Adjutant can be held, on Hard", () => {
  expect(groupOn(GROUPS["ringLoudhailer"]!, "hard")).toMatchObject({ foes: ["greaser", "bosun", "greaser", "greaser"], arrives: [{ foe: 3, turn: 2 }] });
  expect(groupOn(GROUPS["ringLoudhailer"]!, "regular").foes).toEqual(["picket", "bosun", "picket"]);
});
