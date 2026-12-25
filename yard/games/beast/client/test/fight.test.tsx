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
import type { ActionId, CaseId, EnemyId, GameEvent, GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState, createLog, encSim } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { FIGURE_LEAST } from "../../../../packages/shell/gfx/page-reads.ts";
import type { ActionKey, DesignBox, GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { cuesOf } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { CORNERED, PREFIX, STARSTRUCK, fightId, thingId } from "../../content/keys.ts";
import { putsOf, ruleOf } from "../../mechanics/cage/foes/index.ts";
import { HUNDRED_DAYS_ON } from "../../content/act3/things.ts";
import { FIELD_NAME, fieldSays } from "../../mechanics/cage/field-words.ts";
import type { ThingKey } from "../../content/keys.ts";
import { LOST_SIGHT } from "../../mechanics/cage/foes/hider.ts";
import { NOTHING_BACK } from "../../mechanics/cage/ops/turn.ts";
import { HIDES_ALREADY, NOBODY_SHUT_IN, NOBODY_TO_RUN, NOBODY_TO_SWAP } from "../../mechanics/cage/rules.ts";
import { NOBODY_LOOSE } from "../../mechanics/cage/ops/build.ts";
import { NOBODY_COMES } from "../../mechanics/cage/ops/crowd.ts";
import { REFUSED } from "../../mechanics/cage/words.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KINDS, STARTER, kindId } from "../../mechanics/cage/cards.ts";
import { putInBox } from "../../mechanics/cage/box.ts";
import { famOf } from "../../mechanics/cage/ops/index.ts";
import type { CageState } from "../../mechanics/types.ts";
import { CAGE, DARE } from "../../mechanics/types.ts";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { foeFight, playIn } from "../../test/helpers/foe-fight.ts";
import { DRESS, INKS, JOKE } from "../dress.tsx";
import { CAGE_BODY } from "../shares.ts";
import { engine } from "../engine.tsx";
import { figureLine, Fight, LENS, cageNow, captionBoxes, captionsAt, cardClick, fitLines, deadLine, dropKey, endTurnKey, fightKeys, holdKey, lensOn, lensSpot, whyReason } from "../fight.tsx";
import { lastCaseOf } from "../behind.ts";
import { look } from "../art.tsx";
import { gestures, handCard } from "../gestures.tsx";
import client from "../index.tsx";
import type { BeastObs, BeastState, CageTold, Fallen, Model, Shape } from "../shape.tsx";
import { slice, toldAfter } from "../slice.tsx";
import { CONTROL, DROP, HERO, VALUE, fallenFigure, thingFigure } from "../shape.tsx";
import { HYPE_UNREAD, PRESS_KEY, endLine, hypeDrawn } from "../cage.tsx";
import { PILE_OPENS, daresAt, plateRowOf } from "../fight.tsx";
import { DRAWER } from "../shape.tsx";
import type { FightLayout } from "../table.tsx";
import { foeRules } from "../../../../packages/wiki/src/behaviour.ts";
import { corners } from "../corners.ts";
import { ENDS_UNDER, INTENT_REACH, INTENT_ROOM, LOUD_CHIP_W, OUT_CARD, PLATE_LEAST, SPINE_PAD, cageOf, cellGroups, pileCards, presentedHand, statusChips, caughtByEvery, cardGlyph, cardNumbers, chipNumber, countedWhy, fightLayout, shareMark, framedOf, intentOf, layoutFrom, movesLine, sceneWith, sharesOf, sizeOf, standOf, traitsLine, handNumbers } from "../table.tsx";
import { BOSSES_LATER, atAct, gameAt, packRun } from "../acts.ts";
import { LOOSE } from "../../content/fights.ts";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import { TAG_ABOVE } from "../skin.tsx";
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

const statue = (s: BeastState): number => encOf(s).enemies.find((e) => e.enemy !== thingId("moth"))!.uid as unknown as number;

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
  it("stands every room's things between the bars once all of them are in, each of them seen past the next", () => {
    const rooms = Object.values(game.content.cases).map((c) => c.enemies.map((x) => x.enemy as string)).filter((r) => r.length > 1 && r.length <= 5);
    for (const enemies of rooms)
      for (const [w, h] of [[1728, 934], [1280, 720], [1024, 768]] as const) {
        const box = boxAt(w, h);
        const roster = enemies.map((_, k) => k + 1);
        const l = layoutFrom({ box, framed: framedOf(DRESS, box), roster, sizes: new Map(roster.map((uid, k) => [uid, sizeOf(enemies[k]!, game)])), stands: new Map(roster.map((uid) => [uid, "cage"])), fallen: [] });
        const boxes = l.things.map((t) => t.box).sort((a, b) => a.x - b.x);
        for (const [k, b] of boxes.entries()) {
          const at = `${enemies.join(" ")} at ${w}x${h}`;
          expect(inside(b, barsOf(l.cage), 1), `${at}: between the bars`).toBe(true);
          if (k > 0) expect(b.x + b.w / 2 - (boxes[k - 1]!.x + boxes[k - 1]!.w / 2), `${at}: seen past the next`).toBeGreaterThan(0.5 * Math.min(b.w, boxes[k - 1]!.w));
        }
      }
  });

  it("keeps room below five figures for a full-width bar and wrapped chips above a hand of nine", () => {
    const box = boxAt(1024, 768);
    const l = layoutFrom({ box, framed: framedOf(DRESS, box), roster: [1, 2, 3, 4, 5], sizes: new Map(), stands: new Map(), fallen: [] });
    for (const t of l.things) {
      const line = l.lines.get(t.uid)!;
      expect(t.box.y + t.box.h).toBeLessThanOrEqual(line.y);
      expect(line.w).toBeGreaterThanOrEqual(100);
      expect(line.h).toBeGreaterThanOrEqual(38 + 2 * 24);
      for (const s of l.slots(9)) expect(line.y + line.h).toBeLessThan(l.hand.y + s.y);
    }
  });

  // Regression (T7 r10 p1, looker-screen 10, 2026-12-15): the top card out's tag covered the "A" of DISCARD under NAMES,
  // and its Loud number was cut by 3 px in a spine 44 px wide.
  it("stands the cards out and their tag clear of every pile, each wide enough for its Loud chip, and all of them over the tape's counter", () => {
    expect(OUT_CARD.w - 2 * SPINE_PAD).toBeGreaterThanOrEqual(LOUD_CHIP_W);
    for (const [w, h] of SIZE_GRID) {
      const l = render(example(), w, h).layout;
      const at = `${w}x${h}`;
      const { draw, discard, played } = l.piles, tag = played.y - TAG_ABOVE, piles = [draw, discard, l.exhausted], money = corners(l.size).money;
      expect(tag, at).toBeGreaterThan(l.bandTop);
      for (const p of piles) expect(p.x + p.w, at).toBeLessThanOrEqual(played.x);
      expect([discard.y, l.exhausted.y], at).toEqual([draw.y + draw.h, discard.y + discard.h]);
      for (const p of [l.exhausted, played]) expect(p.y + p.h, at).toBeLessThanOrEqual(money.y);
    }
  });

  // Regression (the resize spec, T7 r10, 2026-12-14): the fallen were laid afresh at every size, each at the nearest
  // place clear of what stands, so dragging the window's edge made a body jump 33 to 71 px in a frame while the window
  // moved 20 (B5.13-resize). They lie at the far end of the things' row, whose room for them opens and closes with the
  // window: neither they nor a thing step from one place to another.
  it("moves the fallen and the things with the window as it is resized, never stepping from one place to another", () => {
    const r = render(example());
    const fallen = [1, 2, 3].map((n): Fallen => ({ id: fallenFigure(n), role: "dclass", who: `D-${4100 + n}`, liked: 3, subscribed: false }));
    const obs = { ...r.model.obs!, fallen };
    const m: Model = { ...r.model, obs, shown: obs };
    // The resize sweep's step: the window's edge dragged 20 px a frame. A piece may move 1 px and 1.2 px a pixel of it.
    const STEP = 20;
    // Regression (2026-12-24): narrower than 1100 the row changed how it is shared in one step (shares.ts `sharesOf`).
    for (const h of [900, 768]) {
      let last: ReadonlyMap<string, number> | null = null;
      let laid = 0;
      for (let w = 1800; w >= 1000; w -= STEP) {
        const l = fightLayout(DRESS, m, boxAt(w, h, true))!;
        laid += l.fallen.length;
        const now = new Map([...l.fallen, ...l.things].map((p) => [p.figure as string, p.box.x + p.box.w / 2]));
        if (last !== null) for (const [id, x] of now) if (last.has(id)) expect(Math.abs(x - last.get(id)!), `${id} at ${w}x${h}`).toBeLessThanOrEqual(1 + 1.2 * STEP);
        last = now;
      }
      expect(laid, `bodies laid at some width, ${h} high`).toBeGreaterThan(0);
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

  // Regressions (the verifier, T7 r10, 2026-12-15): the fallen were laid clear of what stood at that moment, so when both
  // moths of a room of three ran into the cage (1440 by 900) the body moved 452 px across the floor
  // in the middle of the turn, onto the first moth's empty home, its Fright and push under the body; and on a full floor
  // a body lay inside the open cage, where a person reads as caged (LN208; the packet, section 18). And (the owner, of
  // his first fight, 2026-12-22) a body lay at the height of the cage's top behind a thing, its intent over his face,
  // and seemed to float. He lies beside the last thing and behind none (lying.test.tsx, over every fight).
  it("lays the fallen once for the whole fight, clear of the cage, every thing, line and intent, at every size", () => {
    let s = fightOf("room_173", EXAMPLE_DECK, ["surprise", "surprise", "hello", "surprise", "duck"], 20);
    expect((engine.observe(s) as BeastObs).fallen.length).toBeGreaterThan(0);
    const before = render(s);
    s = play(s, "surprise", thing(s, "moth", 0));
    s = play(s, "surprise", thing(s, "moth", 1));
    s = play(s, "hello");
    const after = render(s);
    expect(after.layout.things.filter((t) => t.stand === "cage")).toHaveLength(2);
    // The owner's window.
    expect(fightLayout(DRESS, before.model, boxAt(1728, 934, true))!.fallen.length).toBeGreaterThan(0);
    for (const [w, h] of [...SIZE_GRID, [1728, 934] as const]) {
      const [was, is] = [before.model, after.model].map((m) => fightLayout(DRESS, m, boxAt(w, h, true))!);
      const at = `${w}x${h}`;
      expect(is!.fallen, at).toEqual(was!.fallen);
      const hero = was!.stands.get(HERO)!.height;
      for (const l of [was!, is!])
        for (const { figure, box: b } of l.fallen) {
          expect(inside(b, l.window, 1), `${at}: ${figure} inside the window`).toBe(true);
          // Its lowest edge no further up the floor than the floor reaches.
          expect(l.ground - (b.y + b.h), `${at}: ${figure} on the floor`).toBeLessThanOrEqual(0.41 * hero);
          const chips = [...l.stands.values()].map((x) => ({ x: x.intent.x - INTENT_REACH, y: x.intent.y - INTENT_ROOM, w: 2 * INTENT_REACH, h: INTENT_ROOM }));
          for (const r of [l.cage, l.plate, l.hero.box, ...l.things.map((t) => t.box), ...l.lines.values(), ...chips]) expect(overlap(b, r), `${at}: ${figure} over ${JSON.stringify(r)}`).toBe(false);
        }
    }
  });

  // Regression (the verifier, T7 r10, 2026-12-15): with a caged thing's intent left over its head, inside the cage's
  // bars, every test passed.
  it("lifts the intent of a thing in the cage over the cage's top, clear of its bars", () => {
    const box = boxAt(1440, 900);
    const l = layoutFrom({ box, framed: framedOf(DRESS, box), roster: [1, 2, 3], sizes: new Map(), stands: new Map([[2, "cage"]]), fallen: [] });
    const caged = l.stands.get(thingFigure(2))!;
    expect(caged.intent.y).toBeLessThanOrEqual(l.cage.y - 6);
    expect(caged.intent.x).toBe(caged.feet.x);
    // A loose thing's intent stands over its own head.
    const loose = l.stands.get(thingFigure(1))!;
    expect(loose.intent.y).toBe(loose.feet.y - loose.height - 12);
  });

  it("gives every thing one home all fight: a loose thing and its line stand where they stood before it ran in", () => {
    const box = boxAt(1440, 900);
    const lay = (stand: "loose" | "cage") => layoutFrom({ box, framed: framedOf(DRESS, box), roster: [1, 2, 3], sizes: new Map(), stands: new Map([[2, stand]]), fallen: [] });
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

  it("leaves the cover joke out of the fight with either one or two ends of the turn", () => {
    for (const state of [example(), bothIn()]) {
      const { markup } = render(state);
      expect(markup).not.toContain('data-region="by-end-turn"');
      expect(markup.replace(/<[^>]+>/g, "").replaceAll("&amp;", "&")).not.toContain(JOKE);
    }
  });

  it("shows the next-video mark inside END TURN and keeps the offer's name, tooltip and action", () => {
    for (const state of [example(), bothIn()]) {
      const { markup, model } = render(state);
      const offer = model.obs!.turn!.ends.find((o) => o.payload === "press")!;
      const button = markup.match(/<button\b[^>]*data-control="end-turn"[^>]*>[\s\S]*?<\/button>/)![0];
      expect(button.replace(/<[^>]+>/g, "")).toBe("END TURN");
      expect(button).toContain('data-action-key="endTurn:press"');
      expect(offer.name).toMatch(/^End turn/);
      expect(button).toContain(`aria-label="${offer.name}"`);
      expect(button).toContain(`data-tip="${offer.name}"`);
      expect(button).toContain(`data-tip-line="${endLine(offer)}"`);
      // A right-facing triangle, then a separate upright bar on the same disc.
      expect(button).toMatch(/<svg width="(\d\d)" height="\1"[^>]*aria-hidden="true"/);
      expect(button).toContain(`<polygon points="27,28 59,50 27,72" fill="${INKS.chalk}"`);
      expect(button).toContain(`<rect x="65" y="28" width="10" height="44" rx="1" fill="${INKS.chalk}"`);
    }
  });

  it("draws no held door while the bars hold or the cage is empty", () => {
    const { markup } = render(example());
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
    // The hero stands where he stood.
    expect(scene.figures.some((x) => x.id === HERO)).toBe(true);
  });

  // Regression (T7 r10 p1, looker-rules 2 and looker-first-timer 8, 2026-12-15): a thing in the cage left a line over
  // empty floor that said nothing of whose it was, and two huddled in the cage drew their intents over each other.
  it("marks its line at home as in the cage, and stands its intent in one row with the others' over the cage", () => {
    const r = render(s, 1280, 720);
    const row = r.markup.match(/<div data-caged-intents=""[^>]*>([\s\S]*?)<\/div><\/span><\/div>/)?.[0] ?? "";
    for (const m of moths) {
      expect(onPage(r.markup, `[data-line-in-cage="${thingFigure(m)}"]`), `${thingFigure(m)}'s line`).toBe(true);
      expect(row, `${thingFigure(m)}'s intent in the row`).toContain(`data-intent-of="${thingFigure(m)}"`);
      expect(r.markup.split(`data-intent-of="${thingFigure(m)}"`).length - 1, `${thingFigure(m)}'s intent once`).toBe(1);
    }
    // SCP-173, loose, keeps its own over its head, and its line wears no cage.
    const boss = statue(s);
    expect(row).not.toContain(`data-intent-of="${thingFigure(boss)}"`);
    expect(onPage(r.markup, `[data-line-in-cage="${thingFigure(boss)}"]`)).toBe(false);
  });

  // Regression (the rest spec, T7 r10, 2026-12-14): a thing was laid in the cage from the step's newest observation,
  // which the page draws only once the replay has settled, so the stage walked it in after the page reported rest, and
  // its plate and intent stood hidden on the rest's first frame. It is laid there at its own run-in cue.
  it("is laid in the cage at its run-in cue, while the page still draws the step's first observation", () => {
    let s0 = fightOf("room_173", EXAMPLE_DECK, ["surprise", "surprise", "hello", "surprise", "duck"]);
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
    expect(onPage(markup, `[data-drop="${DROP.thing(statue(s))}"]`)).toBe(true);
    // The Surprise! left is aimed at SCP-173 alone; dropped on a moth in the cage it is refused with words.
    const legal = engine.legal(o);
    const aimed = legal.filter((l) => l.action.t === "play" && l.action.target !== null);
    expect(aimed.map((l) => (l.action.t === "play" ? (l.action.target as unknown as number) : -1))).toEqual([statue(s)]);
    const card = aimed[0]!.action.t === "play" ? (aimed[0]!.action.card as unknown as number) : -1;
    expect(dropKey(legal, card, DROP.thing(moths[0]!))).toEqual({ why: expect.stringContaining("cage") });
    expect(dropKey(legal, card, DROP.thing(statue(s)))).toEqual({ key: aimed[0]!.key });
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

  // Regression (G2 r1 p1, the first-timer, 2026-12-17): END TURN said "The door shuts on two: one cell", the engine made one
  // cell of two (it pays four, two cells of one pay two), and the page drew two cells, each moth at its own home.
  it("stands what one door shut in one cell, drawn round them all, clear of the open cage and of every loose thing", () => {
    expect(engine.observe(held).cellSizes).toEqual([2]);
    for (const [w, h] of SIZE_GRID) {
      const r = render(held, w, h);
      const cell = r.layout.cells.find((c) => c.length === 2);
      expect(cell, `${w}`).toBeDefined();
      expect(r.layout.cells, `${w}`).toHaveLength(1);
      expect([...cell!].sort(), `${w}`).toEqual(moths.map(thingFigure).sort());
      expect(r.markup.split("data-cell-drawn=").length - 1, `${w}`).toBe(1);
      expect(r.markup, `${w}`).toContain('data-cell-heads="2"');
      const boxes = r.layout.things.filter((t) => cell!.includes(t.figure)).map((t) => t.box);
      const left = Math.min(...boxes.map((b) => b.x));
      const right = Math.max(...boxes.map((b) => b.x + b.w));
      expect(left > r.layout.cage.x + r.layout.cage.w || right < r.layout.cage.x, `${w}`).toBe(true);
      for (const t of r.layout.things.filter((x) => x.stand === "loose")) expect(t.box.x >= right || t.box.x + t.box.w <= left, `${w} ${t.figure}`).toBe(true);
    }
  });

  // Regression (2026-12-24): the Doorman, shut in for good, walked out of the cage into a cell that stood open at the side:
  // a Special Guest counts as two or three heads, and the page cut the caught into cells by heads.
  it("stands what a later door shut in a cell of its own, whatever the first one's guest counts for", () => {
    const s = cloneState(held), cage = (s.screen as unknown as { enc: { mech: { cage: { cells: { heads: number; kinds: string[] }[] } } } }).enc.mech.cage, [cell] = cage.cells;
    cage.cells = [{ ...cell!, heads: 3, kinds: [cell!.kinds[0]!] }, { ...cell!, heads: 3, kinds: [cell!.kinds[1]!] }];
    expect(render(s).layout.cells.map((c) => c.length)).toEqual([1, 1]);
  });

  // Regression (G2 r2 p0, the first-timer 1, 2026-12-17): a fight's first door, shut on two, drew a cell round each moth
  // through its beat (the page's observation held no cell yet), and the plate kept its bars, push and short chip.
  it("through the beat of a fight's first door on two, stands them in one cell and draws the cage's plate emptied", () => {
    const before = render(bothIn());
    expect(engine.observe(bothIn()).cellSizes).toEqual([]);
    const v = before.model.view!;
    const page = cageNow(before.model)!;
    expect(page.push).toBeGreaterThan(0);
    expect(page.door.short).toBeGreaterThan(0);
    // The replay's cues as the door lands: `shut`, then the bars its cell `taken`.
    const cue = (ev: string, n: number) => ({ cue: { t: "event", event: { e: "mech", by: "cage", ev, n } } }) as unknown as Parameters<typeof toldAfter>[1];
    const told = toldAfter(toldAfter(null, cue("shut", 2)), cue("taken", page.bars));
    expect(told?.shut).toBe(page.bars);
    // The moment after the door's cell folds in: the page still draws the step's first observation.
    const m = { ...before.model, obs: engine.observe(held), shown: before.model.obs, told, view: { ...v, encounter: { ...v.encounter!, enemies: v.encounter!.enemies.filter((e) => !moths.includes(e.uid as unknown as number)), caged: moths } } } as unknown as Model;
    expect(cellGroups(m).map((c) => [...c].sort())).toEqual([[...moths].sort()]);
    const l = fightLayout(DRESS, m, before.box)!;
    expect(l.cells).toHaveLength(1);
    expect([...l.cells[0]!].sort()).toEqual(moths.map(thingFigure).sort());
    const now = cageNow(m)!;
    expect([now.bars, now.push, now.door.short, now.things.filter((x) => x.inCage).length]).toEqual([0, 0, 0, 0]);
  });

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

describe("his dare", () => {
  // Regression (G2 r1 p1, the looker-screen, 2026-12-17): the dare's chip stood on his feet, over his figure, above his
  // plate, whose row of statuses stood empty in every fight.
  it("stands on his plate's row of statuses while he has none, never over his figure", () => {
    const f = script().frames.find((x) => x.id === "dare");
    expect(f).toBeDefined();
    for (const [w, h] of SIZE_GRID) {
      const r = render(f!.save as BeastState, w, h);
      const hero = r.layout.stands.get(HERO)!;
      const dares = /data-region="dares" style="[^"]*top:(-?\d+(?:\.\d+)?)px/.exec(r.markup);
      expect(dares, `${w}`).not.toBeNull();
      expect(Number(dares![1]), `${w}`).toBeGreaterThanOrEqual(hero.feet.y);
      expect(Number(dares![1]), `${w}`).toBe(plateRowOf(r.layout.heroPlate).y);
    }
    expect(daresAt({ heroPlate: { x: 0, y: 100, w: 200, h: 34 }, dares: { x: 0, y: 30, w: 200, h: 30 } }, 1, 1).y).toBe(30);
    expect(daresAt({ heroPlate: { x: 0, y: 100, w: 200, h: 34 }, dares: { x: 0, y: 30, w: 200, h: 30 } }, 0, 2).y).toBe(30);
    // A third lifts them by a row: it stood on his health.
    expect(daresAt({ heroPlate: { x: 0, y: 100, w: 200, h: 34 }, dares: { x: 0, y: 30, w: 200, h: 30 } }, 0, 3).y).toBe(0);
  });
});

describe("his plate", () => {
  // Regression (the coordinator, 2026-12-23): half his plate stood empty from every fight's first second.
  it("stands as the battery alone with nothing at his feet, where a status or his dares stand when he has one", () => {
    const row = (state: BeastState): boolean => onPage(render(state).markup, `[data-status-row="${HERO}"]`);
    const bare = foeFight(["bear"], []).s as BeastState;
    expect(row(bare)).toBe(false);
    const marked = foeFight(["bear"], [], { before: (es) => { es.enc.player.statuses = { ...es.enc.player.statuses, grit: 2 }; } }).s as BeastState;
    expect(row(marked)).toBe(true);
    expect(onPage(render(script().frames.find((x) => x.id === "dare")!.save as BeastState).markup, '[data-region="dares"]')).toBe(true);
  });
});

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

describe("Hype in a deck that reads none", () => {
  // Regression (G2 r1 p1, the first-timer, 2026-12-17): with The Biscuit Tin and Wait For It in a deck where no card read
  // Hype, no Hype count was on the page: Wait For It played, Block rose, and the Hype it gained showed nowhere.
  it("draws the Hype a card raised, says behind its hover what would turn it into something, and states it in the facts", () => {
    let s = fightOf("moths", [...STARTER, "turn_it_up"], ["turn_it_up", "duck", "surprise", "surprise", "hello"]);
    expect(render(s).markup).not.toContain(`data-value-of="${VALUE.hype}"`);
    s = play(s, "turn_it_up");
    const o = engine.observe(s);
    expect(o.turn?.cage.hype ?? null).toBeNull();
    const raised = KINDS.turn_it_up.base.ops.flatMap((op) => ("cage" in op && op.cage === "trend" ? [op.n] : []))[0]!;
    expect(raised).toBeGreaterThan(0);
    expect(o.hype).toBe(raised);
    const { markup } = render(s);
    expect(markup).toMatch(new RegExp(`data-value-of="${VALUE.hype}"[^>]*>${raised}<`));
    expect(markup).toContain(`data-tip-line="${HYPE_UNREAD}"`);
    expect(client.facts.truth(o)[VALUE.hype]).toBe(raised);
    expect(hypeDrawn({ hype: 5 }, 2)).toEqual({ n: 5, read: true });
    expect(hypeDrawn({ hype: null }, 0)).toBeNull();
  });
});

describe("a card with one play", () => {
  // Regression (T7 r10 p1, looker-first-timer 1 and looker-screen 3, 2026-12-15): it took no click, single or double, and
  // only a drag or Enter played it.
  const click = { keyboard: false, choosing: false, plays: [{ target: null }], picked: false } as const;
  it("is picked up by a click and put back by the next, and Enter plays it at once", () => {
    expect(cardClick(click)).toBe("aim");
    expect(cardClick({ ...click, picked: true })).toBe("drop");
    expect(cardClick({ ...click, keyboard: true })).toBe("pass");
  });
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
  it("picked up, is played by a click on the cage or on him, which carry its key", () => {
    const s = example();
    const duck = cardIn(s, "duck");
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s);
    store.settleNow();
    const markupOf = () => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxAt(1440, 900) })));
    expect(onPage(markupOf(), `[data-open-cage="0"][data-action-key="play:${duck}"]`)).toBe(false);
    store.send({ kind: "local", msg: { t: "aim", card: duck } });
    const picked = markupOf();
    expect(onPage(picked, `[data-open-cage="0"][data-action-key="play:${duck}"]`)).toBe(true);
    expect(onPage(picked, `[data-figure-tip="${HERO}"][data-action-key="play:${duck}"]`)).toBe(true);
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

// Cardboard Box puts none in it since 2026-12-24; a fight saved before with a card in it shows it and gives it back.
describe("a card in the box", () => {
  it("stands in the box at every size, is counted there and nowhere else, and is said by name", () => {
    const s = fightOf("moths", STARTER, ["surprise", "put_up_bars", "duck", "hello"]);
    const uid = cardIn(s, "duck");
    const es = encSim({ game, state: s, log: createLog(false) });
    putInBox(es, famOf(es.enc.mech![CAGE] as unknown as CageState, "turn").box, uid as never);
    const o = engine.observe(s) as BeastObs;
    expect(client.facts.where?.(o)[`card:${uid}`]).toBe("box");
    const t = client.facts.truth(o);
    expect([t[VALUE.box], t[VALUE.exhausted]]).toEqual([1, 0]);
    for (const [w, h] of [[1280, 800], [1024, 768]] as const) {
      const { markup } = render(s, w, h);
      expect(onPage(markup, `[data-card-uid="${uid}"][data-card-zone="box"]`), `${w}x${h}`).toBe(true);
      expect(markup).toMatch(new RegExp(`data-value-of="${VALUE.box}"[^>]*>1<`));
      expect(markup).toContain("Duck. They come back as your next turn starts, and you hold 6 then.");
    }
  });
});

/** The hand as each event of an action's replay leaves it. */
function handsOf(s: BeastState, key: string): readonly NonNullable<ReturnType<typeof presentedHand>>[] {
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(r.reason);
  const [shown, obs] = [engine.observe(s), engine.observe(r.state)];
  const flat = (log: readonly unknown[]): readonly GameEvent[] => log.flatMap((x) => ((x as { children?: readonly unknown[] }).children !== undefined ? flat((x as { children: readonly unknown[] }).children) : [x as GameEvent]));
  let view = engine.present(s);
  return flat(engine.shown(r.log, shown, obs)).map((e) => presentedHand({ obs, shown, view: (view = engine.fold(view, e)) })!);
}

// Regression (filmed, 2026-12-23): at END TURN the cards left in the hand went grey, and each came back in its colours as it was put away.
it("the cards left in the hand as the turn ends go in their colours", () => {
  const s = fightOf("moths", STARTER, ["surprise", "put_up_bars", "duck"]);
  const left = encOf(s).piles.hand.map((h) => h.uid as unknown as number);
  const seen = handsOf(s, "endTurn:press").flatMap((h) => h.hand.filter((c) => left.includes(c.uid)));
  expect(new Set(seen.map((c) => c.uid)).size).toBeGreaterThan(1);
  expect(seen.filter((c) => !c.playable)).toEqual([]);
});

describe("the cards Wait For It leaves", () => {
  const waiting = (): BeastState => play(fightOf("moths", [...STARTER, "wait_for_it"], ["wait_for_it", "surprise", "put_up_bars", "duck"]), "wait_for_it");

  it("have an open box set down for them, which says how many he starts his next turn with", () => {
    const s = waiting();
    const t = client.facts.truth(engine.observe(s) as BeastObs);
    expect([t[VALUE.box], t[VALUE.nextHand]]).toEqual([0, 8]);
    for (const [w, h] of [[1280, 800], [1024, 768]] as const) {
      const { markup } = render(s, w, h);
      expect(markup).toMatch(new RegExp(`NEXT HAND <span data-value-of="${VALUE.nextHand}">8<`));
      expect(markup).toContain("The cards left in your hand go in it as your turn ends.");
      expect(onPage(markup, `[data-value-of="${VALUE.box}"]`)).toBe(false);
    }
    expect(encOf(press(s, "endTurn:press")).piles.hand).toHaveLength(8);
  });

  // Both ends of their stay lie in the turn's end, so no observation names them: they were drawn as cards used up.
  it("stand in the box while the things take their turn, and are never counted as used up", () => {
    const s = waiting();
    const left = encOf(s).piles.hand.map((h) => h.uid as unknown as number);
    const most = handsOf(s, "endTurn:press").map((h) => ({ box: h.box.map((c) => c.uid), exhausted: h.exhausted }));
    expect(most.some((x) => left.every((u) => x.box.includes(u)))).toBe(true);
    // Wait For It alone is used up.
    expect(most.every((x) => x.exhausted === 1)).toBe(true);
    expect(most[most.length - 1]!.box).toEqual([]);
  });
});

describe("a card a thing took", () => {
  it("is in the net at that thing's side, named by its hover, and is in no pile and not in the box", () => {
    const { s, hand, things } = foeFight(["security", "clerk"], ["duck", "surprise", "surprise", "bump", "put_up_bars"]);
    const o = engine.observe(s) as BeastObs;
    const t = client.facts.truth(o);
    expect([t[VALUE.box], t[VALUE.exhausted], client.facts.where?.(o)[`card:${hand[4]}`]]).toEqual([0, 0, undefined]);
    const { markup } = render(s);
    expect(markup).not.toContain('data-card-zone="box"');
    expect(markup).toContain('data-net="1"');
    expect(markup).toContain("has Put Up Bars.");
    // The net on his body is its one sign: his plate has no second (plate-signs.ts `wornBy`).
    expect(markup).not.toContain(`data-mark="net" data-mark-of="${thingFigure(things[0]!)}"`);
  });
});

// ---- Give It Away's put-back (T3-noise-count (2); L100) ----------------------------------------------------------------------

describe("a card put back on top of the draw pile", () => {
  it("is asked where the ends stand, says where the card goes, and never looks like the turn's end", () => {
    let s = fightOf("moths", [...STARTER, "give_away"], ["give_away", "surprise", "put_up_bars", "duck", "hello"]);
    s = play(s, "give_away");
    s = press(s, engine.legal(engine.observe(s)).find((l) => l.action.t === "chooseCard")!.key);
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
    expect(PRESS_KEY).toBe("E");
    expect(sent(PRESS_KEY)).toEqual(sent("e"));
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
  // key, and the Shop draws no control with a removal's key until a card is picked (round 1's rule, kept by the pages):
  // a removal had no gesture the page could take.
  // Since LN539 (2026-12-19) his deck is drawn only once the take-out offer is pressed: the gesture opens it, picks the
  // card, then presses the take-out control, which carries the key once the card is picked; never one click on a card.
  it("makes a removal through the Shop's offer, the card's pick and the take-out control, never a single click", () => {
    const removal = { key: "removeCard:7" as ActionKey, action: { t: "removeCard", card: 7 } } as unknown as Parameters<typeof gestures>[0];
    const at = (view: string) => ({ screen: { view }, run: { deck: [{ uid: 3, card: "duck", tier: 1 }, { uid: 7, card: "duck", tier: 0 }, { uid: 9, card: "duck", tier: 0 }] } }) as unknown as Parameters<typeof gestures>[1];
    const out = { kind: "click", at: '[data-action-key="removeCard:7"]', via: [`[data-control="${TAKE_OUT.open}"]`, '[data-control="pick-out:7"]'] };
    expect(gestures(removal, at("fence"))).toEqual(out);
    // Equal cards stand there once, and the first of them is taken for any.
    expect(gestures({ key: "removeCard:9" as ActionKey, action: { t: "removeCard", card: 9 } } as unknown as Parameters<typeof gestures>[0], at("fence"))).toEqual(out);
    // Regression (2026-12-23): on a page a room paid, a card is taken out of the list there, and the Shop's offer is not on it.
    expect(gestures(removal, at("study"))).toEqual({ kind: "click", at: '[data-action-key="removeCard:7"]', via: ['[data-goods="removeCard:7"]'] });
  });
});

describe("a thing that holds a prize", () => {
  // Regression (T7 r10 p1, looker-rules 6, 2026-12-15): the chip said "it does nothing on its next turn", while the
  // Grey Man's Counted went from +2 to +3 on the move he lost.
  it("loses its next move, and the Grey Man still counts it", () => {
    const lost = (enemy: string) => intentOf({ intent: { hesitate: true, parts: [] } as never, enemy: enemy as never } as Parameters<typeof intentOf>[0], false, game, [], "prize")!.chips[0]!;
    const boss = lost(thingId("grey"));
    expect(boss.glyph).toBe("lost");
    expect(boss.tip).toMatch(/loses his next move\. That move still adds \d+ to his hits\./);
    expect(lost(thingId("moth")).tip).toBe("He holds a prize, so he loses his next move.");
    for (const t of [boss.tip, lost(thingId("moth")).tip]) expect(t).not.toMatch(/does nothing/);
  });
});

/** The markup of the sign over a thing, and of its line's Counted chip. */
const signOf = (markup: string, uid: number): string => /<div role="group" data-intent-of="[^"]*"[\s\S]*?(?=<div data-line-of|<div role="group"|$)/.exec(markup.slice(markup.indexOf(`data-intent-of="${thingFigure(uid)}"`) - 18))![0];

describe("a thing whose own rule stops or changes its move", () => {
  // Regression (the first player, 2026-12-22): a card aimed at SCP-173 stopped it, and its sign said it held a prize.
  it("says SCP-173 was looked at, and a prize only where it holds one", () => {
    const f = foeFight(["scp_173", "moth"], ["surprise", "duck"]);
    const it = f.things[0]!;
    const looked = playIn(f, 0, 0);
    const sign = signOf(render(looked.s as BeastState).markup, it);
    expect(sign).toContain("It can&#x27;t move while you look at it. Your last card was aimed at it");
    expect(sign).not.toContain("prize");
    const back = signOf(render(playIn(looked, 1).s as BeastState).markup, it);
    expect(back).toMatch(/data-tip-line="[A-Z][A-Za-z ]+: it hits you for \d/);
    expect(back).not.toContain("Your last card was aimed at it");
    const lost = { intent: { hesitate: true, parts: [] } as never, enemy: thingId("scp_173" as ThingKey) as never } as Parameters<typeof intentOf>[0];
    expect(intentOf(lost, false, game, [], "prize")!.chips[0]!.tip).toBe("It holds a prize, so it loses its next move.");
  });

  it("shows a card held what aiming it there does to the next move: SCP-173's lost and back, SCP-096's run at him", () => {
    const f = foeFight(["scp_173", "moth"], ["surprise", "duck"]);
    const [aimed, duck] = [`play:${f.hand[0]}:e${f.things[0]}`, `play:${f.hand[1]}`];
    const previews = (g: FoeFight) => engine.observe(g.s as BeastState).turn!.previews;
    expect(previews(f)[aimed]!.things[String(f.things[0])]!.move?.intent?.hesitate).toBe(true);
    expect(previews(f)[aimed]!.things[String(f.things[1])]!.move).toBeUndefined();
    expect(previews(playIn(f, 0, 0))[duck]!.things[String(f.things[0])]!.move?.intent?.hesitate).toBe(false);
    const crying = fightOf("room_096", EXAMPLE_DECK, ["surprise", "hello", "duck"]);
    const shy = encOf(crying).enemies[0]!.uid as unknown as number;
    const o = engine.observe(crying);
    const hits = (i: { readonly parts: readonly { readonly part: string; readonly perHit?: number }[] } | null | undefined): number[] => (i?.parts ?? []).flatMap((p) => (p.part === "hit" ? [p.perHit!] : []));
    expect(hits(o.turn!.previews[`play:${cardIn(crying, "surprise")}:e${shy}`]!.things[String(shy)]!.move?.intent)).toEqual([12]);
  });

  it("says why O-5's hits grow, and each SCP's rule on its hover", () => {
    expect(countedWhy("beast_a2_director")).toBe("Each move of hers that gets past your Block adds 2.");
    // Its rule comes first on its hover, as every thing's does (mechanics/cage/foes; 2026-12-22), once, and on its wiki page.
    for (const [key, room, rule] of [["scp_096", "room_096", "Once you aim a card at it, it runs at you for 12 every turn."], ["scp_173", "room_173", "aim your last card of the turn at it, or it moves."]] as const) {
      const on = engine.observe(fightOf(room, EXAMPLE_DECK, ["surprise", "hello", "duck"])).turn!.cage.things[0]!;
      expect(figureLine("loose", on).split(rule).length - 1).toBe(1);
      expect(traitsLine(thingId(key as ThingKey))).toBeNull();
      // One that puts a move in says the first of its rule with its moves there.
      expect(putsOf(thingId(key as ThingKey))?.says ?? ruleOf(thingId(key as ThingKey))[0]).toContain(rule);
    }
  });
});

describe("a forfeit owed from the last fight", () => {
  // Regression (the first player, 2026-12-22): a forfeit of 7 paid as turn 1 began kept its mark all fight, and the mark
  // said "7 health lands at this fight's first turn".
  it("is told as paid on turn 1, and leaves no mark owed then or after", () => {
    const s = cloneState(example()) as BeastState;
    (s.run.mech![DARE] as unknown as { owed: number[] }).owed = [7];
    const first = render(s).markup;
    expect(first).toContain("7 health");
    expect(first).toContain("Forfeit paid");
    expect(first).not.toContain('data-forfeit="owed"');
    const second = render(press(s, "endTurn:press")).markup;
    expect(second).not.toContain('data-forfeit="owed"');
    expect(second).not.toContain("Forfeit paid");
  });
});

describe("the Doorman's moves on his plate", () => {
  const chips = (parts: readonly object[], waiting: readonly string[]) => intentOf({ intent: { hesitate: false, name: "All Doors Open", text: "", parts } as never }, false, undefined, waiting)!.chips;

  // Regression (the Hard tuning, 2026-12-22): All Doors Open drew its hit and nothing else, so no page said that what the
  // run had walked past was coming in on the next turn.
  it("shows who All Doors Open lets in, first in line, and nobody where no one waits", () => {
    const open = [{ part: "mech", id: "cage", ev: "open", n: 3, text: "" }];
    const calls = (n: number) => chips([{ part: "call", arrivals: Array.from({ length: n }, () => "beast_moth") }], []).map((c) => [c.glyph, c.n]);
    expect([calls(1), calls(2)], "one is the sign itself").toEqual([[["call", null]], [["call", 2]]]);
    expect(chips(open, ["SCP-173", "SCP-096"])).toEqual([{ glyph: "call", n: null, times: 1, tip: "All Doors Open: SCP-173 comes in, unless three things are out already." }]);
    expect(chips(open, [])).toEqual([]);
  });

  it("shows what a blocked move of his gives back", () => {
    expect(chips([{ part: "mech", id: "cage", ev: "swing", n: 45, text: "if none of it gets past your Block, it swings back on him: 45 Fright" }], [])[0]).toMatchObject({ glyph: "swing", n: 45 });
  });
});

describe("a card's face on the cage", () => {
  const o = engine.observe(example());
  const face = (k: KindKey) => ({ card: kindId(k), tier: 0 });
  it("shows what each card mainly does by its first act, and Duck's calm beside its Block (LN153)", () => {
    expect(cardGlyph(o, face("surprise"))).toBe("scare");
    expect(cardGlyph(o, face("put_up_bars"))).toBe("bars");
    expect(cardGlyph(o, face("duck"))).toBe("block");
    // Hello, Everybody! frightens every loose thing since T5 r9 (cards.ts), so its first act is a scare; Scream in the Dark is
    // the card whose face is its Loud alone.
    expect(cardGlyph(o, face("hello"))).toBe("scare");
    expect(cardGlyph(o, face("lights_out"))).toBe("loud");
    expect(cardGlyph(o, face("hundred_days"))).toBe("cell");
    // Duck's calm says its half; a calm that takes it all has no number (LN743), and what it pays is by the panic.
    expect(cardNumbers(o, face("duck")).map((x) => [x.glyph, chipNumber(x), x.per ?? null])).toEqual([["block", "5", null], ["calm", "½×", "push"]]);
    expect(cardNumbers(o, face("hold_still")).map((x) => [x.glyph, chipNumber(x), x.per ?? null])).toEqual([["calm", "", null], ["bars", "4", null], ["bars", "½×", "push"]]);
    expect(cardNumbers(o, face("mic_drop")).map((x) => [x.glyph, chipNumber(x), x.per ?? null])).toEqual([["calm", "", null], ["draw", "1/8", "push"]]);
    expect(cardNumbers(o, face("surprise"))).toEqual([{ glyph: "scare", n: 6 }]);
  });

  // Regression (G2 r2 p0, the first-timer 2 and 6, 2026-12-17): Peer Pressure's face read "50 × push", fifty times the
  // push where it frightens by half of it; Buffering's was blank under its picture.
  // 2026-12-24: it frightens by the whole push of everything else, which is written as the push alone; the shares are the pool's converters',
  // Barricade's half of his Block as bars.
  it("writes a share as the share, a draw for every so much Hype as one for every, and a card never played as a move lost", () => {
    const carry = cardNumbers(o, face("carry_set"));
    expect(carry).toEqual([
      { glyph: "bars", n: 7 },
      { glyph: "bars", n: 50, per: "block", scaled: true, as: "share" },
    ]);
    expect(chipNumber(carry[1]!)).toBe("½×");
    expect(cardNumbers(o, face("peer_pressure"))).toEqual([{ glyph: "scare", n: 100, per: "push", scaled: true, as: "share" }]);
    expect(cardNumbers(o, face("boo"))).toEqual([{ glyph: "scare", n: 1, per: "hit", scaled: true }]);
    const turn = cardNumbers(o, face("turn_it_up"));
    expect(turn.map((x) => [x.glyph, chipNumber(x), x.per ?? null])).toEqual([
      ["hype", "2", null],
    ]);
    expect(chipNumber({ glyph: "scare", n: 3, per: "hype", scaled: true })).toBe("3×");
    expect(cardNumbers(o, { card: "beast_buffering" as never, tier: 0 })).toEqual([{ glyph: "lost", n: null }]);
    expect([shareMark(25), shareMark(33), shareMark(100), shareMark(150), shareMark(30)]).toEqual(["¼", "⅓", "1", "1½", "30%"]);
  });

  it("shows the number a count makes now in place of its rule, the floor's in it, on a card of the hand alone", () => {
    const at = { ...o, turn: null, numbers: { 7: [{ op: 2, floor: 1, n: 18 }] } } as unknown as BeastObs;
    expect(handNumbers(at, { ...face("unboxing"), uid: 7 })).toEqual([{ glyph: "scare", n: 18, now: true }]);
    expect(handNumbers(at, { ...face("unboxing"), uid: 8 })).toEqual(cardNumbers(o, face("unboxing")));
  });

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

/** A fight of the pack on Regular, its case by id, with these run flags set (the gate's walked-past things). */
function laterFight(c: CaseId, flags: readonly string[] = []): BeastState {
  const g = gameAt(null);
  const act = g.content.cases[c]!.act;
  const s = cloneState(encounterState(g, { caseId: c, difficulty: "regular", soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: flags as never, hp: 70 }, 3));
  s.run.act = act;
  return s;
}

/** Every Hard room's flag as it is walked past (content/fights.ts `LOOSE`), in act order: the gate's queue reads them. */
const walkedPast = (): readonly string[] => Object.values(LOOSE);

describe("the later acts' last fights (G2)", () => {
  // The Director in her room; SCP-3125 at the front gate with two things of the yard, the things of two Hard rooms walked
  // past waiting in its queue (the frames' `gate`, acts.ts `atAct(s, 3, 2)`).
  const rooms = (): readonly (readonly [string, BeastState])[] => [
    ["the Director's room", laterFight(BOSSES_LATER.cases.director)],
    ["the front gate", laterFight(BOSSES_LATER.cases.gate, walkedPast().slice(0, 2))],
  ];

  it("lays each figure inside the window, none over another, every line readable and the tallest at least half the band", () => {
    for (const [name, s] of rooms())
      for (const [w, h] of SIZE_GRID) {
        const { layout: l, box } = render(s, w, h);
        const at = `${name} at ${w}x${h}`;
        expect(l.things.length, at).toBe(encOf(s).enemies.length);
        for (const t of l.things) expect(inside(t.box, l.window, 1), `${at}: ${t.figure} inside the window`).toBe(true);
        for (const a of l.things) for (const b of l.things) if (a !== b) expect(overlap(a.box, b.box, 1), `${at}: ${a.figure} clear of ${b.figure}`).toBe(false);
        for (const r of l.lines.values()) expect(r.w, `${at}: a line's width`).toBeGreaterThanOrEqual(PLATE_LEAST);
        const tallest = Math.max(...[...l.stands.values()].map((x) => x.height));
        expect(tallest / box.size.h, `${at}: the tallest figure`).toBeGreaterThanOrEqual(FIGURE_LEAST);
      }
  });

  // Regression (G2 r1, 2026-12-17): a kept thing (a boss, an elite) took its whole want and no floor, so the Director,
  // drawn narrow, stood over a line of 129 px at 1024 by 768, under the least a line reads at.
  it("gives a narrow boss a share no narrower than a readable line", () => {
    const shares = sharesOf(600, [100, 300, 300], PLATE_LEAST + 12, [true, false, false]);
    for (const x of shares) expect(x).toBeGreaterThanOrEqual(PLATE_LEAST + 12);
    expect(shares.reduce((a, x) => a + x, 0)).toBeCloseTo(600);
  });

  it("moves each boss as a boss on the stage, and names it by its name", () => {
    for (const [name, s] of rooms()) {
      const { model, box, markup } = render(s);
      const scene = sceneWith(DRESS)(model, box)!;
      const enc = encOf(s);
      // A4 r3 (LN696): the gate's fight opens on the Doorman.
      const boss = enc.enemies.find((e) => e.enemy === BOSSES_LATER.enemies.director || e.enemy === BOSSES_LATER.enemies.doorman)!;
      expect(scene.figures.find((f) => f.id === thingFigure(boss.uid as unknown as number))?.weight, name).toBe("boss");
      expect(markup, name).toContain(gameAt(null).content.enemies[boss.enemy]!.name);
    }
  });
});

describe("a thing's hover", () => {
  // G2's standing affordance: every enemy's hover shows its pattern. A later act's boss by its own moves' names.
  it("says its moves in the order they go round, a later act's boss by its own names", () => {
    const { markup } = render(laterFight(BOSSES_LATER.cases.gate, walkedPast().slice(0, 1)));
    const boss = gameAt(null).content.enemies[BOSSES_LATER.enemies.doorman]!;
    expect(movesLine(boss.id as string)).toContain(boss.pattern.actions[0]!.name);
    expect(markup).toContain(movesLine(boss.id as string)!);
    const r = render(example());
    const moth = encOf(example()).enemies.find((e) => e.enemy === thingId("moth"))!;
    expect(r.markup).toContain(movesLine(moth.enemy as string)!);
  });

  // Regression (2026-12-22): the Fox Shield' hover told of two ways they open in other fights, four lines of its twelve, and
  // at 1024 by 768 it lay over the cage's prices.
  it("says what this fight has it open with, once, and nothing of how it opens in others", () => {
    const g = gameAt(null);
    // One that makes its order's own first move twice (SCP-3008-2's) can't be told apart by the move it makes.
    const inOrder = (enemy: EnemyId, id: ActionId | undefined): boolean => { const { then } = g.content.enemies[enemy]!.pattern; return id !== undefined && then.kind === "cycle" && then.order.includes(id); };
    const slots = Object.values(g.content.cases).flatMap((c) => c.enemies).filter((s) => (s.opensWith ?? []).length > 0 && !inOrder(s.enemy, s.opensWith![0]));
    expect(slots.length).toBeGreaterThan(0);
    for (const { enemy, opensWith } of slots) {
      const [first, second] = opensWith!;
      const nameOf = (id: ActionId) => g.content.enemies[enemy]!.pattern.actions.find((a) => a.id === id)!.name;
      const opening = movesLine(enemy as string, g, first)!;
      expect(opening, enemy).toMatch(/^After this move /);
      if (second !== undefined) expect(opening, enemy).toContain(`After this move comes ${nameOf(second)}`);
      const { then } = g.content.enemies[enemy]!.pattern;
      const later = movesLine(enemy as string, g, then.kind === "cycle" ? then.order[0] : then.options[0]!.action)!;
      expect(later, enemy).not.toContain("After this move");
      for (const line of [opening, later, movesLine(enemy as string, g)!]) expect(line, enemy).not.toContain("some fights");
    }
  });

  // Regression (A4 r3, the fixer, 2026-12-21; LN746): the content gave the gate's things what A Hundred Days does to them,
  // and Act 1's boss his antimemetic field, as traits, and no page of the game drew a trait, so neither was on the screen.
  // The coordinator, 2026-12-22: ten lines at most (plate-signs.test.tsx), so of the Doorman's five the hover says the first
  // and his wiki page says them all.
  it("says what its kind does first: the Doorman's first trait, with every one on his page, and the Grey Man's field", () => {
    const g = gameAt(null);
    const doorman = g.content.enemies[BOSSES_LATER.enemies.doorman]!;
    expect(traitsLine(doorman.id as string)).toContain(HUNDRED_DAYS_ON.gate_one.says);
    // Regression (2026-12-22): a trait that ends in his own words had a second full stop after them.
    expect(traitsLine(doorman.id as string)).not.toMatch(/[.!?]"\./);
    const [first] = doorman.traits!;
    expect(render(laterFight(BOSSES_LATER.cases.gate, walkedPast().slice(0, 1))).markup).toContain(`${first!.name}: ${first!.says}`.replaceAll('"', "&quot;"));
    const page = foeRules(g, doorman).join("\n");
    for (const t of doorman.traits!) expect(page).toContain(`${t.name}: ${t.says}`);
    expect(page).not.toMatch(/[.!?]"\./);
    const boss = laterFight(fightId("boss"));
    const grey = encOf(boss).enemies.find((e) => g.content.enemies[e.enemy]!.traits?.some((t) => t.name === FIELD_NAME) === true);
    expect(grey, "the Grey Man stands in Act 1's boss room").toBeDefined();
    expect(render(boss).markup).toContain(`${FIELD_NAME}: ${fieldSays(2, "he")}`);
    expect(traitsLine(thingId("moth"))).toBeNull();
  });
});

// LN399 (screen.glyphs, carried from T7): a status's chip draws its count as the words' statusCounts say it (LN229).
// Starstruck was on or off ("none"), its chip its glyph alone. A3 r1 (synthesis 3, B6; ask A3-r2-client-moved item 2):
// Starstruck stacks, read by Meet and Greet and counted by One More Thing, so content/index.ts no longer says it
// "none" and its chip carries its count as the chassis draws a count; Cornered still says what it adds.
describe("a status's count on its chip", () => {
  it("is the count as the words say it: Starstruck carries its stacks, Cornered what it adds", () => {
    const chips = statusChips({ [STARSTRUCK]: 3, [CORNERED]: 2 } as never);
    const star = chips.find((c) => c.glyph === STARSTRUCK)!;
    expect([star.n, star.shown]).toEqual([3, undefined]);
    expect(chips.find((c) => c.glyph === "cornered")?.shown).toBe("adds");
  });
});

// Regression (the G2 integrator, 2026-12-17; packet "The last boss and the ending", "It keeps its place"): SCP-3125's
// smudge was drawn on his lens in the scenes alone, where the packet puts it in every shot from the Offices' control
// room on, "a fight, the plan, home, a scene".
describe("SCP-3125 on his lens", () => {
  const start = packRun({ seed: 7, difficulty: "regular", variant: null });
  const on = (act: 2 | 3, day: number): BeastState => {
    const s = atAct(start, act);
    return { ...s, run: { ...s.run, day } } as BeastState;
  };
  const obs = (s: GameState): BeastObs => engine.observe(s as BeastState) as BeastObs;

  it("sits on his lens in a fight from Act 2 on, and not in Act 1 or in the run's last fight", () => {
    expect(lensOn(obs(start))).toBeNull();
    expect(lensOn(obs(on(2, 1)))).toBe(0);
    expect(lensOn(obs(on(2, 10)))).toBeGreaterThan(0);
    expect(lensOn(obs(on(3, 1)))).toBeGreaterThan(0);
    const three = obs(on(3, 1));
    if (three.screen.view !== "encounter") throw new Error("no fight");
    const gate = { ...three, screen: { ...three.screen, case: { id: lastCaseOf(gameAt(three), three)!.id, name: "gate" } } } as BeastObs;
    expect(lensOn(gate)).toBeNull();
  });

  // The coordinator, 2026-12-23 (ADDENDUM-289): "in the same corner of his video, a little larger each time".
  it("is a little larger every day, in the same corner", () => {
    const days = [2, 3].flatMap((act) => Array.from({ length: 12 }, (_, i) => [act as 2 | 3, i + 1] as const));
    const { layout } = render(on(2, 12), 1728, 934);
    const spots = days.map(([act, day]) => lensSpot(layout, [], [], lensOn(obs(on(act, day)))!)!);
    for (const [i, s] of spots.entries()) {
      expect([s.x, s.y]).toEqual([spots[0]!.x, spots[0]!.y]);
      if (i > 0) expect(s.w, days[i]!.join(" day ")).toBeGreaterThan(spots[i - 1]!.w);
    }
  });

  // Regression (G2 r2 p0, the looker-screen 3, 2026-12-17): at 1024 by 768 the Director's first beat broke onto two short
  // lines inside a caption box twice their width, a ragged block over the second beat.
  it("cuts a line said over the stage that would wrap into even pieces that each stand on one line, its speaker on the first", () => {
    const said = [
      { by: "The Beast", text: "The Director's at the lift to the yard," },
      { by: null, text: "with her coat on and her key in her hand." },
    ];
    expect(fitLines(said, 700)).toEqual(said);
    const cut = fitLines(said, 380);
    expect(cut).toEqual([
      { by: "The Beast", text: "The Director's at" },
      { by: null, text: "the lift to the yard," },
      said[1],
    ]);
    // Every word kept, in order.
    expect(cut.map((x) => x.text).join(" ")).toBe(said.map((x) => x.text).join(" "));
    // The page draws the lines cut to the room it gives them, and lays them by the same cut.
    for (const [w, h] of SIZE_GRID) {
      const { model, layout } = render(on(2, 12), w, h);
      const figures = [layout.stands.get(HERO)!, ...layout.things.flatMap((t) => (t.stand === "shut" ? [] : [layout.stands.get(t.figure)!]))];
      const at = captionsAt(layout, figures, DRESS.captions!(model));
      expect(at.lines, `${w}`).toEqual(fitLines(DRESS.captions!(model), Number(at.style.width)));
    }
  });

  it("is drawn in the picture's top left, as wide as a card at most, clear of every figure, intent and caption, at every size", () => {
    for (const [w, h] of SIZE_GRID) {
      const size = `${w}x${h}`;
      const { markup, model, layout } = render(on(2, 12), w, h);
      const said = DRESS.captions!(model);
      const figures = [layout.stands.get(HERO)!, ...layout.things.flatMap((t) => (t.stand === "shut" ? [] : [layout.stands.get(t.figure)!]))];
      const spot = lensSpot(layout, figures, said, 1);
      expect(spot, size).not.toBeNull();
      expect(onPage(markup, '[data-lens-smudge=""]'), size).toBe(true);
      expect(spot!.w, size).toBeLessThanOrEqual(LENS.most);
      expect(spot!.x + spot!.w, size).toBeLessThanOrEqual(layout.stage.x + layout.stage.w / 3);
      const apart = (a: Rect, b: Rect): boolean => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
      for (const c of captionBoxes(layout, figures, said)) expect(apart(spot!, c), `${size} caption`).toBe(true);
      for (const f of figures) {
        expect(apart(spot!, { x: f.feet.x - f.height * 0.32, y: f.feet.y - f.height, w: f.height * 0.64, h: f.height }), `${size} ${f.id}`).toBe(true);
        if (f.id !== HERO) expect(apart(spot!, { x: f.intent.x - 70, y: f.intent.y - 40, w: 140, h: 40 }), `${size} ${f.id}'s intent`).toBe(true);
      }
    }
    expect(render(start as BeastState).markup).not.toContain("data-lens-smudge");
  });
});
