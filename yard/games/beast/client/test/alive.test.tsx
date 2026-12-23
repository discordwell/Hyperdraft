// What lives on a page while nobody does anything (alive.tsx, skin/lives.ts). Regression (2026-12-23): between four
// pictures of the plan, of the Rest room and of the machine, eight seconds apart, not one pixel was another.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/alive.test.tsx

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { CorridorAlive } from "../alive.tsx";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";
import { OnLens } from "../on-lens.tsx";
import { lampAt, passerAt } from "../skin/lives.ts";

class RunningClock extends ManualClock {
  override frozen(): boolean {
    return false;
  }
}
const drawn = (what: ReactNode, clock: ManualClock, motion: "full" | "reduced", speed: "normal" | "instant" = "normal"): string => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
  store.setSettings({ motion, speed });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: null }, what)));
};
const corridor = (clock: ManualClock, motion: "full" | "reduced"): string => drawn(createElement(CorridorAlive, { place: "a1", w: 1710, h: 850 }), clock, motion);

/** Ten minutes, in the page's own steps. */
const TIMES = Array.from({ length: 600 * 12 }, (_, i) => i / 12);
/** The longest time in a row for which `is` does not hold, in seconds. */
function longest(is: (t: number) => boolean): number {
  let most = 0, since = 0;
  for (const t of TIMES) {
    if (is(t)) since = t;
    most = Math.max(most, t - since);
  }
  return most;
}

describe("the corridor behind a page", () => {
  it("lives on a running page, and is as it was painted with motion off and on a page held still", () => {
    expect(corridor(new RunningClock(), "full")).toContain("data-alive");
    expect(corridor(new RunningClock(), "reduced")).toBe("");
    expect(corridor(new ManualClock(), "full")).toBe("");
  });

  it("has a lamp that stutters and somebody who goes by, neither of them long away", () => {
    expect(longest((t) => lampAt(11, t, true) < 0.6)).toBeLessThan(15);
    expect(longest((t) => passerAt(5, t, 4) !== null)).toBeLessThan(13);
    const cells = new Set(TIMES.map((t) => passerAt(5, t, 4)?.cell).filter((c) => c !== undefined));
    expect([...cells].sort()).toEqual([0, 1, 2, 3]);
  });

  it("has lamps that are never brighter than they were painted, and no two that go down together", () => {
    for (const seed of [11, 12, 13, 14, 41, 58, 72]) for (const t of TIMES) for (const bad of [true, false]) {
      const now = lampAt(seed, t, bad);
      expect(now >= 0 && now <= 1, `lamp ${seed} at ${t}: ${now}`).toBe(true);
    }
    const down = (seed: number) => TIMES.filter((t) => lampAt(seed, t, true) < 0.6);
    const [one, other] = [new Set(down(11)), down(14)];
    expect(other.filter((t) => one.has(t)).length).toBeLessThan(other.length / 4);
  });
});

describe("the mark on his lens", () => {
  const mark = (first: string | null) => createElement(OnLens, { lens: { x: 8, y: 8, w: 60, h: 60, grown: 0 }, first, onLands: () => {} });
  it("is not there yet as its first fight opens, and is where nothing moves, at Instant and in every other fight", () => {
    expect(drawn(mark("a run"), new RunningClock(), "full")).toBe("");
    for (const there of [drawn(mark("a run"), new RunningClock(), "reduced"), drawn(mark("a run"), new ManualClock(), "full"), drawn(mark("a run"), new RunningClock(), "full", "instant"), drawn(mark(null), new RunningClock(), "full")])
      expect(there).toContain("data-lens-smudge");
  });
});
