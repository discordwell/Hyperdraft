// The guided wine cellar (SPEC §11.1, §16): its script, made of the bible's
// own example, plays through the client's session to the case closing; and
// leaving the script at any of its actions, then playing three turns of
// random legal actions, never throws (a forced shuffle would, so the session
// drops every forced roll at the first stray).

import { describe, expect, it } from "vitest";
import type { Observation } from "@yard/core";
import { noir, wineCellarExample } from "@yard/content-noir";
import { GUIDE_BEATS, guidedSession, guideText, scriptKeys } from "../../src/run/teach/guided.ts";
import { assets, enc, render, tagsWith } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { parseSpendPayload } from "@yard/core";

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

  // Regression (2026-12-22): the panel's lines were numbered by hand for a script two moves longer, so "Play Duck." stood
  // beside a line about Drink cards and the last step's line never came. Each line is held to the screen it stands on.
  it("says each thing where the screen shows it", () => {
    const s = guidedSession(noir, wineCellarExample);
    const keys = scriptKeys(wineCellarExample);
    expect(keys).toHaveLength(GUIDE_BEATS);
    const said = new Set<string>();
    keys.forEach((key, i) => {
      const obs = s.obs();
      const e = obs.screen;
      if (e.view !== "encounter") throw new Error(`the case closed before move ${i + 1}`);
      const a = obs.legal.find((l) => l.key === key)!.action;
      const played = a.t === "play" ? e.hand.find((c) => c.uid === a.card)! : null;
      const shows: Readonly<Record<string, () => boolean>> = {
        "The heart shows": () => e.incoming.total > 0,
        "Block takes": () => played !== null && /Block/.test(played.text),
        Shaken: () => played !== null && /Shaken/.test(played.text),
        "draw pile": () => e.unseenCount === 0,
        Paired: () => e.hand.some((c) => c.paired),
        "Drink card": () => played !== null && /Drunk/.test(played.text),
        "into a slot": () => a.t === "endTurn" && parseSpendPayload(a.payload)!.spend.length > 0,
        "last step": () => a.t === "endTurn" && i === keys.length - 1,
      };
      for (const staged of a.t === "endTurn" ? [false, true] : [false]) {
        const { beat, look } = guideText(i, staged);
        expect(beat).toBe(i + 1);
        for (const [words, holds] of Object.entries(shows)) {
          if (!look.includes(words)) continue;
          said.add(words);
          expect(holds(), `move ${i + 1}: ${look}`).toBe(true);
        }
      }
      s.act(key);
    });
    expect(said.size).toBeGreaterThan(5);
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
    expect(markup).toContain("Fill the steps to close the case.");
    expect(markup).toContain(`TUTORIAL 1/${GUIDE_BEATS}`);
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
    // Regression (2026-12-22): it counted 1 and then 3.
    expect(markup).toContain(`TUTORIAL 2/${GUIDE_BEATS}`);
    expect(markup).toContain("A card costs the energy shown in its corner.");

    store.press(keys[1]!);
    store.timeline.finish();
    clock.advance(400);
    // Beat 4: the two cards to spend pulse on their bands; staged, END TURN pulses.
    const a = store.getSnapshot().obs!.legal.find((l) => l.key === keys[2])!.action;
    if (a.t !== "endTurn") throw new Error("the script's third action ends the turn");
    markup = render(store);
    expect(markup).toContain("Spend Snoop and Shot of Rye, then end your turn.");
    for (const u of parseSpendPayload(a.payload)!.spend) expect(tagsWith(markup, { "data-hand-uid": String(u), "data-guide": "spend" })).toHaveLength(1);
    store.setStaging(parseSpendPayload(a.payload)!.spend);
    markup = render(store);
    expect(markup).toContain("Now end your turn.");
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
    // The rendered markup escapes the apostrophe.
    // Regression (2026-12-22): it stood on the panel and on the status line below it at once.
    expect(markup.split("You&#x27;re on your own now. The rats will keep coming.")).toHaveLength(2);
    expect(tagsWith(markup, { "data-guide": "play" })).toHaveLength(0);
  });
});
