// Two blows on one place stood side by side, and their marks covered those on her hatches (2026-12-23).
import { expect, it } from "vitest";
import { type Blow, columnsOf, DOWN, EDGE, UP } from "../client/fight/blow-column.ts";

const wide = (text: string): number => 0.56 * text.length, blow = (rib: number, text: string): Blow => ({ rib, text, low: 0 });
it.each([["1728x934", 0.645, 28.5, 16], ["1280x692", 0.49, 21, 14]] as const)("in a window of %s the numbers that land on one place stand under one another, between two hatches and all of one size", (_, k, most, least) => {
  const free = (rib: number): { x: number; y: number; wide: number; high: number } => ({ x: 300 + 135 * rib, y: 400, wide: 45 * k, high: 92 * k });
  for (const there of [["6"], ["10", "6"], ["12", "10", "21"]]) {
    const all = [...there.map((text) => blow(2, text)), blow(0, "7")], at = columnsOf(all, free, wide, most, least).map((q) => q!), room = free(2);
    expect(new Set(at.slice(0, there.length).map((q) => q.px)).size).toBe(1); expect(at.at(-1)!.px).toBeGreaterThanOrEqual(at[0]!.px);
    expect(at[0]!.px).toBeGreaterThanOrEqual(least);
    there.forEach((text, i) => {
      const { x, y, px } = at[i]!;
      expect(x).toBe(room.x);
      if (px > least) expect(wide(text) * px + 2 * EDGE).toBeLessThanOrEqual(room.wide + 0.01);
      expect(y + DOWN * px).toBeLessThanOrEqual(room.y + room.high / 2 + 0.01);
      if (i > 0) expect(y - UP * px).toBeGreaterThanOrEqual(at[i - 1]!.y + DOWN * px - 0.01);
      if (there.length < 3) expect(y - UP * px).toBeGreaterThanOrEqual(room.y - room.high / 2 - 0.01);
    });
  }
});
it("where she has no such place, a blow has none in a column", () => { expect(columnsOf([blow(1, "9")], () => null, wide, 28, 14)).toEqual([null]); });
