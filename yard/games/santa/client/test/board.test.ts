// The painted map: how high a house is says how hard its fight is, no house stands beside its twin, and nobody's window is behind another house.

import { expect, it } from "vitest";
import { LAST_STOP, createLog, ensureMap, newRun, seed } from "../../../../packages/core/src/index.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { game } from "../../test/fight.ts";
import client from "../index.tsx";
import type { Box } from "../board.ts";
import { boardOf, boxOf, windowOn } from "../board.ts";

const PAGES = [{ w: 1440, h: 810, bar: 36 }, { w: 1920, h: 940, bar: 36 }, { w: 1180, h: 820, bar: 36 }, { w: 844, h: 390, bar: 48 }] as const;

function maps(act: number, n: number): MapFacts {
  const state = newRun(game, { seed: seed(n), difficulty: "regular" });
  Object.assign(state.run, { act, map: undefined });
  const map = ensureMap({ game, state, log: createLog(false) });
  return { stops: map.stops.map((s) => ({ id: s.id, kind: s.kind, row: s.row, col: s.col })), paths: map.stops.flatMap((s) => s.to.map((t) => [s.id, t] as const)), kinds: {}, at: null };
}
/** What of `a` lies behind `b`: the painted house is a little narrower than its picture, and lower at its sides. */
const behind = (a: Box, b: Box): number => { const x = Math.min(a.x + a.w, b.x + b.w * 0.95) - Math.max(a.x, b.x + b.w * 0.05), y = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y + b.h * 0.12); return x <= 0 || y <= 0 ? 0 : (x * y) / (a.w * a.h); };

it("two floors are a hard fight, no house stands beside its twin, and every window can be looked into", () => {
  let worst = 0;
  for (const act of [1, 2, 3]) for (let n = 1; n <= 30; n++) {
    const map = maps(act, n);
    for (const { w, h, bar } of PAGES) {
      const board = boardOf(map, act, { w, h }, bar), lots = map.stops.map((s) => ({ s, l: board.at(s.id) }));
      for (const { s, l } of lots) {
        if (s.kind === "fight" || s.kind === "hard") expect(l.piece.kind).toBe(s.kind === "hard" ? "tall" : "low");
        const b = boxOf(l), win = windowOn(l);
        // Clear of the shell's bar, two floors by a hand's breadth of sky, and with its foot on the page.
        expect(b.y).toBeGreaterThan(l.piece.kind === "tall" ? bar + 4 : bar - 12);
        expect(l.y).toBeLessThan(h);
        if (l.piece.kind === "low" || l.piece.kind === "tall") for (const o of lots) if (o.s !== s && Math.abs((o.s.row ?? 0) - (s.row ?? 0)) <= 1 && Math.abs(o.l.row - l.row) <= 1) expect(o.l.piece).not.toBe(l.piece);
        if (win !== null && s.kind !== LAST_STOP) for (const o of [...lots.map((x) => x.l), ...board.things]) if (o !== l && o.y > l.y) worst = Math.max(worst, behind(win, boxOf(o)));
      }
    }
  }
  expect(worst).toBeLessThan(0.2);
});

// Regression (two players, 27 December 2026): on the page of a kept run a house, a hacker house and a vending machine were the same empty dashed square.
it("has a sign for every kind of stop on the map", () => {
  const signs = client.stopGlyphs!(), kinds = [...Object.keys(game.content.map!.kinds), LAST_STOP];
  expect(kinds.filter((kind) => client.glyphs[signs[kind] ?? ""] === undefined)).toEqual([]);
});
