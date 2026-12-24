// A figure at the door or the window is something to point at, and the run bar is drawn over the top of its picture.
// Regression (2026-12-22, the first case at 1728 by 934): the waiting Ragpicker's place in the window reached up under
// the run bar and took its presses, so DECK, the case's log and RULES opened the Ragpicker.

import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { encounterModel } from "../../src/encounter/model.ts";
import { initAssets } from "../../src/shared/assets/resolve.ts";
import { frameAt, render, s1, tagsWith } from "./helpers.ts";

it("keeps a waiting figure's press clear of the run bar at every desk size", async () => {
  const { store } = s1();
  // The window's glass is the art's own outline of it.
  await initAssets(store.game.content, async () => null, async () => JSON.parse(readFileSync(new URL("../../art/manifest.json", import.meta.url), "utf8")));
  for (const [w, h] of [[1024, 768], [1280, 720], [1440, 900], [1728, 934], [1920, 1080]] as const) {
    const frame = frameAt(w, h);
    const bar = encounterModel(store.getSnapshot(), frame, store.game.content)!.layout.runBar;
    const waiting = tagsWith(render(store, frame), { "data-stander": "waiting" });
    expect(waiting).toHaveLength(1);
    expect(Number(/[;"]top:(-?[\d.]+)px/.exec(waiting[0]!)![1]), `${w} by ${h}`).toBeGreaterThanOrEqual(bar.y + bar.h);
  }
});
