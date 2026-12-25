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

describe("the corridor behind a page", () => {
  it("lives on a running page, and is as it was painted with motion off and on a page held still", () => {
    expect(corridor(new RunningClock(), "full")).toContain("data-alive");
    expect(corridor(new RunningClock(), "reduced")).toBe("");
    expect(corridor(new ManualClock(), "full")).toBe("");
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
