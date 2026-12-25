// What the act's map shows of the ways by a stop, and of one she marks (KEPT.md R28; BRIEF 5.178, the owner, 2026-12-25: "I
// really have to mouse over to see where I can reach", "it puts a white box around it").

import { createElement } from "react";
import { expect, it, vi } from "vitest";
import { waysThrough } from "../../../../packages/shell/gfx/page-reads.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { layerOf } from "../grid.tsx";
import type { DelveState, Model } from "../shape.tsx";
import { FORMS, boxOf, storeAt } from "./drawn.tsx";
import { walked } from "./walked.ts";

// A picture is painted a while after it is asked for, which here is after the page has gone.
vi.mock("../skin/stills.ts", async (real) => ({ ...(await real<typeof import("../skin/stills.ts")>()), askStill: () => {} }));

/** The map's own page in a run: as she first comes to it in each act, and halfway down. */
const BOARDS: readonly DelveState[] = [1, 2, 3].flatMap((act) => {
  const all = [...walked(1)].flatMap(({ s, o }) => (o.inner.screen.view === "board" && o.inner.run.act === act ? [s] : []));
  return [all[0]!, all[Math.floor(all.length / 2)]!];
});

it.each(FORMS)("lights at a stop she points at the ways there and all it still leads to, and a press marks one ahead with her flag and goes nowhere, on a %s", async (form) => {
  let lit = 0, marked = 0;
  for (const s of BOARDS) {
    const store = storeAt(s), map = layerOf(store.getSnapshot().model as Model).map!, how = { pointerType: form === "phone" ? "touch" : "mouse" };
    const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: boxOf(form) }, createElement(Page, { box: boxOf(form) }))));
    const roads = (is: string): readonly string[] => page.of("div").flatMap((d) => d[`data-ways-${is}`]?.split(" ") ?? []).filter((r) => r !== "").sort();
    for (const { id } of map.stops) {
      await page.point("data-stop", id, how);
      const { there, on } = waysThrough(map, id);
      expect([roads("there"), roads("on")], `act ${s.inner.run.act}, ${id}`).toEqual([there, on]);
      lit += there.length + on.length;
      await page.point("nowhere", "", how);
    }
    // A finger's tap on a stop ahead says what it is (phone/map.tsx).
    const flags = () => page.of("span").map((k) => k["data-planned"]), to = page.pressable().findLast((k) => k.attrs.get("data-control")?.startsWith("plot-") === true && !flags().includes(k.attrs.get("data-stop")!));
    if (to !== undefined) {
      const id = to.attrs.get("data-stop")!, was = JSON.stringify(store.getSnapshot().model!.obs);
      await page.pressOn(to, "mouse");
      expect(flags(), id).toContain(id);
      expect(page.styleOf("data-stop", id)["boxShadow"], id).toBe("none");
      expect(JSON.stringify(store.getSnapshot().model!.obs)).toBe(was);
      marked++;
    }
    await page.away();
  }
  expect(lit).toBeGreaterThan(100);
  expect(marked > 3).toBe(form === "desk");
});
