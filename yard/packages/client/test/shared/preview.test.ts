// Previews show nothing hidden (SPEC §6.4, §16): no kept event of a play's
// preview is a reveal. Ending the turn is core's plan (endTurnPlan), checked
// against the real step in protocol/test/truth/plan.test.ts. Regression
// (2026-12-03): END TURN's line fell back to "SHOWN THREATS ONLY" whenever the
// next turn's intents were rolled, which is every turn; S2's fixture must read
// the Ragpicker's whole shown hit past no Block.

import { describe, expect, it } from "vitest";
import { actionKey, parseSpendPayload, spendAction } from "@yard/core";
import { noir } from "@yard/content-noir";
import { frameSessions } from "./frames.ts";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { eventsOf, revealOf } from "../../src/shared/preview/preview.ts";

describe("previews", () => {
  it("of a play keep no reveal", () => {
    let plays = 0;
    // Every state real play recorded (loops/frames.jsonl), each with every legal play.
    for (const { session: s, obs } of frameSessions()) {
      for (const l of obs.legal) {
        if (l.action.t !== "play") continue;
        const p = s.previewPlay(l.key);
        plays++;
        for (const { e } of eventsOf(p?.events ?? [])) expect(revealOf(e)).toBeNull();
      }
    }
    expect(plays).toBeGreaterThan(100);
    // Every legal play of every recorded state: 1.8 s alone on the doubled pool's frames (2026-12-20); the default 5 s
    // cut the test off beside the suite's other files on a loaded machine.
  }, 30_000);

  it("read the coming enemy turn's damage past the next turn's new intents (S2)", () => {
    const s = Session.newRun(noir, { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" }, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
    // Nobody swings on turn 1, so on to the first turn the Ragpicker does.
    if (!s.act(actionKey(spendAction([]))).ok) throw new Error("the first turn does not end");
    const obs = s.obs();
    if (obs.screen.view !== "encounter") throw new Error("not in the cold open");
    // The spend that fills most of the case, short of closing it: what it brings in and shows for the turn after counts for nothing.
    const plans = obs.legal.flatMap((l) => (l.action.t === "endTurn" ? [s.plan(parseSpendPayload(l.action.payload)!.spend, false)!] : [])).filter((x) => !x.closes);
    const p = plans.reduce((a, b) => (b.landing.filled.length > a.landing.filled.length ? b : a));
    expect(p.landing.filled.length).toBeGreaterThan(0);
    // The shown hit, as the game numbers it, all of it past no Block.
    const shown = obs.screen.enemies.flatMap((e) => e.intent?.parts ?? []).reduce((n, part) => n + (part.part === "hit" ? part.hits * part.perHit : 0), 0);
    expect(shown).toBeGreaterThan(0);
    expect([p.afterBlock, p.unknown, p.closes]).toEqual([shown, [], false]);
  });
});
