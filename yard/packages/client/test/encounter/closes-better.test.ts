// A case that makes the card better that closes it (content `JobDef.closer`, A Lesson): which card that is stands on the
// page before the last press and after it. Regression (2026-12-24, a first player's day in Tar Street: "won, +3 health and
// $12, and no word of the card that got better").

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { SCHEMA, contentHash, initialRun, leadId, progressSteps, seed } from "@yard/core";
import { LESSON, noir } from "@yard/content-noir";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { act, edit, enc, setHand } from "../../../content-noir/test/verify/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, render, tagsWith } from "./helpers.ts";

/** The Ice House as a lesson, each step one short, with a Case File (1) and a Spit on Your Hands (2) in the hand. */
function nearlyClosed(): GameState {
  const run = initialRun(noir, { seed: seed(4), difficulty: "regular", forced: {}, flags: [] });
  run.day = 6;
  run.deck[1 as never] = { ...run.deck[1 as never]!, card: "case_file" as never };
  run.deck[2 as never] = { ...run.deck[2 as never]!, card: "spit_on_your_hands" as never };
  run.leads = [{ lead: leadId("a1_the_ice_house"), lastDay: 11, soured: false, job: { id: LESSON, since: 6 } }];
  const board: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
  return edit(setHand(act(noir, board, { t: "follow", lead: run.leads[0]!.lead, route: null }).state, [1, 2]), (c) => {
    for (const st of progressSteps(enc(c).progress)) for (const g of st.def.goals) if (g.goal === "symbols") st.placed = g.count - 1;
  });
}

function open(state: GameState) {
  const t = testStore();
  t.store.setSettings({ speed: "instant" });
  t.store.load(new Session(noir, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
  t.clock.advance(400);
  return t;
}

describe("the card a lesson makes better", () => {
  it("is named in the case's pay and stamped in its slot as soon as the turn's end would close the case, whichever went in last", async () => {
    await assets();
    for (const [first, last, name] of [[1, 2, "Spit on Your Hands"], [2, 1, "Case File"]] as const) {
      const { store } = open(nearlyClosed());
      expect(tagsWith(render(store), { "data-better-stamp": String(last) })).toEqual([]);
      store.stage(first as never);
      store.stage(last as never);
      const page = render(store);
      expect(tagsWith(page, { "data-better-stamp": String(last) }), name).toHaveLength(1);
      expect(tagsWith(page, { "data-better-stamp": String(first) }), name).toEqual([]);
      expect(page).toMatch(new RegExp(`data-betters="[^"]*"[^>]*>(?:<[^>]*>)*${name}`));
    }
  });

  it("is on the page that says what the case paid, as it was and as it is now", async () => {
    await assets();
    const { store, clock } = open(nearlyClosed());
    store.stage(2 as never);
    store.stage(1 as never);
    expect(store.press(store.currentSession()!.endTurnKey([2, 1] as never, false)!)).toBeNull();
    for (let i = 0; i < 400 && store.timeline.busy(); i++) clock.advance(16);
    clock.advance(4000);
    const receipt = store.getSnapshot().receipt;
    expect([receipt?.bettered?.was.name, receipt?.bettered?.was.upgraded, receipt?.bettered?.now.upgraded]).toEqual(["Case File", false, true]);
    expect(tagsWith(render(store), { "data-bettered": "1" })).toHaveLength(1);
  });
});
