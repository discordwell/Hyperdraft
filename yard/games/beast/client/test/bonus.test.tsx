// A room's bonus on the pages (A4 r1, the fixer, 2026-12-19; ask A1-optional-steps; mechanics/cage/steps.ts). The fight
// page has one sign of the room's step on the cage, the thumb and what it pays, its words behind a hover; the reward page draws a step that costs the room's
// prize money as an offer of its own. Regression: the cage judged no step and offered none, and an offer the cage made on
// the reward page, with no drawing of its own, stood as a plain button reading "MECH".
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/bonus.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState, createLog, encSim, finishEncounter, newRun, observe, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, GameShape, Legal, ShellState } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState, seedsOf } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import type { CageState } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import client from "../index.tsx";
import { CageSlips, payRows } from "../pay.tsx";
import type { BeastObs, BeastState, Model, Shape } from "../shape.tsx";
import { turnOf } from "../turn.tsx";
import { bonusTaken, bonusAsks, rewardParts } from "../views.tsx";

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

function page(state: GameState, size: { readonly w: number; readonly h: number } = { w: 1440, h: 900 }, form?: "phone"): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(JSON.parse(JSON.stringify(state)) as BeastState);
  const b = form === undefined ? boxFor(size) : boxFor(size, form);
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box as DesignBox })));
}

const modelOf = (s: GameState): Model => {
  const o = { ...observe(game, s), turn: null, block: [], inCells: 0, bosses: [], wonLast: null, owed: [], fallen: [] } as BeastObs;
  const legal = o.legal.map((l) => ({ key: l.key as unknown as ActionKey, action: l.action })) as Legal<Shape>[];
  return { obs: o, shown: o, view: null, legal, aim: null, rest: null, scene: 0, shell: {} as ShellState };
};

const stepIn = (key: string) => turnOf(game, fight(key))!.cage.step;

const PHONE = { w: 844, h: 390 };
const FORMS = [["a desk", undefined], ["a phone", "phone"]] as const;
const drawn = (key: string, form?: "phone"): string => page(fight(key), form === undefined ? undefined : PHONE, form);
/** The bonus's sign alone, with a store of its own: the words behind it, the pictures on it in order, and its number. */
function sign(step: ReturnType<typeof stepIn>, won = false): { readonly now: string; readonly lit: boolean; readonly line: string; readonly glyphs: readonly string[]; readonly n: string } | null {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(CageSlips, { cage: { pays: { at: 0, rungs: [], shut: [] }, ...(step === undefined ? {} : { step }) }, won, preview: null, rect: { x: 0, y: 0, w: 300, h: 200 }, plate: null })));
  if (!markup.includes("data-step=")) return null;
  return {
    now: /data-step="(\w+)"/.exec(markup)![1]!,
    lit: markup.includes('data-lit=""'),
    line: /data-tip-line="([^"]*)"/.exec(markup)![1]!,
    glyphs: [...markup.matchAll(/data-glyph="(\w+)"/g)].map((m) => m[1]!),
    n: markup.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, ""),
  };
}

// As asked, 2026-12-23: an icon and its number on the page and no sentence beside it; the words are under the pointer.
describe("a room's bonus on the fight page", () => {
  it.each(FORMS)("is one sign on the cage, the thumb and what it pays, on %s", (_, form) => {
    const markup = drawn("tenant", form);
    expect(markup.match(/data-step=/g)).toHaveLength(1);
    expect(/<[^>]*data-step="open"[^>]*>/.exec(markup)?.[0]).toContain('data-thing="t:bonus"');
    // No words of it stand on the page, on a caption or beside the sign.
    expect(markup.replace(/<[^>]*>/g, " ")).not.toMatch(/bonus/i);
  });

  it("says what it asks and what it pays in its words, and in a row of a phone's cage", () => {
    const step = stepIn("tenant")!;
    expect(sign(step)).toEqual({ now: "open", lit: false, line: html("Shut him in without his once getting out of the cage. It pays 7 health."), glyphs: ["liked", "health"], n: "7" });
    expect(payRows(turnOf(game, fight("tenant"))!.cage.pays, step).at(-1)).toEqual({ title: "Bonus: Stay for tea", line: "Shut him in without his once getting out of the cage. It pays 7 health." });
  });

  it("shows what each of its pays is: health, prize money, a card, a fight named ahead", () => {
    expect(sign(stepIn("chairs"))).toMatchObject({ glyphs: ["liked", "prize"], n: "5" });
    expect(sign(stepIn("crates"))).toMatchObject({ glyphs: ["liked", "deck"], n: "+1" });
    // Off a plan no fight is left to name, and a tip pays the card: its sign says so, as its words do.
    expect(sign(stepIn("fire_door"))).toMatchObject({ glyphs: ["liked", "deck"], n: "+1" });
    expect(sign({ ...stepIn("fire_door")!, gives: { kind: "tip", n: 0 } })).toMatchObject({ glyphs: ["liked", "map"], n: "" });
  });

  it("is lit once it is won, and gone once it can no longer be had", () => {
    const step = stepIn("tenant")!;
    expect(sign({ ...step, now: "kept" })).toMatchObject({ now: "kept", lit: true, line: "Done. It pays 7 health when the fight is won." });
    expect(sign(step, true)).toMatchObject({ now: "met", lit: true, line: "Done. It pays 7 health." });
    expect(sign({ ...step, now: "lost" })).toBeNull();
    expect(payRows(turnOf(game, fight("tenant"))!.cage.pays, { ...step, now: "lost" }).map((r) => r.title)).not.toContain("Bonus: Stay for tea");
  });

  it("has no sign in a room that has none, nor where the prize page has a button for it", () => {
    expect(stepIn("lockers")).toBeUndefined();
    expect(stepIn("showers")).toMatchObject({ now: "open", instead: true });
    for (const key of ["lockers", "showers"]) for (const [on, form] of FORMS) expect(drawn(key, form), `${key} on ${on}`).not.toContain("data-step=");
    const steps = Object.keys(game.content.cases).flatMap((id) => { const step = stepIn(id.replace("beast_", "")); return step === undefined ? [] : [step]; });
    expect([steps.filter((x) => sign(x) !== null).length, steps.filter((x) => sign(x) === null).length]).toEqual([26, 7]);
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
    // What it pays, and at its end what it asks, on the tag its button grows out of.
    expect(markup).toContain(html(parts.bonus[0]!.gives!));
    expect(parts.bonus[0]!.price).toContain(` ${bonusAsks(parts.bonus[0]!)} prize money`);
    expect(/data-bonus-price="".*?<\/span><\/span>/.exec(markup)?.[0]).toContain(`${bonusAsks(parts.bonus[0]!)}<`);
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
