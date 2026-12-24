// The title and the new-run page (front.ts, title.tsx): the numbers they stand by, on every box of both forms. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/front.test.tsx

import { describe, expect, it } from "vitest";
import { gridOf } from "../../../../packages/shell/node/early.ts";
import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { GRID, newRunLayout, titleLayout } from "../front.ts";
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

describe("the title and the new-run page, wherever they are drawn", () => {
  it("knows the boxes the build draws them at before the script", () => {
    for (const form of FORMS) expect(GRID[form]).toEqual(gridOf(form, true));
  });

  // What stands before the script is read between those boxes: a number that bends elsewhere would jump as the script comes.
  it("moves in a straight line between two of those boxes", () => {
    for (const form of FORMS) {
      const { w, h } = GRID[form];
      const read = (s: Size): readonly number[] => [titleLayout(s, form), newRunLayout(s, form, false), newRunLayout(s, form, true)].flatMap((l) => (JSON.stringify(l).match(/-?\d+(\.\d+)?(e-?\d+)?/g) ?? []).map(Number));
      for (let i = 1; i < w.length; i++)
        for (let j = 1; j < h.length; j++) {
          const corners = [[w[i - 1]!, h[j - 1]!], [w[i]!, h[j - 1]!], [w[i - 1]!, h[j]!], [w[i]!, h[j]!]].map(([a, b]) => read({ w: a!, h: b! }));
          const middle = read({ w: (w[i - 1]! + w[i]!) / 2, h: (h[j - 1]! + h[j]!) / 2 });
          for (const [n, v] of middle.entries()) expect(Math.abs(v - corners.reduce((sum, c) => sum + c[n]! / 4, 0)), `number ${n} at ${form} ${w[i]}x${h[j]}`).toBeLessThan(0.02);
        }
    }
  });

  it("stands the title's words and buttons whole and apart, each a finger tall on a phone", () => {
    for (const form of FORMS)
      for (const box of boxes(form)) {
        const l = titleLayout(box, form);
        const where = at(form, box);
        const line: Rect = { x: l.line.x, y: l.line.y, w: 1, h: l.line.px * 1.2 };
        const menu = { first: l.first, second: l.second, small: l.small };
        apart({ ...menu, logo: l.logo, authority: l.authority, start: { x: l.start.x, y: l.start.y, w: 100, h: 44 } }, box, where);
        expect(inside(line, box) && l.line.y >= l.logo.y + l.logo.h - 1, where).toBe(true);
        // The engine stands on the rail under them, whole.
        expect(l.pictures.engine.y, where).toBeGreaterThan(l.past.y);
        expect(l.pictures.engine.y + l.pictures.engine.h - l.rail, where).toBeLessThan(4);
        if (form === "phone") for (const [name, r] of Object.entries({ ...menu, railway: l.railway, authority: l.authority })) expect(least(r), `${name} at ${where}`).toBeGreaterThanOrEqual(TAP - 0.01);
        for (const px of [l.line.px, l.px.where, l.px.small, l.start.px, l.past.px]) expect(px, where).toBeGreaterThanOrEqual(form === "phone" ? TEXT_LEAST : 11);
      }
  });

  it("stands how hard, BACK and START whole and apart, whichever is picked", () => {
    for (const form of FORMS)
      for (const box of boxes(form))
        for (const hard of [false, true]) {
          const { back, regular, hard: h, start, px, rail } = newRunLayout(box, form, hard);
          const where = `${at(form, box)}, ${hard ? "Hard" : "Regular"}`;
          apart({ back, regular, hard: h, start }, box, where);
          expect(Math.min(back.y, regular.y, h.y, start.y), `on the ground, ${where}`).toBeGreaterThan(rail);
          if (form === "phone") for (const r of [back, regular, h, start]) expect(least(r), where).toBeGreaterThanOrEqual(TAP);
          // Regression (played by touch, 2026-12-22): the letters were larger than the room their buttons were given.
          for (const [r, word, size] of [[back, "BACK", px.back], [regular, "REGULAR", px.pick], [h, "HARD", px.pick], [start, "START", px.start]] as const) expect(r.w, `${word} at ${where}`).toBeGreaterThan(textW(word.length, size, "display"));
          expect(Math.min(px.line, px.says), where).toBeGreaterThanOrEqual(form === "phone" ? TEXT_LEAST : 13);
        }
  });

  it("writes nothing under 16 px where a desk's window is 1728 wide", () => {
    const box = { w: 1665, h: 900 };
    const drawn = 1728 / box.w;
    const [t, n] = [titleLayout(box, "desk"), newRunLayout(box, "desk", true)];
    for (const px of [t.line.px, t.px.where, t.px.small, t.start.px, t.past.px, n.px.line, n.px.says, n.px.back]) expect(px * drawn).toBeGreaterThanOrEqual(16);
  });
});
