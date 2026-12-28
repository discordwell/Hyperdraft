// The seam between acts (rule 186; story-v3 BUILD 5): from the boss's last reward choice, the boss's close, the closing
// cutscene, the heal, the act card, the opening cutscene, then the next act's office with day 1's leads (rule 107).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import type { Difficulty } from "@yard/core";
import { healsFromHere, nobodyCalls, wordsOf } from "@yard/core";
import { noir } from "@yard/content-noir";
import { StoreContext } from "../../src/shared/app/context.tsx";
import type { Store } from "../../src/shared/app/store.ts";
import { beatOf } from "../../src/shared/app/seam.ts";
import { Beats } from "../../src/run/Seam.tsx";
import { seamState } from "../../src/shared/hooks/fixtures.ts";
import type { ClientProfile } from "../../src/shared/session/profile.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import { Session } from "../../src/shared/session/session.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";

/** Past the boss's reward, the first relic taken and the rare card left, or taken: the first page of the seam to `act`. Nobody stands at the office, who would be answered before a lead is followed. */
function crossed({ act = 2, card = "skipCard", difficulty = "regular", storage = null, profile = NEW_CLIENT_PROFILE }: { act?: 2 | 3; card?: "skipCard" | "takeCard"; difficulty?: Difficulty; storage?: KeyValueStore | null; profile?: ClientProfile } = {}): Store {
  const state = structuredClone(seamState(noir, act, 30));
  nobodyCalls(noir, state.run);
  const { store, clock } = testStore(noir, storage);
  store.load(new Session(noir, { ...state, run: { ...state.run, difficulty } }, { mode: storage === null ? "fixture" : "run", store: storage, profile }));
  for (let i = 0; i < 4 && store.getSnapshot().obs!.screen.view === "reward"; i++) {
    clock.advance(1000);
    const { legal } = store.getSnapshot().obs!;
    expect(store.press((legal.find((l) => l.action.t === "takeRelic") ?? legal.find((l) => l.action.t === card))!.key)).toBeNull();
  }
  expect(store.getSnapshot().obs!.run).toMatchObject({ act, day: 1 });
  return store;
}

/** The seam's beats as a player pressing through sees them, each picture of a cutscene its own beat; to the end, or to the beat named. */
function pressThrough(store: Store, to?: string): string[] {
  const beats: string[] = [];
  for (let i = 0; i < 30; i++) {
    const { seam, cutscene } = store.getSnapshot();
    if (seam === null || seam.phase === to) break;
    beats.push(cutscene !== null ? `${cutscene.id}:${cutscene.at}` : seam.phase);
    if (cutscene !== null) store.advanceCutscene();
    else if (seam.phase === "close") store.goHub({ at: "walk" });
    else store.advanceSeam();
  }
  return beats;
}

beforeAll(assets);

describe("from an act's boss's last reward to the next act's day 1 (rule 186)", () => {
  // The owner, 2026-12-06 (BRIEF 5.14): "Right now it thrusts you after each act straight into a battle".
  it("plays the close, the closing, the heal, the act card and the opening, then the office with three leads to choose from", () => {
    const store = crossed();
    expect(pressThrough(store)).toEqual(["close", "1-closing:0", "1-closing:1", "1-closing:2", "1-closing:3", "heal", "act", "2-opening:0", "2-opening:1", "2-opening:2"]);
    const { seam, screen, obs } = store.getSnapshot();
    expect([seam, screen]).toEqual([null, "board"]);
    expect(obs!.legal.filter((l) => l.action.t === "follow").length).toBeGreaterThanOrEqual(3);
    expect(tagsWith(render(store), { "data-region": "office" })).toHaveLength(1);
  });

  it("counts the card he took last on the first page after it", () => {
    const store = crossed({ card: "takeCard" }), { seam, obs } = store.getSnapshot();
    expect(seam!.phase).toBe("close");
    expect(tagsWith(render(store), { "data-deck": String(obs!.run.deck.length) })).toHaveLength(1);
  });

  // What a place takes is said there, with its number, before anybody can choose (docs/yard/four-dollars/level.md, 2026-12-25), on both settings.
  it("says on the act's card what heals from here on where that is less, and waits for him until he has read it once", () => {
    const said = (store: Store) => {
      const { seam, cutscene } = store.getSnapshot();
      const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Beats, { beat: beatOf(seam, cutscene), next: () => undefined })));
      return { lines: [...markup.matchAll(/class="act-says"[^>]*>([^<]*)</g)].map((m) => m[1]), waits: markup.includes('class="go-on"') };
    };
    for (const difficulty of ["regular", "hard"] as const) {
      const store = crossed({ difficulty });
      pressThrough(store, "act");
      const board = store.getSnapshot().obs!.screen;
      if (board.view !== "board" || board.heals === undefined) throw new Error("Act 2 says nothing of its healing");
      const lines = healsFromHere(board.heals, wordsOf(noir));
      expect(said(store)).toEqual({ lines, waits: true });
      store.markTaught("heals-from-here");
      expect(said(store)).toEqual({ lines, waits: false });
      const third = crossed({ act: 3, difficulty });
      pressThrough(third, "act");
      expect(said(third)).toEqual({ lines: [], waits: false });
    }
  });

  it("plays an act's pictures once in a browser, until he asks for the story", () => {
    const store = crossed();
    const first = pressThrough(store);
    const again = (from: Store) => {
      const next = crossed({ profile: from.getSnapshot().profile });
      return { next, beats: pressThrough(next) };
    };
    const { next, beats } = again(store);
    expect(beats).toEqual(["close", "heal", "act"]);
    next.replayPrologue();
    next.advancePrologue(true);
    expect(again(next).beats).toEqual(first);
  });

  // Regression (Her Mark 4a, the integrator): the act card a seam's act beat put up stood over every save loaded after it.
  it("opens a run gone on with on day 1 on its office, with nothing of the seam over it, from the title or a reload", () => {
    const storage = memoryStore();
    const store = crossed({ storage });
    pressThrough(store, "act");
    expect(store.getSnapshot().actCard).not.toBeNull();
    store.toTitle();
    for (const s of [store, testStore(noir, storage).store]) {
      expect(s.continueRun()).toBe(true);
      expect(s.getSnapshot()).toMatchObject({ seam: null, actCard: null, caseName: null, screen: "board" });
      expect(s.getSnapshot().obs!.run).toMatchObject({ act: 2, day: 1 });
    }
  });
});
