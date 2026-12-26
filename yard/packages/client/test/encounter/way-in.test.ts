// He walks into a case with its table still away (stage/reach.ts `wayIn`): whatever the stage does, the table is there by
// the time he can press on it.

import { describe, expect, it } from "vitest";
import { SCHEMA, contentHash, initialRun, leadId, seed } from "@yard/core";
import { noir } from "@yard/content-noir";
import { fxOf } from "../../src/encounter/fx/fx.ts";
import { wayIn } from "../../src/stage/reach.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import type { Mounted } from "../stage/stage-harness.ts";
import { mount } from "../stage/stage-harness.ts";

const table = (m: Mounted) => fxOf(m.store).getTable();

/** He has just followed a lead from the map, and is on his way. */
function follows(): Mounted {
  const run = initialRun(noir, { seed: seed(4), difficulty: "regular", forced: {}, flags: [] });
  run.day = 6;
  run.leads = [{ lead: leadId("a1_the_ice_house"), lastDay: 11, soured: false }];
  const m = mount();
  m.store.load(new Session(noir, { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } }, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
  m.run(400);
  const lead = m.store.currentSession()!.obs().legal.find((l) => l.action.t === "follow")!;
  expect(m.store.press(lead.key)).toBeNull();
  wayIn(m.store).set("outside");
  while (m.store.getSnapshot().screen !== "encounter") m.run(16);
  return m;
}

describe("the way into a case", () => {
  it("lays the table before the first card is dealt, though no stage ever says that he may come", () => {
    const m = follows();
    const seen: (string | null)[] = [];
    let dealt: string | null | undefined;
    for (let i = 0; i < 600 && m.store.getSnapshot().busy; i++) {
      m.run(16);
      if (seen.at(-1) !== table(m)) seen.push(table(m));
      if (dealt === undefined && m.cues.some((c) => c.d.cue.t === "event" && c.d.cue.event.e === "cardMoved" && c.d.cue.event.to === "hand")) dealt = table(m);
    }
    expect(dealt).not.toBe("away");
    expect(seen).toEqual(["away", "laid", null]);
  });
});
