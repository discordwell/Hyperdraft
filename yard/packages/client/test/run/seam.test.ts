// The seam between acts on the client (rule 186; story-v3 BUILD 5, K1 and K2): from the boss's last reward choice, the
// boss's close, the closing cutscene, the heal, the act card, the opening cutscene, then the next act's cold open, its
// name over the fight's first frame (BUILD-WORDS W3: no office on an act's day 1, no call, no case card). Every picture a
// cutscene names is in the catalog; the notebook plays them again; a save on a later act's day 1 opens on the fight.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { legalActions, observe, step } from "@yard/core";
import { narrate } from "@yard/protocol";
import { BALL_EXHIBITS, LAPEL_LAMP, noir } from "@yard/content-noir";
import { relicId } from "@yard/core";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { Store } from "../../src/shared/app/store.ts";
import { scenesOf } from "../../src/shared/app/seam.ts";
import { catalogRow } from "../../src/shared/assets/resolve.ts";
import { SET_WORDS } from "../../src/run/set-words.ts";
import { CutscenePlayer, panelBox } from "../../src/run/Seam.tsx";
import { sceneLabel } from "../../src/run/hub/Office.tsx";
import { saveSession, seamState } from "../../src/shared/hooks/fixtures.ts";
import { memoryStore, envelopeOf, writeSave } from "../../src/shared/session/save.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { assets, frameAt, render, tagsWith } from "../encounter/helpers.ts";

const plain = (markup: string): string => markup.replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");

/** The act before `act` at its boss's reward screen, day 12: the boss relic, then the rare card (the seam fixture). */
const bossReward = (hp = 30, act: 2 | 3 = 2): GameState => seamState(noir, act, hp);

function storeAt(state: GameState): { readonly store: Store; readonly clock: ManualClock } {
  const clock = new ManualClock();
  const store = new Store({ game: noir, clock, storage: null, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  store.load(saveSession(noir, state));
  return { store, clock };
}

/** The state after the boss's reward is answered as answerReward answers it: Act 2's day 1, its cold open. */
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

  it("lays a painting out 16:9 with room for its lines at 1024 and 1440", () => {
    for (const [w, h] of [
      [1024, 768],
      [1440, 900],
    ] as const) {
      const box = panelBox(frameAt(w, h));
      expect(Math.round((box.w / box.h) * 900)).toBe(1600);
      expect(h - box.h).toBeGreaterThanOrEqual(190);
    }
  });
});

describe("from Act 1's boss's last reward to Act 2's cold open (rule 186)", () => {
  // BUILD-WORDS W3: the opening's last picture goes straight to the cold open's fight, its name over the first frame;
  // there is no office on day 1 (WORDS rule 8: its one choice was the cold open) and no call.
  it("plays the close, the closing, the heal, the act card and the opening, then the cold open's fight with its name", async () => {
    await assets();
    const { store } = storeAt(bossReward());
    answerReward(store);
    const s = store.getSnapshot();
    expect(s.obs!.run).toMatchObject({ act: 2, day: 1 });
    expect(s.obs!.screen.view).toBe("encounter");
    expect(s.screen).toBe("board");
    expect(s.caseName).toBeNull();
    const beats = pressThrough(store);
    expect(beats).toEqual(["close", "1-closing:0", "1-closing:1", "1-closing:2", "1-closing:3", "heal", "act", "2-opening:0", "2-opening:1", "2-opening:2"]);
    const fight = store.getSnapshot();
    expect(fight.seam).toBeNull();
    expect(fight.screen).toBe("encounter");
    const coldOpen = (fight.obs!.screen as { case: { name: string } }).case.name;
    expect(fight.caseName?.name).toBe(coldOpen);
    const markup = render(store);
    expect(tagsWith(markup, { "data-region": "encounter" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-region": "office" })).toHaveLength(0);
    expect(tagsWith(markup, { "data-case-name": coldOpen.replace(/'/g, "&#x27;") })).toHaveLength(1);
    // No call in the office's telling on day 1, and nothing on a page.
    expect(fight.told?.office).toEqual([]);
  });

  it("shows the heal as the HP bar from what the boss left to all of it, and the act card with its number and no name", () => {
    const { store } = storeAt(bossReward(30));
    answerReward(store);
    const plan = store.getSnapshot().seam!.plan;
    // 30 + 5 as the case closed (rule 96); all of the 35 missing between the acts (Regular).
    expect(plan.heal).toEqual({ from: 35, to: 70, max: 70 });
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

  it("ends the seam on the fight when an action is sent through the page's hooks during it", () => {
    const { store } = storeAt(bossReward());
    answerReward(store);
    const end = store.getSnapshot().obs!.legal.find((l) => l.action.t === "endTurn");
    expect(end).toBeDefined();
    expect(store.press(end!.key)).toBeNull();
    expect(store.getSnapshot().seam).toBeNull();
  });
});

describe("from Act 2's boss to Act 3's cold open", () => {
  it("plays Act 2's closing with the Ledger, the heal, ACT THREE and Act 3's opening with the clerk, then the Ball", () => {
    const { store } = storeAt(bossReward(40, 3));
    answerReward(store);
    expect(store.getSnapshot().obs!.run).toMatchObject({ act: 3, day: 1 });
    expect(store.getSnapshot().seam?.plan).toMatchObject({ act: 3, heal: { from: 45, to: 70 } });
    expect(pressThrough(store)).toEqual(["close", "2-closing:0", "2-closing:1", "2-closing:2", "heal", "act", "3-opening:0", "3-opening:1", "3-opening:2", "3-opening:3"]);
    expect(store.getSnapshot().seam).toBeNull();
    expect(store.getSnapshot().caseName?.name).toBe((store.getSnapshot().obs!.screen as { case: { name: string } }).case.name);
  });
});

// The 4d look, finding 2: with Act 2's lamp pin, three exhibits and Head Start, the Ball's papers were served before its
// first frame. Its start played under the cutscenes, so the fight opened on its second beat, the eulogy said under the
// seam and Ashworth never seen at the lectern.
describe("the Ball when its start serves the papers", () => {
  it("opens on Ashworth at the lectern with his eulogy, held to be read, then his thanks and the dark room", () => {
    const state = bossReward(40, 3);
    state.run.flags.push(LAPEL_LAMP, ...BALL_EXHIBITS.slice(0, 3));
    state.run.relics.push(relicId("float"));
    const clock = new ManualClock();
    const store = new Store({ game: noir, clock, storage: null, strict: true, randomSeed: () => 1 });
    store.setSettings({ speed: "instant" });
    store.load(saveSession(noir, state));
    answerReward(store);
    expect(store.getSnapshot().obs!.screen).toMatchObject({ view: "encounter", case: { name: "The Civic Improvement Ball" } });
    // The papers served by the start, as the engine played it.
    expect(store.getSnapshot().obs!.screen).toMatchObject({ stage: { line: { says: "Thank you, Mr. Sloane. I'll read every word." } } });
    store.setSettings({ speed: "normal" });
    pressThrough(store);
    const first = store.getSnapshot();
    expect(first.seam).toBeNull();
    expect(first.stage?.place.plate).toBe("bg/case/the_civic_improvement_ball");
    expect(first.stage?.people.map((p) => p.who)).toContain("ashworth");
    expect(first.stage?.line?.says).toBe("Ambrose Hale gave his whole life to this city.");
    expect(first.caseName?.name).toBe("The Civic Improvement Ball");
    // Nine words at a reader's pace before anything takes the line's place.
    clock.advance(2000);
    expect(store.getSnapshot().stage?.line?.says).toBe("Ambrose Hale gave his whole life to this city.");
    for (let i = 0; i < 40 && store.getSnapshot().stage?.line?.says !== "Thank you, Mr. Sloane. I'll read every word."; i++) clock.advance(100);
    expect(store.getSnapshot().stage?.place.dark).toBeUndefined();
    for (let i = 0; i < 100; i++) clock.advance(100);
    const after = store.getSnapshot();
    expect(after.stage?.line?.says).toBe("Thank you, Mr. Sloane. I'll read every word.");
    expect(after.stage?.place.dark).toBe(true);
    expect(after.stage?.people.map((p) => p.who)).not.toContain("ashworth");
  });

  // The 4d look, smaller things: the log called him "Ashworth" for the eulogy (his id: the start's fill had taken him
  // off the stage it named speakers from) and "Alderman Ashworth" for the thanks.
  it("logs the eulogy and the thanks under the one name the stage gives him", () => {
    let s = bossReward(40, 3);
    s.run.flags.push(LAPEL_LAMP, ...BALL_EXHIBITS.slice(0, 3));
    s.run.relics.push(relicId("float"));
    let lines: string[] = [];
    while (s.screen.screen === "reward") {
      const legal = legalActions(noir, s);
      const a = (legal.find((l) => l.action.t === "takeRelic") ?? legal.find((l) => l.action.t === "skipCard"))!.action;
      const r = step(noir, s, a);
      if (!r.ok) throw new Error("reward");
      lines = narrate(r.events, observe(noir, s), observe(noir, r.state));
      s = r.state;
    }
    expect(lines).toContain("Alderman Ashworth: “Ambrose Hale gave his whole life to this city.”");
    expect(lines).toContain("Alderman Ashworth: “Thank you, Mr. Sloane. I'll read every word.”");
    expect(lines.filter((l) => /^ashworth: /i.test(l))).toEqual([]);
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

  it("opens a run saved on Act 2's day 1, before its first action or after it, on the fight; before it, with its name", () => {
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
    expect(resumed.getSnapshot().screen).toBe("encounter");
    expect(resumed.getSnapshot().caseName).not.toBeNull();
    // An action taken in Act 2: the save opens on the fight.
    const end = resumed.getSnapshot().obs!.legal.find((l) => l.action.t === "endTurn")!;
    resumed.setSettings({ speed: "instant" });
    expect(resumed.press(end.key)).toBeNull();
    const again = new Store({ game: noir, clock: new ManualClock(), storage: slot, strict: true, randomSeed: () => 1 });
    expect(again.continueRun()).toBe(true);
    expect(again.getSnapshot().seam).toBeNull();
    expect(again.getSnapshot().caseName).toBeNull();
  });

  it("tells nothing for an act's day 1 from a save with no journal (a frame's): no call, no office", () => {
    const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
    store.load(saveSession(noir, actTwo()));
    expect(store.getSnapshot().told).toBeNull();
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
    const draw = (at: number) => plain(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(CutscenePlayer, { scene: { ...opening, at }, frame: frameAt(1024, 768), next: () => {} }))));
    // The words table's seams (2026-12-09): Dot's one line on panel 2; panel 3 is a picture (its clerk's words cut).
    // Beside her face, as the intro's lines stand (the words build's lookers, 2026-12-09: quoted with her name, no face).
    expect(draw(1)).toContain("We can sue the Ashworth Trust over Ma's paper. You're the witness.");
    expect(draw(1)).not.toContain("DOT PRUITT");
    expect(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(CutscenePlayer, { scene: { ...opening, at: 1 }, frame: frameAt(1024, 768), next: () => {} })))).toContain('data-speech="Dot Pruitt"');
    expect(draw(2)).not.toContain("THE CLERK");
    const carbon = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(CutscenePlayer, { scene: { ...opening, at: 1 }, frame: frameAt(1024, 768), next: () => {} })));
    expect(tagsWith(carbon, { "data-set-words": "panel/a3.carbon" })).toHaveLength(1);
    expect(plain(carbon)).toContain("PAY TO THE ASHWORTH TRUST");
    // The Ledger in Act 2's closing: its masthead, STORY's headline and the smaller line under it (Her Mark 4b, W11: the
    // words table's new:act2-close-panel-3:below, which the words build left unset), set on the painting's bands.
    const closing = scenesOf(noir, { ...run }).find((c) => c.id === "2-closing")!;
    const ledger = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(CutscenePlayer, { scene: { ...closing, at: 2 }, frame: frameAt(1024, 768), next: () => {} })));
    expect(plain(ledger)).toContain("THE HARROW LEDGER MAYOR LOST IN MINE FLOOD GORSKI ELECTED ASHWORTH TRUST SAYS MINERS STILL OWE");
    expect(tagsWith(ledger, { "data-set-words": "panel/ledger@2-closing" })).toHaveLength(1);
    expect(tagsWith(ledger, { "data-ledger": "below" })).toHaveLength(1);
    expect(tagsWith(ledger, { "data-ledger": "fold" })).toHaveLength(0);
  });
});
