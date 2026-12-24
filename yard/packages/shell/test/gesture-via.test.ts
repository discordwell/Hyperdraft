// A click reached through the game's own controls (page.ts `Gesture`'s `via`; delve's ADDENDUM-12, 2026-12-19, LN539:
// the trader's deck opens for her removal only on a press of her offer, so a card's removal is two presses). The frames
// runner holds the page to draw the first control of it (gfx/run.ts `controlsMissing`), and the lockstep driver presses
// each in turn (gfx/drive.ts `perform`).

import { describe, expect, it } from "vitest";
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
