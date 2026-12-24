// The brush that paints the strikes (client/skin/pen.ts). Regression (2026-12-22): it was built at the first blow of a
// fight, in the middle of the turn, and the page stood still until it was.

import { expect, it } from "vitest";
import type * as THREE from "three";
import { game } from "../../content/index.ts";
import { blowOf } from "../skin/blows.ts";
import { ENTRANCES, ENTRANCE_MS, entranceOf } from "../skin/entrances.ts";
import { makePen } from "../skin/pen.ts";
import { OWNS } from "../skin/rares.ts";
import type { Spot, Weather } from "../skin/show.ts";
import type { Cut, Gift, Look } from "../skin/strikes.ts";
import { GIFT_MS, fallen, foeLooks, gifts, guarded, strikeOf, wardOf } from "../skin/strikes.ts";

it("is drawn with nothing on it as the scene opens, and not again until something is painted", () => {
  const pen = makePen(), [marks, bands] = pen.root.children as THREE.Mesh[];
  const frame = (paint: () => void = () => {}) => { pen.start(0); paint(); pen.end(); return [marks!.visible, bands!.visible]; };
  expect(frame()).toEqual([true, true]);
  // What is drawn then has no size: nobody sees it.
  expect(Array.from(marks!.geometry.getAttribute("size").array.slice(0, 3))).toEqual([0, 0, 0]);
  expect(Array.from(bands!.geometry.getAttribute("position").array.slice(0, 9)).every((x) => x === 0)).toBe(true);
  for (let i = 0; i < 6; i++) frame();
  expect(frame()).toEqual([false, false]);
  expect(frame(() => pen.put("star", 0, 0, 1, 1, 0, [1, 1, 1], 1))).toEqual([true, false]);
  expect(frame()).toEqual([false, false]);
});

it("never draws an old mark again where a blow came in the first frames", () => {
  const pen = makePen(), [marks] = pen.root.children as THREE.Mesh[];
  pen.start(0); pen.put("star", 0, 0, 1, 1, 0, [1, 1, 1], 1); pen.end();
  pen.start(0); pen.end();
  expect(marks!.visible).toBe(false);
});

// Regression (2026-12-22): the Sea Wall's splashes come one after another, and one still to come was given a time before
// its start: a root of less than nothing, and the page's bands had no size for those frames.
it("is given a place, a size and a strength for every mark, at every moment of every blow", () => {
  const broken = new Set<string>();
  let doing = "", painted = 0;
  const check = (...all: readonly number[]) => { painted++; if (!all.every(Number.isFinite)) broken.add(doing); };
  const pen: Cut["pen"] = {
    ...makePen(),
    put: (_shape, x, y, w, h, turn, _paint, alpha, add = 1, u = 0, z = 3) => check(x, y, w, h, turn, alpha, add, u, z),
    sheet: (foot, lip, _paint, alpha) => { for (const [x, y] of [...foot, ...lip]) check(x, y); for (let i = 0; i < foot.length; i++) check(alpha(i / (foot.length - 1))); },
    band: (path, wide, _paint, alpha) => path.forEach(([x, y], i) => check(x, y, wide(i / (path.length - 1)), alpha(i / (path.length - 1)))),
  };
  const at = (id: string, x: number): Spot => ({ id, art: id, x, y: 0.2, size: 1.8, foe: id !== "hero" }), pip = at("hero", -2.6), foe = at("e1", 2), other = at("e2", 3.4);
  const draw = (name: string, way: "to" | "from", marks: Cut["marks"], paint: (c: Cut, ms: number) => void, ms: number) => {
    for (let t = 0; t <= ms; t += 15) for (const k of [0, 2]) {
      doing = `${name} at ${t} ms`;
      const sky: Weather = { knock: 0, dawn: 0, calm: 0, dark: 0, blood: 0, glows: [], rings: [] };
      const spots = { time: 3.1, ground: -0.75, half: 4.6, lamp: { x: -2, y: 0 }, beacon: [3.6, 1.4] as const, list: [pip, foe, other] };
      paint({ pen, sky, spots, pip, to: way === "to" ? foe : pip, from: way === "to" ? [-2, 0] : [2, 0.2], last: k > 0 ? other : null, power: 0.6, k, amount: 7, marks, act: 1 + k }, t);
      for (const r of sky.rings) check(r.x, r.r, r.power);
      for (const g of sky.glows) check(g.x, g.y, g.reach, g.power);
    }
  };
  const look = (name: string, way: "to" | "from", marks: Cut["marks"], l: Look) => {
    draw(`${name}, coming`, way, marks, (c, ms) => l.come?.(c, ms / 300), 300);
    draw(`${name}, landing`, way, marks, l.land, l.lasts ?? 520);
  };
  const give = (name: string, marks: Cut["marks"], g: Gift) => draw(name, "from", marks, g, GIFT_MS);
  for (const id of Object.keys(game.content.cards)) {
    const b = blowOf(id), own = OWNS[id];
    look(id, "to", b.marks, own?.strike ?? strikeOf(b));
    if (own?.again !== undefined) look(`${id} again`, "to", b.marks, own.again);
    give(`${id}'s gift`, b.marks, own?.gift ?? gifts(b));
    give(`${id}'s Block`, b.marks, wardOf(b.plan));
  }
  for (const [move, l] of Object.entries(foeLooks)) look(move, "from", new Set(), l);
  for (const id of ENTRANCES) draw(`${id} coming up`, "to", new Set(), entranceOf(id)!, ENTRANCE_MS);
  look("what comes down a turn later", "to", new Set(), fallen);
  draw("a blow stopped", "to", new Set(), guarded, 360);
  expect([...broken]).toEqual([]);
  expect(painted).toBeGreaterThan(10_000);
});
