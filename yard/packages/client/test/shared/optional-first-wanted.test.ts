// The optional step goes first when pressed, or when a card is staged for it, and its frame lights while a staged symbol it
// takes goes to the case instead (rule 42). The look (2026-12-12) and a fresh player (2026-12-22) each lost its pay twice in
// a run: it was asked for by a small glyph beside it.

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

describe("the optional step at the Ashworth Study (the cufflink takes a key, the search a lens or a key)", () => {
  const deck = ["Duck", "Snoop", "Jab", "OffTheBooks", "Jab2", "Jab3", "Snoop3"];
  const ids = ["duck", "snoop", "jab", "off_the_books", "jab", "jab", "snoop"];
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
  const onOptional = (store: ReturnType<typeof study>): number => {
    const { spend, optionalFirst } = store.getSnapshot().staging;
    return store.currentSession()!.plan(spend, optionalFirst)!.landing.steps.filter((x) => x.optional).reduce((n, x) => n + x.adds, 0);
  };

  it("lights while a staged key goes to the case, and not once it goes first or with only a lens staged", () => {
    const store = study();
    expect(store.optionalFirstWanted()).toBe(false);
    store.stage(uid(store, "Snoop"));
    expect(store.optionalFirstWanted()).toBe(false);
    store.stage(uid(store, "Duck"));
    expect(store.optionalFirstWanted()).toBe(true);
    expect(onOptional(store)).toBe(0);
    store.toggleOptionalFirst();
    expect(store.optionalFirstWanted()).toBe(false);
    expect(onOptional(store)).toBe(1);
  });

  it("pressed before a card is staged, it stays first for the cards staged after, and the turn can end either way", () => {
    const store = study();
    store.toggleOptionalFirst();
    expect(store.endTurnKey()).not.toBeNull();
    store.stage(uid(store, "Duck"));
    expect(onOptional(store)).toBe(1);
    store.toggleOptionalFirst();
    expect(onOptional(store)).toBe(0);
    expect(store.endTurnKey()).not.toBeNull();
  });

  it("a card staged for it puts it first", () => {
    const store = study();
    store.stageOptional(uid(store, "Duck"));
    expect(store.getSnapshot().staging).toEqual({ spend: [uid(store, "Duck")], optionalFirst: true, sent: {} });
  });

  it("filled in the middle of a turn, it is first no more and the turn can end", () => {
    const store = study();
    store.toggleOptionalFirst();
    store.press(`play:${uid(store, "Off the Books")}`);
    expect(enc(store.getSnapshot().obs).optional?.filled).toBe(true);
    expect(store.getSnapshot().staging.optionalFirst).toBe(false);
    expect(store.endTurnKey()).not.toBeNull();
  });
});
