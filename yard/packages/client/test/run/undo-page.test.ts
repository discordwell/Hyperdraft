// The owner, 2026-12-24: "It should also let you undo shopping decisions and choices when you haven't moved on yet". A
// choice between two cases is taken back on the page: he stands where he stood when he made it, and nothing on that page
// is told, paid or played again. How far a run goes back: shared/there-and-back.test.ts.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import type { ActNo, BoardView, Difficulty, GameState } from "@yard/core";
import { noir } from "@yard/content-noir";
import { rand } from "@yard/sim";
import { fxOf } from "../../src/encounter/fx/fx.ts";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { pageKey } from "../../src/shared/app/page-keys.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { STANDS } from "../../src/shared/session/lines.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { memoryStore, readSave } from "../../src/shared/session/save.ts";
import { Session } from "../../src/shared/session/session.ts";
import { Undo, undoThere } from "../../src/shared/ui/Undo.tsx";
import { frameAt } from "../encounter/helpers.ts";
import { morning, shown, won } from "../shared/stands.ts";
import { testStore } from "../shared/store-runs.ts";

beforeAll(() => ["HTMLInputElement", "HTMLTextAreaElement"].forEach((el) => vi.stubGlobal(el, class {})));
afterAll(() => void vi.unstubAllGlobals());

/** The page of a state, all of it he sees, and a press on the first thing of a kind. */
function at(state: GameState) {
  const { store, clock } = shown(state);
  const now = () => (({ screen, shown, obs, view, hub, page, ask, told, room, receipt, journal, seam, cutscene, dayCase, undoTakes }) => ({ screen, shown, obs, view, hub, page, ask, told, room, receipt, journal: [...journal], seam, cutscene, dayCase, undo: undoTakes }))(store.getSnapshot());
  const press = (...kinds: readonly string[]): void => {
    const { legal } = store.getSnapshot().obs!;
    expect(store.press((legal.find((l) => kinds.includes(l.action.t)) ?? legal[0]!).key)).toBeNull();
    clock.advance(5000);
  };
  return { store, clock, now, press };
}
const undoOf = (store: Store): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Undo, { frame: frameAt(1728, 934) })));
/** The way back as its page lists it; with `to`, he goes to the last line that ends so. */
function way(store: Store, to?: string): readonly string[] {
  store.openWay(true);
  const { lines } = store.way()!;
  if (to !== undefined) store.goTo(lines.findLast((l) => l.says.endsWith(to))!.at);
  store.openWay(false);
  return lines.map((l) => `${l.day ?? ""} ${l.says}${l.where === "here" ? " <" : ""}`.trim());
}
const free = () => morning((run) => Object.assign(run, { day: 6, gold: 400, actLog: { ...run.actLog, followed: 3, lastOffDuty: 0 } }));
const PAID = ["takeRelic", "takeCard", "skipCard", "takeThing"];

it("one press on UNDO after another brings back the shop he left, what he had not bought yet, and with the first thing bought the look before the day was taken", () => {
  const { store, clock, now, press } = at(free());
  store.askDayOff("fence");
  const before = now();
  expect(store.takeDayOff(store.currentSession()!.lookDayOff("fence")!.legal.find((l) => l.action.t === "buyCard")!.key)).toBeNull();
  clock.advance(1000);
  const bought = now();
  expect(bought).toMatchObject({ screen: "fence", undo: expect.stringMatching(/ bought$/) });
  press("buyCard");
  press("leaveFence");
  expect(now()).toMatchObject({ screen: "board", undo: "shop left" });
  store.undo();
  expect(now().screen).toBe("fence");
  store.undo();
  expect(now()).toEqual(bought);
  store.undo();
  expect(now()).toEqual(before);
  expect(store.undo()).toBe(false);
});

// Regression (a player, 2026-12-24): after a page opened again the day off and the first thing bought went back in two presses.
it.each(["regular", "hard"] as const)("it does so in a page opened again too, on %s", (difficulty) => {
  for (let n = 1; n < 40; n++) {
    const storage = memoryStore(), s = Session.newRun(noir, { seed: n, difficulty }, { mode: "run", store: storage, profile: NEW_CLIENT_PROFILE }), r = rand(n);
    const buys = () => (s.obs().legal.some((l) => l.action.t === "offDuty" && l.action.what === "fence") ? s.lookDayOff("fence")!.legal.find((l) => l.action.t === "buyCard") : undefined);
    for (let i = 0; i < 600 && s.obs().screen.view !== "over" && buys() === undefined; i++) s.act(s.obs().legal[Math.floor(r.next() * s.obs().legal.length)]!.key);
    const buy = buys();
    if (buy === undefined) continue;
    const { store, clock } = testStore(noir, storage);
    store.load(s);
    store.askDayOff("fence");
    const before = store.getSnapshot().obs;
    clock.advance(1000);
    expect(store.takeDayOff(buy.key)).toBeNull();
    clock.advance(1000);
    const l = readSave(storage, noir);
    if (l.kind !== "ok") throw new Error("no save");
    const again = Session.resume(noir, l.envelope, storage);
    again.recall();
    expect([again.undoDepth(), again.undo() !== false, again.obs()]).toEqual([s.undoDepth(), true, before]);
    return;
  }
  throw new Error("no run of these has money for the shop");
});

// The lead, 2026-12-24: "a pale UNDO that says it in one sentence when pointed at".
it("UNDO stands pale on Hard where a choice stands, and says why", () => {
  const visit = (difficulty: Difficulty) => {
    const { list, days } = noir.content.callers!, c = list.find((x) => x.id === "friday_money")!;
    const { store, clock } = at(morning({ act: c.act, day: c.on?.day ?? days[0]!, called: list.filter((x) => x.id !== c.id).map((x) => ({ id: x.id, way: "", act: x.act, day: 0 })) }, difficulty));
    expect(undoOf(store)).toBe("");
    expect(store.press((store.getSnapshot().obs!.screen as BoardView).caller!.ways.find((w) => w.label === "Give it back to a family that paid it")!.key!)).toBeNull();
    clock.advance(1000);
    return undoOf(store);
  };
  expect(visit("regular")).not.toContain("aria-disabled");
  const pale = visit("hard");
  expect(pale).toContain('aria-disabled="true"');
  expect(pale).toContain(STANDS.stop);
});

// Regression (2026-12-24): under the pictures between two acts UNDO was gone, and Z turned them on.
it("UNDO stands over every picture his step brought, and there its key takes the step back", () => {
  for (const [act, difficulty] of [[1, "regular"], [2, "hard"]] as const) {
    const seen = new Set<string>();
    for (let on = 0; on < 40; on++) {
      // The boss's pay answered, and `on` pictures later: a page that has seen none of them each time.
      const { store, now, press } = at(won(morning({ act: act as ActNo, day: 12 }, difficulty), noir.content.acts[act - 1]!.boss.fallback));
      let before = now();
      while (store.getSnapshot().seam === null) [before] = [now(), press(...PAID)];
      for (let i = 0; i < on; i++) store.getSnapshot().cutscene !== null ? store.advanceCutscene() : store.advanceSeam();
      const s = store.getSnapshot(), what = s.seam?.phase;
      if (what === undefined) break;
      seen.add(what);
      expect([undoThere(s), undoOf(store).includes('data-control="undo"')], what).toEqual([true, true]);
      pageKey({ key: "z", preventDefault: () => undefined } as unknown as KeyboardEvent, store);
      expect(now(), what).toEqual(before);
    }
    expect([...seen], `Act ${act}, ${difficulty}`).toEqual(["close", "closing", "heal", "act", "opening"]);
  }
});

it("the way back on Regular has a line for each turn of the case, and before it for the reward and the morning, and each leads there and forward again", () => {
  const { store, now, press } = at(won(morning({ day: 3, leads: [] }), "the_gray_homburg"));
  store.openWay(true);
  expect(store.way()).toBeNull();
  const reward = now();
  while (store.getSnapshot().screen === "reward") press("takeRelic");
  const early = now();
  expect(way(store, "Reward")).toEqual(["4 Now <", "3 Reward"]);
  expect(now()).toMatchObject({ ...reward, undo: null });
  expect(way(store, "Where you were")).toEqual(["4 Where you were", "3 Reward <"]);
  expect(now()).toEqual({ ...early, hub: expect.anything() });
  // Out at a case he is where it begins.
  press("follow");
  expect(store.undo()).toBe(false);
  expect(store.getSnapshot().stands).toBe("case");
  const turn = now(), name = store.currentSession()!.caseTitle();
  press("endTurn");
  press("endTurn");
  const last = now();
  expect(way(store, "turn 1")).toEqual(["4 Now <", "Turn 2", `${name}: turn 1`]);
  expect(now()).toEqual(turn);
  expect(store.undo()).toBe(false);
  store.openWay(true);
  expect(store.way()!.ends).toBe(STANDS.case);
  store.openWay(false);
  expect(way(store, "Where you were")).toEqual(["4 Where you were", "Turn 2", `${name}: turn 1 <`]);
  expect(now()).toEqual(last);
});

// Regression (the lead, 2026-12-24): the newest line named the day of the last step, not the one that step had begun, so
// the morning after a shop was the shop's day, and an act's first morning the last act's twelfth.
it("its newest line names the day he stands on: after a shop, and on an act's first morning", () => {
  const shop = at(free());
  shop.store.askDayOff("fence");
  expect(shop.store.takeDayOff(shop.store.currentSession()!.lookDayOff("fence")!.legal.find((l) => l.action.t === "buyCard")!.key)).toBeNull();
  shop.clock.advance(1000);
  expect(way(shop.store)).toEqual(["6 Now <", "Morning"]);
  shop.press("leaveFence");
  expect(way(shop.store, "Morning")).toEqual(["7 Now <", "6 Morning"]);
  expect(way(shop.store)).toEqual(["7 Where you were", "6 Morning <"]);
  const boss = at(won(morning({ day: 12 }), "the_ledger_cage"));
  while (boss.now().obs!.run.act === 1) boss.press(...PAID);
  expect(way(boss.store, "Reward")).toEqual(["1 Now <", "12 Reward"]);
  expect(way(boss.store)).toEqual(["1 Where you were", "12 Reward <"]);
});

// Regression (seen, 2026-12-24): the hand, the piles, END TURN and UNDO stayed off the table until his next move.
it("lays the fight's table again when he goes back into it from its end", () => {
  const first = firstTurnState(noir, "fulton_street_at_dawn", { oneBlow: true });
  const { store, clock } = shown({ ...first, run: { ...first.run, hp: 1 } }, { mode: "run", speed: "normal" });
  const fx = fxOf(store), quiet = () => { for (let t = 0; t < 60_000 && store.getSnapshot().busy; t += 250) clock.advance(250); clock.advance(3000); };
  quiet();
  for (let turn = 0; turn < 5 && fx.getEnding() === null; turn++) {
    expect(store.press(store.endTurnKey()!)).toBeNull();
    quiet();
  }
  expect([fx.getEnding(), store.undo()]).toEqual(["lost", true]);
  expect([store.getSnapshot().screen, fx.getEnding(), fx.active()]).toEqual(["encounter", null, []]);
});
