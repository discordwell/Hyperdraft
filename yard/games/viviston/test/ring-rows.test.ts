// What ships of act 2 do on Hard and not on Regular, asked for so on 2026-12-24: their rule goes on though they are caught.

import { describe, expect, it } from "vitest";
import { GROUPS } from "../content/groups.ts";
import type { State } from "../fight/types.ts";
import { rules } from "../client/fight/rules.ts";
import type { Fight } from "../client/fight/seam.ts";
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

describe("the Albatross, on Hard", () => {
  const crate = (i: number) => ({ kind: "crate", n: 7, in: `a${i}` }) as const;
  /** So many of them, all but the first `low` whole, and a hand with a container for each that is low. */
  const row = (low: number, all: number, more: Partial<Board> = {}): State => board({ hand: Array.from({ length: low }, () => "palm"), foes: Array.from({ length: all }, (_, i) => (i < low ? { kind: "boom", hull: 3 } : "boom")), things: Array.from({ length: low }, (_, i) => crate(i)), hard: true, ...more });
  const breaks = (s: State, ...foes: readonly number[]): State => press(s, ...foes.map((i) => `throw:${s.things[i]!.id}:f${i + 1}`));
  const ships = (s: State) => ({ there: s.foes.map((f) => f.hull), wrecks: s.things.filter((x) => x.kind === "wreck").length, back: (s.comes ?? []).map((x) => x.in) });

  it("broken alone leaves nothing, and is back whole next turn at its place", () => {
    const s = breaks(row(1, 2), 0);
    expect(ships(s)).toEqual({ there: [30], wrecks: 0, back: [1] });
    expect(s.now.broke).toBe(0);
    const next = end(s);
    expect(ships(next)).toEqual({ there: [30, 30], wrecks: 0, back: [] });
    expect(next.foes.map((f) => f.slot).sort()).toEqual([0, 1]);
  });
  it("two that break in one turn stay broken, each with its wreck, and the last one does", () => {
    const s = breaks(row(2, 3), 0, 1);
    expect([ships(s), s.now.broke]).toEqual([{ there: [30], wrecks: 2, back: [] }, 2]);
    expect(ships(breaks(row(1, 1), 0))).toEqual({ there: [], wrecks: 1, back: [] });
    expect(end(breaks(row(2, 2), 0, 1)).over).toBe("won");
    expect(end(breaks(row(1, 2), 0)).over).toBe(null);
  });
  it("one alone is not broken for good while another is still to come", () => {
    const s = row(1, 1);
    expect(ships(breaks({ ...s, comes: [{ kind: "boom", in: 2, slot: 1 }] }, 0))).toMatchObject({ wrecks: 0, back: [1, 2] });
  });
  it("mends unless any other one is hurt or broken in the same turn", () => {
    const hurt = (foes: Board["foes"], on: Board["on"]): number => { const s = board({ hand: ["palm:4", "palm:4"], foes: foes!, on: on!, hard: true }); return end(s).foes.find((f) => f.id === "f1")!.hull; };
    expect(hurt(["boom", "boom", "boom"], { a0: "f1" })).toBe(30);
    expect(hurt(["boom", "boom", "boom"], { a0: "f1", a1: "f3" })).toBe(26);
    expect(hurt(["boom", { kind: "boom", hull: 3 }, "boom"], { a0: "f1", a1: "f2" })).toBe(26);
  });
  it("the page says beforehand that it will be back, and that it won't be if two break", () => {
    const says = (s: State, id: string) => { const f = s as unknown as Fight; return rules.returns(rules.ends(f).state, id); };
    const squeezed = (...low: readonly number[]): State => board({ hand: low.map(() => "palm:5"), on: Object.fromEntries(low.map((i, a) => [`a${a}`, `f${i}`])), foes: [1, 2, 3].map((i) => (low.includes(i) ? { kind: "boom", hull: 3 } : "boom")), hard: true });
    expect(says(squeezed(1), "f1")).toMatchObject({ icon: "comes", of: "boom", dots: 1 });
    expect([says(squeezed(1), "f2"), says(squeezed(1, 2), "f1"), says(squeezed(1, 2), "f2")]).toEqual([null, null, null]);
    expect(says(breaks(row(1, 2), 0), "f1")).toMatchObject({ icon: "comes", of: "boom", dots: 1 });
  });
  it("on Regular it stays broken, whoever else is there", () => {
    const { hard: _, ...regular } = { hand: ["palm"], foes: [{ kind: "boom", hull: 3 }, "boom"], things: [crate(0)], hard: true } as const;
    expect(ships(breaks(board(regular), 0))).toEqual({ there: [40], wrecks: 1, back: [] });
  });
});

it("at Loudhailer the Slicks can't be held but the Adjutant can, on Hard", () => {
  expect(groupOn(GROUPS["ringLoudhailer"]!, "hard")).toMatchObject({ foes: ["greaser", "bosun", "greaser", "picket"], arrives: [{ foe: 3, turn: 2 }] });
  expect(groupOn(GROUPS["ringLoudhailer"]!, "regular").foes).toEqual(["picket", "bosun", "picket"]);
});
