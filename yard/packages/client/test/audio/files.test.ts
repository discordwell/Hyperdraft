// What is heard, measured (SPEC §8.7, §8.8, audio.md section 4): every sound
// draws a take inside the loudness rules, the same samples every time; the
// music tool refuses a page that is not CC0, trims, loops without a seam and
// limits; the manifest's beds meet the loudness targets; and each place
// has its beds.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { AIR_IDS } from "../../src/audio/airs.ts";
import { BED_IDS, airOf, bedsFor } from "../../src/audio/beds.ts";
import type { ScreenKind } from "../../src/shared/app/store.ts";

describe("the beds", () => {

  it("gives each screen kind its tune (SPEC §8.8)", () => {
    const at = (screen: ScreenKind, act: 1 | 2 | 3 | null = 1, tier: "normal" | "elite" | "boss" | null = null) => bedsFor({ screen, act, tier }).music;
    expect(at("title")).toBe("once-in-a-while");
    expect(at("board")).toBe("stay-around");
    expect(at("study")).toBe("stay-around");
    expect(at("fence")).toBe("drunken-saloon");
    expect(at("encounter", 1, "normal")).toBe("moil");
    expect(at("encounter", 1, "elite")).toBe("moil");
    expect(at("encounter", 1, "boss")).toBe("spy-loop");
    expect(at("encounter", 2, "boss")).toBe("passenger");
    expect(at("encounter", 3, "normal")).toBe("ambient-horror");
    expect(at("encounter", 3, "boss")).toBe("shadows-gather");
    expect(bedsFor({ screen: "room9", act: 1, tier: null })).toEqual({ music: null, ambience: "room-tone", rain: false });
  });

  // Regression (2026-12-23, a watcher): the pawnbroker's tune began at the first purchase.
  it("the pawnbroker's shop is his from the first look at it", () => {
    expect(bedsFor({ screen: "board", act: 1, tier: null, hub: "office", shop: true })).toEqual(bedsFor({ screen: "fence", act: 1, tier: null }));
  });

  it("gives every case the air of its place, and the room just won its own until he is out of it", () => {
    for (const id of Object.keys(noir.content.cases)) expect([...BED_IDS, ...AIR_IDS], id).toContain(airOf(id));
    const [bar, quay, cellar] = [airOf("last_call_at_the_gilded_bell"), airOf("a_truck_off_pier_nine_act1"), airOf("down_number_nine")];
    expect(new Set([bar, quay, cellar]).size).toBe(3);
    expect(bedsFor({ screen: "reward", act: 1, tier: null, caseId: "down_number_nine" }).ambience).toBe(cellar);
    expect(bedsFor({ screen: "board", act: 1, tier: null, caseId: "down_number_nine", hub: "office" }).ambience).toBe("air.office");
  });

  it("rains where it is seen to rain, and nowhere else", () => {
    // owner 2026-12-03: rain "for scenes where it's raining", occasionally.
    expect(bedsFor({ screen: "encounter", act: 1, tier: "normal", raining: true }).rain).toBe(true);
    // Regression (2026-12-23, a watcher): rain was heard in the office, whose window is dry.
    for (const screen of ["title", "board", "reward", "encounter"] as const) expect(bedsFor({ screen, act: 1, tier: null, hub: "office" }).rain, screen).toBe(false);
  });
});
