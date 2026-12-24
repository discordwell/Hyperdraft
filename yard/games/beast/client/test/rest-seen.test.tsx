// Ask beast T7-rest-seen: a rest at a stop with one way on went straight on, so the rest, the next day and the move
// into the next room were one step and the page opened on the next fight with no word of the rest. The step's heal
// before its fight began is kept, and stands over the page the run came to until it is pressed.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CaseId, GameEvent, GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState, createLog, encSim, finishEncounter, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import type { Committed, GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { game } from "../../content/index.ts";
import type { CageState } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import client from "../index.tsx";
import type { Model, Shape } from "../engine.tsx";
import { healedWords } from "../fight.tsx";
import type { BeastObs, BeastState, Healer } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { healedBefore, healedOf, slice } from "../slice.tsx";
import { overOf, route } from "../views.tsx";
import { script } from "./scripted.ts";

const heal = (n: number): GameEvent => ({ e: "hp", unit: { unit: "player" }, delta: n, after: 50 + n, cause: "heal" }) as GameEvent;
const started = { e: "encounterStarted" } as unknown as GameEvent;

describe("a rest the run went straight on from", () => {
  it("is what the step healed before its fight began, and nothing for a heal inside the fight or none", () => {
    expect(healedBefore([heal(12), started, heal(3)])).toBe(12);
    expect(healedBefore([{ block: "day", label: "", children: [heal(5), heal(2)] }, started])).toBe(7);
    expect(healedBefore([started, heal(3)])).toBeNull();
    expect(healedBefore([])).toBeNull();
  });

  it("stands over the fight the run came to, and goes when pressed", () => {
    const frame = script(null).frames.find((f) => f.tags.includes("page:fight") && f.save !== null)!;
    const fight: BeastObs = client.engine.observe(frame.save as never);
    const board = { ...fight, turn: null, screen: { view: "board" } } as unknown as BeastObs;
    const step = { key: "travel:x", action: { t: "travel", stop: "x" }, before: { ...board, legal: [] }, after: fight, shown: [heal(12), started], lines: [], ended: null } as unknown as Committed<Shape>;
    const local = slice.onStep!(step, slice.init());
    // A travel that healed on its way names no healer the page knows: it says the heal alone (LN674).
    expect(local.rest).toEqual({ heal: 12, by: "other" });
    const model: Model = { obs: fight, shown: fight, view: null, legal: [], aim: null, rest: local.rest, scene: 0, shell: {} as never };
    expect(client.views.over(model)?.name).toBe("rested");
    const seen = slice.update(local, { t: "restSeen" }, fight);
    expect(client.views.over({ ...model, rest: seen.rest })).toBeNull();
    // Regression (G2 r1 integrator, 2026-12-17): its control moves the game on, so it says so as the page contract marks
    // it; unmarked, the input loop's play spec pressed the end turn under it.
    const over = client.views.over(model)!;
    const b = boxFor({ w: 1024, h: 768 });
    if (!b.ok) throw new Error("no box");
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(over.view as never, { model, send: () => {}, box: b.box } as never)));
    expect(markup).toMatch(/<button[^>]*data-move-on="rest-seen"[^>]*data-control="go-on"|<button[^>]*data-control="go-on"[^>]*data-move-on="rest-seen"/);
  });
});

// LN674 (the Mac's browser check of the hosted build, 2026-12-20): after Wash the night off, a bonus taken on an Unknown
// room's reward page in place of its prize money, the page said "YOU SLEPT." with the health and GO ON. Every heal off a
// fight was read as the Rest room's sleep: a bonus's, and the heal between acts, which stood over the act's seam.
describe("a heal off a fight", () => {
  const engine = client.engine;
  const CASE = (key: string): CaseId => caseId(`beast_${key}`);

  /** The step that presses `key` on `state`, as the session commits it, and the page it comes to. */
  function stepOn(state: BeastState, key: string) {
    const before = engine.observe(state);
    const r = engine.step(state, key as never);
    if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
    const after = engine.observe(r.state);
    const committed = { key, action: r.action, before, after, shown: r.log, lines: [], ended: null } as unknown as Committed<Shape>;
    const local = slice.onStep!(committed, slice.init());
    const model = slice.model({ obs: after, shown: after, view: null, legal: engine.legal(after), local, shell: {} as never } as never);
    return { state: r.state, committed, local, model };
  }

  /** A room's fight won with every thing behind one door, at 40 health: its reward page follows (test/steps.test.ts's way). */
  function wonIn(key: string): BeastState {
    const state = cloneState(newRun(game, { seed: seed(7), difficulty: "regular" }));
    const map = state.run.map!;
    const first = map.stops.find((x) => x.row === 0)!;
    map.at = first.id;
    map.taken.push(first.id);
    state.run.hp = 40;
    state.run.closed.push(CASE("lockers"));
    startEncounter({ game, state, log: createLog(false) }, { caseId: CASE(key), soured: false, street: { act: 1, day: 1 } });
    const es = encSim({ game, state, log: createLog(false) });
    const cage = es.enc.mech![CAGE] as unknown as CageState;
    const room = game.content.cases[CASE(key)]!.enemies.map((x) => x.enemy as string);
    (cage as { cells: unknown }).cells = [{ heads: room.length, kinds: room, classes: room.map(() => "safe"), row: 1, hundred: false }];
    es.enc.outcome = "victory";
    finishEncounter(encSim({ game, state, log: createLog(false) }));
    return state as GameState as BeastState;
  }

  it("names the bonus that healed him on its reward page, and never a Rest", () => {
    const state = wonIn("showers");
    const o = engine.observe(state);
    const offer = o.screen.view === "reward" ? (o.screen.hub ?? [])[0] : undefined;
    expect(offer?.name).toBe("Wash the night off");
    const s = stepOn(state, offer!.key as string);
    expect(s.local.rest).toEqual({ heal: s.state.run.hp - state.run.hp, by: { bonus: "Wash the night off" } });
    expect(s.local.rest!.heal).toBeGreaterThan(0);
    // Regression (a fresh player on Hard, 2026-12-22, shots 0098 to 0100): this stood over the whole reward page, and took
    // the press on a card made next. Its place on the page says it, as the step is drawn and after (test/bonus.test.tsx).
    expect(overOf(s.model as Model)).toBeNull();
    expect(overOf({ ...(s.model as Model), shown: engine.observe(state) })).toBeNull();
    const words = healedWords(s.local.rest!.by);
    expect(words.said).toContain("Wash the night off");
    expect(words.label(7)).not.toMatch(/\bRest\b/);
  });

  it("is the heal between acts on the step that ends an act, drawn after the act's seam, and never names a Rest", () => {
    const boss = script(null).frames.find((f) => f.id === FRAME.bossTrophies)!;
    let state = boss.save as BeastState;
    let last: ReturnType<typeof stepOn> | null = null;
    for (let i = 0; i < 8 && state.run.act === 1; i++) {
      const legal = engine.legal(engine.observe(state));
      last = stepOn(state, (legal.find((l) => l.action.t === "takeRelic") ?? legal[0]!).key as string);
      state = last.state;
    }
    expect(state.run.act).toBe(2);
    expect(last!.local.rest?.by).toBe("acts");
    expect(last!.local.rest!.heal).toBeGreaterThan(0);
    // The seam's pictures first (the act's closing comes before its heal), then what it healed: over the page the run
    // came to, or drawn by the run page itself.
    const model = last!.model as Model;
    expect(model.seam).toBeTruthy();
    expect(overOf(model)).toBe("scene");
    expect(overOf({ ...model, scene: 99 })).toBe(route(model).view === "run" ? null : "rested");
    expect(healedWords("acts").said).not.toMatch(/\bRest\b/);
    // Regression (played, 2026-12-23): the next act's first fight began behind both, heard over the pictures, and everybody
    // stood there when they were gone. The step plays on to the fight he came to, and waits there until he has gone on.
    const left = engine.observe(boss.save as BeastState);
    expect(route(model).view).toBe("fight");
    for (const m of [model, { ...model, scene: 99 }]) expect([client.views.over(m)?.holds, client.views.over({ ...m, shown: left })?.holds]).toEqual([true, undefined]);
    // Regression (seen on the clock, 2026-12-23): where the act's close was seen before and is not played, the heal stood at
    // once over the page he left, with the health he had there. It waits for the act; after a scene it stands at once.
    const stands = (m: Partial<Model>) => overOf({ ...model, scene: 99, ...m });
    expect([stands({ seam: null, shown: left }), stands({ seam: null }), stands({ shown: left })]).toEqual([null, "rested", "rested"]);
    const { run } = engine.observe(state);
    const b = boxFor({ w: 1024, h: 768 });
    if (!b.ok) throw new Error("no box");
    const going = { ...model, scene: 99, shown: left };
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(client.views.over(going)!.view as never, { model: going, send: () => {}, box: b.box } as never)));
    expect(/data-rested-health[\s\S]*?(\d+)\/(\d+)/.exec(html.replace(/<!-- -->/g, ""))?.slice(1)).toEqual([String(run.hp), String(run.maxHp)]);
  });

  it("names a Rest only for the Rest room's sleep", () => {
    const by: readonly Healer[] = ["rest", "acts", "other", { bonus: "Wash the night off" }];
    for (const b of by) {
      const w = healedWords(b);
      const all = [w.said, w.label(5), w.line(5), w.chip(5), w.note, w.noteLine(5)].join(" ");
      expect(/\bRest\b/.test(all), JSON.stringify(b)).toBe(b === "rest");
    }
  });

  it("is kept with what healed him: the Rest room's sleep, and none for a step from a fight", () => {
    const rested = { key: "offDuty:rest", action: { t: "offDuty", what: "rest" }, before: { run: { hp: 40 }, screen: { view: "board" } }, after: { run: { hp: 61 }, screen: { view: "board" } }, shown: [heal(21)] } as unknown as Committed<Shape>;
    expect(healedOf(rested)).toEqual({ heal: 21, by: "rest" });
    const fought = { key: "endTurn:press", action: { t: "endTurn" }, before: { run: { hp: 40 }, screen: { view: "encounter" } }, after: { run: { hp: 44 }, screen: { view: "reward" } }, shown: [heal(4)] } as unknown as Committed<Shape>;
    expect(healedOf(fought)).toBeNull();
  });
});
