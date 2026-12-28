// What the chart shows of the ways by a stop.

import { createElement } from "react";
import { expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { waysThrough } from "../../../../packages/shell/gfx/page-reads.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import client from "../index.tsx";
import { WINDOWS, onPage } from "./on-page.tsx";

// Pip and the sea are painted by a browser.
vi.mock("../road/mark.tsx", async (real) => ({ ...(await real<typeof import("../road/mark.tsx")>()), PipMark: () => null }));
vi.mock("../road/relief.tsx", async (real) => ({ ...(await real<typeof import("../road/relief.tsx")>()), ChartSea: () => null }));

/** The chart at the start of a run and as far on as the frames have it. */
const CHARTS = client.frames.scripted().flatMap(({ save }) => ((s) => (s?.screen.screen === "board" && s.run.map !== undefined ? [s] : []))(save as GameState | null)).filter((s) => onPage(s).html("phone").includes("data-stop=")).slice(0, 4);

// BRIEF 5.178 (the owner, 2026-12-25): "I really have to mouse over to see where I can reach". On a phone the ways there were as
// dim as the rest till then.
it("lights on a phone the ways to a stop a finger presses and all that can still be reached from it, and nothing else", async () => {
  let lit = 0;
  for (const state of CHARTS) {
    const { store } = onPage(state), map = client.engine.observe(state as never).run.map!;
    const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(Page, { box: WINDOWS.phone })));
    const roads = (): readonly string[] => page.of("path").flatMap((p) => (p["data-lit"] !== undefined && p["data-path"] !== undefined ? [p["data-path"]] : [])).sort();
    for (const { id } of map.stops.filter((s) => s.been === undefined)) {
      await page.point("data-stop", id);
      await page.click();
      const { there, on } = waysThrough(map, id);
      expect(roads(), id).toEqual([...there, ...on].sort());
      lit += roads().length;
      await page.point("nowhere");
    }
    await page.away();
  }
  expect(lit).toBeGreaterThan(100);
});

// KEEP 75 (2026-12-28): the last "?" of a chart turned into what it is, and the page stopped: no "?" was left, and what it is called was gone with it.
it.each(["desk", "phone"] as const)("the lantern's light turns the last of the dark water on %s", async (on) => {
  const hidden = (s: GameState) => client.engine.observe(s as never).run.map!.stops.filter((x) => x.kind === "unknown"), dark = CHARTS.find((s) => hidden(s).length > 0)!, lit = structuredClone(dark);
  Object.assign(lit.run.mech!["wick"]!, { road: { seen: { act: lit.run.act, row: 99 }, done: [], omens: [], way: [], best: 0 } });
  expect(hidden(lit)).toEqual([]);
  const opens = async (s: GameState) => (await mounted(createElement(StoreContext.Provider, { value: onPage(s, { speed: "normal" }).store as never }, createElement(Page, { box: WINDOWS[on] }))));
  await (await opens(dark)).away();
  const page = await opens(lit);
  expect([...page.of("button"), ...page.of("div"), ...page.of("span")].filter((b) => b["data-stop-kind"] === "unknown").length).toBeGreaterThan(0);
  await page.away();
});
