// The map read at a glance: a stranger who knows the genre saw "some 45 stops, thin crossing roads", and another had to look
// for what a relic in the margin says, laid far from it over the map (2026-12-23).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { Chart } from "../pages/map.tsx";
import type { Point } from "../pages/spots.ts";
import { reach, through, waysOf } from "../pages/routes.ts";
import { besideLit, roomOfWords, spotsOf } from "../pages/spots.ts";
import { at, curve } from "../pages/tree.tsx";

const ROOM = { w: 1518, h: 934, u: 1, phone: false };
const mapOf = (n: number) => observe(game, newRun(game, { seed: seed(n), difficulty: "hard" })).run.map!;

it("no road is drawn over a stop it does not lead to, nor across another", () => {
  for (let n = 1; n <= 60; n++) {
    const map = mapOf(n), spots = spotsOf(map, ROOM), last = map.stops.at(-1)!.id, order = (row: number): readonly string[] => map.stops.filter((s) => s.row === row).sort((a, b) => a.col - b.col).map((s) => s.id);
    for (const [a, b] of map.paths.filter((p) => p[1] !== last)) {
      const road: readonly Point[] = Array.from({ length: 25 }, (_, i) => at(curve(spots.get(a)!, spots.get(b)!, false), i / 24));
      for (const s of map.stops) if (s.id !== a && s.id !== b) expect(Math.min(...road.map((p) => Math.hypot(p.x - spots.get(s.id)!.x, p.y - spots.get(s.id)!.y))), `seed ${n}: ${a} to ${b} by ${s.id}`).toBeGreaterThan(19);
    }
    // The tracks do not cross as they are made, so they do not where each row keeps its order.
    for (let row = 0; row < map.rows; row++) order(row).reduce((x, id) => { expect(spots.get(id)!.x, `seed ${n}: ${id}`).toBeGreaterThan(x + 60); return spots.get(id)!.x; }, -Infinity);
  }
});

/** The boss at the end is always one that is painted: the outline of another is drawn on a canvas, and there is none here. */
const chart = (of: ReturnType<typeof mapOf>, relics: readonly string[]): string => {
  const map = { ...of, stops: of.stops.map((s) => (s.name === undefined ? s : { ...s, name: "The Stag" })) };
  const store = new Store({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Chart, { map, act: 1, difficulty: "hard", relics: relics as never, open: {}, room: ROOM })));
};
it("at rest nothing beside the map keeps the words of a relic away from it", () => {
  const page = chart(mapOf(1), []);
  expect(page).toContain('data-kind="chest"');
  expect(page).not.toContain("data-tip-clear");
});
// In Climbing Irons all the stops of the next row were lit alike, and none said that it costs 5 health (a stranger, 2026-12-23).
// Then the mark never showed: the core lists the ways the irons open among the roads.
it("a stop that only a climb leads to says what that costs, and no other does", () => {
  for (let n = 1; n <= 10; n++) {
    const fresh = newRun(game, { seed: seed(n), difficulty: "hard" }), page = fresh.run.map!, from = page.stops.find((s) => s.row === 0 && s.kind === "fight")!;
    const dear = (relics: readonly string[]): readonly string[] => {
      const map = observe(game, { ...fresh, run: { ...fresh.run, relics: relics as never, map: { ...page, at: from.id, taken: [from.id] } } }).run.map!;
      expect(map.next.length, `seed ${n}`).toBe(relics.length > 0 ? page.stops.filter((s) => s.row === 1).length : from.to.length);
      return chart(map, relics).split('data-stop="').slice(1).flatMap((x) => (x.includes("m-climb") ? [x.slice(0, x.indexOf('"'))] : [])).sort();
    };
    expect(dear(["irons"]), `seed ${n}`).toEqual(page.stops.filter((s) => s.row === 1 && !from.to.includes(s.id)).map((s) => s.id).sort());
    expect(dear([]), `seed ${n}`).toEqual([]);
  }
});

it("the words of a stop hide none of the way it lights, where a side of that has room for them", () => {
  const leaf = { x: 300, y: 10, w: 1220, h: 910 }, words = roomOfWords("shop", 0);
  let stood = 0;
  for (let n = 1; n <= 20; n++) {
    const map = mapOf(n), spots = spotsOf(map, ROOM), ways = waysOf(map), ahead = reach(ways.on, map.stops.filter((s) => s.row === 0).map((s) => s.id));
    for (const stop of map.stops.slice(0, -1)) {
      const lit = through(ways, [stop.id], ahead), p = spots.get(stop.id)!;
      const beside = besideLit(p, map.paths.filter(([a, b]) => lit.has(a) && lit.has(b)).map(([a, b]) => ({ from: spots.get(a)!, to: spots.get(b)! })), words, leaf, 27);
      if (beside === null) continue;
      stood++;
      const right = beside.x + beside.w + words.w <= leaf.x + leaf.w, x = right ? beside.x + beside.w : beside.x - words.w;
      expect(x, `seed ${n}: ${stop.id}`).toBeGreaterThanOrEqual(leaf.x);
      for (const id of lit) {
        const q = spots.get(id)!, hidden = q.x > x - 18 && q.x < x + words.w + 18 && Math.abs(q.y - p.y) < words.h / 2;
        expect(hidden, `seed ${n}: the words of ${stop.id} over ${id}`).toBe(false);
      }
    }
  }
  expect(stood).toBeGreaterThan(300);
});
