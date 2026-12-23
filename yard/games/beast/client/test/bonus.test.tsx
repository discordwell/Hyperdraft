// A room's bonus on the pages (A4 r1, the fixer, 2026-12-19; ask A1-optional-steps; mechanics/cage/steps.ts). The fight
// page says the room's step in one line as it starts, and again when it is done (as asked, 2026-12-23; bonus-said.ts), its
// name with what the cage pays; the reward page draws a step that costs the room's
// prize money as an offer of its own. Regression: the cage judged no step and offered none, and an offer the cage made on
// the reward page, with no drawing of its own, stood as a plain button reading "MECH".
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/bonus.test.tsx

import { createElement, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState, createLog, encSim, finishEncounter, newRun, observe, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, GameShape, Legal, ShellState } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState, seedsOf } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { stepLine, stepSays } from "../../mechanics/cage/words.ts";
import type { CageState } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import client from "../index.tsx";
import { bonusLine, useBonusSaid } from "../bonus-said.ts";
import { CAPTION_H, captionHolds } from "../phone/fight.tsx";
import { payRows, payTip } from "../pay.tsx";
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

const stepIn = (key: string) => turnOf(game, fight(key))!.cage.step;

/** The lines said over a page's stage, by the captions' room. */
const captioned = (markup: string): string => (/data-region="captions"[\s\S]*?<\/div>/.exec(markup)?.[0] ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");

describe("a room's bonus on the fight page", () => {
  it.each([["a desk", undefined], ["a phone", "phone"]] as const)("is said in the captions' room as the fight starts, what it asks and what it pays, on %s", (_, form) => {
    const step = stepIn("tenant")!;
    expect(step).toMatchObject({ name: "Stay for tea", now: "open" });
    const markup = page(fight("tenant"), form === undefined ? undefined : { w: 844, h: 390 }, form);
    expect(captioned(markup)).toContain(html(`Bonus: ${stepSays(step)}`));
    // It stands by no sign of its own beside him.
    expect(markup).not.toContain("data-step=");
  });

  it("is told again by its name, as it stands, with what the cage pays", () => {
    const { pays, step } = turnOf(game, fight("tenant"))!.cage;
    expect(payTip(pays, step).line).toBe(`${payTip(pays).line} ${stepLine(step!)}`);
    expect(page(fight("tenant"))).toContain(html(stepLine(step!)));
    expect(payRows(pays, step).at(-1)).toEqual({ title: "Bonus: Stay for tea", line: expect.stringContaining(`It pays ${step!.pays}.`) });
    expect(payRows(pays).map((r) => r.title)).not.toContain("Bonus: Stay for tea");
  });

  // As asked, 2026-12-23: in every fight, for it is no lesson; until his next card; and once more when it is done.
  it("stands until his next card, comes once more when it is done, and is said again in the next fight", async () => {
    const step = stepIn("tenant")!;
    type Now = { readonly fight: string; readonly now: typeof step.now; readonly paid: boolean; readonly cards: string | null };
    let set: (next: Partial<Now>) => void = () => {};
    function Lines() {
      const [at, change] = useState<Now>({ fight: "one", now: "open", paid: false, cards: null });
      set = (next) => change((was) => ({ ...was, ...next }));
      return useBonusSaid(at.fight, { ...step, now: at.now }, at.paid, at.cards).map((x) => createElement("p", { key: x.text, title: x.text }));
    }
    const on = await mounted(createElement(Lines));
    const then = async (next: Partial<Now>) => { await on.after(() => set(next)); return on.of("p").map((p) => p["title"]); };
    const asks = `Bonus: ${stepSays(step)}`, kept = `Bonus: done. It pays ${step.pays} when the fight is won.`, done = `Bonus: done. It pays ${step.pays}.`;
    expect(await then({})).toEqual([]);
    expect(await then({ cards: "1:a,b" })).toEqual([asks]);
    expect(await then({ cards: "1:b" })).toEqual([]);
    // Not when the card is taken back.
    expect(await then({ cards: "1:a,b" })).toEqual([]);
    expect(await then({ cards: "2:c", now: "kept" })).toEqual([kept]);
    expect(await then({ cards: "2:" })).toEqual([]);
    expect(await then({ fight: "two", cards: "1:a,b", now: "open" })).toEqual([asks]);
    expect(await then({ paid: true })).toEqual([done]);
    expect(await then({ fight: "three", paid: false, now: "lost" })).toEqual([]);
  });

  it("is not said in a room that has none, nor where it is taken for the prize money on the page after", () => {
    expect(stepIn("lockers")).toBeUndefined();
    expect(stepIn("showers")).toMatchObject({ now: "open", instead: true });
    for (const key of ["lockers", "showers"]) for (const form of [undefined, "phone"] as const) expect(captioned(page(fight(key), form === undefined ? undefined : { w: 844, h: 390 }, form)), key).not.toContain("Bonus");
  });

  it("holds in a phone's captions' room in every room that has one, at 11 px at the least", () => {
    const steps = Object.keys(game.content.cases).flatMap((id) => { const step = stepIn(id.replace("beast_", "")); return step === undefined || step.instead ? [] : [step]; });
    expect(steps).toHaveLength(26);
    for (const size of [{ w: 667, h: 331 }, { w: 844, h: 390 }]) {
      const b = boxFor(size, "phone");
      if (!b.ok) throw new Error("no box");
      const room = { w: b.box.size.w - 32, h: CAPTION_H - 4 };
      for (const step of steps) expect(captionHolds(room, bonusLine(step, false)!.text), `${size.w}: ${step.name}`).not.toBeNull();
    }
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
