// The title (front.ts, title.tsx): the numbers it stands by, on every box of both forms, with a run that waits and
// without. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/front.test.tsx

import { describe, expect, it } from "vitest";
import { gridOf } from "../../../../packages/shell/node/early.ts";
import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { GRID, MENU_CAR, titleLayout } from "../front.ts";
import { TAP, TEXT_LEAST, inside, least, meets, textW } from "../phone/rect.tsx";

const FORMS = ["desk", "phone"] as const;
/** Every box of the build's grid, and those between its lines. */
const boxes = (form: Form): readonly Size[] => {
  const every = (l: readonly number[]): readonly number[] => l.flatMap((v, i) => (i === 0 ? [v] : [(v + l[i - 1]!) / 2, v]));
  return every(GRID[form].h).flatMap((h) => every(GRID[form].w).map((w) => ({ w, h })));
};
const at = (form: Form, s: Size): string => `${form} ${s.w}x${s.h}`;

/** What stands on a page and may cover nothing else that does. */
function apart(parts: Readonly<Record<string, Rect>>, box: Size, where: string): void {
  const all = Object.entries(parts);
  for (const [n, [name, r]] of all.entries()) {
    expect(inside(r, box), `${name} at ${where}: ${JSON.stringify(r)}`).toBe(true);
    for (const [other, q] of all.slice(n + 1)) expect(meets(r, q), `${name} over ${other} at ${where}`).toBe(false);
  }
}

describe("the title, wherever it is drawn", () => {
  it("knows the boxes the build draws them at before the script", () => {
    for (const form of FORMS) expect(GRID[form]).toEqual(gridOf(form, true));
  });

  // What stands before the script is read between those boxes: a number that bends elsewhere would jump as the script comes.
  it("moves in a straight line between two of those boxes", () => {
    for (const form of FORMS) {
      const { w, h } = GRID[form];
      const read = (s: Size): readonly number[] => [titleLayout(s, form, false), titleLayout(s, form, true)].flatMap((l) => (JSON.stringify(l).match(/-?\d+(\.\d+)?(e-?\d+)?/g) ?? []).map(Number));
      for (let i = 1; i < w.length; i++)
        for (let j = 1; j < h.length; j++) {
          const corners = [[w[i - 1]!, h[j - 1]!], [w[i]!, h[j - 1]!], [w[i - 1]!, h[j]!], [w[i]!, h[j]!]].map(([a, b]) => read({ w: a!, h: b! }));
          const middle = read({ w: (w[i - 1]! + w[i]!) / 2, h: (h[j - 1]! + h[j]!) / 2 });
          for (const [n, v] of middle.entries()) expect(Math.abs(v - corners.reduce((sum, c) => sum + c[n]! / 4, 0)), `number ${n} at ${form} ${w[i]}x${h[j]}`).toBeLessThan(0.02);
        }
    }
  });

  it("stands its words and buttons whole and apart, each a finger tall on a phone, and the last car whole in the window", () => {
    for (const form of FORMS)
      for (const saved of [false, true])
        for (const box of boxes(form)) {
          const l = titleLayout(box, form, saved);
          const where = `${at(form, box)}${saved ? ", with a run" : ""}`;
          const line: Rect = { x: l.line.x, y: l.line.y, w: 1, h: l.line.px * 1.2 };
          const boards = Object.fromEntries(l.boards.map((b) => [b.id, b.room]));
          expect(Object.keys(boards), where).toEqual([...(saved ? ["continue"] : []), "regular", "hard", "tutorial"]);
          apart({ ...boards, logo: l.logo, authority: l.authority, start: { x: l.start.x, y: l.start.y, w: 100, h: 44 }, small: { x: l.small.x, y: l.small.y, w: 100, h: l.small.h } }, box, where);
          expect(inside(line, box) && l.line.y >= l.logo.y + l.logo.h - 1, where).toBe(true);
          const last = l.boards.at(-1)!.car;
          expect(last.x + last.w, where).toBeLessThanOrEqual(box.w + 0.5);
          // The first of them is the largest, and the letters of each keep to its panel.
          expect(l.boards.every((b) => b.room.h <= l.boards[0]!.room.h), where).toBe(true);
          const words = { continue: "CONTINUE", regular: "REGULAR", hard: "HARD", tutorial: "TUTORIAL" } as const;
          for (const b of l.boards) expect(textW(words[b.id].length, b.px, "display"), `${b.id} at ${where}`).toBeLessThan((b.car.w * (MENU_CAR.panel[2] - MENU_CAR.panel[0])) / MENU_CAR.w);
          // The engine stands on the rail under them, whole.
          expect(l.pictures.engine.y, where).toBeGreaterThan(l.past.y);
          expect(l.pictures.engine.y + l.pictures.engine.h - l.rail, where).toBeLessThan(4);
          if (form === "phone") for (const [name, r] of Object.entries({ ...boards, railway: l.railway, authority: l.authority, small: { ...l.small, w: TAP } })) expect(least(r), `${name} at ${where}`).toBeGreaterThanOrEqual(TAP - 0.01);
          for (const px of [l.line.px, l.small.px, l.start.px, l.past.px, ...l.boards.flatMap((b) => [b.px, b.line, b.asks.word, b.asks.line])]) expect(px, where).toBeGreaterThanOrEqual(form === "phone" ? TEXT_LEAST : 11);
        }
  });

  it("writes nothing under 16 px where a desk's window is 1728 wide", () => {
    const box = { w: 1665, h: 900 };
    for (const saved of [false, true]) {
      const l = titleLayout(box, "desk", saved);
      for (const px of [l.line.px, l.small.px, l.start.px, l.past.px, ...l.boards.flatMap((b) => [b.px, b.line, b.asks.word, b.asks.line])]) expect((px * 1728) / box.w).toBeGreaterThanOrEqual(16);
    }
  });
});
