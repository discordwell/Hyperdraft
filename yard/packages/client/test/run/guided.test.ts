// The guided wine cellar (SPEC §11.1, §16): its script, made of the bible's
// own example, plays through the client's session to the case closing; and
// leaving the script at any of its actions, then playing three turns of
// random legal actions, never throws (a forced shuffle would, so the session
// drops every forced roll at the first stray).

import { describe, expect, it } from "vitest";
import type { Observation } from "@yard/core";
import { noir, wineCellarExample } from "@yard/content-noir";
import { rand, randomPolicy } from "@yard/sim";
import { guidedSession, scriptKeys } from "../../src/run/teach/guided.ts";
import { assets, enc, render, tagsWith } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";

describe("the guided wine cellar", () => {
  it("plays its script to the closed case, suggesting each action", () => {
    const s = guidedSession(noir, wineCellarExample);
    for (const key of scriptKeys(wineCellarExample)) {
      expect(s.suggested()).toBe(key);
      const r = s.act(key);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.leftScript).toBe(false);
    }
    expect(s.obs().screen.view).not.toBe("encounter");
  });

  it("survives a stray at every action of the script", () => {
    const keys = scriptKeys(wineCellarExample);
    for (let at = 0; at < keys.length; at++) {
      const s = guidedSession(noir, wineCellarExample);
      for (const k of keys.slice(0, at)) s.act(k);
      const stray = s.obs().legal.find((l) => l.key !== keys[at]);
      if (stray === undefined) continue;
      const r = s.act(stray.key);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.leftScript).toBe(true);
      expect(s.suggested()).toBeNull();
      const rr = rand(at + 1);
      let turns = 0;
      for (let i = 0; i < 200 && turns < 3; i++) {
        const obs: Observation = s.obs();
        if (obs.screen.view !== "encounter") break;
        const l = randomPolicy(rr, obs.legal);
        if (l.action.t === "endTurn") turns++;
        expect(s.act(l.key).ok).toBe(true);
      }
    }
  });
});

// Regression (2026-12-03, VERIFY-client defect 2): the guided cellar's only guidance was "Next: play Jab #1 -> Sewer
// Rat 1", the protocol's name with card uids; nothing pulsed and beat 1 had no words. Since screen R4 (2026-12-05) the
// panel says the next move and what the screen cannot show, and no longer captions the checks, which the screen shows.
describe("the guided panel", () => {
  it("says each next move in words, marks the card and its target, and says only what the screen cannot", async () => {
    await assets();
    const { store, clock } = testStore();
    store.load(guidedSession(noir, wineCellarExample));
    clock.advance(400);
    let markup = render(store);
    expect(markup).toContain("Play Jab on Sewer Rat 1.");
    expect(markup).toContain("Symbols you spend fill the lit step of the case.");
    expect(markup).not.toMatch(/#\d/);
    const jab = enc(store).hand.find((h) => h.name === "Jab")!.uid;
    expect(tagsWith(markup, { "data-hand-uid": String(jab), "data-guide": "play" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-enemy-uid": "1", "data-guide": "target" })).toHaveLength(1);
    expect(markup).toContain('data-teach-leader="true"');

    const keys = scriptKeys(wineCellarExample);
    store.press(keys[0]!);
    store.timeline.finish();
    clock.advance(400);
    markup = render(store);
    // What happened is on the screen; the panel says the next move and the beat's one line.
    expect(markup).not.toContain("You have 2 energy.");
    expect(markup).toContain("Play Rough Up on Sewer Rat 2.");
    expect(markup).toContain("cost comes out of the burst.");

    store.press(keys[1]!);
    store.timeline.finish();
    clock.advance(400);
    // Beat 4: the two cards to spend pulse on their bands; staged, END TURN pulses.
    const a = store.getSnapshot().obs!.legal.find((l) => l.key === keys[2])!.action;
    if (a.t !== "endTurn") throw new Error("the script's third action ends the turn");
    markup = render(store);
    expect(markup).toContain("Spend Snoop and Shot of Rye, then end the turn.");
    for (const u of a.spend) expect(tagsWith(markup, { "data-hand-uid": String(u), "data-guide": "spend" })).toHaveLength(1);
    store.setStaging(a.spend);
    markup = render(store);
    expect(markup).toContain("Now end the turn.");
    expect(tagsWith(markup, { "data-region": "end-turn", "data-guide": "end" })).toHaveLength(1);
  });

  it("says once the player is off the script", async () => {
    await assets();
    const { store, clock } = testStore();
    store.load(guidedSession(noir, wineCellarExample));
    clock.advance(400);
    const stray = store.getSnapshot().obs!.legal.find((l) => l.key !== scriptKeys(wineCellarExample)[0] && l.action.t === "play")!;
    store.press(stray.key);
    store.timeline.finish();
    clock.advance(400);
    const markup = render(store);
    expect(markup).toContain("You are off the notes now. The rats keep coming.");
    expect(tagsWith(markup, { "data-guide": "play" })).toHaveLength(0);
  });
});
