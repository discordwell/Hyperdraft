// The optional step's FIRST toggle asks to be seen while the staged spend holds a symbol the optional step takes (rule 42:
// it takes symbols only when it goes first). The look (2026-12-12) missed the small glyph twice and spent the
// cufflink's key and the notebook's book where only the optional step would have taken them, with no word.

import { describe, expect, it } from "vitest";
import { buildExampleState, cardId, caseId } from "@yard/core";
import type { CardUid, EncounterView, Observation } from "@yard/core";
import { noir } from "@yard/content-noir";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { testStore } from "./store-runs.ts";

const enc = (o: Observation | null): EncounterView => {
  if (o === null || o.screen.view !== "encounter") throw new Error("not in an encounter");
  return o.screen;
};

describe("the FIRST toggle at the Ashworth Study (the cufflink takes a key)", () => {
  const deck = ["Duck", "Snoop", "Jab", "Snoop2", "Jab2", "Jab3", "Snoop3"];
  const ids = ["duck", "snoop", "jab", "snoop", "jab", "jab", "snoop"];
  function study() {
    const { store, clock } = testStore();
    const setup = {
      difficulty: "regular" as const, hp: 70, gold: 99, relics: [], flags: [],
      case: caseId("ashworth_study"),
      deck: deck.map((label, i) => ({ label, card: cardId(ids[i]!), upgraded: false })),
      shuffles: [deck], picks: [], enemies: { Butler: 1, Footman: 2 },
    };
    store.load(new Session(noir, buildExampleState(noir, setup), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    clock.advance(1000);
    return store;
  }
  const uid = (store: ReturnType<typeof study>, name: string): CardUid => enc(store.getSnapshot().obs).hand.find((h) => h.name === name)!.uid;

  it("is wanted with a key staged and FIRST off, and not once FIRST is on or with only a lens staged", () => {
    const store = study();
    expect(store.optionalFirstWanted()).toBe(false);
    store.stage(uid(store, "Snoop"));
    expect(store.optionalFirstWanted()).toBe(false);
    store.stage(uid(store, "Duck"));
    expect(store.optionalFirstOffered()).toBe(true);
    expect(store.optionalFirstWanted()).toBe(true);
    store.toggleOptionalFirst();
    expect(store.optionalFirstWanted()).toBe(false);
  });
});
