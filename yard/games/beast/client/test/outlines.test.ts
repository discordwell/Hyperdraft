// The dark outlines of the 3D cast (skin/outlines.ts) against the figures themselves: every thing the game fights has one, it
// is the figure as it stands today, and no two that meet in a room could be taken for each other. After a figure has changed
// or a new one has come, this file writes them all anew (the command is at the head of skin/outlines.ts).

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { roomOf } from "../../mechanics/cage/data.ts";
import { art, figureScale, look } from "../art.tsx";
import { makeCast } from "../skin/cast.ts";
import { pictureOr } from "../skin/outline.ts";
import { OUTLINES } from "../skin/outlines.ts";
import { wearBodies } from "./body-files.ts";
import { FINE, alike, covered, maskOf, outlineOf } from "./outline-of.ts";

/** The Extra Dog on its feet is a figure of its own (table.tsx `gotUp`). */
const KEYS = [...new Set(["hero", ...Object.keys(game.content.enemies), "beast_a3_extra_dog_up"].map((id) => (id === "hero" ? id : look.figureArt(id))))].sort();
/** Those the kept file has: the first test below names the others. */
const HAVE = KEYS.filter((key) => OUTLINES[key] !== undefined);
const WRITES = process.env["OUTLINES"] === "write";
const COMMAND = "OUTLINES=write node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/outlines.test.ts";

// Whoever stands in a body out of a file is measured by that, not by the man drawn in code under it, whom nobody sees.
beforeAll(wearBodies);

it.runIf(WRITES)("writes the outline of every figure", () => {
  const lines = KEYS.map((key) => { const [frame, box, path] = outlineOf(makeCast(key)); return `  "${key}": [[${frame.join(", ")}], [${box.join(", ")}], "${path}"],\n`; });
  writeFileSync(join(import.meta.dirname, "../skin/outlines.ts"), `// Never by hand. After a figure has changed or a new one has come, from yard/: ${COMMAND}
//
// The dark outline of every figure of the 3D cast, as the stage stands it, at rest: what stands in its place until its
// picture is there, and on a page that draws no 3D (outline.ts).

/**
 * In points, 320 to the figure's height, from the middle between its feet, down being more: the square its still is taken in
 * (its corner, its side); the box round the outline (left, top, right, bottom); the outline as an SVG path.
 */
export type Outline = readonly [frame: readonly [left: number, top: number, side: number], box: readonly [left: number, top: number, right: number, bottom: number], path: string];

export const OUTLINES: Readonly<Record<string, Outline>> = {
${lines.join("")}};
`);
});

describe.skipIf(WRITES)("the outlines", () => {
  it("are there for him and for every thing the game fights", () => {
    expect(KEYS.filter((key) => !HAVE.includes(key)), `these figures have no outline: in yard/, ${COMMAND}`).toEqual([]);
  });

  it("are of nothing the game has no more", () => {
    expect(Object.keys(OUTLINES).filter((key) => !KEYS.includes(key)), `in yard/, ${COMMAND}`).toEqual([]);
  });

  it("are the figures as they stand today, in the square a still fills", () => {
    const off = HAVE.flatMap((key) => {
      const figure = makeCast(key), kept = OUTLINES[key]!, today = outlineOf(figure);
      // Against the outline that would be written now: one drawn in thin lines (the Quiet Thing) loses a twentieth of itself as its corners are left out, though nothing of it has changed.
      const same = alike(covered(today), covered(kept)), traced = alike(maskOf(figure), covered(today), 1 / FINE), moved = Math.max(...today[0].map((x, i) => Math.abs(x - kept[0][i]!)));
      return same < 0.95 || traced < 0.9 || moved > 4 ? [`${key} ${same.toFixed(3)} ${traced.toFixed(3)} ${moved}`] : [];
    });
    expect(off, `these figures have changed: in yard/, ${COMMAND}`).toEqual([]);
  });

  // Regression (filmed on a slow line, 2026-12-24): the boss's paper on the plan stood empty for eight seconds, and a thing's
  // place in the Site's book and on the last page with it. "A figure that comes takes its place at once."
  it("stand in a figure's place on a page until its picture is there, in the square that fills", () => {
    for (const key of HAVE) {
      const [[x, y, side]] = OUTLINES[key]!, page = decodeURIComponent(pictureOr("waiting", key));
      expect(page, key).toContain(`viewBox="${x} ${y} ${side} ${side}"`);
      expect(page, key).toMatch(/<path d="M[^"]{40}/);
      expect(pictureOr("none", key), key).toBe(pictureOr("waiting", key));
      expect(pictureOr({ url: "blob:it" }, key)).toBe("blob:it");
    }
  });

  // As asked for (2026-12-24): a figure whose outline is not made yet breaks no page.
  it("one plain shape stands for a figure that has none, on a page and on the flat stage", () => {
    const [a, b] = ["enemy/beast_new", "enemy/beast_newer"].map((key) => [pictureOr("waiting", key), art.standIn(key)({ w: 90, h: 90 })]);
    expect(a).toEqual(b);
    for (const drawn of a!) expect(decodeURIComponent(drawn)).toMatch(/<path d="M[^"]{40}/);
  });

  // As asked for (2026-12-24): "every outline is told apart from every other of the same room at the size of the stage".
  it("of two that meet in a room are never one shape at the size they stand there", () => {
    const masks = new Map(HAVE.map((key) => [key, covered(OUTLINES[key]!)]));
    const pairs = new Set<string>();
    for (const id of Object.keys(game.content.cases)) {
      const there = [...new Set(["hero", ...roomOf(game, game.content.cases[id as CaseId]!).map(look.figureArt)])].filter((key) => masks.has(key)).sort();
      there.forEach((a, i) => there.slice(i + 1).forEach((b) => pairs.add(`${a} ${b}`)));
    }
    const like = [...pairs].map((pair) => { const [a, b] = pair.split(" ") as [string, string]; return { pair, k: alike(masks.get(a)!, masks.get(b)!, figureScale(b) / figureScale(a)) }; });
    // Two people standing come nearest, Dr. Gears and a Forget-Me-Not, 0.81 of one shape: a bare head beside a pack at the shoulder.
    expect(like.filter((x) => x.k > 0.82)).toEqual([]);
  });
});
