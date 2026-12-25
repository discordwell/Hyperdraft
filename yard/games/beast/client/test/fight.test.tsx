// The fight unit's tests (table.tsx, fight.tsx, gestures.tsx; the T7 fight unit, round 10 on the cage, 2026-12-15): the
// layout holds three loose things, three in the cage, the cells shut and nine cards at every size of the grid with
// nothing over another and the tallest figure at least half the figure band; every legal action of the worked example's
// first turn (synthesis 11) has a gesture whose target is on the page; a thing in the cage is no drop target; a thing
// that runs in is laid in the cage on the next scene; a reload draws the shut things down; Give It Away's put-back
// is drawn in the ends' place and never as the turn's end. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/fight.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { FIGURE_LEAST } from "../../../../packages/shell/gfx/page-reads.ts";
import type { ActionKey, DesignBox, GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { PREFIX, thingId } from "../../content/keys.ts";
import type { ThingKey } from "../../content/keys.ts";
import { LOST_SIGHT } from "../../mechanics/cage/foes/hider.ts";
import { NOTHING_BACK } from "../../mechanics/cage/ops/turn.ts";
import { HIDES_ALREADY, NOBODY_SHUT_IN, NOBODY_TO_RUN, NOBODY_TO_SWAP } from "../../mechanics/cage/rules.ts";
import { NOBODY_LOOSE } from "../../mechanics/cage/ops/build.ts";
import { NOBODY_COMES } from "../../mechanics/cage/ops/crowd.ts";
import { REFUSED } from "../../mechanics/cage/words.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import { DRESS } from "../dress.tsx";
import { CAGE_BODY } from "../shares.ts";
import { engine } from "../engine.tsx";
import { Fight, cardClick, deadLine, endTurnKey, fightKeys, holdKey, whyReason } from "../fight.tsx";
import { gestures } from "../gestures.tsx";
import client from "../index.tsx";
import type { BeastObs, BeastState, Model, Shape } from "../shape.tsx";
import { slice } from "../slice.tsx";
import { CONTROL, VALUE, thingFigure } from "../shape.tsx";
import { PRESS_KEY } from "../cage.tsx";
import { PILE_OPENS } from "../fight.tsx";
import { DRAWER } from "../shape.tsx";
import type { FightLayout } from "../table.tsx";
import { ENDS_UNDER, cageOf, pileCards, presentedHand, fightLayout, framedOf, layoutFrom, sceneWith, sizeOf, standOf } from "../table.tsx";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import { script } from "./scripted.ts";

// ---- states ----------------------------------------------------------------------------------------------------------

const encOf = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`not in a fight: ${s.screen.screen}`);
  return s.screen.enc;
};

/** A fight of the pack (a case by its key) on a seed, its first hand made of `hand` (an example's opening position). */
function fightOf(key: string, deck: readonly KindKey[], hand: readonly KindKey[], seedN = 4, hp = 70): BeastState {
  const s = cloneState(encounterState(asItWas(game), { caseId: caseId(`${PREFIX}${key}`), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp }, seedN));
  const p = encOf(s).piles;
  const unseen = [...p.unseen, ...p.hand.map((h) => h.uid)];
  p.hand = [];
  for (const k of hand) {
    const uid = unseen.find((u) => s.run.deck[u]!.card === kindId(k));
    if (uid === undefined) throw new Error(`no ${k} left in the deck`);
    unseen.splice(unseen.indexOf(uid), 1);
    p.hand.push({ uid, paired: false });
  }
  p.unseen = unseen;
  // SCP-173's room is these tests' big thing and two small ones: its third moth (2026-12-22) stays out.
  if (key === "room_173") encOf(s).enemies.splice(3);
  return s;
}

const thing = (s: BeastState, k: ThingKey, n = 0): number => encOf(s).enemies.filter((e) => e.enemy === thingId(k))[n]!.uid as unknown as number;
const cardIn = (s: BeastState, k: KindKey, n = 0): number => encOf(s).piles.hand.map((h) => h.uid as unknown as number).filter((u) => s.run.deck[u as never]!.card === kindId(k))[n]!;

function press(s: BeastState, key: string): BeastState {
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
}

/** Plays the hand card of that kind, on the thing given. */
const play = (s: BeastState, k: KindKey, on: number | null = null): BeastState => press(s, on === null ? `play:${cardIn(s, k)}` : `play:${cardIn(s, k)}:e${on}`);

/** A big thing and two small: SCP-173 and two D-Class, against the worked example's deck (synthesis 11), the starter and four finds. */
const EXAMPLE_DECK: readonly KindKey[] = [...STARTER, "found_you", "steel_bars", "turn_it_up", "unboxing"];
const example = (): BeastState => fightOf("room_173", EXAMPLE_DECK, ["hello", "surprise", "put_up_bars", "duck", "turn_it_up"]);

/**
 * Both moths of that room frightened past their nerve with no bars up (two Surprise! and Hello, Everybody!): both run into
 * the cage, the cage is short, and both ends of the turn are offered. A third Surprise! and a Duck are left in hand, and
 * the Surprise! can be aimed at SCP-173 alone.
 */
function bothIn(): BeastState {
  let s = fightOf("room_173", EXAMPLE_DECK, ["surprise", "surprise", "hello", "surprise", "duck"]);
  s = play(s, "surprise", thing(s, "moth", 0));
  s = play(s, "surprise", thing(s, "moth", 1));
  return play(s, "hello");
}

// ---- the page as the shell renders it -----------------------------------------------------------------------------------

/** The design box of a window; `fills`, as wide as the window, as the game asks for it. */
function boxAt(w: number, h: number, fills = false): DesignBox {
  const b = boxFor({ w, h }, "desk", fills);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
}

function render(state: BeastState, w = 1440, h = 900): { readonly markup: string; readonly model: Model; readonly box: DesignBox; readonly layout: FightLayout } {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  store.settleNow();
  const box = boxAt(w, h);
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box })));
  const model = store.getSnapshot().model as Model;
  const layout = fightLayout(DRESS, model, box);
  if (layout === null) throw new Error("no fight layout");
  return { markup, model, box, layout };
}

/** Whether some opening tag in the markup carries every `[attr="value"]` of a selector made by `sel`. */
function onPage(markup: string, selector: string): boolean {
  const want = [...selector.matchAll(/\[([\w-]+)="([^"]*)"\]/g)].map((x) => `${x[1]}="${x[2]}"`);
  if (want.length === 0) throw new Error(`no attributes in ${selector}`);
  return [...markup.matchAll(/<[a-z][^>]*>/g)].some((t) => want.every((a) => t[0].includes(a)));
}

const overlap = (a: Rect, b: Rect, slack = 0.5): boolean => a.x + a.w > b.x + slack && b.x + b.w > a.x + slack && a.y + a.h > b.y + slack && b.y + b.h > a.y + slack;
const inside = (a: Rect, b: Rect, slack = 0.5): boolean => a.x >= b.x - slack && a.y >= b.y - slack && a.x + a.w <= b.x + b.w + slack && a.y + a.h <= b.y + b.h + slack;

// ---- the layout -----------------------------------------------------------------------------------------------------------

/** Between the open cage's bars: its gate stands open in the rest of its box (skin/cage.ts `openCage`). */
const barsOf = (cage: Rect): Rect => ({ ...cage, w: cage.w * CAGE_BODY });

describe("the fight's layout", () => {
  // Three loose things, three in the cage and two shut this fight, the boss and the elites among them, and nine cards.
  const things: readonly { readonly uid: number; readonly enemy: string; readonly stand: "loose" | "cage" | "shut" }[] = [
    { uid: 1, enemy: thingId("grey"), stand: "loose" },
    { uid: 2, enemy: thingId("rats"), stand: "loose" },
    { uid: 3, enemy: thingId("eyes"), stand: "loose" },
    { uid: 4, enemy: thingId("moth"), stand: "cage" },
    { uid: 5, enemy: thingId("guard"), stand: "cage" },
    { uid: 6, enemy: thingId("hands"), stand: "cage" },
    { uid: 7, enemy: thingId("chair"), stand: "shut" },
    { uid: 8, enemy: thingId("moth"), stand: "shut" },
  ];
  const o = engine.observe(example());

  it("stands everything inside the window, nothing over another, at every size of the grid", () => {
    for (const [w, h] of SIZE_GRID) {
      const box = boxAt(w, h);
      const at = `${w}x${h}`;
      const l = layoutFrom({ box, framed: framedOf(DRESS, box), roster: things.map((t) => t.uid), sizes: new Map(things.map((t) => [t.uid, sizeOf(t.enemy)])), stands: new Map(things.map((t) => [t.uid, t.stand])), fallen: [] });
      // Every figure on the stage, every line under its home, the cage and its plate, inside the window.
      for (const t of l.things) expect(inside(t.box, l.window, 1), `${at}: ${t.figure} inside the window`).toBe(true);
      expect(inside(l.cage, l.stage, 1), `${at}: the cage on the stage`).toBe(true);
      // A thing in the cage stands between its bars; a loose or shut thing at its home, clear of the cage and of every other.
      for (const t of l.things.filter((x) => x.stand === "cage")) expect(inside(t.box, barsOf(l.cage), 1), `${at}: ${t.figure} between the bars`).toBe(true);
      const homes = l.things.filter((x) => x.stand !== "cage");
      for (const a of homes) {
        expect(overlap(a.box, l.cage), `${at}: ${a.figure} clear of the cage`).toBe(false);
        for (const b of homes) if (a !== b) expect(overlap(a.box, b.box, 1), `${at}: ${a.figure} clear of ${b.figure}`).toBe(false);
      }
      // The row under the feet: his plate, the cage's plate and every line, side by side, none over another.
      const row = [l.heroPlate, l.plate, ...l.lines.values()];
      for (const a of row) {
        expect(inside(a, l.window, 1), `${at}: a plate inside the window`).toBe(true);
        expect(a.y + a.h, `${at}: a plate above the band`).toBeLessThanOrEqual(l.bandTop);
        for (const b of row) if (a !== b) expect(overlap(a, b), `${at}: plates apart`).toBe(false);
      }
      // A hand of nine inside its row, clear of the piles and the ends of the turn.
      for (const s of l.slots(9)) expect(s.x + s.w, `${at}: nine cards in the row`).toBeLessThanOrEqual(l.hand.w + 0.5);
      for (const r of [l.piles.draw, l.piles.discard, l.piles.played, l.exhausted, l.ends, l.undo]) {
        expect(inside(r, l.window, 1), `${at}: the band's parts inside the window`).toBe(true);
        expect(overlap(r, l.hand), `${at}: the band's parts clear of the hand`).toBe(false);
      }
      expect(overlap(l.ends, l.undo), `${at}: the ends clear of UNDO`).toBe(false);
      // The tallest figure stands at least half the figure band (screen.figure-size): his, at every size.
      const tallest = Math.max(...[...l.stands.values()].map((s) => s.height));
      expect(tallest / box.size.h, `${at}: the tallest figure`).toBeGreaterThanOrEqual(FIGURE_LEAST);
    }
  });

  // Regression (a fresh player, 2026-12-23, After Hours): with two Site Security in the cage Law's Left Hand stood outside it, behind
  // the open gate.
  it("stands every room's things between the bars once all of them are in", () => {
    const rooms = Object.values(game.content.cases).map((c) => c.enemies.map((x) => x.enemy as string)).filter((r) => r.length > 1 && r.length <= 5);
    for (const enemies of rooms)
      for (const [w, h] of [[1728, 934], [1280, 720], [1024, 768]] as const) {
        const box = boxAt(w, h);
        const roster = enemies.map((_, k) => k + 1);
        const l = layoutFrom({ box, framed: framedOf(DRESS, box), roster, sizes: new Map(roster.map((uid, k) => [uid, sizeOf(enemies[k]!, game)])), stands: new Map(roster.map((uid) => [uid, "cage"])), fallen: [] });
        const boxes = l.things.map((t) => t.box).sort((a, b) => a.x - b.x);
        for (const b of boxes) {
          const at = `${enemies.join(" ")} at ${w}x${h}`;
          expect(inside(b, barsOf(l.cage), 1), `${at}: between the bars`).toBe(true);
        }
      }
  });

  // Regression (the fresh player, 2026-12-22): DONE of a card's choice lay where END TURN stands. The pick closed the choice,
  // and the click he meant for DONE ended his turn: 22 health. It stands in the strip under the two ends, where nothing is pressed.
  it("a choice's DONE stands under END TURN and HOLD DOOR, on neither", () => {
    const r = render(fightOf("room_173", EXAMPLE_DECK, ["surprise", "duck"], 20));
    for (const [w, h] of [[1728, 934], [1440, 900], [1280, 800], [1024, 768]] as const) {
      const l = fightLayout(DRESS, r.model, boxAt(w, h, true))!;
      expect(l.done.y, `${w}x${h}`).toBeGreaterThanOrEqual(l.ends.y + l.ends.h - ENDS_UNDER);
      expect(l.done.y + l.done.h, `${w}x${h}: on the page`).toBeLessThanOrEqual(l.ends.y + l.ends.h);
    }
  });
});

// ---- a first turn in a room of three, by its gestures ------------------------------------------------------------------------------

describe("a first turn against SCP-173 and two moths", () => {
  it("has a gesture for every legal action, whose targets are on the page", () => {
    const s = example();
    const o = engine.observe(s);
    const legal = engine.legal(o);
    expect(legal.some((l) => l.action.t === "play")).toBe(true);
    expect(endTurnKey(legal)).not.toBeNull();
    for (const [w, h] of [[1440, 900], [1024, 768]] as const) {
      const { markup } = render(s, w, h);
      for (const l of legal) {
        const g = gestures(l, o);
        if (g.kind === "click") expect(onPage(markup, g.at), `${l.key} at ${w}x${h}: ${g.at}`).toBe(true);
        else if (g.kind === "drag") {
          expect(onPage(markup, g.from), `${l.key} at ${w}x${h}: from ${g.from}`).toBe(true);
          expect(onPage(markup, g.to), `${l.key} at ${w}x${h}: to ${g.to}`).toBe(true);
        }
      }
    }
  });
});

// ---- the cage on the page and on the stage -------------------------------------------------------------------------------------

describe("a thing that runs into the cage", () => {
  const s = bothIn();
  const o = engine.observe(s) as BeastObs;
  const moths = [thing(example(), "moth", 0), thing(example(), "moth", 1)];

  // Regression (T7 r10 p1, looker-screen 6, 2026-12-15): after a burst the cage's plate kept its bars short over an empty
  // cage until the replay settled.
  it("draws the cage empty once the replay has told its burst", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s);
    store.settleNow();
    const box = boxAt(1440, 900);
    const model = store.getSnapshot().model as Model;
    const burst = engine.step(s, endTurnKey(model.legal)!);
    if (!burst.ok) throw new Error(burst.reason);
    const page = (mm: Model) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: mm, send: () => {}, box, dress: DRESS })));
    const moment = { ...model, shown: model.obs, obs: engine.observe(burst.state) } as Model;
    expect(page(moment), "before the burst is told").toMatch(/data-region="cage" data-short="/);
    expect(page({ ...moment, told: { ran: [], burst: true } }), "once it is told").not.toMatch(/data-region="cage" data-short="/);
  });

  // Regression (screen.pending-choice, T7 r10, 2026-12-14): while a held door or a burst played out, the turn shown still
  // offered HOLD DOOR, which the turn after no longer did, so it stood disabled with nothing on the screen saying why.
  it("draws no end of the turn the player cannot take now, though the turn shown offers it", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s);
    store.settleNow();
    const box = boxAt(1440, 900);
    const model = store.getSnapshot().model as Model;
    const hold = holdKey(model.legal)!;
    const page = (m: Model) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: m, send: () => {}, box, dress: DRESS })));
    expect(onPage(page(model), `[data-control="${CONTROL.holdDoor}"]`)).toBe(true);
    const later = page({ ...model, legal: model.legal.filter((l) => l.key !== hold) });
    expect(onPage(later, `[data-control="${CONTROL.holdDoor}"]`)).toBe(false);
    expect(onPage(later, `[data-control="${CONTROL.endTurn}"]`)).toBe(true);
  });
});

describe("a door shut on the things in the cage", () => {
  const held = press(bothIn(), "endTurn:hold");
  const moths = [thing(example(), "moth", 0), thing(example(), "moth", 1)];

  // Regression (G2 r2 p0, the looker-rules 1 and the first-timer 8, 2026-12-17): a won fight's cells paid the square of
  // their heads, and the pay and its reason were in the page's live region alone.
  it("draws on the reward page what a door on two paid as the fight closed: two times two, and the prize money", () => {
    let s = fightOf("wheels", STARTER, ["surprise", "surprise", "surprise", "surprise", "put_up_bars"]);
    const ms = encOf(s).enemies.map((e) => e.uid as unknown as number);
    expect(ms.length).toBe(2);
    for (let i = 0; i < 4 && !ms.every((u) => cageOf(engine.observe(s))!.things.find((x) => x.uid === u)?.inCage === true); i++) {
      const loose = ms.find((u) => cageOf(engine.observe(s))!.things.find((x) => x.uid === u)?.inCage !== true)!;
      s = play(s, "surprise", loose);
    }
    s = play(s, "put_up_bars");
    (encOf(s).mech!["cage"] as unknown as { bars: number }).bars += 30;
    const o = engine.observe(s);
    expect(cageOf(o)!.door).toMatchObject({ heads: 2, press: "shut" });
    const won = press(s, o.turn!.ends.find((e) => e.payload === "press")!.key);
    const r = engine.observe(won);
    expect(r.screen.view).toBe("reward");
    expect(r.paid).toEqual({ pay: 4, cells: [{ heads: 2, pays: 4 }] });
    expect(won.run.gold - s.run.gold).toBe(4);
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(won);
    store.settleNow();
    const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxAt(1440, 900) })));
    expect(page).toContain('data-paid-cell="2"');
    expect(page).toContain(`data-value-of="${VALUE.paid}">4<`);
    expect(page).toContain("A cell pays the square of how many are in it: a cell of 2 pays 4.");
  });

  // Regression (T7 r10 p1, the three lookers, 2026-12-15): on the press that shut the room's last things, they walked out
  // of the cage to their homes and the page cut to the reward, with no door seen.
  it("on the door that wins the fight, stands its things shut in the cage they were in, its gate drawn to", () => {
    // The Tenant: a D-Class alone, frightened into the cage.
    let s = fightOf("tenant", STARTER, ["surprise", "surprise", "put_up_bars", "duck", "duck"]);
    const ms = encOf(s).enemies.map((e) => e.uid as unknown as number);
    expect(ms.length).toBe(1);
    s = play(s, "surprise", ms[0]!);
    s = play(s, "surprise", ms[0]!);
    s = play(s, "put_up_bars");
    // Bars enough for whatever it pushes with: the door shuts on it, the room's last.
    (encOf(s).mech!["cage"] as unknown as { bars: number }).bars += 30;
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s);
    store.settleNow();
    const box = boxAt(1440, 900);
    const model = store.getSnapshot().model as Model;
    const press = model.obs!.turn!.ends.find((e) => e.payload === "press")!;
    expect(press).toMatchObject({ does: "shut", clears: true });
    const won = engine.step(s, press.key);
    if (!won.ok) throw new Error(won.reason);
    // The replay's moment after the door's cell folds in: the page still draws the step's first observation.
    const v = model.view!;
    const m = { ...model, obs: engine.observe(won.state), shown: model.obs, view: { ...v, encounter: { ...v.encounter!, enemies: [], caged: ms } } } as unknown as Model;
    expect(ms.map((u) => standOf(m, u))).toEqual(ms.map(() => "cage"));
    const scene = sceneWith(DRESS)(m, box)!;
    const l = fightLayout(DRESS, m, box)!;
    for (const u of ms) {
      const f = scene.figures.find((x) => x.id === thingFigure(u))!;
      expect(f.kind).toBe("down");
      const x = f.feet.x + scene.rect.x;
      expect(x >= l.cage.x && x <= l.cage.x + l.cage.w, `${thingFigure(u)} in the cage`).toBe(true);
    }
    const page = (mm: Model) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: mm, send: () => {}, box, dress: DRESS })));
    expect(onPage(page(model), `[data-cage-shut=""]`), "open before the door").toBe(false);
    expect(onPage(page(m), `[data-cage-shut=""]`), "shut on the door that wins").toBe(true);
    // Regression (filmed, 2026-12-23): in the two seconds of his win the key of END TURN did nothing.
    const e = (mm: Model): unknown => {
      const sent: unknown[] = [];
      fightKeys({ key: "e", ctrlKey: false, metaKey: false, altKey: false } as KeyboardEvent, mm, (x) => void sent.push(x));
      return sent;
    };
    expect(e(m)).toEqual([{ kind: "skip" }]);
    expect(e(model)).toEqual([{ kind: "act", key: press.key }]);
  });
});

// ---- a card with one play, by the mouse -----------------------------------------------------------------------------------------

describe("the draw and discard piles", () => {
  /** A drawer of the client's drawn alone over a fight's model, in the store of `state`. */
  function withDrawer(state: BeastState, drawer: string): { readonly markup: string } {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(state);
    store.settleNow();
    const model = store.getSnapshot().model as Model;
    const View = client.views.drawers[drawer]!;
    const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(View as never, { model, send: () => {}, box: boxAt(1440, 900) } as never)));
    return { markup };
  }

  // Regression (G2 r1 p1, the looker-rules, 2026-12-17): a click on either pile did nothing and its hover said only what
  // the pile is, so a player never saw what was left to draw or what had gone by.
  it("open a drawer of their cards from their counts, as many cards as the count says, sorted by name", () => {
    const frames = script().frames;
    for (const pile of ["draw", "discard"] as const) {
      const f = frames.find((x) => x.id === `fight-${pile}`);
      expect(f, pile).toBeDefined();
      const state = f!.save as BeastState;
      const r = render(state);
      const n = pile === "draw" ? presentedHand(r.model)!.draw! : presentedHand(r.model)!.discard!;
      expect(n, pile).toBeGreaterThan(0);
      const control = pile === "draw" ? CONTROL.draw : CONTROL.discard;
      expect(r.markup, pile).toMatch(new RegExp(`<button[^>]*data-zone="${pile}"[^>]*data-control="${control}"`));
      expect(r.markup, pile).toContain(PILE_OPENS);
      // Regression (seen 2026-12-24): the key was as wide as its count, so "19" ran in under the cards played beside it.
      const key = r.markup.slice(r.markup.indexOf(`data-control="${control}"`)), wide = /data-pile-count="" style="[^"]*[^-]width:(\d+)px/.exec(key);
      expect(Number(wide?.[1]), `${pile}'s key`).toBeLessThanOrEqual(r.layout.piles[pile].w);
      const cards = pileCards(r.model, pile);
      expect(cards.length, pile).toBe(n);
      const d = withDrawer(state, DRAWER[pile]);
      const shown = [...d.markup.matchAll(/data-copies="(\d+)"/g)].reduce((a, m) => a + Number(m[1]), 0);
      expect(shown, pile).toBe(n);
      expect(d.markup, pile).toContain(`data-pile-drawer="${pile}"`);
      const titles = [...d.markup.split("data-drawer-large=")[0]!.matchAll(/data-card="([^"]*)"/g)].map((m) => m[1]!);
      expect(titles, pile).toEqual([...titles].sort((x, y) => x.localeCompare(y, "en")));
    }
    // A pile with nothing in it is no control.
    const first = render(frames.find((x) => x.id === "fight")!.save as BeastState);
    expect(presentedHand(first.model)!.discard).toBe(0);
    expect(first.markup).not.toMatch(new RegExp(`data-control="${CONTROL.discard}"`));
  });
});

describe("a card with one play", () => {
  // Regression (T7 r10 p1, looker-first-timer 1 and looker-screen 3, 2026-12-15): it took no click, single or double, and
  // only a drag or Enter played it.
  const click = { keyboard: false, choosing: false, plays: [{ target: null }], picked: false } as const;
  // Regression (ADDENDUM 11, 2026-12-19; LN503): the rule read the count of a card's plays, and left a card aimed among
  // several things to its own control. A pointer's click picks up every card it can play, aimed at one thing or at three
  // (test/aim.test.tsx clicks the page itself).
  it("picks up a card that takes a thing by a click however many things it can go to, and leaves a choice from the hand to its answer", () => {
    expect(cardClick({ ...click, plays: [{ target: 7 }] })).toBe("aim");
    expect(cardClick({ ...click, plays: [{ target: 7 }, { target: 8 }, { target: 9 }] })).toBe("aim");
    expect(cardClick({ ...click, plays: [{ target: 7 }, { target: 8 }, { target: 9 }], picked: true })).toBe("drop");
    expect(cardClick({ ...click, choosing: true })).toBe("pass");
    expect(cardClick({ ...click, plays: [] })).toBe("pass");
  });
});

// ---- the cards out this turn (2.2; screen.installed-card-seen) -----------------------------------------------------------------

// ---- Give It Away's put-back (T3-noise-count (2); L100) ----------------------------------------------------------------------

// ---- the keys, the gestures and the words ----------------------------------------------------------------------------------------

describe("the fight's keys", () => {
  const s = bothIn();
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.loadFixture(s);
  const m = store.getSnapshot().model as Model;
  const sent = (k: string): readonly unknown[] => {
    const out: unknown[] = [];
    const taken = fightKeys({ key: k, ctrlKey: false, metaKey: false, altKey: false } as KeyboardEvent, m, (x) => void out.push(x));
    return taken ? out : [];
  };

  it("E presses and H holds, each by the pack's own key", () => {
    expect(sent("e")).toEqual([{ kind: "act", key: "endTurn:press" }]);
    expect(PRESS_KEY).toBe("E");
    expect(sent(PRESS_KEY)).toEqual(sent("e"));
    expect(sent("H")).toEqual([{ kind: "act", key: "endTurn:hold" }]);
    expect(sent("x")).toEqual([]);
  });
});

describe("a card's face on the cage", () => {
  const o = engine.observe(example());
  const face = (k: KindKey) => ({ card: kindId(k), tier: 0 });

  it("says the pack's own reason on a card with no thing to take (T3-noise-count (3))", () => {
    // Each a sentence of its own, for the tip goes on after it; the first of them aimed. Regression (2026-12-22, looked at on
    // the page): it said "Nothing is loose to aim it at right now" with two things loose.
    const said = (why: string): string => deadLine({ type: "attack", why: `cannot play: ${why}` }).line;
    expect([LOST_SIGHT, REFUSED.lockEmpty(), REFUSED.runNone(), REFUSED.nobodyElse(), NOBODY_TO_SWAP, NOBODY_LOOSE, NOTHING_BACK, REFUSED.allKept(), REFUSED.tooDear(12, 8)].map(said)).toEqual([
      "You've lost sight of it: play a card you don't aim first.",
      "The cage is empty: there is nothing to shut in a cell of its own.",
      "No loose thing is halfway to breaking.",
      "Nobody else is here.",
      "Nobody is in the cage to swap places with.",
      // Exact wording asked for, 2026-12-24 (Foot in the Door).
      "Nobody is loose.",
      "No card you played this turn is in your discard pile.",
      "Something keeps every loose thing from walking in.",
      "The cheapest here asks 12 prize money, and you have 8.",
    ]);
    // Regression (2026-12-24, the pool's cards put together): Group Photo with nothing shut in yet, and four cards more, said only
    // "You can't play it right now."
    expect([HIDES_ALREADY, NOBODY_TO_RUN, NOBODY_SHUT_IN, REFUSED.staysHome(), REFUSED.lastStays(), REFUSED.noHouse.boss, NOBODY_COMES.full].map(said)).toEqual([
      "You are in the cage already.",
      "Nobody is in the cage to run out.",
      "Nobody has been shut in yet in this fight.",
      "A boss never moves out.",
      "The last one stays.",
      "Your next fight is a boss's, and nobody can wait for you there.",
      "The room is full.",
    ]);
    // The wiki is still asked with the engine's own words.
    expect(whyReason({ type: "skill", why: NOTHING_BACK })).toBe(NOTHING_BACK);
    // Junk says that it can't be played and no more: that it does nothing is its own words' (2026-12-23).
    expect(deadLine({ type: "junk", why: null })).toEqual({ never: true, line: "This card can't be played." });
  });
});

// ---- the last fights of Acts 2 and 3 ----------------------------------------------------------------------------------

