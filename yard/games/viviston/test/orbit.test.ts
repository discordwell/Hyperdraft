// The ways of the chart as they are drawn: on every chart, at the sizes the page has.

import { describe, expect, test } from "vitest";
import type { At, Laid } from "../client/orbit.ts";
import { ROOM, daysOn, fall, lay, toPage, toPlane } from "../client/orbit.ts";
import { placeOf } from "../client/place.ts";
import { book } from "../content/index.ts";
import { drawChart } from "../rules/chart.ts";
import { loose } from "../rules/dice.ts";

const DESK = { field: { x: 146, y: 150, w: 1318, h: 524 }, room: ROOM.desk, told: 12.5, off: 31 };
const SMALL = { field: { x: 146, y: 150, w: 1030, h: 400 }, room: ROOM.desk, told: 12.5, off: 31 };
const PHONE = { field: { x: 40, y: 84, w: 652, h: 272 }, room: ROOM.phone, told: 7.5, off: 18 };
const dist = (a: At, b: At): number => Math.hypot(a.x - b.x, a.y - b.y);

// On the last four, two ways would run too near each other if each fell as it liked.
const CHARTS = [...Array.from({ length: 21 }, (_, i) => i), 28, 121, 174, 187];
const drawn = [DESK, SMALL, PHONE].flatMap((page) => CHARTS.map((i) => {
  const act = 1 + (i % 3);
  const { stops } = drawChart(loose(i + 1), book, act);
  const { view } = placeOf(act, page.field);
  const spots = new Map(stops.map((s): [string, At] => [s.id, { x: page.field.x + s.x * page.field.w, y: page.field.y + s.y * page.field.h }]));
  const ways = lay(view, spots, stops.flatMap((s) => s.lanes.filter((l) => s.id < l.to).map((l) => ({ a: s.id, b: l.to, days: l.days }))), page.room);
  return { act, page, view, spots, ways, what: `chart ${i + 1}, ${page.field.w} wide` };
}));

describe("the ways of the chart", () => {
  test("the page and the plane of the orbits are one another's picture", () => {
    for (const act of [1, 2, 3]) for (const depth of [0, 0.0004]) {
      const view = { ...placeOf(act, DESK.field).view, depth };
      const back = toPage(view, toPlane(view, { x: 700, y: 400 }));
      expect(back.x).toBeCloseTo(700, 6);
      expect(back.y).toBeCloseTo(400, 6);
    }
  });

  test("each begins and ends at its stops and bends towards the planet", () => {
    for (const { view, spots, ways, what } of drawn) for (const w of ways) {
      const [a, b] = [spots.get(w.a) as At, spots.get(w.b) as At];
      const { points } = w.fall;
      expect([points[0], points.at(-1)]).toEqual([a, b]);
      const mid = points[Math.floor(points.length / 2)] as At;
      // Which side of the straight line it runs on, and which side the planet is on: never the same.
      const side = (p: At): number => ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)) / dist(a, b);
      if (Math.abs(side(mid)) > 0.5) expect(Math.sign(side(mid)), `${what}: ${w.a} to ${w.b}`).toBe(-Math.sign(side(view.focus)));
    }
  });

  test("each has a mark for every day, evenly in time: farther apart where she is nearer to the planet", () => {
    for (const { view, ways } of drawn) for (const w of ways) {
      const marks = daysOn(w).map((d) => d.p);
      expect(marks).toHaveLength(w.days);
      for (const m of marks) expect(Math.min(...[w.fall.points[0], w.fall.points.at(-1)].map((p) => dist(p as At, m)))).toBeGreaterThan(8);
      if (w.days < 3) continue;
      const [p, q, r] = marks as [At, At, At];
      const from = (x: At): number => { const at = toPlane(view, x); return Math.hypot(at.x, at.y); };
      const long = (x: At, y: At): number => dist(toPlane(view, x), toPlane(view, y));
      if (Math.abs(from(p) - from(r)) > 60) expect(from(p) < from(r)).toBe(long(p, q) > long(q, r));
    }
  });

  test("no two cross or run so near that one could be taken for the other, and none touches a stop it does not go to", () => {
    // Points a few pixels apart, so that two that cross are met.
    const fine = (w: Laid): At[] => w.fall.points.flatMap((p, i, all) => { const q = all[i + 1]; return q === undefined ? [p] : [0, 0.34, 0.67].map((t) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t })); });
    const near = (ways: readonly Laid[], spots: ReadonlyMap<string, At>, page: (typeof drawn)[number]["page"]): string[] => ways.flatMap((w, i) => [
      ...[...spots].flatMap(([id, at]) => (id === w.a || id === w.b || fine(w).every((p) => dist(p, at) > page.off) ? [] : [`${w.a}-${w.b} at ${id}`])),
      ...ways.slice(i + 1).flatMap((v) => {
        const shared = [w.a, w.b].filter((id) => id === v.a || id === v.b).map((id) => spots.get(id) as At);
        const free = (p: At): boolean => shared.every((s) => dist(p, s) > page.room.near);
        const others = fine(v).filter(free);
        return fine(w).filter(free).some((p) => others.some((q) => dist(p, q) < page.told)) ? [`${w.a}-${w.b} by ${v.a}-${v.b}`] : [];
      }),
    ]);
    for (const { page, spots, ways, what } of drawn) expect(near(ways, spots, page), what).toEqual([]);
  });

  test("a way straight up from the planet is as good as straight", () => {
    const view = { focus: { x: 0, y: 0 }, tilt: 1, roll: 0, depth: 0 };
    const up = fall(view, { x: 100, y: 0 }, { x: 300, y: 0 }, 0.15);
    for (const p of up.points) expect(Math.abs(p.y)).toBeLessThan(3);
    expect(up.at(0).p.x).toBeCloseTo(100, 3);
    expect(up.at(1).p.x).toBeCloseTo(300, 3);
  });
});
