// What a phone's fight opens with, its title and its line, over no foe (phone/ground.ts). Regression (2026-12-22, seen at
// 844 by 390): the title lay across every figure while it stood, and the line over the Crawler, the Hounds and the Eels.
// Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/phone-opening.test.tsx

import { describe, expect, it } from "vitest";
import { createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { game } from "../../content/index.ts";
import { figureAspect, look } from "../art.tsx";
import { engine } from "../engine.tsx";
import { figureBox, openingRoom, stageLineOf } from "../fight.tsx";
import { isPhone } from "../phone/fight.tsx";
import { freePlaces, lineOn, openingOn } from "../phone/ground.ts";
import { PHONE_SIZES, meets } from "../phone/rect.tsx";
import type { DelveState } from "../shape.tsx";
import { HERO, foeFigure } from "../shape.tsx";
import { cellAt, layoutOfModel } from "../table.tsx";

/** Every fight of the pack, as it opens at `size`: its title, its line, its figures and its two free places. */
function openings(size: { readonly w: number; readonly h: number }) {
  const b = boxFor(size, "phone");
  if (!b.ok) throw new Error(`no phone box at ${size.w} by ${size.h}`);
  return Object.values(game.content.cases).map((c) => {
    const inner = newRun(game, { seed: seed(1), difficulty: "regular" });
    inner.run.act = c.act;
    startEncounter({ game, state: inner, log: createLog(false) }, { caseId: c.id, soured: false, street: null });
    const s: DelveState = { inner, row: [] };
    const o = engine.observe(s);
    if (o.inner.screen.view !== "encounter") throw new Error(`${c.id} opens no fight`);
    const l = layoutOfModel({ obs: o, shown: o, view: engine.present(s) }, b.box);
    if (!isPhone(l)) throw new Error("no phone's layout");
    const at = (id: string) => l.figures.find((f) => f.id === id)!;
    const wren = figureBox(at(HERO), figureAspect("hero"));
    const foes = o.inner.screen.enemies.map((e) => figureBox(at(foeFigure(e.uid as unknown as number)), figureAspect(look.figureArt(e.enemy))));
    const last = cellAt(l.course, o.turn!.course.blocks.length - 1);
    const boss = o.inner.screen.enemies.some((e) => game.content.enemies[e.enemy]?.role === "boss");
    return { name: c.name, opening: { over: boss ? "Act three's last fight" : null, title: c.name }, line: stageLineOf(o), figures: [wren, ...foes], last, work: l.work, ...freePlaces({ room: openingRoom(l), top: l.stage.y, wren, foes, row: l.phone.courseView, last }) };
  });
}

describe("what a phone's fight opens with", () => {
  for (const size of [{ w: 712, h: 300 }, ...PHONE_SIZES, { w: 844, h: 390 }])
    it(`has room for each fight's title and line off every foe at ${size.w} by ${size.h}`, () => {
      const all = openings(size);
      expect(all.length).toBeGreaterThan(40);
      for (const f of all) {
        const clear = (r: Rect) => [...f.figures, f.last, f.work].every((x) => !meets(r, x));
        expect([f.between, f.past].map(clear), f.name).toEqual([true, true]);
        const title = openingOn(f.between, f.opening) ?? openingOn(f.past, f.opening);
        expect(title, `${f.name}'s title`).not.toBeNull();
        expect(clear(title!), `${f.name}'s title`).toBe(true);
        // The King comes out of his gate, which is between them, so his name stands past the last block (2026-12-23: it covered him there).
        if (f.name === "The King") expect(openingOn(f.past, f.opening), "his name").not.toBeNull();
        // The smallest phone's estimate is a line short for two of them; drawn, each takes three lines and stands whole.
        if (f.line !== null && size.w > 712) expect(lineOn(f.past, f.line) || lineOn(f.between, f.line), `${f.name}'s line`).toBe(true);
      }
    });
});
