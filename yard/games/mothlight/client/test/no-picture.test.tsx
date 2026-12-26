// The chart in a browser that has WebGL and gives no picture of it: its drawing stands in for the sea.
// Regression (2026-12-26, a saved run opened on the chart): the page stopped, and stopped again at every "Go on".

import { createElement } from "react";
import { expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import client from "../index.tsx";
import { WINDOWS, onPage } from "./on-page.tsx";

vi.mock("../road/mark.tsx", async (real) => ({ ...(await real<typeof import("../road/mark.tsx")>()), PipMark: () => null }));
vi.mock("../../../../packages/shell/src/cinema/available.ts", async (real) => ({ ...(await real<object>()), ownStage: () => true, useOwnStage: () => true }));

it("goes on with the drawn chart", async () => {
  // Its script is here already as the chart comes; the picture it asks for is not to be had in Node either.
  const { makeChartStage } = await import("../road/skin/relief/stage.ts");
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const told = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  const state = client.frames.scripted().map((f) => f.save as GameState | null).find((s) => s?.screen.screen === "board" && s.run.map !== undefined && onPage(s).html("desk").includes('data-region="chart"'))!;
  const page = await mounted(createElement(StoreContext.Provider, { value: onPage(state).store as never }, createElement(Page, { box: WINDOWS.desk })));
  expect(makeChartStage).toThrow();
  await vi.waitFor(() => expect(told).toHaveBeenCalledWith("Using the drawn chart", expect.anything()));
  expect(page.of("button").filter((b) => b["data-stop"] !== undefined).length).toBeGreaterThan(1);
  await page.away();
});
