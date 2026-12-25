// The won run's ending (R9; story v2 K7): from the blow that wins the run, it plays through the cutscene player, as the
// seams do, before the account. Each picture full width, each line beside its speaker's face (VOICE.md rule 1: Augie's
// court line by his bust, Ida's and Dot's on the doorstep by theirs), the Ledger's front page set on its painting; a
// press or the hold goes on and Esc ends it on the account. Before K7 the summary screen played its own panels: the
// lines quoted under the picture with the name in capitals and no face beside any of them.

import { describe, expect, it } from "vitest";
import { legalActions, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Store } from "../../src/shared/app/store.ts";
import { endingState } from "../../src/shared/hooks/fixtures.ts";
import type { ClientProfile } from "../../src/shared/session/profile.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { assets, frameAt, renderWithCutscene, tagsWith } from "../encounter/helpers.ts";

const plain = (markup: string): string => markup.replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");

/** What the page shows at 1024 wide, as App lays it: the screen, and the cutscene over it when one plays. */
const shown = (store: Store): string => renderWithCutscene(store, frameAt(1024, 768));

/** A store on the last boss case one blow from won, the blow pressed as a player presses it: the step that wins the run. */
function wonStore(profile: ClientProfile = NEW_CLIENT_PROFILE): Store {
  const clock = new ManualClock();
  const store = new Store({ game: noir, clock, storage: null, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  const state = endingState(noir, 30);
  store.load(new Session(noir, state, { mode: "fixture", store: null, profile }));
  const blow = legalActions(noir, state).find((l) => {
    const r = step(noir, structuredClone(state), l.action);
    return r.ok && r.state.screen.screen === "over";
  });
  expect(blow, "a blow that wins the run").toBeDefined();
  clock.advance(1000);
  expect(store.press(blow!.key)).toBeNull();
  clock.advance(1000);
  store.timeline.finish();
  expect(store.getSnapshot().obs!.screen).toMatchObject({ view: "over", result: "won" });
  return store;
}

// Regression (the page after a first win, 2026-12-24): after a win on Regular, REGULAR again was the lit press, and eight dark shapes
// stood beside HARD with nothing that said what they were but a tooltip.
describe("the way on after a win on Regular", () => {
  const rows = (store: Store): readonly { readonly of: string; readonly lit: boolean }[] =>
    tagsWith(shown(store), { "data-move-on": "again" }).map((t) => ({ of: /data-control="(\w+)"/.exec(t)![1]!, lit: /data-first/.test(t) }));

  it("lights HARD till he has won there, and says how many tell it another way; both are one press", async () => {
    await assets();
    const store = wonStore();
    store.advanceCutscene(true);
    expect(rows(store)).toEqual([{ of: "hard", lit: true }, { of: "regular", lit: false }]);
    expect(plain(shown(store))).toContain("Win, and these eight each tell it another way.");
  });
});
