// Whatever he opens over a fight, the fight stands still under it and goes on from there once it is shut: the foes' turn,
// the case's last moment, its name over the first frame, and the stage between two of them. Regression (2026-12-24,
// somebody who opened the map over every page): all of it played on under the map, and shut again it was over, unseen.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { parseSpendPayload } from "@yard/core";
import { legalOf } from "../../src/shared/app/legal.ts";
import type { DrawerKind } from "../../src/shared/app/store.ts";
import { Store } from "../../src/shared/app/store.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { StageClock } from "../../src/stage/clock.ts";

const LONG = 120_000;
let wikiOpen = false;

function fight(): { readonly store: Store; readonly clock: ManualClock; readonly endTurn: () => void } {
  wikiOpen = false;
  const clock = new ManualClock();
  const store = new Store({ game: noir, clock, storage: null, strict: true, randomSeed: () => 1, wikiOpen: () => wikiOpen });
  store.setSettings({ speed: "normal" });
  store.newRun("regular", { seed: 1, mode: "fixture", coldOpen: "somebodys_been_in_her_room" });
  const endTurn = (): void => {
    const nothing = legalOf(store.getSnapshot().obs, "endTurn").find((l) => parseSpendPayload(l.action.payload)!.spend.length === 0)!;
    expect(store.press(nothing.key)).toBeNull();
  };
  return { store, clock, endTurn };
}

const drawer = (k: DrawerKind) => ({ open: (s: Store) => s.openDrawer(k), shut: (s: Store) => s.openDrawer(null) });
/** Everything he can open over a fight. */
const OVER: Readonly<Record<string, { readonly open: (s: Store) => void; readonly shut: (s: Store) => void }>> = {
  "the map": { open: (s) => s.toggleMap(), shut: (s) => s.toggleMap() },
  "his deck": drawer("deck"),
  "the draw pile": drawer("draw"),
  "the discard pile": drawer("discard"),
  "the casebook": drawer("log"),
  "the settings": drawer("settings"),
  "the way back": { open: (s) => s.openWay(true), shut: (s) => s.openWay(false) },
  "the wiki": { open: () => void (wikiOpen = true), shut: () => void (wikiOpen = false) },
};

describe("a fight under what he opened over it", () => {
  for (const [name, it1] of Object.entries(OVER)) {
    it(`stands still in the foes' turn under ${name}, and goes on where it stood`, () => {
      const { store, clock, endTurn } = fight();
      clock.advance(3000);
      endTurn();
      for (let i = 0; i < 5; i++) clock.advance(60);
      const told: string[] = [];
      store.timeline.subscribe((d) => told.push(d.cue.t));
      const at = store.timeline.progress().t;
      const view = store.timeline.view();
      it1.open(store);
      expect(store.covered()).toBe(true);
      for (let i = 0; i < 20; i++) clock.advance(LONG / 20);
      expect(told).toEqual([]);
      expect(store.getSnapshot().busy).toBe(true);
      expect(store.timeline.view()).toBe(view);
      it1.shut(store);
      expect(store.covered()).toBe(false);
      clock.advance(16);
      expect(store.timeline.progress().t).toBeLessThanOrEqual(at + 16);
      for (let i = 0; i < 1000 && store.getSnapshot().busy; i++) clock.advance(16);
      expect(told.length).toBeGreaterThan(0);
      expect(store.getSnapshot().busy).toBe(false);
    });
  }

  it("keeps the case's last moment for when it is shut", () => {
    const { store, clock, endTurn } = fight();
    clock.advance(3000);
    for (let i = 0; i < 100 && store.getSnapshot().obs?.screen.view === "encounter"; i++) {
      endTurn();
      if (store.getSnapshot().obs?.screen.view === "encounter") clock.advance(LONG);
      clock.advance(400);
    }
    expect(store.getSnapshot().obs?.screen.view).not.toBe("encounter");
    expect(store.getSnapshot().screen).toBe("encounter");
    store.toggleMap();
    for (let i = 0; i < 20; i++) clock.advance(LONG / 20);
    expect(store.getSnapshot().screen).toBe("encounter");
    expect(store.getSnapshot().busy).toBe(true);
    store.toggleMap();
    for (let i = 0; i < 2000 && store.getSnapshot().busy; i++) clock.advance(16);
    expect(store.getSnapshot().screen).not.toBe("encounter");
  });

  it("keeps the case's name over it, and the stage's own motion", () => {
    const { store, clock } = fight();
    const stage = new StageClock(clock, store.timeline);
    clock.advance(100);
    const at = stage.now();
    store.toggleMap();
    clock.advance(LONG);
    expect(stage.now()).toBe(at);
    expect(store.getSnapshot().caseName).not.toBeNull();
    store.toggleMap();
    clock.advance(16);
    expect(stage.now()).toBe(at + 16);
    expect(store.getSnapshot().caseName).not.toBeNull();
    clock.advance(LONG);
    expect(store.getSnapshot().caseName).toBeNull();
  });
});
