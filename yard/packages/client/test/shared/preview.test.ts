// Previews show nothing hidden (SPEC §6.4, §16): no kept event of a play's
// preview is a reveal. Ending the turn is core's plan (endTurnPlan), checked
// against the real step in protocol/test/truth/plan.test.ts. Regression
// (2026-12-03): END TURN's line fell back to "SHOWN THREATS ONLY" whenever the
// next turn's intents were rolled, which is every turn; S2's fixture must read
// the Ragpicker's whole shown hit past no Block.

import { describe, expect, it } from "vitest";
import type { CardUid } from "@yard/core";
import { noir } from "@yard/content-noir";
import { rand, randomPolicy } from "@yard/sim";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { eventsOf, revealOf } from "../../src/shared/preview/preview.ts";

describe("previews", () => {
  it("of a play keep no reveal", () => {
    let plays = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const s = Session.newRun(noir, { seed, difficulty: "regular" }, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
      const r = rand(seed);
      for (let i = 0; i < 300 && s.obs().screen.view !== "over"; i++) {
        const obs = s.obs();
        for (const l of obs.legal) {
          if (l.action.t !== "play") continue;
          const p = s.previewPlay(l.key);
          plays++;
          for (const { e } of eventsOf(p?.events ?? [])) expect(revealOf(e)).toBeNull();
        }
        const legal = randomPolicy(r, obs.legal);
        if (!s.act(legal.key).ok) throw new Error("refused");
      }
    }
    expect(plays).toBeGreaterThan(100);
  });

  it("read the coming enemy turn's damage past the next turn's new intents (S2)", () => {
    const s = Session.newRun(noir, { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" }, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
    const obs = s.obs();
    if (obs.screen.view !== "encounter") throw new Error("not in the cold open");
    const pick = (name: string): CardUid => obs.screen.view === "encounter" ? obs.screen.hand.find((h) => h.name === name)!.uid : (0 as CardUid);
    const p = s.plan([pick("Shot of Rye"), pick("Case File")], false);
    expect(p).not.toBeNull();
    expect(p!.landing.filled.filter((f) => !f.optional)).toHaveLength(2);
    // The Ragpicker's shown hit, as the game numbers it (his Hook), all of it past no Block.
    const shown = obs.screen.enemies.flatMap((e) => e.intent?.parts ?? []).reduce((n, part) => n + (part.part === "hit" ? part.hits * part.perHit : 0), 0);
    expect(shown).toBeGreaterThan(0);
    expect([p!.afterBlock, p!.unknown, p!.closes]).toEqual([shown, [], false]);
  });
});
