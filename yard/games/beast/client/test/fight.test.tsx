// The fight unit's tests (table.tsx, fight.tsx, gestures.tsx; the T7 fight unit, round 10 on the cage, 2026-12-15): the
// layout holds three loose things, three in the cage, the cells shut and nine cards at every size of the grid with
// nothing over another and the tallest figure at least half the figure band; every legal action of the worked example's
// first turn (synthesis 11) has a gesture whose target is on the page; a thing in the cage is no drop target; a thing
// that runs in is laid in the cage on the next scene; a reload draws the shut things down; Read Me the Rules' put-back
// is drawn in the ends' place and never as the turn's end. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/fight.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { FIGURE_LEAST } from "../../../../harness/checks/screen/figure-size.check.ts";
import type { ActionKey, DesignBox, GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { cuesOf } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { PREFIX, thingId } from "../../content/keys.ts";
import type { ThingKey } from "../../content/keys.ts";
import { REFUSED } from "../../mechanics/cage/words.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import { DRESS } from "../dress.tsx";
import { engine } from "../engine.tsx";
import { Fight, deadLine, dropKey, endTurnKey, fightKeys, holdKey } from "../fight.tsx";
import { gestures, handCard } from "../gestures.tsx";
import { TAKE_OUT } from "../views.tsx";
import client from "../index.tsx";
import type { BeastObs, BeastState, CageTold, Fallen, Model, Shape } from "../shape.tsx";
import { slice } from "../slice.tsx";
import { CONTROL, DROP, HERO, fallenFigure, thingFigure } from "../shape.tsx";
import type { FightLayout } from "../table.tsx";
import { caughtByEvery, cardGlyph, cardNumbers, fightLayout, framedOf, intentOf, layoutFrom, sceneWith, sizeOf } from "../table.tsx";

// ---- states ----------------------------------------------------------------------------------------------------------

const encOf = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`not in a fight: ${s.screen.screen}`);
  return s.screen.enc;
};

/** A fight of the pack (a case by its key) on a seed, its first hand made of `hand` (an example's opening position). */
function fightOf(key: string, deck: readonly KindKey[], hand: readonly KindKey[], seedN = 4, hp = 70): BeastState {
  const s = cloneState(encounterState(game, { caseId: caseId(`${PREFIX}${key}`), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp }, seedN));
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

/** The worked example's room (synthesis 11): the Counting Man and two hall moths, the starter and four finds. */
const EXAMPLE_DECK: readonly KindKey[] = [...STARTER, "found_you", "steel_bars", "turn_it_up", "unboxing"];
/** Its first hand, as the example deals it. */
const example = (): BeastState => fightOf("boss", EXAMPLE_DECK, ["hello", "surprise", "put_up_bars", "duck", "turn_it_up"]);

/**
 * Both moths of the boss's room frightened past their nerve with no bars up (two Surprise! and Hello, Everybody!): both
 * run into the cage, the cage is short, and both ends of the turn are offered. A third Surprise! is left in hand, which
 * can be aimed at the Counting Man alone.
 */
function bothIn(): BeastState {
  let s = fightOf("boss", EXAMPLE_DECK, ["surprise", "surprise", "hello", "surprise", "duck"]);
  s = play(s, "surprise", thing(s, "moth", 0));
  s = play(s, "surprise", thing(s, "moth", 1));
  return play(s, "hello");
}

// ---- the page as the shell renders it -----------------------------------------------------------------------------------

function boxAt(w: number, h: number): DesignBox {
  const b = boxFor({ w, h });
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

describe("the fight's layout", () => {
  // Three loose things, three in the cage and two shut this fight, the boss and the elites among them, and nine cards.
  const things: readonly { readonly uid: number; readonly enemy: string; readonly stand: "loose" | "cage" | "shut" }[] = [
    { uid: 1, enemy: thingId("counting"), stand: "loose" },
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
      const l = layoutFrom({ box, framed: framedOf(DRESS, box, o), roster: things.map((t) => t.uid), sizes: new Map(things.map((t) => [t.uid, sizeOf(t.enemy)])), stands: new Map(things.map((t) => [t.uid, t.stand])), fallen: [] });
      // Every figure on the stage, every line under its home, the cage and its plate, inside the window.
      for (const t of l.things) expect(inside(t.box, l.window, 1), `${at}: ${t.figure} inside the window`).toBe(true);
      expect(inside(l.cage, l.stage, 1), `${at}: the cage on the stage`).toBe(true);
      // A thing in the cage stands inside it; a loose or shut thing at its home, clear of the cage and of every other.
      for (const t of l.things.filter((x) => x.stand === "cage")) expect(inside(t.box, l.cage, 1), `${at}: ${t.figure} inside the cage`).toBe(true);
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

  // Regression (the resize spec, T7 r10, 2026-12-14): the fallen were laid afresh at every size, each at the nearest
  // place clear of what stands, so dragging the window's edge made a body jump 33 to 71 px in a frame while the window
  // moved 20 (B5.13-resize). Each lies at one share of the stage's width at every size.
  it("moves the fallen with the window as it is resized, never stepping from one place to another", () => {
    const r = render(example());
    const fallen = [0.2, 0.55, 0.85].map((at, n): Fallen => ({ id: fallenFigure(n + 1), role: "dclass", who: `D-${4100 + n}`, liked: 3, subscribed: false, at }));
    const obs = { ...r.model.obs!, fallen };
    const m: Model = { ...r.model, obs, shown: obs };
    // The resize sweep's step: the window's edge dragged 20 px a frame. A piece may move 1 px and 1.2 px a pixel of it.
    const STEP = 20;
    for (const h of [900, 768]) {
      let last: ReadonlyMap<string, number> | null = null;
      for (let w = 1440; w >= 1024; w -= STEP) {
        const l = fightLayout(DRESS, m, boxAt(w, h))!;
        expect(l.fallen.length, `${w}x${h}`).toBe(3);
        const now = new Map(l.fallen.map((p) => [p.figure as string, p.box.x + p.box.w / 2]));
        if (last !== null) for (const [id, x] of now) expect(Math.abs(x - last.get(id)!), `${id} at ${w}x${h}`).toBeLessThanOrEqual(1 + 1.2 * STEP);
        last = now;
      }
    }
  });

  it("gives every thing one home all fight: a loose thing and its line stand where they stood before it ran in", () => {
    const box = boxAt(1440, 900);
    const lay = (stand: "loose" | "cage") => layoutFrom({ box, framed: framedOf(DRESS, box, o), roster: [1, 2, 3], sizes: new Map(), stands: new Map([[2, stand]]), fallen: [] });
    const before = lay("loose");
    const after = lay("cage");
    expect(after.stands.get(thingFigure(1))).toEqual(before.stands.get(thingFigure(1)));
    expect(after.stands.get(thingFigure(3))).toEqual(before.stands.get(thingFigure(3)));
    expect(after.lines.get(2)).toEqual(before.lines.get(2));
    // The one that ran in stands inside the cage now.
    const moved = after.stands.get(thingFigure(2))!;
    expect(moved.feet.x).toBeGreaterThanOrEqual(after.cage.x);
    expect(moved.feet.x).toBeLessThanOrEqual(after.cage.x + after.cage.w);
  });
});

// ---- the worked example's turn, by its gestures ------------------------------------------------------------------------------

describe("the worked example's first turn (synthesis 11)", () => {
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

  it("names the play disc's end in its control and draws no held door while the bars hold or the cage is empty", () => {
    const { markup } = render(example());
    expect(onPage(markup, `[data-control="${CONTROL.endTurn}"]`)).toBe(true);
    expect(markup).toContain("End turn");
    expect(onPage(markup, `[data-control="${CONTROL.holdDoor}"]`)).toBe(false);
  });
});

// ---- the cage on the page and on the stage -------------------------------------------------------------------------------------

describe("a thing that runs into the cage", () => {
  const s = bothIn();
  const o = engine.observe(s) as BeastObs;
  const moths = [thing(example(), "moth", 0), thing(example(), "moth", 1)];

  it("is in the cage by the pack, and the cage is short, so both ends are offered", () => {
    expect(o.turn).not.toBeNull();
    for (const m of moths) expect(o.turn!.cage.things.find((x) => x.uid === m)?.inCage).toBe(true);
    expect(o.turn!.ends.map((e) => e.payload).sort()).toEqual(["hold", "press"]);
  });

  it("is laid inside the cage on the next scene, with its line still under its home", () => {
    const r = render(s);
    const scene = sceneWith(DRESS)(r.model, r.box)!;
    for (const m of moths) {
      const f = scene.figures.find((x) => x.id === thingFigure(m))!;
      expect(f.kind).toBe("fighter");
      const x = f.feet.x + scene.rect.x;
      expect(x, `${thingFigure(m)} in the cage`).toBeGreaterThanOrEqual(r.layout.cage.x);
      expect(x).toBeLessThanOrEqual(r.layout.cage.x + r.layout.cage.w);
      expect(r.layout.lines.has(m)).toBe(true);
    }
    // The hero and the Counting Man stand where they stood.
    expect(scene.figures.some((x) => x.id === HERO)).toBe(true);
  });

  // Regression (the rest spec, T7 r10, 2026-12-14): a thing was laid in the cage from the step's newest observation,
  // which the page draws only once the replay has settled, so the stage walked it in after the page reported rest, and
  // its plate and intent stood hidden on the rest's first frame. It is laid there at its own run-in cue.
  it("is laid in the cage at its run-in cue, while the page still draws the step's first observation", () => {
    let s0 = fightOf("boss", EXAMPLE_DECK, ["surprise", "surprise", "hello", "surprise", "duck"]);
    s0 = play(s0, "surprise", thing(s0, "moth", 0));
    s0 = play(s0, "surprise", thing(s0, "moth", 1));
    const r = render(s0);
    const step = engine.step(s0, `play:${cardIn(s0, "hello")}` as ActionKey);
    if (!step.ok) throw new Error(step.reason);
    const inCage = (told: CageTold | null): boolean[] => {
      const m: Model = { ...r.model, told };
      const scene = sceneWith(DRESS)(m, r.box)!;
      const l = fightLayout(DRESS, m, r.box)!;
      return moths.map((u) => {
        const x = scene.figures.find((f) => f.id === thingFigure(u))!.feet.x + scene.rect.x;
        return x >= l.cage.x && x <= l.cage.x + l.cage.w;
      });
    };
    expect(inCage(null)).toEqual([false, false]);
    let local = { ...slice.init(), told: null as CageTold | null };
    const seen: string[] = [];
    for (const cue of cuesOf(step.log)) {
      local = slice.onCue!({ cue, beats: [], at: 0, dur: 0, seq: 0, snap: false, replay: 1 }, local);
      seen.push(inCage(local.told).join(" "));
    }
    // One cue lays the first moth in, a later one the second; the page's observation is still the step's first.
    expect(seen).toContain("true false");
    expect(seen.at(-1)).toBe("true true");
  });

  it("is no drop target, while the loose thing is", () => {
    const { markup } = render(s);
    for (const m of moths) expect(onPage(markup, `[data-drop="${DROP.thing(m)}"]`), `${thingFigure(m)} takes no drop`).toBe(false);
    expect(onPage(markup, `[data-drop="${DROP.thing(thing(s, "counting"))}"]`)).toBe(true);
    // The Surprise! left is aimed at the Counting Man alone; dropped on a moth in the cage it is refused with words.
    const legal = engine.legal(o);
    const aimed = legal.filter((l) => l.action.t === "play" && l.action.target !== null);
    expect(aimed.map((l) => (l.action.t === "play" ? (l.action.target as unknown as number) : -1))).toEqual([thing(s, "counting")]);
    const card = aimed[0]!.action.t === "play" ? (aimed[0]!.action.card as unknown as number) : -1;
    expect(dropKey(legal, card, DROP.thing(moths[0]!))).toEqual({ why: expect.stringContaining("cage") });
    expect(dropKey(legal, card, DROP.thing(thing(s, "counting")))).toEqual({ key: aimed[0]!.key });
  });

  it("draws both ends of the turn, each its own control, with its gesture on the page", () => {
    const { markup } = render(s);
    const legal = engine.legal(o);
    expect(holdKey(legal)).not.toBeNull();
    for (const l of legal.filter((x) => x.action.t === "endTurn")) {
      const g = gestures(l, o);
      expect(g.kind).toBe("click");
      if (g.kind === "click") expect(onPage(markup, g.at), `${l.key}: ${g.at}`).toBe(true);
    }
    expect(onPage(markup, `[data-control="${CONTROL.holdDoor}"]`)).toBe(true);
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

  it("wears the cage over its head where every end shuts it in, and its move where a burst would let it out", () => {
    const t = o.turn!;
    // Short, both ends: the burst lets them out, so each shows its move.
    for (const m of moths) expect(caughtByEvery(t, m)).toBe(false);
    const e = encOf(s).enemies.find((x) => (x.uid as unknown as number) === moths[0]);
    expect(e).toBeDefined();
    const caught = intentOf({ intent: null }, true)!;
    expect(caught.chips[0]!.glyph).toBe("cage");
  });
});

describe("a door shut on the things in the cage", () => {
  const held = press(bothIn(), "endTurn:hold");
  const moths = [thing(example(), "moth", 0), thing(example(), "moth", 1)];

  it("shuts both moths in a cell, and a reload draws each down at its home, no drop target and no line", () => {
    const ho = engine.observe(held);
    const caged = (ho.screen.view === "encounter" ? (ho.screen.caged ?? []) : []).map((c) => c.uid as unknown as number).sort();
    expect(caged).toEqual([...moths].sort());
    // A save loaded into a new page: the shut things from `screen.caged` (LN40).
    const r = render(held);
    const scene = sceneWith(DRESS)(r.model, r.box)!;
    for (const m of moths) {
      const f = scene.figures.find((x) => x.id === thingFigure(m));
      expect(f?.kind, `${thingFigure(m)} drawn down`).toBe("down");
      expect(onPage(r.markup, `[data-drop="${DROP.thing(m)}"]`)).toBe(false);
      expect(onPage(r.markup, `[data-plate-of="${thingFigure(m)}"]`)).toBe(false);
      expect(onPage(r.markup, `[data-figure-tip="${thingFigure(m)}"]`)).toBe(true);
      // At its home, clear of the open cage.
      const x = f!.feet.x + scene.rect.x;
      expect(x < r.layout.cage.x || x > r.layout.cage.x + r.layout.cage.w).toBe(true);
    }
  });
});

// ---- the cards out this turn (2.2; screen.installed-card-seen) -----------------------------------------------------------------

describe("a card played this turn", () => {
  it("lies face up in the played zone until the turn ends, wherever the facts place a card off the chassis's piles", () => {
    const s = bothIn();
    const o = engine.observe(s) as BeastObs;
    const where = client.facts.where?.(o) ?? {};
    const off = Object.entries(where).flatMap(([k, place]) => {
      const uid = /^card:(\d+)$/.exec(k)?.[1];
      return uid === undefined || ["hand", "draw", "deck", "discard", "exhausted"].includes(place) ? [] : [{ uid, place }];
    });
    // Two Surprise! and Hello, Everybody! are out.
    expect(off.length).toBe(3);
    for (const [w, h] of [[1440, 900], [1024, 768]] as const) {
      const { markup } = render(s, w, h);
      for (const c of off) expect(onPage(markup, `[data-card-uid="${c.uid}"][data-card-zone="${c.place}"]`), `card ${c.uid} at ${c.place}, ${w}x${h}`).toBe(true);
    }
    // Each of them is out once: in the played zone, and in no pile's count.
    expect(o.turn!.played.length).toBe(3);
  });
});

// ---- Read Me the Rules' put-back (T3-noise-count (2); L100) ----------------------------------------------------------------------

describe("a card put back on top of the draw pile", () => {
  it("is asked where the ends stand, says where the card goes, and never looks like the turn's end", () => {
    let s = fightOf("moths", [...STARTER, "read_rules"], ["read_rules", "surprise", "put_up_bars", "duck", "hello"]);
    s = play(s, "read_rules");
    const o = engine.observe(s);
    const enc = o.screen.view === "encounter" ? o.screen : null;
    expect(enc?.pending?.choice).toBe("topdeck");
    const { markup } = render(s);
    expect(markup).toContain('data-region="choice"');
    expect(markup).toContain("ON TOP");
    expect(markup).toContain("First card next turn");
    expect(onPage(markup, `[data-control="${CONTROL.endTurn}"]`)).toBe(false);
    // Every card of the hand answers it, by its own key, and every one is on the page.
    const choose = engine.legal(o).filter((l) => l.action.t === "chooseCard");
    expect(choose.length).toBeGreaterThan(0);
    for (const l of choose) {
      const g = gestures(l, o);
      if (g.kind === "click") expect(onPage(markup, g.at), l.key).toBe(true);
    }
    // The hand stays drawn under it (L100).
    expect(markup).toContain('data-card-zone="hand"');
  });
});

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
    expect(sent("H")).toEqual([{ kind: "act", key: "endTurn:hold" }]);
    expect(sent("x")).toEqual([]);
  });

  it("H does nothing while the pack offers no hold", () => {
    const st = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    st.loadFixture(example());
    const out: unknown[] = [];
    expect(fightKeys({ key: "h", ctrlKey: false, metaKey: false, altKey: false } as KeyboardEvent, st.getSnapshot().model as Model, (x) => void out.push(x))).toBe(false);
  });
});

describe("the gesture table", () => {
  const o = engine.observe(bothIn());
  it("drags a play from the hand card to its loose thing, and clicks each end on its own control", () => {
    const legal = engine.legal(o);
    const aimed = legal.find((l) => l.action.t === "play" && l.action.target !== null)!;
    const g = gestures(aimed, o);
    expect(g.kind).toBe("drag");
    if (g.kind === "drag" && aimed.action.t === "play") {
      expect(g.from).toBe(handCard(aimed.action.card as unknown as number));
      expect(g.to).toContain(DROP.thing(aimed.action.target as unknown as number));
    }
    expect(gestures(legal.find((l) => l.key === "endTurn:press")!, o)).toEqual({ kind: "click", at: `[data-control="${CONTROL.endTurn}"]` });
    expect(gestures(legal.find((l) => l.key === "endTurn:hold")!, o)).toEqual({ kind: "click", at: `[data-control="${CONTROL.holdDoor}"]` });
  });

  // Regression (the fight unit, T7 r10, 2026-12-15): the table read every action but a play and an end as a click on its
  // key, and Nan's hatch draws no control with a removal's key until a card is picked (round 1's rule, kept by the pages):
  // a removal had no gesture the page could take.
  it("drags a removal from the hatch's card onto the take-out control, never a click", () => {
    const removal = { key: "removeCard:7" as ActionKey, action: { t: "removeCard", card: 7 } } as unknown as Parameters<typeof gestures>[0];
    expect(gestures(removal, o)).toEqual({ kind: "drag", from: '[data-card-uid="7"][data-card-zone="remove"]', to: `[data-drop="${TAKE_OUT}"]` });
  });
});

describe("a card's face on the cage", () => {
  const o = engine.observe(example());
  const face = (k: KindKey) => ({ card: kindId(k), tier: 0 });
  it("shows what each card mainly does by its first act, and Duck's calm beside its Block (LN153)", () => {
    expect(cardGlyph(o, face("surprise"))).toBe("scare");
    expect(cardGlyph(o, face("put_up_bars"))).toBe("bars");
    expect(cardGlyph(o, face("duck"))).toBe("block");
    expect(cardGlyph(o, face("hello"))).toBe("loud");
    expect(cardGlyph(o, face("hundred_days"))).toBe("cell");
    expect(cardNumbers(o, face("duck")).map((x) => x.glyph)).toEqual(["block", "calm"]);
    expect(cardNumbers(o, face("surprise"))).toEqual([{ glyph: "scare", n: 5 }]);
  });

  it("says the pack's own reason on a card with no thing to take (T3-noise-count (3))", () => {
    expect(deadLine({ type: "skill", why: REFUSED.lockEmpty() }).line).toBe(REFUSED.lockEmpty());
    expect(deadLine({ type: "skill", why: REFUSED.runNone() }).line).toBe(REFUSED.runNone());
    expect(deadLine({ type: "junk", why: null }).never).toBe(true);
  });
});
