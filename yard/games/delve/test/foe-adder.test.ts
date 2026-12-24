// The Adder's rule (2026-12-24): it lies over the row, a card strikes the piece over its own block, and it bites once for
// each piece left, first with its neck, past her walls. Each turn is played as it was shown (`asShown`).

import { describe, expect, it } from "vitest";
import type { EnemyId, GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/index.ts";
import { BITE } from "../content/act1/foes.ts";
import { game } from "../content/index.ts";
import { CRACKS, RISE } from "../content/statuses.ts";
import { cut, piecesOf } from "../mechanics/course/foes/adder.ts";
import { courseIn, read } from "./helpers/course-fixture.ts";
import type { FoeFight, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf, nextTurn, stateOfFoe } from "./helpers/foe-fight.ts";

/** It lies over the row with these pieces, and bites this turn. */
const lies = (pieces: readonly number[], row: Row, { cracks = 0, rise = 0 } = {}): FoeFight =>
  foeFight([{ key: "adder", move: "Bite", full: 100, hp: pieces.reduce((a, b) => a + b, 0) }], row, {
    meadow: true,
    before: (es, c) => {
      const e = es.enc.enemies[0]!;
      c.foes![e.uid]!.pieces = pieces;
      Object.assign(e.statuses, { [RISE]: rise, ...(cracks === 0 ? {} : { [CRACKS]: cracks }) });
    },
  });
/** What its head says of its bites: each one's number, and how often its neck bites and how often the others. */
const headed = (f: FoeFight) => {
  const hits = headOf(f)?.parts.flatMap((p) => (p.part === "hit" ? [p] : [])) ?? [], past = (p: (typeof hits)[number]) => p.flags?.includes("reach") === true;
  expect(hits.map(past)).toEqual([true, false]);
  return { bite: hits.find((p) => p.hits > 0)?.perHit, neck: hits[0]!.hits, others: hits[1]!.hits };
};
const over = (s: GameState) => s.screen.screen !== "encounter";
const after = (f: FoeFight, s: GameState) => (over(s) ? { hp: 0, pieces: [] } : { hp: read(s, game).enc.enemies[0]!.hp, pieces: stateOfFoe(s, f.foes[0]!, game)!.pieces! });
const turnOf = (f: FoeFight) => {
  const head = headed(f), t = asShown(f);
  return { ...t, head, ...after(f, t.next), struck: t.signs.filter((s) => s.kind === "piece").map((s) => [(s.on as { block: number }).block, s.n]) };
};

const WALL = { stands: { kind: "wall", tier: 4 } } as const;

describe("The Adder", () => {
  it("has a piece for each block, thicker toward the neck, and all its health in them", () => {
    for (const [health, blocks] of [[80, 4], [88, 4], [88, 5], [77, 7]] as const) {
      const pieces = cut(health, blocks);
      expect(pieces).toHaveLength(blocks);
      expect(pieces.reduce((a, b) => a + b)).toBe(health);
      expect([...pieces].sort((a, b) => a - b)).toEqual(pieces);
    }
    const f = foeFight([{ key: "adder" }], [null, null, null, null, null], { meadow: true });
    expect(after(f, f.s).pieces).toEqual(cut(game.content.enemies["delve_adder" as EnemyId]!.hp, 5));
  });

  it("is struck by each card in the piece over its own block, and bites once for each piece left, as shown before the press", () => {
    const f = lies([5, 20, 20, 20], ["pick", "pick", null, null]), t = turnOf(f);
    expect(t.struck).toEqual([[0, 0], [1, 15]]);
    expect(t.pieces).toEqual([0, 15, 20, 20]);
    expect(t.head).toEqual({ bite: BITE, neck: 1, others: 2 });
    expect(t.lost).toBe(3 * BITE);
  });

  it("bites past her walls with its neck, which her Guard meets first, and into them with the others", () => {
    const bitten = (pieces: readonly number[], row: Row) => {
      const t = turnOf(lies(pieces, row));
      return { head: t.head, lost: t.lost, wall: courseIn(t.next, game).built[0]!.health! };
    };
    const whole = bitten([20, 20, 20, 20], [WALL]), neck = bitten([0, 0, 0, 20], [WALL]);
    expect([whole.head, whole.lost]).toEqual([{ bite: BITE, neck: 1, others: 3 }, BITE]);
    expect([neck.lost, neck.wall - whole.wall]).toEqual([BITE, 3 * BITE]);
    expect(bitten([20, 20, 20, 20], [WALL, "brace"]).lost).toBe(0);
  });

  it("bites no more past them in the turn whose row fells its neck, as shown before the press", () => {
    const t = turnOf(lies([20, 20, 20, 1], [WALL, null, null, "chisel"]));
    expect([t.pieces, t.head, t.lost]).toEqual([[20, 20, 20, 0], { bite: BITE, neck: 0, others: 3 }, 0]);
  });

  it("loses what a hit has over for its piece", () => {
    const t = turnOf(lies([2, 20, 20, 20], ["pick"]));
    expect([t.struck, t.hp]).toEqual([[[0, 0]], 60]);
  });

  it("is struck by a card on two blocks in both pieces, each with the whole hit, and by a hit on every foe in all", () => {
    const wide = turnOf(lies([20, 20, 20, 20], [null, "mattock"]));
    expect(wide.struck.map(([b]) => b)).toEqual([1, 2]);
    expect(wide.pieces[1]).toBe(wide.pieces[2]);
    expect(wide.hits[0]![1]).toBe(20 - wide.pieces[1]!);
    const hail = turnOf(lies([20, 20, 20, 20], ["hail"]));
    expect(new Set(hail.struck.map(([b]) => b))).toEqual(new Set([0, 1, 2, 3]));
    expect(new Set(hail.pieces).size).toBe(1);
  });

  it("is struck in the nearest piece where the one over the card has fallen, the thinner of two", () => {
    expect(turnOf(lies([0, 0, 20, 20], ["pick"])).struck).toEqual([[2, 15]]);
    expect(turnOf(lies([20, 0, 20, 20], [null, "pick"])).struck).toEqual([[0, 15]]);
    expect(turnOf(lies([20, 0, 0, 0], [null, null, null, "chisel"])).struck[0]![0]).toBe(0);
    // Both of a wide card's: one piece, once.
    expect(turnOf(lies([0, 0, 0, 40], ["mattock"])).struck).toHaveLength(1);
  });

  it("is taken by Cracks from the tail on, and a piece they will take first does not bite", () => {
    const t = turnOf(lies([5, 20, 20, 20], [null], { cracks: 8 }));
    expect([t.head, t.lost, t.pieces]).toEqual([{ bite: BITE, neck: 1, others: 2 }, 3 * BITE, [0, 17, 20, 20]]);
    expect(piecesOf({ pieces: [5, 0, 20] }, 12)).toEqual([0, 0, 12]);
  });

  it("falls with its last piece", () => {
    const t = turnOf(lies([0, 5, 0, 0], [null, "pick"]));
    expect([t.lost, over(t.next)]).toEqual([0, true]);
  });

  it("bites harder each turn", () => {
    const f = lies([20, 20, 20, 20], [null]), t = turnOf(f);
    expect(headed(nextTurn(f, t.next, [null]))).toEqual({ bite: BITE + 3, neck: 1, others: 3 });
  });

  it("is asked anew by each hit of one card: the first fells the piece over it, and the next goes to the nearest one left", () => {
    const t = turnOf(lies([20, 4, 20, 20], [{ stands: "cairn" }, "drive"]));
    expect(t.struck).toEqual([[1, 0], [0, 12]]);
  });

  it("is struck by a wall that hits back from its own block: a Bounce Back", () => {
    const t = turnOf(lies([20, 20, 20, 20], [{ stands: "buttress" }, { stands: "wall" }]));
    expect(t.struck.length).toBeGreaterThan(0);
    expect(new Set(t.struck.map(([b]) => b))).toEqual(new Set([0]));
  });

  it("says in the text game what is left of each piece", () => {
    expect(renderObservation(observe(game, lies([5, 0, 20, 20], []).s), {})).toContain("The Adder (front, lit, night thing, its pieces from block 1 on: 5 health, fallen, 20 health, 20 health)");
  });
});
