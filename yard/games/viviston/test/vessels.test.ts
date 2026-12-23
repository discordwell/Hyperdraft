// The ways of the chart drawn as vessels: on every chart, at the sizes the page has, each still goes where it goes.

import { expect, test } from "vitest";
import type { At } from "../client/orbit.ts";
import { ROOM, daysOn } from "../client/orbit.ts";
import { grow } from "../client/vessels.ts";
import { book } from "../content/index.ts";
import { drawChart } from "../rules/chart.ts";
import { loose } from "../rules/dice.ts";

const dist = (a: At, b: At): number => Math.hypot(a.x - b.x, a.y - b.y);
const PAGES = [{ x: 146, y: 150, w: 1318, h: 524, room: ROOM.desk, told: 12.5, off: 31 }, { x: 146, y: 150, w: 1030, h: 400, room: ROOM.desk, told: 12.5, off: 31 }, { x: 40, y: 84, w: 652, h: 272, room: ROOM.phone, told: 7.5, off: 18 }];

test("each way ends at its stops with a mark for every day, and none runs so near another, or a stop it does not go to, that it could be taken for it", () => {
  for (const page of PAGES) for (let i = 0; i < 90; i++) {
    const { stops } = drawChart(loose(i + 1), book, 1 + (i % 3));
    const spots = new Map(stops.map((s): [string, At] => [s.id, { x: page.x + s.x * page.w, y: page.y + s.y * page.h }]));
    const asked = stops.flatMap((s) => s.lanes.filter((l) => s.id < l.to).map((l) => ({ a: s.id, b: l.to, days: l.days })));
    const ways = grow(spots, asked, page.room);
    expect(ways.map(({ a, b, days }) => ({ a, b, days }))).toEqual(asked);
    const wrong = ways.flatMap((w, k) => {
      const { points } = w.fall;
      const ends = dist(points[0] as At, spots.get(w.a) as At) + dist(points.at(-1) as At, spots.get(w.b) as At) < 0.01 && daysOn(w).length === w.days;
      return [
        ...(ends ? [] : [`${w.a}-${w.b} ends elsewhere`]),
        ...[...spots].filter(([id, at]) => id !== w.a && id !== w.b && points.some((p) => dist(p, at) < page.off)).map(([id]) => `${w.a}-${w.b} at ${id}`),
        ...ways.slice(k + 1).filter((v) => {
          const shared = [w.a, w.b].filter((id) => id === v.a || id === v.b).map((id) => spots.get(id) as At);
          const free = (p: At): boolean => shared.every((s) => dist(p, s) > page.room.near);
          const others = v.fall.points.filter(free);
          return points.filter(free).some((p) => others.some((q) => dist(p, q) < page.told));
        }).map((v) => `${w.a}-${w.b} by ${v.a}-${v.b}`),
      ];
    });
    expect(wrong, `chart ${i + 1}, ${page.w} wide`).toEqual([]);
  }
});
