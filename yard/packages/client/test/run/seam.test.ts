// The seam between acts on the client (rule 186; story-v3 BUILD 5, K1 and K2): from the boss's last reward choice, the
// boss's close, the closing cutscene, the heal, the act card, the opening cutscene, then the next act's office on day 1
// with its call and the cold open as its one pin; no fight shows before the pin is followed. Every picture a cutscene
// names is in the catalog; the notebook plays them again; a save on a later act's day 1 opens on its office again.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { legalActions, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { Store } from "../../src/shared/app/store.ts";
import { scenesOf } from "../../src/shared/app/seam.ts";
import { catalogRow } from "../../src/shared/assets/resolve.ts";
import { SET_WORDS } from "../../src/run/set-words.ts";
import { CutscenePlayer, panelBox } from "../../src/run/Seam.tsx";
import { CaseCard } from "../../src/run/CaseCard.tsx";
import { COLD_OPEN_FIRST, sceneLabel } from "../../src/run/hub/Office.tsx";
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
    if (s.seam === null || s.seam.phase === "office") break;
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

describe("from Act 1's boss's last reward to Act 2's office (rule 186)", () => {
  it("plays the close, the closing, the heal, the act card and the opening, then the office: no fight before the pin", () => {
    const { store } = storeAt(bossReward());
    answerReward(store);
    const s = store.getSnapshot();
    expect(s.obs!.run).toMatchObject({ act: 2, day: 1 });
    expect(s.obs!.screen.view).toBe("encounter");
    expect(s.screen).toBe("board");
    expect(s.intro).toBeNull();
    const beats = pressThrough(store);
    expect(beats).toEqual(["close", "1-closing:0", "1-closing:1", "1-closing:2", "1-closing:3", "heal", "act", "2-opening:0", "2-opening:1", "2-opening:2"]);
    const office = store.getSnapshot();
    expect(office.seam?.phase).toBe("office");
    expect(office.screen).toBe("board");
    expect(office.hub).toEqual({ at: "office" });
    // The act's call is the office's first passage, on its day 1.
    expect(office.told?.office[0]?.leads).toEqual([]);
  });

  it("shows the heal as the HP bar from what the boss left to all of it, and the act card with its name and no line", () => {
    const { store } = storeAt(bossReward(30));
    answerReward(store);
    const plan = store.getSnapshot().seam!.plan;
    // 30 + 5 as the case closed (rule 96); all of the 35 missing between the acts (Regular).
    expect(plan.heal).toEqual({ from: 35, to: 70, max: 70 });
    expect([plan.act, plan.name]).toEqual([2, "Black Water"]);
    expect(plan.closing?.panels.map((p) => p.panel)).toEqual(["panel.a1.book", "panel.a1.pages", "panel.a1.lighter", "panel.a1.hill"]);
    expect(plan.opening?.panels.map((p) => p.panel)).toEqual(["panel.a2.home", "panel.a2.office", "panel.a2.pithead"]);
    while (store.getSnapshot().seam!.phase !== "act") {
      if (store.getSnapshot().cutscene !== null) store.advanceCutscene(true);
      else store.advanceSeam();
    }
    expect(store.getSnapshot().actCard).toEqual({ act: 2, name: "Black Water" });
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

  it("holds the office's map shut on day 1, and following the pin shows the cold open's card with no call on it, then the fight", async () => {
    await assets();
    const { store, clock } = storeAt(bossReward());
    answerReward(store);
    pressThrough(store);
    store.goHub({ at: "map" });
    expect(store.getSnapshot().hub).toEqual({ at: "office" });
    const markup = render(store);
    expect(tagsWith(markup, { "data-region": "office" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-region": "encounter" })).toHaveLength(0);
    // Rule 107: the cold open first, on the cot, the lamp, the map and the door. Regression (Her Mark 4a's look,
    // finding 7): they gave rule 109's day-off reason, which the map and the door are not.
    for (const thing of ["cot", "lamp_books", "wall_map", "door"]) {
      const tags = tagsWith(markup, { "data-thing": thing, "data-closed": "true" });
      expect(tags, thing).toHaveLength(1);
      expect(tags[0], thing).toContain(COLD_OPEN_FIRST.replace(/'/g, "&#x27;"));
      expect(tags[0], thing).not.toContain("No day off");
    }
    store.goHub({ at: "file" });
    const file = render(store);
    expect(tagsWith(file, { "data-control": "follow-cold-open" })).toHaveLength(1);
    // Regression (Her Mark 4a's look, finding 12): the card held its name and FOLLOW alone; it shows its facts.
    const coldCard = file.slice(file.indexOf("data-cold-open="));
    expect(coldCard.slice(0, coldCard.indexOf("</article>"))).toMatch(/data-hint="(boot|lens|lips|key|book)"[^]*data-lead-days="1"/);
    expect(tagsWith(file, { "data-cold-open": store.getSnapshot().obs!.screen.view === "encounter" ? (store.getSnapshot().obs!.screen as { case: { id: string } }).case.id : "" })).toHaveLength(1);
    store.setSettings({ speed: "normal" });
    store.followColdOpen();
    const after = store.getSnapshot();
    expect(after.seam).toBeNull();
    expect(after.screen).toBe("intro");
    expect(after.intro).toMatchObject({ day: 1 });
    const card = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(CaseCard, { intro: after.intro! })));
    expect(tagsWith(card, { "data-call": "true" })).toHaveLength(0);
    clock.advance(10_000);
    expect(store.getSnapshot().screen).toBe("encounter");
  });

  it("follows the pin when an action is sent through the page's hooks during the seam", () => {
    const { store } = storeAt(bossReward());
    answerReward(store);
    const end = store.getSnapshot().obs!.legal.find((l) => l.action.t === "endTurn");
    expect(end).toBeDefined();
    expect(store.press(end!.key)).toBeNull();
    expect(store.getSnapshot().seam).toBeNull();
  });
});

describe("from Act 2's boss to Act 3's office", () => {
  it("plays Act 2's closing with the Ledger, the heal, THE LONG NIGHT and Act 3's opening with the clerk", () => {
    const { store } = storeAt(bossReward(40, 3));
    answerReward(store);
    expect(store.getSnapshot().obs!.run).toMatchObject({ act: 3, day: 1 });
    expect(pressThrough(store)).toEqual(["close", "2-closing:0", "2-closing:1", "2-closing:2", "heal", "act", "3-opening:0", "3-opening:1", "3-opening:2", "3-opening:3"]);
    expect(store.getSnapshot().seam?.plan).toMatchObject({ act: 3, name: "The Long Night", heal: { from: 45, to: 70 } });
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
    store.followColdOpen();
    store.replayCutscene("1-closing");
    expect(store.getSnapshot().cutscene).toMatchObject({ id: "1-closing", at: 0 });
    for (let i = 0; i < 4; i++) store.advanceCutscene();
    expect(store.getSnapshot().cutscene).toBeNull();
    expect(store.getSnapshot().seam).toBeNull();
  });

  it("opens a run saved on Act 2's day 1 before its first action on Act 2's office, and one saved after it on the fight", () => {
    const { store } = storeAt(bossReward());
    answerReward(store);
    const state = actTwo();
    expect(state.run).toMatchObject({ act: 2, day: 1 });
    const journal = store.currentSession()!.journal;
    const slot = memoryStore();
    writeSave(slot, envelopeOf(noir, state, journal, NEW_CLIENT_PROFILE, null));
    const resumed = new Store({ game: noir, clock: new ManualClock(), storage: slot, strict: true, randomSeed: () => 1 });
    expect(resumed.continueRun()).toBe(true);
    expect(resumed.getSnapshot().seam?.phase).toBe("office");
    expect(resumed.getSnapshot().screen).toBe("board");
    // An action taken in Act 2: the save opens on the fight.
    const end = resumed.getSnapshot().obs!.legal.find((l) => l.action.t === "endTurn")!;
    resumed.setSettings({ speed: "instant" });
    expect(resumed.press(end.key)).toBeNull();
    const again = new Store({ game: noir, clock: new ManualClock(), storage: slot, strict: true, randomSeed: () => 1 });
    expect(again.continueRun()).toBe(true);
    expect(again.getSnapshot().seam).toBeNull();
  });

  it("tells the act's call in its office from a save of its day 1 with no journal (a frame's)", () => {
    const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
    store.load(saveSession(noir, actTwo()));
    store.showSeam({ phase: "office" });
    expect(store.getSnapshot().told?.office.map((p) => [p.speaker, p.leads])).toEqual([["phone", []]]);
  });

  // Regression (Her Mark 4a, the integrator): the act card a seam's act beat put up stood over every save loaded after it
  // (the frames pass loads frame after frame in one page: 28 frames drew ACT TWO · BLACK WATER over their own state).
  it("leaves no act card over the next save loaded, or over a run continued from the title on the act card", () => {
    const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
    store.load(saveSession(noir, actTwo()));
    store.showSeam({ phase: "act" });
    expect(store.getSnapshot().actCard).toEqual({ act: 2, name: "Black Water" });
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
    expect(resumed.getSnapshot().seam?.phase).toBe("office");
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
    expect(draw(1)).toContain("“We can sue the Ashworth Trust over Ma's paper. You're the witness.” DOT PRUITT");
    expect(draw(2)).not.toContain("THE CLERK");
    const carbon = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(CutscenePlayer, { scene: { ...opening, at: 1 }, frame: frameAt(1024, 768), next: () => {} })));
    expect(tagsWith(carbon, { "data-set-words": "panel/a3.carbon" })).toHaveLength(1);
    expect(plain(carbon)).toContain("PAY TO THE ASHWORTH TRUST");
    // The Ledger in Act 2's closing: its masthead and STORY's headline, no fold line.
    const closing = scenesOf(noir, { ...run }).find((c) => c.id === "2-closing")!;
    const ledger = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(CutscenePlayer, { scene: { ...closing, at: 2 }, frame: frameAt(1024, 768), next: () => {} })));
    expect(plain(ledger)).toContain("THE HARROW LEDGER MAYOR LOST IN MINE FLOOD GORSKI ELECTED");
    expect(tagsWith(ledger, { "data-ledger": "fold" })).toHaveLength(0);
  });
});
