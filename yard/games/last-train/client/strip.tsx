// The strip of land over the map's chart (chart.tsx `RunBody`), where the run's own train goes on running between fights
// (the owner's pitch, BRIEF 5.37: "don't stop for anything"): how tall it is, and where the train's rail stands in it.
// The stage draws it (scene.tsx `runScene`); the page leaves it open.

import type { DesignBox } from "../../../packages/shell/src/game.ts";
import type { LtObs } from "./shape.tsx";

/** The strip's top (the bar's foot), its height, the ground under its rail, the engine's height in it and its least, the train's gap to the window's sides, and the width of the chart's key over its right end. */
export const STRIP = { top: 36, high: 156, foot: 30, engine: 92, least: 72, edge: 28, key: 400 } as const;
/** The least height the chart keeps under the strip: under it the page has no strip. */
export const CHART_LEAST = 420;

/**
 * How tall the strip is on this page, or 0 where the chart needs the room. `under` is what the stop stood on offers under
 * the chart, in px (chart.tsx `underMap`).
 */
export function stripFor(boxH: number, under: number): number {
  return boxH - STRIP.top - STRIP.high - under - 8 >= CHART_LEAST ? STRIP.high : 0;
}
