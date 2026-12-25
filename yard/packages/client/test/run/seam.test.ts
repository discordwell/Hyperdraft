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
import { beatOf, scenesOf } from "../../src/shared/app/seam.ts";
import { HUB_CSS } from "../../src/run/hub/style.ts";
import { catalogRow } from "../../src/shared/assets/resolve.ts";
import { SET_WORDS } from "../../src/run/set-words.ts";
import { Beats } from "../../src/run/Seam.tsx";
import { sceneLabel } from "../../src/run/hub/Office.tsx";
import { saveSession, seamState } from "../../src/shared/hooks/fixtures.ts";
import { memoryStore, envelopeOf, writeSave } from "../../src/shared/session/save.ts";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";

const plain = (markup: string): string => markup.replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");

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

describe("the seam's pictures", () => {
  it("has every picture a cutscene names in the catalog, the pages' column and the carbon's band set in code", () => {
    for (const a of noir.content.acts) {
      for (const slot of [...(a.closing ?? []), ...(a.opening ?? []), ...(a.ending ?? [])]) {
        for (const c of slot) expect(catalogRow(c.panel.replace(".", "/")), `act ${a.act} ${c.panel}`).not.toBeNull();
      }
    }
    expect(Object.keys(SET_WORDS)).toEqual(expect.arrayContaining(["panel/a1.pages", "panel/a3.carbon"]));
  });
});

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

  it("shows the heal as the HP bar from what the boss left to all of it, and the act card with its number and no name", () => {
    const { store } = storeAt(bossReward(30));
    // What the boss left and the case's close gave back (rule 96), before the act's last answer; all that is missing between the acts.
    const { hp, maxHp } = store.getSnapshot().obs!.run;
    expect(hp).toBeLessThan(maxHp);
    answerReward(store);
    const plan = store.getSnapshot().seam!.plan;
    expect(plan.heal).toEqual({ from: hp, to: maxHp, max: maxHp });
    expect(plan.act).toBe(2);
    expect(plan.closing?.panels.map((p) => p.panel)).toEqual(["panel.a1.book", "panel.a1.pages", "panel.a1.lighter", "panel.a1.hill"]);
    expect(plan.opening?.panels.map((p) => p.panel)).toEqual(["panel.a2.home", "panel.a2.office", "panel.a2.pithead"]);
    while (store.getSnapshot().seam!.phase !== "act") {
      if (store.getSnapshot().cutscene !== null) store.advanceCutscene(true);
      else store.advanceSeam();
    }
    expect(store.getSnapshot().actCard).toEqual({ act: 2 });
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

describe("from Act 2's boss to Act 3's day 1", () => {
  it("plays Act 2's closing with the Ledger, the heal, ACT THREE and Act 3's opening with the clerk, then the office with the Ball among its leads", () => {
    const { store } = storeAt(beforeTheBall());
    answerReward(store);
    const { obs, seam } = store.getSnapshot();
    expect(obs!.run).toMatchObject({ act: 3, day: 1 });
    expect(seam?.plan).toMatchObject({ act: 3, heal: { to: obs!.run.hp } });
    expect(pressThrough(store)).toEqual(["close", "2-closing:0", "2-closing:1", "2-closing:2", "heal", "act", "3-opening:0", "3-opening:1", "3-opening:2", "3-opening:3"]);
    expect(store.getSnapshot().seam).toBeNull();
    expect(followTheBall(store.getSnapshot().obs!.legal)).toBeDefined();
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
  it("lists the cutscenes Act 2 has seen, and plays one again from its first picture", () => {
    const { store } = storeAt(bossReward());
    answerReward(store);
    const session = store.currentSession()!;
    expect(session.scenes().map((c) => [c.id, c.panels.length])).toEqual([
      ["1-closing", 4],
      ["2-opening", 3],
    ]);
    pressThrough(store);
    store.replayCutscene("1-closing");
    expect(store.getSnapshot().cutscene).toMatchObject({ id: "1-closing", at: 0 });
    for (let i = 0; i < 4; i++) store.advanceCutscene();
    expect(store.getSnapshot().cutscene).toBeNull();
    expect(store.getSnapshot().seam).toBeNull();
  });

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

  it("tells an act's day 1 the same from a save with no journal (a frame's) as the step that began it told", () => {
    const { store: played } = storeAt(bossReward());
    answerReward(played);
    const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
    store.load(saveSession(noir, actTwo()));
    expect(store.getSnapshot().told?.office).toEqual(played.getSnapshot().told?.office);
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

  it("derives the Scenes from the run: none in Act 1, two in Act 2, four in Act 3", () => {
    const run = (act: 1 | 2 | 3) => ({ ...bossReward().run, act });
    expect([1, 2, 3].map((a) => scenesOf(noir, run(a as 1 | 2 | 3)).map((c) => c.id))).toEqual([[], ["1-closing", "2-opening"], ["1-closing", "2-opening", "2-closing", "3-opening"]]);
    // Regression (Her Mark 4a's look, nit): each button's name is its own; Act 2's two were both "Watch again: act 2".
    expect(scenesOf(noir, run(3)).map(sceneLabel)).toEqual([
      "Watch again: the end of act 1",
      "Watch again: the start of act 2",
      "Watch again: the end of act 2",
      "Watch again: the start of act 3",
    ]);
  });
});

describe("the cutscene player", () => {
  it("draws a picture full width with its line under it, a speaker's name under a spoken line, and the carbon's band set on it", async () => {
    await assets();
    const { store } = storeAt(bossReward());
    const run = { ...bossReward().run, act: 3 as const };
    const opening = scenesOf(noir, run).find((c) => c.id === "3-opening")!;
    const draw = (at: number) => plain(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Beats, { beat: { at: "cutscene", scene: { ...opening, at }, again: false }, next: () => {} }))));
    // The words table's seams (2026-12-09): Dot's one line on panel 2; panel 3 is a picture (its clerk's words cut).
    // Beside her face, as the intro's lines stand (the words build's lookers, 2026-12-09: quoted with her name, no face).
    expect(draw(1)).toContain("We can sue the Ashworth Trust over Ma's paper. You're the witness.");
    expect(draw(1)).not.toContain("DOT PRUITT");
    expect(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Beats, { beat: { at: "cutscene", scene: { ...opening, at: 1 }, again: false }, next: () => {} })))).toContain('data-speech="Dot Pruitt"');
    expect(draw(2)).not.toContain("THE CLERK");
    const carbon = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Beats, { beat: { at: "cutscene", scene: { ...opening, at: 1 }, again: false }, next: () => {} })));
    expect(tagsWith(carbon, { "data-set-words": "panel/a3.carbon" })).toHaveLength(1);
    expect(plain(carbon)).toContain("PAY TO THE ASHWORTH TRUST");
    // The Ledger in Act 2's closing: its masthead, STORY's headline and the smaller line under it (Her Mark 4b, W11: the
    // words table's new:act2-close-panel-3:below, which the words build left unset), set on the painting's bands.
    const closing = scenesOf(noir, { ...run }).find((c) => c.id === "2-closing")!;
    const ledger = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Beats, { beat: { at: "cutscene", scene: { ...closing, at: 2 }, again: false }, next: () => {} })));
    expect(plain(ledger)).toContain("THE HARROW LEDGER MAYOR LOST IN MINE FLOOD GORSKI ELECTED ASHWORTH TRUST SAYS MINERS STILL OWE");
    expect(tagsWith(ledger, { "data-set-words": "panel/ledger@2-closing" })).toHaveLength(1);
    expect(tagsWith(ledger, { "data-ledger": "below" })).toHaveLength(1);
    expect(tagsWith(ledger, { "data-ledger": "fold" })).toHaveLength(0);
  });
});
