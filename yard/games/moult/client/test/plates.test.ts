// What is on a foe stands under that foe, in the picture, each thing by its sign and its number and nothing left out: it lay far under
// the beast, half behind the cards' titles, and then in words, some of which had no room (2026-12-23). In every room, as the fight goes on.

import { describe, expect, it } from "vitest";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { miniatureOn } from "../book/Leaf.tsx";
import { measure } from "../hand/measure.ts";
import type { Tried } from "../engine.tsx";
import client from "../index.tsx";
import { DESK, PHONE, signsIn } from "../plates.ts";
import type { Told } from "../table.tsx";
import { HERO, encounterOf, enemyId, enemyPlate, heroPlate, layoutOf, numberOf, signsOn, withSigns } from "../table.tsx";
import { fights } from "./fights.ts";

const rooms = fights(1);

describe.each([["desk", 1366, 768], ["desk", 1440, 810], ["desk", 1728, 934], ["phone", 740, 360], ["phone", 844, 390]] as const)("on a %s of %i px", (form, w, h) => {
  const at = boxFor({ w, h }, form, client.fillsWindow), phone = form === "phone", by = phone ? PHONE : DESK;
  if (!at.ok) throw new Error("no box");
  it.each(rooms.map((r) => [r.id, r] as const))("%s", (_, { seen }) => {
    for (const o of seen) {
      const enc = encounterOf(o)!, bare = layoutOf(at.box, enc, enc.enemies), told = new Map<FigureId, Told>([[HERO, { plate: heroPlate(o, enc, null, o.run.hp), name: "Dame Gunnora Tull" }], ...enc.enemies.map((e) => [enemyId(e.uid), { plate: enemyPlate(e, null, false, (o as Tried).counts, enc), name: e.name, foe: true }] as const)]);
      const l = withSigns(bare, told, measure, phone), pic = miniatureOn(l.stage, l.floor - l.stage.y);
      // The figures and the hand stand where they do whatever is on them.
      expect(l.figures.map((f) => [f.feet, f.height])).toEqual(bare.figures.map((f) => [f.feet, f.height]));
      expect(l.hand).toEqual(bare.hand);
      expect(l.hand.y - (phone ? 5 : 0), "the hand begins under the frame").toBeGreaterThanOrEqual(pic.y + pic.h);
      const row = l.figures.filter((f) => f.face === undefined && !(phone && f.id === HERO)).sort((a, b) => a.plate.x - b.plate.x);
      for (const [i, f] of row.entries()) {
        const { plate: p, name } = told.get(f.id)!, r = f.plate, is = l.written!.get(f.id)!, numbers = signsOn(p).map(numberOf);
        const wide = numbers.reduce((n, x) => n + is.sign + (x === "" ? 0 : by.to + measure(x, by.number, "pen")), is.apart * (numbers.length - 1));
        expect(r.y, `${name}: under its feet`).toBeGreaterThanOrEqual(l.floor);
        expect(r.y + r.h, `${name}: in the picture`).toBeLessThanOrEqual(pic.y + pic.h - (phone ? 9 : 24));
        expect(r.x).toBeGreaterThanOrEqual(pic.x + (phone ? 9 : 24));
        expect(r.x + r.w).toBeLessThanOrEqual(pic.x + pic.w - (phone ? 9 : 24));
        expect(wide, `${name}: all its signs on its own line`).toBeLessThanOrEqual(r.w + 1);
        expect(is.sign, `${name}: large enough to be told apart`).toBeGreaterThanOrEqual(phone ? 24 : 26);
        expect(r.w, `${name}: its health and a bar`).toBeGreaterThan(measure(`${p.hp}`, by.health, "pen") + measure(`/${p.maxHp}`, by.most, "pen") + (row.length > 4 ? 6 : by.bar));
        const lone = measure(name, by.name, "pen") + by.sets[0]!.apart + measure(`${p.hp}`, by.health, "pen") + measure(`/${p.maxHp}`, by.most, "pen") + by.bar;
        // Three grubs had no room for their names, and the Sexton before them had none either on a line three times as long as it (2026-12-23).
        if (f.id !== HERO) expect(is.named, `${name}: its name on a line of ${r.w} that needs ${lone}`).toBe(r.w >= Math.floor(lone));
        const next = row[i + 1];
        if (next !== undefined) {
          expect(r.x + r.w, `${name}: apart from ${told.get(next.id)!.name}`).toBeLessThan(next.plate.x);
          expect(r.x + r.w, `${name}: not under ${told.get(next.id)!.name}`).toBeLessThan(next.feet.x + next.behind);
        }
      }
    }
  });
});

// On a phone her own line is in her margin, as wide as that is, and what is on her goes on to a second row rather than out of it.
it.each([0, 1, 3, 4, 6])("has room for %i things on her", (n) => {
  const signs = Array.from({ length: n }, (_, i) => ({ key: `${i}`, number: i % 2 === 0 ? 18 : 0 })), at = signsIn(signs, 120, PHONE);
  expect(at.sign).toBeGreaterThanOrEqual(24);
  expect(at.rows).toBe(n === 0 ? 0 : n < 4 ? 1 : 2);
});
