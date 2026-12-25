// All the doors and windows of a town fit on the page.

import { expect, it } from "vitest";
import { LAST_STOP, createLog, ensureMap, newRun, seed } from "../../../../packages/core/src/index.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { game } from "../../test/fight.ts";
import type { Box } from "../board.ts";
import { boardOf, boxOf, windowOn } from "../board.ts";

const PAGES = [{ w: 1440, h: 810, bar: 36 }, { w: 1920, h: 940, bar: 36 }, { w: 1180, h: 820, bar: 36 }, { w: 910, h: 480, bar: 36 }, { w: 844, h: 390, bar: 48 }, { w: 1280, h: 650, bar: 0 }] as const;

function maps(act: number, n: number): MapFacts {
  const state = newRun(game, { seed: seed(n), difficulty: "regular" });
  Object.assign(state.run, { act, map: undefined });
  const map = ensureMap({ game, state, log: createLog(false) });
  return { stops: map.stops.map((s) => ({ id: s.id, kind: s.kind, row: s.row, col: s.col })), paths: map.stops.flatMap((s) => s.to.map((t) => [s.id, t] as const)), kinds: {}, at: null };
}

const overlap = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

it("the whole town fits, no house stands beside its twin, and every window can be looked into", () => {
  // 99 has several sets of parallel climbs in the village.
  const seeds = [...Array.from({ length: 30 }, (_, i) => i + 1), 99];
  for (const act of [1, 2, 3, 4]) for (const n of seeds) {
    const map = maps(act, n);
    for (const { w, h, bar } of PAGES) {
      const board = boardOf(map, act, { w, h }, bar), lots = map.stops.map((s) => ({ s, l: board.at(s.id) }));
      const all = [...lots.map(({ l }) => l), ...board.things];
      expect(all.every((l) => {
        const b = boxOf(l);
        return b.w > 0 && b.h > 0 && b.x >= 0 && b.y >= bar && b.x + b.w <= w && b.y + b.h <= h;
      })).toBe(true);
      for (const { s, l } of lots) {
        if (s.kind === "fight" || s.kind === "hard") expect(l.piece.kind).toBe(s.kind === "hard" ? "tall" : "low");
        if (l.piece.kind === "low" || l.piece.kind === "tall") {
          const twin = lots.some((o) => o.s !== s && Math.abs((o.s.row ?? 0) - (s.row ?? 0)) <= 1 && Math.abs(o.l.row - l.row) <= 1 && o.l.piece === l.piece);
          expect(twin).toBe(false);
        }
        const win = windowOn(l);
        if (win !== null) expect(all.some((o) => o !== l && overlap(win, boxOf(o)))).toBe(false);
      }
    }
  }
});

it("each way has its street, down to the one from the office to the last house", () => {
  for (const act of [1, 2, 3, 4]) {
    const map = maps(act, 1), board = boardOf(map, act, PAGES[0], PAGES[0].bar);
    const streets = board.streets.filter(({ a }) => a !== "").map(({ a, b }) => [a, b]);
    expect(streets.sort()).toEqual([...map.paths].sort());
    if (act === 4) {
      expect(board.streets).toHaveLength(1);
      const { a, b } = board.streets[0]!;
      expect(board.at(a).piece.kind).toBe("office");
      expect(b).toBe(map.stops.find((s) => s.kind === LAST_STOP)!.id);
    }
  }
});
