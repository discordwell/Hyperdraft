// Drinking on the encounter screen (SPEC §6.5; rules 165-172; the owner's
// third design, BRIEF 5.3, 2026-12-04), rendered from the wiki's
// "drunk-the-night-after" night and the client's Iron Liver and Rosa's Tab
// nights: Augie's Drunk chip (ui-v2 D18), red-rimmed while its chances are
// above 0, its tooltip the debuff and the next turn's read in the
// observation's words; a drink's preview as the chip's ghost; the miss stamp
// on an Attack card marked to miss; and the miss mark a replay lays at the
// play point. Nothing of Blurred, Reeling or the bill is left.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { TuningName } from "@yard/core";
import type { Store } from "../../src/shared/app/store.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { testStore } from "../shared/store-runs.ts";
import { drunkChip } from "../../src/encounter/PlayerPlate.tsx";
import { assets, enc, phoneFrame, render, tagsWith } from "./helpers.ts";

const NIGHT = "drunk-the-night-after";

function at(id: string, n: "start" | "end" | number): Store {
  const t = testStore();
  t.store.load(exampleSession(noir, id, n));
  t.clock.advance(400);
  return t.store;
}

describe("drinking on the encounter screen", () => {

  // Regression (Old Tuesday's telling, 2026-12-25): at the number it never drops below, the sign said it would drop by 1.
  it("says it drops only where the turn after has less", () => {
    const { store } = testStore();
    store.newRun("hard", { seed: 1, coldOpen: "night_court", tuning: "deal-old-tuesday" as TuningName });
    const e = enc(store);
    const { drunk, then } = e.drinking.next!;
    expect(then.drunk).toBe(drunk);
    expect(drunkChip(e.drinking, e.drunk, e.hand).tip.line).not.toMatch(/drops by/);
  });

  // Regression (a look at a phone, 2026-12-24): the badge said "Jab misses this turn", and the phone's small cards wore no mark of it.
  it("marks the same two on a phone's small cards", async () => {
    await assets();
    const markup = render(at(NIGHT, 4), phoneFrame());
    const misses = tagsWith(markup, { class: "enc-hand-card enc-phone-tab" }).filter((t) => t.includes("it misses"));
    expect(misses).toHaveLength(1);
    expect(misses[0]).toContain("Needle Beer");
    expect(tagsWith(markup, { "data-misses-stamp": "true" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-dead-symbols": "lens book" })).toHaveLength(1);
  });
});
