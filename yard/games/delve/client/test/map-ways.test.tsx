// What the act's map shows of the ways by a stop, and how one is marked on it (KEPT.md R28; BRIEF 5.178, the owner, 2026-12-25: "I
// really have to mouse over to see where I can reach", "marking a house clicks it", "it puts a white box around it").

import { createElement } from "react";
import { expect, it, vi } from "vitest";
import { waysThrough } from "../../../../packages/shell/gfx/page-reads.ts";
import { DrawerLayer, Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { TIP_PRESS_MS, TipLayer } from "../../../../packages/shell/src/ui/Tip.tsx";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { layerOf } from "../grid.tsx";
import { mapOver } from "../map-over.tsx";
import { DRAWER } from "../shape.tsx";
import type { DelveState, Model } from "../shape.tsx";
import { FORMS, boxOf, storeAt } from "./drawn.tsx";
import { walked } from "./walked.ts";

// A picture is painted a while after it is asked for, which here is after the page has gone.
vi.mock("../skin/stills.ts", async (real) => ({ ...(await real<typeof import("../skin/stills.ts")>()), askStill: () => {} }));

/** The map in each act of a run: its own page as she first comes to it and halfway down, and pulled up over what a won fight offers. */
const MAPS: readonly { readonly s: DelveState; readonly over: boolean }[] = [1, 2, 3].flatMap((act) => {
  const on = (view: string): readonly DelveState[] => [...walked(1)].flatMap(({ s, o }) => (o.inner.screen.view === view && o.inner.run.act === act ? [s] : []));
  const own = on("board");
  return [{ s: own[0]!, over: false }, { s: own[Math.floor(own.length / 2)]!, over: false }, { s: on("reward")[0]!, over: true }];
});

it.each(FORMS)("lights at a stop she points at the ways there and all it still leads to, and marks one ahead and one she could take now with her flag and goes nowhere, on a %s", async (form) => {
  let lit = 0;
  const marked = new Set<string>(), box = boxOf(form), how = { pointerType: form === "phone" ? "touch" : "mouse" };
  for (const { s, over } of MAPS) {
    const store = storeAt(s), model = store.getSnapshot().model as Model, map = over ? mapOver(model, box)!.rock.map : layerOf(model).map!;
    const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, over ? createElement(DrawerLayer, { box, name: DRAWER.map }) : createElement(Page, { box }), createElement(TipLayer))));
    const roads = (is: string): readonly string[] => page.of("div").flatMap((d) => d[`data-ways-${is}`]?.split(" ") ?? []).filter((r) => r !== "").sort();
    for (const { id } of map.stops) {
      await page.point("data-stop", id, how);
      const { there, on } = waysThrough(map, id);
      expect([roads("there"), roads("on")], `act ${s.inner.run.act}, ${id}`).toEqual([there, on]);
      lit += there.length + on.length;
      await page.point("nowhere", "", how);
    }
    const press = (id: string) => page.pressOn(page.pressable().find((k) => k.attrs.get("data-control") === `plot-${id}`)!, "mouse");
    const right = (id: string) => page.rightClick("data-stop", id);
    // A finger holds a stop to read it, and presses the button in its words.
    const hold = async (id: string) => {
      const at = { ...how, pointerId: 1, clientX: 0, clientY: 0, timeStamp: performance.now() };
      await page.press("data-stop", id, at);
      await page.release("data-stop", id, { ...at, timeStamp: at.timeStamp + TIP_PRESS_MS + 1 });
      await page.pressOn(page.pressable().find((k) => k.attrs.has("data-tip-more"))!, "touch");
    };
    const obs = JSON.stringify(model.obs), flagged = (id: string): boolean => page.of("span").some((k) => k["data-planned"] === id);
    for (const been of ["ahead", "next"]) {
      const id = [...page.of("button"), ...page.of("span")].find((k) => k["data-stop-been"] === been)?.["data-stop"];
      if (id === undefined) continue;
      const [on, off] = form === "phone" ? [hold, right] : been === "next" && !over ? [right, right] : [press, press], sign = page.styleOf("data-stop", id);
      await on(id);
      expect([flagged(id), page.styleOf("data-stop", id)], id).toEqual([true, sign]);
      await off(id);
      expect([flagged(id), JSON.stringify(store.getSnapshot().model!.obs)], id).toEqual([false, obs]);
      marked.add(`${been}, ${over ? "over a page" : "on its own"}`);
    }
    await page.away();
  }
  expect(lit).toBeGreaterThan(100);
  expect(marked.size).toBe(4);
});
