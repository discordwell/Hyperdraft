// A click reached through the game's own controls (page.ts `Gesture`'s `via`; delve's ADDENDUM-12, 2026-12-19, LN539:
// the trader's deck opens for her removal only on a press of her offer, so a card's removal is two presses). The frames
// runner holds the page to draw the first control of it (gfx/run.ts `controlsMissing`), and the lockstep driver presses
// each in turn (gfx/drive.ts `perform`).

import type { Page } from "@playwright/test";
import { describe, expect, it } from "vitest";
import { perform } from "../gfx/drive.ts";
import type { Gesture } from "../src/page.ts";
import { clicksOf, firstControl } from "../src/page.ts";

const drawnOf = (...on: string[]) => (at: string): boolean => on.includes(at);

describe("a click reached through other controls", () => {
  const removal: Extract<Gesture, { kind: "click" }> = { kind: "click", at: "[data-action-key=r1]", via: ["[data-control=remove]"] };

  it("presses its way in while its own control is not drawn, and its own alone once it is", () => {
    expect(firstControl(removal, drawnOf("[data-control=remove]"))).toBe("[data-control=remove]");
    expect(clicksOf(removal, drawnOf("[data-control=remove]"))).toEqual(["[data-control=remove]", "[data-action-key=r1]"]);
    expect(firstControl(removal, drawnOf("[data-control=remove]", "[data-action-key=r1]"))).toBe("[data-action-key=r1]");
    expect(clicksOf(removal, drawnOf("[data-action-key=r1]"))).toEqual(["[data-action-key=r1]"]);
  });

  it("leaves every other gesture as it was: a click its own control, a drag its card, a key none", () => {
    const click: Gesture = { kind: "click", at: "[data-action-key=a]" };
    expect(firstControl(click, drawnOf())).toBe("[data-action-key=a]");
    expect(clicksOf(click, drawnOf())).toEqual(["[data-action-key=a]"]);
    expect(firstControl({ ...removal, via: [] }, drawnOf())).toBe("[data-action-key=r1]");
    expect(firstControl({ kind: "drag", from: "[data-card-uid=3]", to: "[data-drop=block:0]" }, drawnOf())).toBe("[data-card-uid=3]");
    expect(firstControl({ kind: "key", key: "w" }, drawnOf())).toBeNull();
  });
});

describe("a drag to a place the page has not", () => {
  // A new fight called its squares otherwise than the game's gesture did, and `yard playable` waited two minutes for each
  // card before it took it another way: eight minutes in place of thirty seconds, and no word why (2026-12-23).
  it("fails at once and names the place", async () => {
    const drag: Gesture = { kind: "drag", from: "[data-card-uid='3']", to: "[data-drop='sq-2']" };
    const page = {
      evaluate: async (_f: unknown, asked: unknown) => (asked === "f:play:c3@2" ? drag : Array.isArray(asked) ? { x: 1, y: 1, dx: 0, dy: 0 } : "fight"),
      locator: (at: string) => ({ count: async () => (at === drag.from ? 1 : 0), first: () => ({ boundingBox: () => new Promise(() => undefined) }) }),
    } as unknown as Page;
    await expect(perform(page, "f:play:c3@2")).rejects.toThrow("drags to [data-drop='sq-2'], and nothing on the fight page is that");
  }, 2000);
});
