// A foe's health stands under the picture, whatever is written on the plates: the last of three had its fourth sign in a second
// row, which lifted the plate, and its number lay on the picture's frame (2026-12-23).

import { describe, expect, it } from "vitest";
import { createLog, newRun, observe, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { PlateModel } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { miniatureOn } from "../book/Leaf.tsx";
import client from "../index.tsx";
import { rowsOf, signWide } from "../plates.ts";
import { rackPlaces } from "../stage/Rack.tsx";
import { HERO, encounterOf, enemyPlate, layoutOf, withSigns } from "../table.tsx";

const fight = (caseId: string) => {
  const state = newRun(game, { seed: seed(1), difficulty: "regular" });
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId as never, soured: false, street: null });
  return encounterOf(observe(game, state))!;
};
const crowds = Object.keys(game.content.cases as object).map((id) => ({ id, enc: fight(id) })).filter(({ enc }) => enc.enemies.length >= 3);
const signs = (n: number): PlateModel["statuses"] => Array.from({ length: n }, (_, i) => ({ glyph: `s${i}`, n: i % 3 === 1 ? 12 : 4, title: "", tip: "", ...(i % 4 === 3 ? { shown: "none" as const } : {}) }));
/** The health's line, and how far down so many rows of signs under it reach (book/sheet.ts). */
const LINE_H = 27, footOf = (rows: number): number => (rows === 1 ? 59 : 28 + 26 * rows);

it("a sign is counted as wide as it is drawn, or a hair wider (measured on the page: a 4 with its picture is 46.6 px)", () => {
  expect(signWide({ glyph: "s", n: 4, title: "", tip: "" })).toBeGreaterThanOrEqual(46.6);
});

describe.each([[1366, 768], [1440, 810], [1728, 934]])("at %i px", (w, h) => {
  const at = boxFor({ w, h }, "desk", client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  it.each([4, 5, 6, 7, 8])("each of three foes and more has %i signs", (n) => {
    expect(crowds.length).toBeGreaterThan(5);
    for (const { id, enc } of crowds) {
      const bare = layoutOf(at.box, enc, enc.enemies), l = withSigns(bare, new Map([[HERO, { ...enemyPlate(enc.enemies[0]!, null, false), statuses: signs(4) }], ...enc.enemies.map((e) => [`e${e.uid}`, { ...enemyPlate(e, null, false), statuses: signs(n) }] as const)]));
      const frame = miniatureOn(l.stage, l.floor - l.stage.y), row = l.figures.filter((f) => f.face === undefined).sort((a, b) => a.plate.x - b.plate.x);
      for (const [i, { plate }] of row.entries()) {
        expect(plate.y, `${id}: the health is under the picture`).toBeGreaterThanOrEqual(frame.y + frame.h);
        const rows = rowsOf(signs(i === 0 ? 4 : n).map(signWide), plate.w, l.signs!.apart);
        expect(rows).toBeLessThanOrEqual(l.signs!.rows);
        if (rows < 3) expect(plate.y + footOf(rows), `${id}: the hand is under the signs`).toBeLessThanOrEqual(l.hand.y + 1);
        const next = row[i + 1]?.plate;
        if (next !== undefined) expect(plate.x + plate.w, `${id}: beside the next`).toBeLessThan(next.x);
        else expect(plate.x + plate.w, `${id}: before the jars`).toBeLessThan(rackPlaces(l.rack)[0]!.x + rackPlaces(l.rack)[0]!.w / 2);
      }
      // One inside a suit of armour has his beside it, in the picture: on no other's.
      for (const f of l.figures.filter((x) => x.face !== undefined)) for (const { plate } of row) expect(f.plate.y + LINE_H).toBeLessThan(plate.y);
      expect(l.hand.y + l.hand.h).toBe(bare.hand.y + bare.hand.h);
      expect(l.figures.map((f) => f.feet)).toEqual(bare.figures.map((f) => f.feet));
    }
  });
});
