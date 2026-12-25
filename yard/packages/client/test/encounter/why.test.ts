// Regression (the Her Mark 4b look, finding 2): a card that cannot be played says why on the screen in the core's words,
// and the core cites the rule it follows for the text game (noir's `Words.ruleNumbers`). Section Four, Act 2's first case,
// has no enemies, so every attack in a fresh hand said "it targets an enemy and none is on the board (rule 71)": a rule's
// number on a player's screen (WORDS rule 7). The card's line, P on a selected card and a drop all say it without, in six
// words at the most.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { encounterKey } from "../../src/encounter/keys.ts";
import { drop } from "../../src/encounter/drag.ts";
import { encounterModel } from "../../src/encounter/model.ts";
import { cannotPlay } from "../../src/encounter/why.ts";
import { Store } from "../../src/shared/app/store.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { enc, frameAt } from "./helpers.ts";

function sectionFour(): Store {
  const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  store.load(firstTurnSession(noir, "section_four"));
  return store;
}

describe("why a card cannot be played, on the screen", () => {

  it("names no rule at Section Four, on the card, by P and by a drop on the stage", () => {
    const store = sectionFour();
    const e = enc(store);
    expect(e.enemies).toEqual([]);
    const attack = e.hand.find((h) => h.why !== null && h.why.includes("none is on the board"));
    // The core still cites it, for the text game.
    expect(attack?.why).toMatch(/\(rule 71\)$/);
    expect(attack!.type).toBe("attack");
    expect(cannotPlay(attack!)).toBe("Nobody to hit.");
    store.select(attack!.uid);
    encounterKey({ key: "p", altKey: false } as KeyboardEvent, store, store.getSnapshot());
    expect(store.getSnapshot().status).toBe("Nobody to hit.");
    store.setStatus(null);
    const m = encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content)!;
    expect(drop(store, m, { uid: attack!.uid, from: "hand", x: m.layout.stage.x + 300, y: m.layout.stage.y + 60, zone: null, target: null })).toBe("refused");
    expect(store.getSnapshot().status).toBe("Nobody to hit.");
  });
});
