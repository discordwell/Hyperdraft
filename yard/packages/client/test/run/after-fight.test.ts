// The page after a fight stands where the fight was, as it was seen there.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { encounterModel } from "../../src/encounter/model.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { frameOf } from "../../src/shared/layout/screens.ts";
import { assets, render } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";

describe("the page of what a fight pays", () => {
  // Regression (a reviewer's film, 2026-12-23): the street behind it was another cut of the same painting, so the whole
  // place jumped as the page came.
  it.each([[1728, 934], [844, 390]])("lays the place behind it where the fight drew it, at %i by %i", async (w, h) => {
    await assets();
    const { store } = testStore();
    store.setSettings({ speed: "instant" });
    store.load(firstTurnSession(noir, "fulton_street_at_dawn", { oneBlow: true }));
    const found = frameOf({ w, h });
    if (!found.ok) throw new Error("no frame");
    const { frame } = found;
    const { picture } = encounterModel(store.getSnapshot(), frame, noir.content)!.layout;
    const blow = store.getSnapshot().obs!.legal.find((l) => l.action.t === "play" && l.action.target != null)!;
    store.press(blow.key);
    store.timeline.finish();
    expect(store.getSnapshot().screen).toBe("reward");
    const place = /data-soft-place="[^"]*" style="([^"]*)"/.exec(render(store, frame))![1]!;
    expect(["left", "top", "width", "height"].map((k) => Number(new RegExp(`(?:^|;)${k}:(-?[\\d.]+)(?:px)?`).exec(place)![1]))).toEqual([picture.x, picture.y, picture.w, picture.h].map((v) => expect.closeTo(v, 2)));
  });
});
