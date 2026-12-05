// Under hidden intents (V34f, Smoked Glasses) a public sample re-rolls each enemy's shown intent from public
// information, as the engine rolled it (moved from hidden.soak.test.ts, whose other tests are the slow tier).

import { describe, expect, it } from "vitest";
import { caseId, publicSample, relicId, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { encounterState } from "../src/index.ts";

describe("a public sample under hidden intents (V34f)", () => {
  it("never shows a Goon grabbing twice in a row", () => {
    // The Goon's pick (part 1 §6.4): punch or grab at even odds, never two grabs. A sample rolls the
    // shown intent again from the pick before it (PatternCursor.prevPick), as the engine rolled it.
    const setup = { caseId: caseId("big_sals_back_office"), difficulty: "regular" as const, soured: false, deck: noir.content.starterDeck.map((card) => ({ card, upgraded: false })), relics: [relicId("smoked_glasses")], flags: [], hp: 70 };
    let afterGrab = 0;
    let afterPunch = 0;
    const shownAfterPunch = new Set<string>();
    for (let i = 0; i < 12; i++) {
      let state = encounterState(noir, setup, 54_000_000 + i);
      for (let turn = 0; turn < 4 && state.screen.screen === "encounter"; turn++) {
        const enc = state.screen.enc;
        for (const e of enc.enemies.filter((x) => x.enemy === "goon" && x.intent !== null)) {
          for (let k = 0; k < 40; k++) {
            const sample = publicSample(noir, state, seed(k));
            const shown = sample.screen.screen === "encounter" ? sample.screen.enc.enemies.find((x) => x.uid === e.uid)?.intent?.action : undefined;
            if (e.cursor.prevPick === "grab") {
              afterGrab++;
              expect(shown).toBe("punch");
            } else if (shown !== undefined) {
              afterPunch++;
              shownAfterPunch.add(shown);
            }
          }
        }
        const r = step(noir, state, { t: "endTurn", spend: [], optionalFirst: false });
        if (!r.ok) throw new Error("rejected");
        state = r.state;
      }
    }
    expect(afterGrab).toBeGreaterThan(100);
    expect(afterPunch).toBeGreaterThan(100);
    expect([...shownAfterPunch].sort()).toEqual(["grab", "punch"]);
  });
});
