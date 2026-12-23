// Regression (the Her Mark 4b look, finding 2): a card that cannot be played says why on the screen in the core's words,
// and the core cites the rule it follows for the text game (noir's `Words.ruleNumbers`). Section Four, Act 2's first case,
// has no enemies, so every attack in a fresh hand said "it targets an enemy and none is on the board (rule 71)": a rule's
// number on a player's screen (WORDS rule 7). The card's line, P on a selected card and a drop all say it without.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { cannotPlay } from "../../src/encounter/HandCard.tsx";
import { encounterKey } from "../../src/encounter/keys.ts";
import { drop } from "../../src/encounter/drag.ts";
import { encounterModel } from "../../src/encounter/model.ts";
import { plainWhy } from "../../src/encounter/why.ts";
import { Store } from "../../src/shared/app/store.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { NOTES } from "../../src/run/hub/Margin.tsx";
import { assets, enc, frameAt, render, tagsWith } from "./helpers.ts";

function sectionFour(): Store {
  const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  store.load(firstTurnSession(noir, "section_four"));
  return store;
}

describe("why a card cannot be played, on the screen", () => {
  it("drops the rule the core cites, and only that", () => {
    expect(plainWhy("it targets an enemy and none is on the board (rule 71)")).toBe("it targets an enemy and none is on the board");
    expect(plainWhy("you refuse another drink at Drunk 3 (rule 81)")).toBe("you refuse another drink at Drunk 3");
    expect(plainWhy("your spend limit is 2 this turn (rules 22, 23)")).toBe("your spend limit is 2 this turn");
    expect(plainWhy("it costs 2 energy and you have 1")).toBe("it costs 2 energy and you have 1");
  });

  it("names no rule at Section Four, on the card, by P and by a drop on the stage", () => {
    const store = sectionFour();
    const e = enc(store);
    expect(e.enemies).toEqual([]);
    const attack = e.hand.find((h) => h.why !== null && h.why.includes("none is on the board"));
    // The core still cites it, for the text game.
    expect(attack?.why).toMatch(/\(rule 71\)$/);
    expect(cannotPlay(attack!)).toBe("You cannot play this now: it targets an enemy and none is on the board.");
    store.select(attack!.uid);
    encounterKey({ key: "p", altKey: false } as KeyboardEvent, store, store.getSnapshot());
    expect(store.getSnapshot().status).toBe("You cannot play this now: it targets an enemy and none is on the board.");
    store.setStatus(null);
    const m = encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content)!;
    expect(drop(store, m, { uid: attack!.uid, from: "hand", x: 0, y: 0, grab: { x: 0, y: 0 }, k: 1, zone: "play", target: null })).toBe("refused");
    expect(store.getSnapshot().status).toBe("You cannot play this now: it targets an enemy and none is on the board.");
  });
});

// The margin's wave note ("Another one comes in next turn.") points at a wave's tail or its waiting figure. Regression
// (the Her Mark 4b look, for the maintainer): it pointed at any way's tail, the room's too, so on a profile that had not
// met it Section Four's first turn pointed it at the Roof, where nobody comes in.
describe("the wave note's mark", () => {
  it("is on no room's tail: the wine cellar's first turn draws the room's tail and no wave's, and Section Four's none", async () => {
    await assets();
    const at = (id: string) => {
      const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
      store.setSettings({ speed: "instant" });
      store.load(firstTurnSession(noir, id));
      return render(store);
    };
    const cellar = at("wine_cellar");
    expect(tagsWith(cellar, { "data-way-tail": "room" })).toHaveLength(1);
    for (const markup of [cellar, render(sectionFour())]) {
      expect(markup).not.toContain("data-wave-tail");
      expect(markup).not.toContain('data-stander="waiting"');
    }
    expect(NOTES.find((n) => n.id === "wave")!.at).toBe('[data-wave-tail], [data-stander="waiting"]');
  });
});
