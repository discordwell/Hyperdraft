// A room's bonus on the pages (A4 r1, the fixer, 2026-12-19; ask A1-optional-steps; mechanics/cage/steps.ts). The fight
// page draws the room's step by his plate, its words behind a hover; the reward page draws a step that costs the room's
// prize money as an offer of its own. Regression: the cage judged no step and offered none, and an offer the cage made on
// the reward page, with no drawing of its own, stood as a plain button reading "MECH".
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/bonus.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState, createLog, encSim, finishEncounter, gameForRun, newRun, observe, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, GameShape, Legal, ShellState } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { tiny } from "../../../../packages/shell/test/fixture/game.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState, seedsOf } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { stepLine } from "../../mechanics/cage/words.ts";
import type { CageState } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { CageCounts } from "../cage.tsx";
import { glyphs } from "../glyphs.tsx";
import client from "../index.tsx";
import type { BeastObs, BeastState, Model, Shape } from "../shape.tsx";
import { turnOf } from "../turn.tsx";
import { bonusTaken, rewardParts } from "../views.tsx";

const [DEV] = seedsOf("dev", 1);
const CASE = (key: string): CaseId => caseId(`beast_${key}`);
const html = (x: string): string => x.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");

/** A fight of this room's, with a deck of ten Surprise!. */
const fight = (key: string): GameState => encounterState(game, { caseId: CASE(key), difficulty: "regular", soured: false, deck: Array.from({ length: 10 }, () => ({ card: kindId("surprise"), upgraded: false })), relics: [], flags: [], hp: game.content.economy.maxHp }, 1);

/** The room's fight on a run's plan, won with every thing it holds shut behind one door: its reward page follows. `opens`: it is the run's first fight, which the opening's three things follow. */
function wonIn(key: string, opens = false): GameState {
  const state = cloneState(newRun(game, { seed: seed(DEV!), difficulty: "regular" }));
  const map = state.run.map!;
  const first = map.stops.find((x) => x.row === 0)!;
  map.at = first.id;
  map.taken.push(first.id);
  if (!opens) state.run.closed.push(CASE("lockers"));
  state.run.act = game.content.cases[CASE(key)]!.act;
  startEncounter({ game, state, log: createLog(false) }, { caseId: CASE(key), soured: false, street: { act: state.run.act, day: 1 } });
  const es = encSim({ game, state, log: createLog(false) });
  const s = es.enc.mech![CAGE] as unknown as CageState;
  const kinds = es.enc.enemies.map((e) => e.enemy as string);
  s.cells = [{ heads: kinds.length, kinds, classes: kinds.map(() => "safe" as const), row: 1, hundred: false }];
  s.cornered = {};
  es.enc.outcome = "victory";
  finishEncounter(es);
  return state;
}

const counts = (state: GameState): string => {
  const t = turnOf(game, state);
  if (t === null) throw new Error("no turn waits on the player");
  const store = new Store({ randomSeed: () => 1, strict: true, game: { ...tiny, glyphs }, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(CageCounts, { cage: t.cage, chalk: 0, box: { x: 0, y: 0, w: 220, h: 60 }, preview: null })));
};

function page(state: GameState, size: { readonly w: number; readonly h: number } = { w: 1440, h: 900 }, form?: "phone"): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(JSON.parse(JSON.stringify(state)) as BeastState);
  const b = form === undefined ? boxFor(size) : boxFor(size, form);
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box as DesignBox })));
}

const modelOf = (s: GameState): Model => {
  const o = { ...observe(game, s), turn: null, block: [], inCells: 0, wonLast: null, owed: [], fallen: [] } as BeastObs;
  const legal = o.legal.map((l) => ({ key: l.key as unknown as ActionKey, action: l.action })) as Legal<Shape>[];
  return { obs: o, shown: o, view: null, legal, aim: null, rest: null, scene: 0, shell: {} as ShellState };
};

describe("a room's bonus on the fight page", () => {
  it("stands by his plate, its name, what it asks and what it pays behind its hover", () => {
    const state = fight("tenant");
    const t = turnOf(game, state)!;
    expect(t.cage.step?.name).toBe("Stay for tea");
    const markup = counts(state);
    expect(markup).toContain('data-step="open"');
    expect(markup).toContain(`data-tip="${html("Bonus: Stay for tea")}" data-tip-line="${html(stepLine(t.cage.step!))}"`);
  });

  it("is not drawn in a room that has none", () => {
    expect(turnOf(game, fight("lockers"))!.cage.step).toBeUndefined();
  });
});

describe("a reward page behind the choice that is open now", () => {
  // Regression (2026-12-23, filmed): as the card he took went to his deck, the trophies of the lockers after it stood under
  // the cards as buttons reading TAKERELIC, and as the trophy went, the route's rooms under the lockers as TRAVEL.
  // What stands on such a page is rooms.test.tsx's ("a page that leaves").
  it("knows that it is behind", () => {
    const state = wonIn("moths", true);
    const cards = modelOf(state);
    const take = cards.legal.find((l) => l.action.t === "takeCard")!;
    const after = (s: GameState, l: (typeof cards.legal)[number]) => (step(gameForRun(game, s.run), s, l.action as never) as { state: GameState }).state;
    const taken = after(state, take);
    const next = modelOf(taken);
    expect(next.legal.some((l) => l.action.t === "takeRelic")).toBe(true);
    expect(rewardParts(cards)).toMatchObject({ behind: false, plain: [{ action: { t: "skipCard" } }] });
    expect(rewardParts({ ...next, shown: cards.obs })).toMatchObject({ behind: true });
    expect(rewardParts(next)).toMatchObject({ behind: false, plain: [{ action: { t: "leaveRelic" } }] });
    const route = modelOf(after(taken, next.legal.find((l) => l.action.t === "takeRelic")!));
    expect(route.legal.some((l) => l.action.t === "travel")).toBe(true);
    expect(rewardParts({ ...route, shown: next.obs })).toMatchObject({ behind: true });
  });
});

describe("a room's bonus on the reward page", () => {
  it("is an offer of its own, by its name, with its price and its pay, and no button reads MECH", () => {
    const state = wonIn("showers");
    const parts = rewardParts(modelOf(state));
    expect(parts.bonus.map((b) => b.name)).toEqual(["Wash the night off"]);
    expect(parts.bonus[0]!.k).not.toBeNull();
    expect(parts.plain.map((l) => l.action.t)).not.toContain("mech");
    const markup = page(state);
    expect(markup).toContain('data-region="bonus"');
    expect(markup).toContain(html(`For ${parts.bonus[0]!.price}: ${parts.bonus[0]!.gives}`));
    expect(markup).not.toContain(">MECH<");
    // Its popout goes on to the bonus's page in the wiki, on a desk and on a phone.
    for (const drawn of [markup, page(state, { w: 844, h: 390 }, "phone")]) expect(/data-region="bonus"[\s\S]*?<button[^>]*>/.exec(drawn)?.[0]).toContain('data-thing="t:bonus"');
  });

  // Regression (a fresh player on Hard, 2026-12-22, shots 0098 to 0100): once taken, the offer left the page, so the cards
  // slid 31 px, and what it healed stood over the page and took the next press, made on a card.
  it("keeps its place once it is taken, and says there what was given and what it healed, with the cards still to press", () => {
    const state = wonIn("showers");
    state.run.hp = 40;
    const phone = { w: 844, h: 390 };
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(JSON.parse(JSON.stringify(state)) as BeastState);
    const drawn = (size: { readonly w: number; readonly h: number }, form?: "phone"): string => {
      const b = form === undefined ? boxFor(size) : boxFor(size, form);
      if (!b.ok) throw new Error("no box");
      return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box as DesignBox })));
    };
    const cards = (markup: string): readonly string[] => [...markup.matchAll(/data-action-key="(takeCard[^"]*)"/g)].map((m) => m[1]!);
    const offered = drawn({ w: 1440, h: 900 });
    const offer = rewardParts(modelOf(state)).bonus[0]!;
    store.send({ kind: "act", key: offer.k! });
    const [desk, held] = [drawn({ w: 1440, h: 900 }), drawn(phone, "phone")];
    for (const markup of [desk, held]) {
      expect(markup).toMatch(/data-region="bonus"[^>]*>(?:(?!<button).)*data-bonus-taken=""/);
      expect(markup).toContain(html(`You gave up ${offer.price} for it, and healed 7.`));
      expect(markup).not.toContain('data-control="go-on"');
    }
    expect(cards(desk)).toEqual(cards(offered));
    expect(cards(desk).length).toBeGreaterThan(0);
    // The plate is laid out as the offer was: one style, so one height.
    const box = (markup: string, tag: string): string => new RegExp(`<${tag}[^>]*data-thing="t:bonus"[^>]*style="[^"]*(padding:6px 14px 6px 8px;min-height:0)`).exec(markup)?.[1] ?? "";
    expect(box(desk, "span")).toBe(box(offered, "button"));
    expect(box(desk, "span")).not.toBe("");
  });

  // Regression (seen on the pages, 2026-12-23): the opening after the first fight's cards offers the bonus too, and has
  // no pay line, so the bonus taken there left the page, and what it healed was said nowhere.
  it("keeps its place on the opening's three things too, where the first fight's bonus is still on offer", () => {
    const state = wonIn("showers", true);
    state.run.hp = 40;
    const clock = new ManualClock();
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    const legal = () => store.getSnapshot().model!.legal;
    store.loadFixture(JSON.parse(JSON.stringify(state)) as BeastState);
    store.send({ kind: "act", key: legal().find((l) => l.action.t === "takeCard")!.key });
    // The store takes no press for a moment after a page it turned by itself.
    clock.advance(1000);
    const at = store.getSnapshot().model!;
    expect(at.obs?.screen.view === "reward" && at.obs.screen.opening).toBe(true);
    store.send({ kind: "act", key: rewardParts(at).bonus[0]!.k! });
    const m = store.getSnapshot().model!;
    expect(m.obs?.screen.view === "reward" && m.obs.screen.opening).toBe(true);
    expect(bonusTaken(m)).toEqual({ name: "Wash the night off", gave: Number(/\d+/.exec(rewardParts(at).bonus[0]!.price)![0]), healed: 7 });
    expect(client.views.over(m)).toBeNull();
  });

  // Regression (beast-wiki, 2026-12-20): the phone's reward page drew no bonus, and left it out of its ways too, so the
  // offer was out of a finger's reach.
  it("is an offer of its own on a phone too, a finger's row above the ways out, at every size a phone is held", () => {
    const state = wonIn("showers");
    const parts = rewardParts(modelOf(state));
    for (const size of [{ w: 844, h: 390 }, { w: 932, h: 430 }, { w: 800, h: 360 }, { w: 750, h: 340 }]) {
      const markup = page(state, size, "phone");
      expect(markup, `${size.w}x${size.h}`).toContain('data-region="bonus"');
      expect(markup, `${size.w}x${size.h}`).toContain(html(parts.bonus[0]!.name));
    }
  });
});
