// The phone's numbers (the YARD kit, DESIGN 1.1): the harness holds a phone page to its own copy in targets.ts, the
// shell lays a phone page out from its own (theme/css.ts PHONE, stage/resolution.ts STAGE_CAPS), and the two never part.
// And the phone's sizes stand apart from the desk grid, which every desk reader holds by position.

import { describe, expect, it } from "vitest";
import { FORMS, boxOf, smallestFor } from "../../packages/shell/src/layout/screens.ts";
import { STAGE_CAPS } from "../../packages/shell/src/stage/resolution.ts";
import { PHONE } from "../../packages/shell/src/theme/css.ts";
import { LIMITS, PHONE_GRID, PHONE_TURNED, SIZE_GRID } from "../targets.ts";

describe("the phone's numbers", () => {
  it("are the shell's: a finger's least target, the least text, the least rules text, the stages' caps", () => {
    expect(LIMITS["screen.phone-press"].value).toBe(PHONE.tap);
    expect(LIMITS["screen.phone-text"].value).toBe(PHONE.text);
    expect(LIMITS["screen.phone-rules"].value).toBe(PHONE.rules);
    expect(LIMITS["screen.phone-ratio"].value).toEqual([STAGE_CAPS.phone.pixi, STAGE_CAPS.phone.three]);
  });

  it("reads every phone size in the phone box at scale 1, and asks to be turned at each held upright", () => {
    for (const [w, h] of PHONE_GRID) {
      const r = boxOf({ w, h }, ["desk", "phone"]);
      expect(r.ok && r.box.form === "phone" && r.box.scale === 1, `${w}x${h}`).toBe(true);
      // A desk-only game is not drawn there, and never asks a phone already on its side to turn (2026-12-20).
      expect(boxOf({ w, h }, ["desk"])).toEqual({ ok: false, reason: "small" });
    }
    for (const [w, h] of PHONE_TURNED) expect(boxOf({ w, h }, ["desk", "phone"]), `${w}x${h}`).toEqual({ ok: false, reason: "turn" });
    expect(FORMS.phone.minScale).toBeLessThan(1);
    expect(smallestFor(["desk", "phone"]).h).toBeLessThan(Math.min(...PHONE_GRID.map(([, h]) => h)));
  });

  it("keeps the desk grid as it was: no phone size joins it", () => {
    expect(SIZE_GRID.map(([w, h]) => `${w}x${h}`)).toEqual(["1024x768", "1280x720", "1440x900", "1920x1080", "2560x1440"]);
    expect(PHONE_GRID.map(([w, h]) => `${w}x${h}`)).toEqual(["844x390", "932x430", "800x360", "750x340"]);
  });
});
