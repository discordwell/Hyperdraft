// What the slope shows of the ways by a stop.

import { createElement } from "react";
import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { waysThrough } from "../../../../packages/shell/gfx/page-reads.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { game } from "../../content/index.ts";
import { fresh } from "../../test/helpers/run.ts";
import { layerOf } from "../grid.tsx";
import { Slope } from "../slope.tsx";
import { DESK, stateOf, storeOf } from "./page.ts";
import { stood } from "./stood.ts";

// BRIEF 5.178 (the owner, 2026-12-25): "I really have to mouse over to see where I can reach". Till then only the ways there were
// lit, and all else stood as it was.
it("lights at a stop pointed at the ways there and all that can still be reached from it, and nothing else", async () => {
  let lit = 0;
  for (const s of [fresh(game), stood(2, "fight")] as readonly GameState[]) {
    const store = storeOf(stateOf(s)), rect = { x: 0, y: 0, ...DESK.size }, map = layerOf(store.getSnapshot().model).map!;
    const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(Slope, { map, open: {}, act: s.run.act, foot: "", rect, inside: rect, level: "off", looked: true })));
    const runs = (is: string): readonly string[] => page.of("svg").flatMap((x) => x[is]?.split(" ") ?? []).filter((r) => r !== "").sort();
    for (const { id } of map.stops.filter((x) => x.been === undefined)) {
      await page.point("data-stop", id);
      const { there, on } = waysThrough(map, id);
      expect([runs("data-sea-lit"), runs("data-sea-on")], id).toEqual([there, on]);
      lit += there.length + on.length;
      await page.point("nowhere");
    }
    await page.away();
  }
  expect(lit).toBeGreaterThan(100);
});
