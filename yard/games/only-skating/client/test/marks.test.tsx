// The marks she plans her way with on the act's map, and the small signs at the stops' feet (grid.tsx). From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/marks.test.tsx

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import type { ZineMapProps } from "../grid.tsx";
import { ZineMap, layerOf, leadsOn, stopWords } from "../grid.tsx";
import client from "../index.tsx";
import type { Model, Shape } from "../shape.tsx";
import { COSTS, MAP } from "../skin/palette.ts";

type Facts = ZineMapProps["map"];
const save = client.frames.scripted().find((x) => x.id === "run")!.save as GameState;
const map = layerOf({ obs: client.engine.observe(save), shown: null, legal: [] } as unknown as Model).map!;
const to = (m: Facts, id: string): readonly string[] => m.paths.flatMap(([a, b]) => (a === id ? [b] : []));
/** The same act once she has gone on to `id`. */
const goneTo = (m: Facts, id: string): Facts => ({ ...m, at: id, next: to(m, id), stops: m.stops.map((s) => (s.id === id ? { ...s, been: "taken" as const } : to(m, m.at!).includes(s.id) ? { ...s, been: "passed" as const } : s)) });
/** Two she may go to now, and a stop only the first of them leads on to. */
const [one, other, far] = (() => {
  const next = to(map, map.at!), on = (id: string): ReadonlySet<string> => leadsOn(map, id)?.stops ?? new Set();
  for (const a of next) for (const b of next) for (const x of on(a)) if (a !== b && !on(b).has(x)) return [a, b, x] as const;
  throw new Error("every stop of this act is on every way");
})();

async function page(m: Facts) {
  const b = boxFor({ w: 1728, h: 934 });
  if (!b.ok) throw new Error("no desk box");
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.loadFixture(save as Shape["state"]);
  store.settleNow();
  const drawn = (now: Facts) => createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(ZineMap, { map: now, open: {}, w: 1728, h: 812, act: 1 })));
  const on = await mounted(drawn(m));
  return { on, now: (next: Facts) => on.after(() => on.draw(drawn(next))), marks: () => on.of("svg").filter((x) => x["data-planned"] !== undefined).length, roads: () => on.of("line").filter((x) => x["data-course"] !== undefined).length };
}

describe("a mark on the map", () => {
  it("is on a stop she can still come to, goes with the last way there, and is back with an Undo", async () => {
    const { on, marks, now } = await page(map);
    await on.point("data-control", `plot-${far}`);
    await on.click();
    expect(marks()).toBe(1);
    await now(goneTo(map, one));
    expect(marks()).toBe(1);
    await now(goneTo(map, other));
    expect(marks()).toBe(0);
    await now(map);
    expect(marks()).toBe(1);
  });
  it("is put on no stop that no road leads to any more, and no way is drawn there", async () => {
    const at = goneTo(map, other), { on, marks, roads } = await page(at), can = leadsOn(at, other)!.stops;
    const plots = on.of("button").flatMap((x) => (x["data-control"]?.startsWith("plot-") ? [x["data-stop"]!] : []));
    expect(plots.length).toBeGreaterThan(0);
    expect(plots.filter((id) => !can.has(id))).toEqual([]);
    expect([plots.includes(far), marks(), roads()]).toEqual([false, 0, 0]);
  });
  it("is in none of the colours a base wears", () => {
    expect([COSTS.hers, COSTS.bone, COSTS.theirs]).not.toContain(MAP.mark);
  });
});

describe("a small sign on the map", () => {
  it("answers as the stop it stands at, the one at the act's end too", async () => {
    const { on } = await page(map);
    const signs = on.of("span").filter((x) => x["data-sign-of"] !== undefined);
    expect(signs.map((x) => x["data-sign-of"])).toContain(map.stops.find((s) => s.kind === LAST_STOP)!.id);
    const stops = [...on.of("button"), ...on.of("div")].filter((x) => x["data-stop"] !== undefined);
    for (const s of signs) expect(s["data-tip"], s["data-sign-of"]).toBe(stops.find((x) => x["data-stop"] === s["data-sign-of"])!["data-tip"]);
  });
});
