// Where the ships lie that wait at the stops of a chart: on every chart, at the sizes the page has.

import { describe, expect, test } from "vitest";
import type { At } from "../client/orbit.ts";
import { ROOM, lay } from "../client/orbit.ts";
import { placeOf } from "../client/place.ts";
import type { Host, Moored } from "../client/ships.ts";
import { HULL, inkOf, moor } from "../client/ships.ts";
import { book } from "../content/index.ts";
import { drawChart } from "../rules/chart.ts";
import { loose } from "../rules/dice.ts";

const DESK = { field: { x: 146, y: 150, w: 1318, h: 524 }, room: ROOM.desk, scale: 1, page: { x0: 8, x1: 1720, y0: 72, y1: 716 } };
const PHONE = { field: { x: 40, y: 84, w: 652, h: 272 }, room: ROOM.phone, scale: 0.6, page: { x0: 8, x1: 836, y0: 50, y1: 384 } };
const WIDE = [0, 78, 64, 54, 46, 46, 46];

const charts = [DESK, PHONE].flatMap((of) => Array.from({ length: 45 }, (_, i) => {
  const act = 1 + (i % 3);
  const { stops } = drawChart(loose(i + 1), book, act);
  const spots = new Map(stops.map((s): [string, At] => [s.id, { x: of.field.x + s.x * of.field.w, y: of.field.y + s.y * of.field.h }]));
  const ways = lay(placeOf(act, of.field).view, spots, stops.flatMap((s) => s.lanes.filter((l) => s.id < l.to).map((l) => ({ a: s.id, b: l.to, days: l.days }))), of.room);
  const badges = stops.map((s) => ({ id: s.id, at: spots.get(s.id) as At, edge: (s.kind === "boss" ? 39 : s.kind === "hard" ? 35 : 26) * (of.scale < 1 ? 0.64 : 1) }));
  const hosts = stops.flatMap((s, k): Host[] => {
    const n = s.kind === "boss" ? 1 : (book.groups[s.group ?? ""]?.foes.length ?? 0);
    return n === 0 ? [] : [{ ...(badges[k] as (typeof badges)[number]), n, wide: (s.kind === "boss" ? 150 : s.kind === "hard" ? Math.min(112, 260 / n) : (WIDE[n] as number)) * (of.scale < 1 ? 0.56 : 1) }];
  });
  return { of, ways, badges, hosts, lying: moor(hosts, { stops: badges, ways, page: of.page, not: [], scale: of.scale }), what: `chart ${i + 1}, ${of.field.w} wide` };
}));

/** The ships of a chart, each as the box its painting fills. */
const boxes = (lying: ReadonlyMap<string, Moored>) => [...lying].flatMap(([id, { wide, at }]) => at.map((c) => ({ id, x0: c.x - (wide * HULL.w) / 2, x1: c.x + (wide * HULL.w) / 2, y0: c.y - (wide * HULL.h) / 2, y1: c.y + (wide * HULL.h) / 2 })));
const off = (b: ReturnType<typeof boxes>[number], p: At): number => Math.hypot(Math.max(b.x0 - p.x, 0, p.x - b.x1), Math.max(b.y0 - p.y, 0, p.y - b.y1));

describe("the ships at the stops of a chart", () => {
  test("every one is drawn, and none lies on a way or on the stroke of a day", () => {
    for (const { hosts, lying, ways, of, what } of charts) {
      expect(boxes(lying), what).toHaveLength(hosts.reduce((sum, h) => sum + h.n, 0));
      const ink = inkOf(ways, of.scale);
      expect(boxes(lying).filter((b) => ink.some((p) => off(b, p) < 3 * of.scale)).map((b) => b.id), what).toEqual([]);
    }
  });

  test("none covers a stop, another ship or the edge of the page", () => {
    for (const { badges, lying, of, what } of charts) {
      const all = boxes(lying);
      expect(all.filter((b) => badges.some((s) => off(b, s.at) < s.edge)).map((b) => b.id), what).toEqual([]);
      expect(all.filter((b, i) => all.some((o, k) => k > i && b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0)).map((b) => b.id), what).toEqual([]);
      expect(all.filter((b) => b.x0 < of.page.x0 || b.x1 > of.page.x1 || b.y0 < of.page.y0 || b.y1 > of.page.y1).map((b) => b.id), what).toEqual([]);
    }
  });

  test("a ship lies nearer to its own stop than to any other", () => {
    for (const { badges, lying, what } of charts) for (const b of boxes(lying)) {
      const near = badges.reduce((best, s) => (off(b, s.at) - s.edge < off(b, best.at) - best.edge ? s : best));
      expect(near.id, what).toBe(b.id);
    }
  });
});
