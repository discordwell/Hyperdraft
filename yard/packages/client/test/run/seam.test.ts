// The seam between acts on the client (rule 186; story-v3 BUILD 5, K1 and K2): from the boss's last reward choice, the
// boss's close, the closing cutscene, the heal, the act card, the opening cutscene, then the next act's office with day
// 1's leads (rule 107). Every picture a cutscene names is in the catalog; the notebook plays them again; a save on a
// later act's day 1 opens on the office.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Action, GameState } from "@yard/core";
import { healsFromHere, legalActions, nobodyCalls, step, wordsOf } from "@yard/core";
import { BALL_EXHIBITS, LAPEL_LAMP, noir } from "@yard/content-noir";
import { relicId } from "@yard/core";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { Store } from "../../src/shared/app/store.ts";
import type { Beat } from "../../src/shared/app/seam.ts";
import { beatOf } from "../../src/shared/app/seam.ts";
import { HUB_CSS } from "../../src/run/hub/style.ts";
import { Beats } from "../../src/run/Seam.tsx";
import { saveSession, seamState } from "../../src/shared/hooks/fixtures.ts";
import { memoryStore, envelopeOf, writeSave } from "../../src/shared/session/save.ts";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";

/** The act before `act` at its boss's reward screen, day 12: the boss relic, then the rare card (the seam fixture). */
/** With nobody at the office on the first morning, who would be answered before a lead is followed. */
const bossReward = (hp = 30, act: 2 | 3 = 2): GameState => {
  const s = structuredClone(seamState(noir, act, hp));
  nobodyCalls(noir, s.run);
  return s;
};

function storeAt(state: GameState): { readonly store: Store; readonly clock: ManualClock } {
  const clock = new ManualClock();
  const store = new Store({ game: noir, clock, storage: null, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  store.load(saveSession(noir, state));
  return { store, clock };
}

/** The state after the boss's reward is answered as answerReward answers it: Act 2's day 1. */
function actTwo(): GameState {
  let s = bossReward();
  while (s.screen.screen === "reward") {
    const legal = legalActions(noir, s);
    const a = (legal.find((l) => l.action.t === "takeRelic") ?? legal.find((l) => l.action.t === "skipCard"))!.action;
    const r = step(noir, s, a);
    if (!r.ok) throw new Error("reward");
    s = r.state;
  }
  return s;
}

/** Answers the boss's reward: the first relic offered, then skips the rare card; each press after the last replay's inert time. */
function answerReward(store: Store): void {
  const clock = store.clock as ManualClock;
  for (let i = 0; i < 4; i++) {
    clock.advance(1000);
    const o = store.getSnapshot().obs!;
    if (o.screen.view !== "reward") return;
    const relic = o.legal.find((l) => l.action.t === "takeRelic");
    const skip = o.legal.find((l) => l.action.t === "skipCard");
    expect(store.press((relic ?? skip)!.key)).toBeNull();
  }
}

/** The lead the Ball is on, which Act 3's board opens with (rule 107). */
const followTheBall = <L extends { readonly action: Action }>(legal: readonly L[]): L | undefined => legal.find((l) => l.action.t === "follow" && l.action.lead === noir.content.acts[2]!.opensOn?.[0]);

/** Act 2's boss just beaten, in a run dealt the Ball as the case Act 3 opens on (it is one of three), with nobody in the office that morning. */
function beforeTheBall(): GameState {
  const s = bossReward(40, 3);
  nobodyCalls(noir, s.run);
  const deal = s.run.deal!;
  return { ...s, run: { ...s.run, deal: { ...deal, places: { ...deal.places, 3: { ...deal.places[3], openings: noir.content.acts[2]!.opensOn!.slice(0, 2) } } } } };
}

/** The seam's beats as a player pressing through sees them, each picture of a cutscene its own beat. */
function pressThrough(store: Store): string[] {
  const beats: string[] = [];
  for (let i = 0; i < 30; i++) {
    const s = store.getSnapshot();
    if (s.seam === null) break;
    if (s.cutscene !== null) {
      beats.push(`${s.cutscene.id}:${s.cutscene.at}`);
      store.advanceCutscene();
    } else if (s.seam.phase === "close") {
      beats.push("close");
      store.goHub({ at: "walk" });
    } else {
      beats.push(s.seam.phase);
      store.advanceSeam();
    }
  }
  return beats;
}

describe("from Act 1's boss's last reward to Act 2's day 1 (rule 186)", () => {
  // The owner, 2026-12-06 (BRIEF 5.14): "Right now it thrusts you after each act straight into a battle".
  it("plays the close, the closing, the heal, the act card and the opening, then the office with three leads to choose from", async () => {
    await assets();
    const { store } = storeAt(bossReward());
    answerReward(store);
    const s = store.getSnapshot();
    expect(s.obs!.run).toMatchObject({ act: 2, day: 1 });
    expect(s.obs!.screen.view).toBe("board");
    const beats = pressThrough(store);
    expect(beats).toEqual(["close", "1-closing:0", "1-closing:1", "1-closing:2", "1-closing:3", "heal", "act", "2-opening:0", "2-opening:1", "2-opening:2"]);
    const office = store.getSnapshot();
    expect([office.seam, office.screen, office.caseName]).toEqual([null, "board", null]);
    expect(office.obs!.legal.filter((l) => l.action.t === "follow").length).toBeGreaterThanOrEqual(3);
    const markup = render(store);
    expect(tagsWith(markup, { "data-region": "office" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-region": "encounter" })).toHaveLength(0);
  });

  // What a place takes is said there, with its number, before anybody can choose (docs/yard/four-dollars/level.md, 2026-12-25), on both settings.
  it("says on the act's card what heals from here on where that is less, off the run's own board, and waits for him until he has read it once", async () => {
    await assets();
    const card = (act: 2 | 3, hard: boolean) => {
      const s = bossReward(30, act);
      const { store } = storeAt({ ...s, run: { ...s.run, difficulty: hard ? "hard" : "regular" } });
      answerReward(store);
      while (store.getSnapshot().seam!.phase !== "act") (store.getSnapshot().cutscene === null ? store.advanceSeam() : store.advanceCutscene());
      return store;
    };
    const said = (store: Store) => {
      const { seam, cutscene } = store.getSnapshot();
      const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Beats, { beat: beatOf(seam, cutscene), next: () => undefined })));
      expect(tagsWith(markup, { "data-region": "act-card" })).toHaveLength(1);
      return { lines: [...markup.matchAll(/class="act-says"[^>]*>([^<]*)</g)].map((m) => m[1]), waits: markup.includes('class="go-on"') };
    };
    for (const hard of [false, true]) {
      const store = card(2, hard);
      const { obs } = store.getSnapshot();
      const board = obs!.screen;
      if (board.view !== "board" || board.heals === undefined) throw new Error("Act 2 says nothing of its healing");
      expect(said(store)).toEqual({ lines: healsFromHere(board.heals, wordsOf(noir)), waits: true });
      store.markTaught("heals-from-here");
      expect(said(store)).toMatchObject({ lines: healsFromHere(board.heals, wordsOf(noir)), waits: false });
    }
    for (const other of [card(3, true), card(3, false)]) expect(said(other)).toEqual({ lines: [], waits: false });
  });

  it("plays an act's pictures once in a browser: the next run goes from the close over the heal and the card to the office, until he asks for the story", () => {
    const { store } = storeAt(bossReward());
    const again = () => {
      store.load(new Session(noir, bossReward(), { mode: "fixture", store: null, profile: store.getSnapshot().profile }));
      answerReward(store);
      return pressThrough(store);
    };
    answerReward(store);
    const first = pressThrough(store);
    expect(again()).toEqual(["close", "heal", "act"]);
    store.replayPrologue();
    store.advancePrologue(true);
    expect(again()).toEqual(first);
  });

  // Regression (the film of 2026-12-23): the pages lay over each other by z-index and over the bar too: the heal between
  // two acts was not seen at all, only the act's last picture standing still.
  it("lays the pages in a box of their own, so the heal's bar over them is seen", () => {
    const beat: Beat = { at: "heal", from: 30, to: 70, max: 70, over: null };
    const { store } = storeAt(bossReward());
    const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Beats, { beat, next: () => undefined })));
    expect(markup).toMatch(/<div class="laid-pages"><div class="laid"[^>]*>.*<\/div><\/div><div class="heal-over">/);
    expect(HUB_CSS).toMatch(/\.laid-pages \{[^}]*isolation: isolate;/);
  });

  it("ends a cutscene on Esc, any picture: the next beat comes", () => {
    const { store } = storeAt(bossReward());
    answerReward(store);
    store.advanceSeam();
    expect(store.getSnapshot().cutscene).toMatchObject({ id: "1-closing", at: 0 });
    store.advanceCutscene();
    store.advanceCutscene(true);
    expect(store.getSnapshot().cutscene).toBeNull();
    expect(store.getSnapshot().seam?.phase).toBe("heal");
  });

  it("ends the seam when an action is sent through the page's hooks during it", () => {
    const { store } = storeAt(bossReward());
    answerReward(store);
    const follow = store.getSnapshot().obs!.legal.find((l) => l.action.t === "follow");
    expect(follow).toBeDefined();
    expect(store.press(follow!.key)).toBeNull();
    expect(store.getSnapshot().seam).toBeNull();
  });
});

// The 4d look, finding 2: with Act 2's lamp pin, three exhibits and Head Start, the Ball's papers were served before its
// first frame. Its start played under the cutscenes, so the fight opened on its second beat and Ashworth was never seen
// at the lectern.
describe("the Ball when its start serves the papers", () => {
  // Its start's own fills play when the lead is followed.
  it("opens on Ashworth at the lectern, then the dark room without him", () => {
    const state = beforeTheBall();
    state.run.flags.push(LAPEL_LAMP, ...BALL_EXHIBITS.slice(0, 3));
    state.run.relics.push(relicId("float"));
    const clock = new ManualClock();
    const store = new Store({ game: noir, clock, storage: null, strict: true, randomSeed: () => 1 });
    store.setSettings({ speed: "instant" });
    store.load(saveSession(noir, state));
    answerReward(store);
    pressThrough(store);
    store.setSettings({ speed: "normal" });
    clock.advance(1000);
    expect(store.press(followTheBall(store.getSnapshot().obs!.legal)!.key)).toBeNull();
    for (let i = 0; i < 40 && store.getSnapshot().screen !== "encounter"; i++) clock.advance(50);
    expect(store.getSnapshot().obs!.screen).toMatchObject({ view: "encounter", case: { name: "The Civic Improvement Ball" } });
    const first = store.getSnapshot();
    expect(first.stage?.place.plate).toBe("bg/case/the_civic_improvement_ball");
    expect(first.stage?.people.map((p) => p.who)).toContain("ashworth");
    expect(first.stage?.place.dark).toBeUndefined();
    for (let i = 0; i < 100; i++) clock.advance(100);
    const after = store.getSnapshot();
    expect(after.stage?.place.dark).toBe(true);
    expect(after.stage?.people.map((p) => p.who)).not.toContain("ashworth");
  });
});

describe("the notebook's Scenes and a save on day 1", () => {

  it("opens a run saved on Act 2's day 1 on its office, the seam not played again", () => {
    const { store } = storeAt(bossReward());
    answerReward(store);
    const state = actTwo();
    expect(state.run).toMatchObject({ act: 2, day: 1 });
    const journal = store.currentSession()!.journal;
    const slot = memoryStore();
    writeSave(slot, envelopeOf(noir, state, journal, NEW_CLIENT_PROFILE, null));
    const resumed = new Store({ game: noir, clock: new ManualClock(), storage: slot, strict: true, randomSeed: () => 1 });
    expect(resumed.continueRun()).toBe(true);
    expect(resumed.getSnapshot().seam).toBeNull();
    expect(resumed.getSnapshot().screen).toBe("board");
    expect(resumed.getSnapshot().caseName).toBeNull();
  });

  // Regression (Her Mark 4a, the integrator): the act card a seam's act beat put up stood over every save loaded after it
  // (the frames pass loads frame after frame in one page: 28 frames drew ACT TWO · BLACK WATER over their own state).
  it("leaves no act card over the next save loaded, or over a run continued from the title on the act card", () => {
    const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
    store.load(saveSession(noir, actTwo()));
    store.showSeam({ phase: "act" });
    expect(store.getSnapshot().actCard).toEqual({ act: 2 });
    store.load(saveSession(noir, bossReward()));
    expect(store.getSnapshot().actCard).toBeNull();
    expect(store.getSnapshot().seam).toBeNull();

    const { store: played } = storeAt(bossReward());
    answerReward(played);
    const slot = memoryStore();
    writeSave(slot, envelopeOf(noir, actTwo(), played.currentSession()!.journal, NEW_CLIENT_PROFILE, null));
    const resumed = new Store({ game: noir, clock: new ManualClock(), storage: slot, strict: true, randomSeed: () => 1 });
    expect(resumed.continueRun()).toBe(true);
    resumed.showSeam({ phase: "act" });
    expect(resumed.getSnapshot().actCard).not.toBeNull();
    resumed.toTitle();
    expect(resumed.continueRun()).toBe(true);
    expect(resumed.getSnapshot().seam).toBeNull();
    expect(resumed.getSnapshot().actCard).toBeNull();
  });
});
