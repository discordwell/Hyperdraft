// The owner, 2026-12-24: "It should also let you undo shopping decisions and choices when you haven't moved on yet". A
// choice between two cases is taken back on the page: he stands where he stood when he made it, and nothing on that page
// is told, paid or played again.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ActNo, BoardView, CaseId, Difficulty, FenceView, GameState } from "@yard/core";
import { cardLabel, contentHash, createLog, finishEndedEncounters, initialRun, SCHEMA, seed, startEncounter } from "@yard/core";
import { noir } from "@yard/content-noir";
import { fxOf } from "../../src/encounter/fx/fx.ts";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { pageKey } from "../../src/shared/app/page-keys.ts";
import type { Snapshot } from "../../src/shared/app/store.ts";
import { Store } from "../../src/shared/app/store.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { STANDS } from "../../src/shared/session/lines.ts";
import { Session } from "../../src/shared/session/session.ts";
import { memoryStore, readSave } from "../../src/shared/session/save.ts";
import { Undo, undoThere } from "../../src/shared/ui/Undo.tsx";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { rand } from "@yard/sim";
import { frameAt } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";

const run = (act: ActNo, day: number, difficulty: Difficulty = "regular") => ({ ...initialRun(noir, { seed: seed(1), difficulty, forced: {}, hp: 50, gold: 400, relics: [], flags: [] }), act, day });

/** A case won on `day` of `act`, at its reward. */
function won(act: ActNo, day: number, caseId: string, difficulty?: Difficulty): GameState {
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run: run(act, day, difficulty), screen: { screen: "board" } };
  const sim = { game: noir, state, log: createLog(false) };
  startEncounter(sim, { caseId: caseId as CaseId, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error(`${caseId} did not start`);
  state.screen.enc.outcome = "victory";
  finishEndedEncounters(sim);
  return state;
}

/** A page of a run as he sees it. */
const page = (s: Snapshot) => ({ screen: s.screen, shown: s.shown, obs: s.obs, view: s.view, hub: s.hub, page: s.page, ask: s.ask, told: s.told, room: s.room, receipt: s.receipt, journal: [...s.journal], seam: s.seam, cutscene: s.cutscene, dayCase: s.dayCase, undo: s.undoTakes });

function at(state: GameState): { readonly store: Store; readonly clock: ManualClock; readonly now: () => ReturnType<typeof page>; readonly press: (t: string) => void } {
  const { store, clock } = testStore();
  store.load(saveSession(noir, state));
  const press = (t: string): void => {
    clock.advance(1000);
    expect(store.press(store.getSnapshot().obs!.legal.find((l) => l.action.t === t)!.key)).toBeNull();
  };
  return { store, clock, now: () => page(store.getSnapshot()), press };
}

describe("UNDO between two cases", () => {
  it("brings the reward back from the office, and it can be chosen again", () => {
    const { store, clock, now, press } = at(won(1, 3, "the_gray_homburg"));
    while (store.getSnapshot().obs!.legal.some((l) => l.action.t === "takeRelic")) press("takeRelic");
    clock.advance(1000);
    const before = now();
    expect(before.screen).toBe("reward");
    press("takeCard");
    clock.advance(1000);
    store.goHub({ at: "office" });
    store.goHub({ at: "map" });
    const after = now().obs;
    expect(now()).toMatchObject({ screen: "board", undo: expect.stringMatching(/ taken$/) });
    expect(undoThere(store.getSnapshot())).toBe(true);
    expect(store.undo()).toBe(true);
    expect(now()).toEqual(before);
    press("takeCard");
    expect(now().obs).toEqual(after);
  });

  it("brings back a day off's look with the first thing done there, by one press", () => {
    const { store, clock, now } = at({ schema: SCHEMA, contentHash: contentHash(noir.content), run: { ...run(1, 6), actLog: { followed: 3, lastOffDuty: 0 } }, screen: { screen: "board" } });
    store.askDayOff("fence");
    const before = now();
    const look = store.currentSession()!.lookDayOff("fence")!;
    const buys = look.legal.filter((l) => l.action.t === "buyCard");
    clock.advance(1000);
    expect(store.takeDayOff(buys[0]!.key)).toBeNull();
    clock.advance(1000);
    const bought = now();
    expect(bought).toMatchObject({ screen: "fence", undo: expect.stringMatching(/ bought$/) });
    expect(store.press(buys[1]!.key)).toBeNull();
    clock.advance(1000);
    expect(store.press(store.getSnapshot().obs!.legal.find((l) => l.action.t === "leaveFence")!.key)).toBeNull();
    clock.advance(1000);
    expect(now()).toMatchObject({ screen: "board", undo: "shop left" });
    // One by one, the last first: he is in the shop again, then without the second card, then before the day was taken.
    store.undo();
    expect(now().screen).toBe("fence");
    store.undo();
    expect(now()).toEqual(bought);
    store.undo();
    expect(now()).toEqual(before);
    expect(store.undo()).toBe(false);
  });

  // Regression (a player, 2026-12-24): after a page opened again the day off and the first thing bought went back in two presses.
  it.each(["regular", "hard"] as const)("does so in a page opened again too, on %s", { timeout: 60_000 }, (difficulty) => {
    let shops = 0;
    for (let n = 1; n < 40 && shops === 0; n++) {
      const storage = memoryStore();
      const s = Session.newRun(noir, { seed: n, difficulty }, { mode: "run", store: storage, profile: NEW_CLIENT_PROFILE });
      const r = rand(n);
      const shop = () => s.obs().legal.some((l) => l.action.t === "offDuty" && l.action.what === "fence") && s.lookDayOff("fence")!.legal.some((l) => l.action.t === "buyCard");
      for (let i = 0; i < 600 && s.obs().screen.view !== "over" && !shop(); i++) {
        const { legal } = s.obs();
        s.act(legal[Math.floor(r.next() * legal.length)]!.key);
      };
      if (!shop()) continue;
      shops++;
      const { store, clock } = testStore(noir, storage);
      store.load(s);
      store.askDayOff("fence");
      const before = store.getSnapshot().obs;
      clock.advance(1000);
      expect(store.takeDayOff(s.lookDayOff("fence")!.legal.find((l) => l.action.t === "buyCard")!.key)).toBeNull();
      clock.advance(1000);
      const l = readSave(storage, noir);
      if (l.kind !== "ok") throw new Error("no save");
      const again = Session.resume(noir, l.envelope, storage);
      again.recall();
      expect(again.undoDepth()).toBe(s.undoDepth());
      expect(again.undo()).not.toBe(false);
      expect(again.obs()).toEqual(before);
    }
    expect(shops).toBe(1);
  });

  // The lead, 2026-12-24: "a pale UNDO that says it in one sentence when pointed at".
  it("stands pale on Hard where a choice stands, and says why", () => {
    const visit = (difficulty: Difficulty) => {
      const c = noir.content.callers!.list.find((x) => x.id === "friday_money")!;
      const called = noir.content.callers!.list.filter((x) => x.id !== c.id).map((x) => ({ id: x.id, way: "", act: x.act, day: 0 }));
      const t = at({ schema: SCHEMA, contentHash: contentHash(noir.content), run: { ...run(c.act, c.on?.day ?? noir.content.callers!.days[0]!, difficulty), called }, screen: { screen: "board" } } as unknown as GameState);
      const undo = () => renderToStaticMarkup(createElement(StoreContext.Provider, { value: t.store }, createElement(Undo, { frame: frameAt(1728, 934) })));
      expect(undo()).toBe("");
      t.clock.advance(1000);
      const { screen } = t.store.getSnapshot().obs!;
      expect(t.store.press((screen as BoardView).caller!.ways.find((w) => w.label === "Give it back to a family that paid it")!.key!)).toBeNull();
      t.clock.advance(1000);
      return undo();
    };
    expect(visit("regular")).not.toContain("aria-disabled");
    const pale = visit("hard");
    expect(pale).toContain('aria-disabled="true"');
    expect(pale).toContain(STANDS.stop);
  });

  it("brings the boss's reward back from the next act, and from the pictures before it", () => {
    const { store, clock, now } = at(won(1, 12, "the_ledger_cage"));
    const answer = () => store.getSnapshot().obs!.legal.find((l) => ["takeRelic", "takeCard", "skipCard", "takeThing"].includes(l.action.t))!.key;
    let before = now();
    for (let n = 0; n < 9 && store.getSnapshot().obs!.run.act === 1; n++) {
      clock.advance(1000);
      before = now();
      expect(store.press(answer())).toBeNull();
    }
    expect(store.getSnapshot().seam).not.toBeNull();
    store.undo();
    expect(now()).toEqual(before);
    store.press(answer());
    for (let n = 0; n < 40 && store.getSnapshot().seam !== null; n++) {
      if (store.getSnapshot().cutscene !== null) store.advanceCutscene();
      else store.advanceSeam();
    }
    expect(now()).toMatchObject({ screen: "board", hub: { at: "office" } });
    store.undo();
    expect(now()).toEqual(before);
  });

  // Regression (2026-12-24): under the pictures between two acts UNDO was gone, and Z turned them on.
  it("stands over every picture his step brought, and there its key takes the step back", () => {
    for (const el of ["HTMLInputElement", "HTMLTextAreaElement"]) if (!(el in globalThis)) (globalThis as unknown as Record<string, unknown>)[el] = class {};
    /** The boss's pay answered, and `on` pictures later: a page that has seen none of them each time. */
    const beatsIn = (act: ActNo, difficulty: Difficulty, on: number) => {
      const t = at(won(act, 12, noir.content.acts.find((a) => a.act === act)!.boss.fallback, difficulty));
      let before = t.now();
      for (let n = 0; n < 12 && t.store.getSnapshot().seam === null; n++) {
        t.clock.advance(1000);
        before = t.now();
        const { legal } = t.store.getSnapshot().obs!;
        expect(t.store.press((legal.find((l) => ["takeRelic", "takeCard", "skipCard", "takeThing"].includes(l.action.t)) ?? legal[0]!).key)).toBeNull();
      }
      t.clock.advance(1000);
      for (let i = 0; i < on; i++) t.store.getSnapshot().cutscene !== null ? t.store.advanceCutscene() : t.store.advanceSeam();
      return { ...t, before };
    };
    for (const [act, difficulty] of [[1, "regular"], [1, "hard"], [2, "regular"], [2, "hard"]] as const) {
      const seen = new Set<string>();
      for (let on = 0; on < 40; on++) {
        const { store, now, before } = beatsIn(act, difficulty, on);
        const s = store.getSnapshot(), what = s.seam?.phase;
        if (what === undefined) break;
        seen.add(what);
        expect(undoThere(s), what).toBe(true);
        expect(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Undo, { frame: frameAt(1728, 934) })))).toContain('data-control="undo"');
        pageKey({ key: "z", preventDefault: () => undefined } as unknown as KeyboardEvent, store);
        expect(now(), what).toEqual(before);
      }
      expect([...seen], `Act ${act}, ${difficulty}`).toEqual(["close", "closing", "heal", "act", "opening"]);
    }
  });

  it("does not stand over a scene the casebook plays again", () => {
    const { store } = at(won(2, 3, "glass_plates"));
    store.press(store.getSnapshot().obs!.legal[0]!.key);
    expect(undoThere(store.getSnapshot())).toBe(true);
    const scene = store.currentSession()!.scenes()[0]!;
    store.replayCutscene(scene.id);
    expect(store.getSnapshot().cutscene).not.toBeNull();
    expect(undoThere(store.getSnapshot())).toBe(false);
  });

  it("goes back from the morning of a day with its own case, and once he has gone out to it on Regular alone", () => {
    const morning = (difficulty: Difficulty) => {
      const t = at(won(2, 11, "glass_plates", difficulty));
      let before = t.now();
      for (let n = 0; n < 9 && t.store.getSnapshot().dayCase === null; n++) {
        t.clock.advance(1000);
        before = t.now();
        const { legal } = t.store.getSnapshot().obs!;
        expect(t.store.press((legal.find((l) => l.action.t === "takeRelic") ?? legal.find((l) => l.action.t === "skipCard") ?? legal[0]!).key)).toBeNull();
        t.clock.advance(1000);
      }
      expect(t.store.getSnapshot().dayCase).not.toBeNull();
      return { ...t, before };
    };
    const back = morning("hard");
    expect(back.store.undo()).toBe(true);
    expect(back.now()).toEqual(back.before);
    for (const difficulty of ["hard", "regular"] as const) {
      const gone = morning(difficulty);
      gone.store.toDayCase();
      gone.clock.advance(5000);
      expect(gone.now().screen).toBe("encounter");
      expect(gone.store.undo()).toBe(difficulty === "regular");
      if (difficulty === "regular") expect(gone.now()).toEqual(gone.before);
    }
  });

  // A page opened again brings back on Hard what the save says goes back (undo-stops.soak.test.ts), and no more.
  it("keeps what went back on a day with its own case until he has gone out to it, on Hard", () => {
    const storage = memoryStore();
    const { store, clock } = testStore(noir, storage);
    store.load(new Session(noir, won(2, 11, "glass_plates", "hard"), { mode: "run", store: storage, profile: NEW_CLIENT_PROFILE }));
    const saved = () => {
      const l = readSave(storage, noir);
      return l.kind === "ok" ? (l.envelope.back ?? 0) : null;
    };
    for (let n = 0; n < 9 && store.getSnapshot().dayCase === null; n++) {
      clock.advance(1000);
      const { legal } = store.getSnapshot().obs!;
      expect(store.press((legal.find((l) => l.action.t === "takeRelic") ?? legal.find((l) => l.action.t === "skipCard") ?? legal[0]!).key)).toBeNull();
      clock.advance(1000);
    }
    expect(store.getSnapshot().dayCase).not.toBeNull();
    expect(saved()).toBe(store.currentSession()!.undoDepth());
    expect(saved()).toBeGreaterThan(0);
    store.toDayCase();
    expect(saved()).toBe(0);
  });

  it("lists the way back on Regular: a line for each turn, case, reward and morning, and each leads there and forward again", () => {
    const { store, clock, now, press } = at(won(1, 3, "the_gray_homburg"));
    store.openWay(true);
    expect(store.way()).toBeNull();
    while (store.getSnapshot().screen === "reward") {
      const { legal } = store.getSnapshot().obs!;
      press((legal.find((l) => l.action.t === "takeRelic") ?? legal[0]!).action.t);
      clock.advance(1000);
    }
    const morning = now();
    press("follow");
    clock.advance(5000);
    const turn = now();
    for (const _ of [1, 2]) (press("endTurn"), clock.advance(5000));
    const last = now();
    const name = store.currentSession()!.caseTitle();
    store.openWay(true);
    const says = () => store.way()!.lines.map((l) => `${l.day ?? ""} ${l.says}${l.where === "here" ? " <" : ""}`.trim());
    expect(says()).toEqual(["4 Now <", "Turn 2", `${name}: turn 1`, "Morning", "3 Reward"]);
    const to = (what: string) => store.goTo(store.way()!.lines.find((l) => l.says.endsWith(what))!.at);
    to("turn 1");
    expect(now()).toMatchObject({ ...turn, undo: expect.any(String) });
    to("Morning");
    expect(now()).toEqual({ ...morning, hub: expect.anything() });
    expect(says()).toEqual(["4 Where you were", `${name}`, "Morning <", "3 Reward"]);
    to("Where you were");
    expect(now()).toEqual(last);
    // Something else done in the morning, and what lay ahead is gone.
    to("Morning");
    store.askDayOff("rest");
    store.openWay(false);
    expect(store.getSnapshot().wayOpen).toBe(false);
  });

  // Regression (the lead, 2026-12-24): the newest line named the day of the last step, not the one that step had begun, so
  // the morning after a shop was the shop's day, and an act's first morning the last act's twelfth.
  it("names the day he stands on in its newest line: after a shop, and on an act's first morning", () => {
    const lines = (store: Store) => {
      store.openWay(true);
      const said = store.way()!.lines.map((l) => `${l.day ?? ""} ${l.says}${l.where === "here" ? " <" : ""}`.trim());
      store.openWay(false);
      return said;
    };
    const back = (store: Store) => {
      store.openWay(true);
      store.goTo(store.way()!.lines.at(-1)!.at);
      store.openWay(false);
    };
    const shop = at({ schema: SCHEMA, contentHash: contentHash(noir.content), run: { ...run(1, 6), actLog: { followed: 3, lastOffDuty: 0 } }, screen: { screen: "board" } });
    shop.store.askDayOff("fence");
    shop.clock.advance(1000);
    expect(shop.store.takeDayOff(shop.store.currentSession()!.lookDayOff("fence")!.legal.find((l) => l.action.t === "buyCard")!.key)).toBeNull();
    expect(lines(shop.store)).toEqual(["6 Now <", "Morning"]);
    shop.press("leaveFence");
    shop.clock.advance(1000);
    expect(shop.now().obs!.run.day).toBe(7);
    expect(lines(shop.store)).toEqual(["7 Now <", "6 Morning"]);
    back(shop.store);
    expect(lines(shop.store)).toEqual(["7 Where you were", "6 Morning <"]);

    const boss = at(won(1, 12, "the_ledger_cage"));
    while (boss.store.getSnapshot().obs!.run.act === 1) {
      boss.clock.advance(1000);
      expect(boss.store.press(boss.store.getSnapshot().obs!.legal.find((l) => ["takeRelic", "takeCard", "skipCard", "takeThing"].includes(l.action.t))!.key)).toBeNull();
    }
    expect(boss.now().obs!.run).toMatchObject({ act: 2, day: 1 });
    expect(lines(boss.store)).toEqual(["1 Now <", "12 Reward"]);
    back(boss.store);
    expect(lines(boss.store)).toEqual(["1 Where you were", "12 Reward <"]);
  });

  // From a try-out of a long way back (2026-12-24): the choice one regrets is what one looks for on the list.
  it("says on the list what was taken at a reward and bought in a shop, and that nothing was", () => {
    const line = (store: Store, what: string) => {
      store.openWay(true);
      const { says, took, day } = store.way()!.lines.find((l) => l.says.startsWith(what))!;
      return { says, took, day };
    };
    const reward = (last: "takeCard" | "skipCard") => {
      const { store, clock, press } = at(won(1, 3, "the_gray_homburg"));
      const { deck, relics } = store.getSnapshot().obs!.run;
      while (store.getSnapshot().screen === "reward") {
        press(store.getSnapshot().obs!.legal.some((l) => l.action.t === "takeRelic") ? "takeRelic" : last);
        clock.advance(1000);
      }
      const { run } = store.getSnapshot().obs!;
      const cards = run.deck.filter((c) => !deck.some((d) => d.uid === c.uid)).map((c) => ({ name: cardLabel(c), art: `card/${c.card}` }));
      return { ...line(store, "Reward"), gained: [...run.relics.filter((r) => !relics.some((x) => x.relic === r.relic)).map((r) => ({ name: r.name, art: `relic/${r.relic}` })), ...cards], cards };
    };
    const took = reward("takeCard");
    expect(took.day, "the reward was the day before").toBe(3);
    expect(took.cards).toHaveLength(1);
    expect(took).toMatchObject({ says: "Reward", took: took.gained });
    const left = reward("skipCard");
    expect(left).toMatchObject({ says: left.gained.length === 0 ? "Reward: nothing taken" : "Reward", took: left.gained });

    const { store, clock } = at({ schema: SCHEMA, contentHash: contentHash(noir.content), run: { ...run(1, 6), actLog: { followed: 3, lastOffDuty: 0 } }, screen: { screen: "board" } });
    store.askDayOff("fence");
    clock.advance(1000);
    const look = store.currentSession()!.lookDayOff("fence")!;
    const card = (look.screen as FenceView).cards[0]!.card;
    store.takeDayOff(look.legal.find((l) => l.action.t === "buyCard" && l.action.card === card.card)!.key);
    expect(line(store, "Morning").took).toEqual([{ name: cardLabel(card), art: `card/${card.card}` }]);
  });

  // Regression (seen, 2026-12-24): the hand, the piles, END TURN and UNDO stayed off the table until his next move.
  it("lays the fight's table again when he goes back into it from its end, won or lost", { timeout: 60_000 }, () => {
    const ends = new Set<string>();
    for (const [hp, maxHp] of [[2000, 2000], [1, 70]] as const) {
      const { store, clock } = testStore();
      const start = won(1, 3, "the_gray_homburg");
      store.load(saveSession(noir, { ...start, run: { ...start.run, hp, maxHp }, screen: { screen: "board" } }));
      store.setSettings({ speed: "normal" });
      const fx = fxOf(store);
      const quiet = () => {
        for (let t = 0; t < 60_000 && store.getSnapshot().busy; t += 250) clock.advance(250);
        clock.advance(1000);
      };
      const r = rand(3);
      for (let i = 0; i < 400 && store.getSnapshot().screen !== "room9"; i++) {
        const { legal } = store.getSnapshot().obs!;
        const was = store.getSnapshot().screen;
        const { key } = legal[Math.floor(r.next() * legal.length)]!;
        expect(store.press(key)).toBeNull();
        quiet();
        const how = fx.getEnding();
        if (was !== "encounter" || how === null) continue;
        ends.add(how);
        expect(store.undo()).toBe(true);
        expect(store.getSnapshot().screen).toBe("encounter");
        expect(fx.getEnding()).toBeNull();
        expect(fx.active()).toEqual([]);
        clock.advance(1000);
        expect(store.press(key)).toBeNull();
        quiet();
      }
    }
    expect([...ends].sort()).toEqual(["lost", "won"]);
  });

  it("stands as it stood wherever he goes back to on Regular, in the middle of what is being told too", { timeout: 60_000 }, () => {
    const clock = new ManualClock();
    const store = new Store({ game: noir, clock, storage: memoryStore(), strict: true, randomSeed: () => 7 });
    store.newRun("regular");
    while (store.getSnapshot().prologue !== null) store.advancePrologue(true);
    const on = (ms: number) => {
      for (let t = 0; t < ms; t += 250) clock.advance(250);
    };
    const quiet = () => {
      on(1000);
      for (let i = 0; i < 80 && store.getSnapshot().busy; i++) on(1000);
      for (let i = 0; i < 40 && store.getSnapshot().seam !== null; i++) store.getSnapshot().cutscene !== null ? store.advanceCutscene() : store.advanceSeam();
      on(1000);
    };
    const stands = () => {
      const { screen, shown, obs, view, room, receipt, journal } = store.getSnapshot();
      return { screen, shown, obs, view, room, receipt, journal: [...journal] };
    };
    const r = rand(5);
    let way: { readonly key: string; readonly page: ReturnType<typeof stands> }[] = [];
    quiet();
    for (let i = 0; i < 160 && store.getSnapshot().screen !== "room9"; i++) {
      const { legal } = store.getSnapshot().obs!;
      const key = legal[Math.floor(r.next() * legal.length)]!.key;
      way.push({ key, page: stands() });
      expect(store.press(key)).toBeNull();
      if (r.chance(0.15)) {
        // Before it is told to its end, or after.
        if (r.chance(0.5)) quiet();
        else on(300);
        const to = Math.floor(r.next() * way.length);
        if (r.chance(0.5)) {
          for (; way.length > to; way = way.slice(0, -1)) {
            expect(store.undo()).toBe(true);
            expect(stands()).toEqual(way.at(-1)!.page);
          }
        } else {
          const was = way[to]!;
          store.goTo(to);
          expect(stands()).toEqual(was.page);
          if (r.chance(0.5)) {
            store.goTo(way.length - 1);
            expect(stands()).toEqual(way.at(-1)!.page);
            way = way.slice(0, -1);
          } else way = way.slice(0, to);
        }
      }
      quiet();
    }
    expect(store.errors).toEqual([]);
    expect(store.timeline.errors).toEqual([]);
  });
});
