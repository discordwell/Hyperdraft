// A module's landing credited to the cards that made it (harness unit HY-b; ask only-skating T5-strength-credit). On
// only-skating a trick adds to the line and the damage lands at the turn's end as the line module's landing, which no
// card's play holds: the strength measure read "100% of the health was taken by no card of the starter", every card at
// 0%, and `bold.far-stronger`'s "a card does the starter's work" passed on nothing read. A module now names the cards
// behind what its event lands, by share (core MechAbout.shares), and the damage after it is theirs by share.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { creditNamedLoss } from "../src/strength.ts";

const game = scaffold as unknown as Game;
const before = { run: { deck: { 1: { card: "scaffold_strike" }, 2: { card: "scaffold_guard" }, 3: { card: "scaffold_strike" } } } } as unknown as GameState;
const hp = (delta: number, by?: unknown) => ({ e: "hp", unit: { unit: "enemy", uid: 1 }, delta, after: 0, cause: "damage", ...(by === undefined ? {} : { by }) });
const landed = (shares?: unknown) => ({ e: "mech", by: "line", ev: "landed", n: 12, ...(shares === undefined ? {} : { about: { shares } }) });

function credit(log: readonly unknown[]): { readonly dealt: Record<string, number>; readonly rest: unknown[] } {
  const dealt: Record<string, number> = {};
  const rest = creditNamedLoss(game, before, log as never, (src, n) => void (dealt[src] = (dealt[src] ?? 0) + n));
  return { dealt, rest };
}

describe("a module's landing, credited by share", () => {
  // Bug 2026-12-14: all the damage of a game that lands at the turn's end was told as no card's.
  it("the damage after an event that names its cards is theirs by share, and leaves the log", () => {
    const { dealt, rest } = credit([{ block: "endTurn", children: [landed([{ card: 1, share: 2 }, { card: 2, share: 1 }, { card: 3, share: 1 }]), hp(-12)] }]);
    expect(dealt).toEqual({ "Scaffold Strike": 9, "Scaffold Guard": 3 });
    expect(rest).toEqual([{ block: "endTurn", children: [landed([{ card: 1, share: 2 }, { card: 2, share: 1 }, { card: 3, share: 1 }])] }]);
  });

  it("a loss the module names as its own is split too; one that names a card stays that card's", () => {
    const { dealt } = credit([{ block: "endTurn", children: [landed([{ card: 2, share: 1 }]), hp(-4, { src: "module", id: "line" }), hp(-5, { src: "card", card: 1, attack: true })] }]);
    expect(dealt).toEqual({ "Scaffold Guard": 4, "Scaffold Strike": 5 });
  });

  it("an event that names no shares, a card played after, and a trigger after, credit nothing by share", () => {
    const { dealt, rest } = credit([
      { block: "endTurn", children: [landed(), hp(-3)] },
      { block: "endTurn", children: [landed([{ card: 1, share: 1 }]), { block: "play", children: [hp(-6)] }] },
      { block: "endTurn", children: [landed([{ card: 1, share: 1 }]), { e: "triggered", by: { src: "relic", relic: "x" } }, hp(-2)] },
    ]);
    expect(dealt).toEqual({});
    expect(JSON.stringify(rest)).toContain('"delta":-3');
    expect(JSON.stringify(rest)).toContain('"delta":-6');
    expect(JSON.stringify(rest)).toContain('"delta":-2');
  });
});
