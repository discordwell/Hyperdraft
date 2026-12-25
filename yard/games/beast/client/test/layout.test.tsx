// Where everything stands on a fight's page and between fights, at every size of a desk's window and of a phone (KEPT.md B8, B16, B17, R9).
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/layout.test.tsx

import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { caseId, type CaseId, cloneState, gameForRun, type GameState, type RelicDef, relicText, step } from "../../../../packages/core/src/index.ts";
import { FIGURE_LEAST } from "../../../../packages/shell/gfx/page-reads.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { type InputKind, setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, DesignBox, GameShape, Rect, Size } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { TextSize } from "../../../../packages/shell/src/theme/text.ts";
import { placeOver } from "../../../../packages/shell/src/ui/Tip.tsx";
import { fakeReplayer, ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { fallenIn } from "../../art/fallen.ts";
import { game, game as pack } from "../../content/index.ts";
import { PREFIX, thingId, type ThingKey, trophyId } from "../../content/keys.ts";
import { LOCKER_DRAWS, LOCKER_TEN } from "../../content/relics.ts";
import { DEALS } from "../../deals/index.ts";
import { kindId, type KindKey, STARTER } from "../../mechanics/cage/cards.ts";
import { LOST_SIGHT } from "../../mechanics/cage/foes/hider.ts";
import { NOBODY_LOOSE } from "../../mechanics/cage/ops/build.ts";
import { NOBODY_COMES } from "../../mechanics/cage/ops/crowd.ts";
import { NOTHING_BACK } from "../../mechanics/cage/ops/turn.ts";
import { HIDES_ALREADY, NOBODY_SHUT_IN, NOBODY_TO_RUN, NOBODY_TO_SWAP } from "../../mechanics/cage/rules.ts";
import { stepOf } from "../../mechanics/cage/steps.ts";
import { REFUSED } from "../../mechanics/cage/words.ts";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import { edit, putIn } from "../../test/helpers/cage-fixture.ts";
import { BOSSES_LATER } from "../acts.ts";
import { Ends, PRESS_KEY } from "../cage.tsx";
import { corners, countsEnd, type HeadNeeds, headOf, ROW, wordsWide } from "../corners.ts";
import { CHAPTER_NARROW, DRESS } from "../dress.tsx";
import { engine } from "../engine.tsx";
import { captionBoxes, cardClick, deadLine, endTurnKey, Fight, fightKeys, figureBox, holdKey, PILE_OPENS, whyReason } from "../fight.tsx";
import { inLocker, type Tagged } from "../in-locker.ts";
import client from "../index.tsx";
import { widthOf } from "../letters.ts";
import { shutInOf } from "../offer.tsx";
import type { BarNeeds } from "../phone/bar.tsx";
import { LINE, MARK_W, type PhoneFightLayout, phoneFightLayout, phoneHandSlots, TAB_NAME_LEAST } from "../phone/fight.tsx";
import { type FightNeeds, phoneFightPage, phoneRewardLayout, phoneShopLayout, phoneStudyLayout, phoneTraySheet } from "../phone/pages.tsx";
import { BAR_H, inside, type Page as Laid, least, lineH, meets, type Part, PHONE_NARROW, PHONE_SHORT, PHONE_SIZES, PHONE_WIDE, RULES_LEAST, TAP, TEXT_LEAST, wrap } from "../phone/rect.tsx";
import { barNeedsOf, BONUS_PX, BONUS_REST } from "../phone/views.tsx";
import { nameW, setW, wordsSize } from "../reads.ts";
import { type BeastObs, type BeastState, CONTROL, DRAWER, type EndOffer, HERO, type Model, type Shape, thingFigure, type ThingStand, VALUE } from "../shape.tsx";
import { CAGE_BODY } from "../shares.ts";
import { READ, readsAt } from "../skin.tsx";
import { slice } from "../slice.tsx";
import { cageOf, encounterOf, ENDS_UNDER, endTurnColumn, type FightLayout, fightLayout, framedOf, INTENT_REACH, INTENT_ROOM, layoutFrom, type LayoutInput, layoutOf, pageObs, pileCards, presentedHand, sceneWith, sizeOf, slotOf, standOf, UNDER_ROOM } from "../table.tsx";
import { miniName } from "../trays.tsx";
import { turnOf } from "../turn.tsx";
import { rewardParts } from "../views.tsx";
import { cardFace } from "../wiki.tsx";
import { script } from "./scripted.ts";

const overlap = (a: Rect, b: Rect, slack = 0.5): boolean => a.x + a.w > b.x + slack && b.x + b.w > a.x + slack && a.y + a.h > b.y + slack && b.y + b.h > a.y + slack;
const at = (s: Size): string => `${s.w}x${s.h}`;

// The fight unit's tests (table.tsx, fight.tsx, gestures.tsx; the T7 fight unit, round 10 on the cage, 2026-12-15): the
// layout holds three loose things, three in the cage, the cells shut and nine cards at every size of the grid with
// nothing over another and the tallest figure at least half the figure band; every legal action of the worked example's
// first turn (synthesis 11) has a gesture whose target is on the page; a thing in the cage is no drop target; a thing
// that runs in is laid in the cage on the next scene; a reload draws the shut things down; Give It Away's put-back
describe("the fight on a desk", () => {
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
          for (const t of l.things) {
            // One that lies in there has its body between the bars, and what is above that out over the top.
            const low = sizeOf(enemies[t.uid - 1]!, game).lies?.low ?? 1;
            expect(inside({ ...t.box, y: t.box.y + t.box.h * (1 - low), h: t.box.h * low }, barsOf(l.cage), 1), `${enemies.join(" ")} at ${w}x${h}: ${t.figure} between the bars`).toBe(true);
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
});

// The pages of a window wider than the design's 1440 px (game.ts `GameClient.fillsWindow`), by their rectangles and not by a
// picture. Regression (the owner's window, 1728 by 934, 2026-12-22): the game stood 1494 px wide in the middle of it, and a
describe("a window wider than the design", () => {
  const boxAt = (w: number, h: number): DesignBox => {
    const b = boxFor({ w, h }, "desk", client.fillsWindow);
    if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
    return b.box;
  };
  /** The fight's page in his camera's picture, which fills the window, three things in the room. */
  const fightAt = (box: DesignBox): FightLayout => {
    const { w, h } = box.size;
    return layoutFrom({ box, framed: { bar: 0, window: { x: 0, y: 0, w, h } }, roster: [1, 2, 3], sizes: new Map(), stands: new Map(), fallen: [] });
  };

  describe("the hand in a wide window", () => {
    const box = boxAt(1728, 934);
    const l = fightAt(box);

    // Asked for so, 2026-12-23: nothing one has to read stands under 16 px at 1728 wide, in the hand too.
    it("draws nothing one reads smaller than 16 px of the window, a card's words at 16.6 and more", () => {
      expect(READ * box.scale).toBeGreaterThanOrEqual(16);
      const face = cardFace(Object.keys(game.content.cards)[0]!)!, { w, h } = slotOf(box.size);
      expect(wordsSize(w, h, 7) * box.scale).toBeGreaterThanOrEqual(16.6);
      expect(wordsSize(w, h, 5)).toBeGreaterThanOrEqual(wordsSize(w, h, 7) + 1);
      expect(readsAt(face, w, h)!.name).toBeGreaterThan(READ);
      // A face too small to be read there keeps the shell's own sizes.
      expect(readsAt(face, 50, 62)).toBeNull();
    });
  });
});

// The four corners of his camera's picture hold everything a run can hold, clear of the fight, at every size (client/corners.ts, finder.tsx).
describe("the picture's corners", () => {
  const longest = (xs: readonly string[]): string => [...xs].sort((a, b) => b.length - a.length)[0]!;
  const PLACE = longest(game.content.acts.map((a) => a.name));
  const SIZES = SIZE_GRID.map(([w, h]) => {
    const box = boxFor({ w, h }, "desk", true);
    if (!box.ok) throw new Error(`no box at ${w} by ${h}`);
    return box.box;
  });

  /** The most the top left says: the longest place and deal, four digits watching, and that no save is kept. */
  const fullest = (w: number, unsaved: boolean): HeadNeeds => ({
    chapter: w > CHAPTER_NARROW ? `Act 2: ${PLACE}` : PLACE,
    items: [{ n: 2214 }, { n: 163 }, { n: 54 }],
    deal: longest(Object.values(DEALS).map((d) => d.name)),
    unsaved,
  });
  /** The counts of a run at the right of the second row, and the trophies' one chip. */
  const COUNTS = ["22", "12", "14", "+10", "+12"].reduce((a, n) => a + ROW.sign + wordsWide(n) + ROW.gap, 0);

  describe("the picture's corners on the desk", () => {
    it("keep the words at the left clear of the keys and the counts at the right, with all a run can hold", () => {
      // Four keys in a fight, and UNDO beside them between fights.
      for (const { size } of SIZES)
        for (const [unsaved, n] of [[false, 4], [true, 4], [false, 5], [true, 5]] as const) {
          const head = headOf(size.w, fullest(size.w, unsaved), n);
          const keys = corners(size).battery.x - 10 - n * (ROW.key + ROW.keyGap);
          expect(head.first, `the first row at ${size.w} with ${n} keys`).toBeLessThanOrEqual(keys);
          expect(head.to + ROW.gap + COUNTS, `the second row at ${size.w}, unsaved ${unsaved}`).toBeLessThanOrEqual(size.w - countsEnd(size, head.to));
          // Regression (seen 2026-12-24): what a card held would leave him of his health stood on his trophies. It has a place of its own.
          if (!unsaved) expect(size.w - countsEnd(size, head.to), `the trophies' end at ${size.w}`).toBeLessThan(corners(size).after.x);
        }
    });
  });
});

// What each end of the turn says it costs is one number of health, the same mark under END TURN and HOLD DOOR, and it is
describe("what stands under an end of the turn", () => {
  const deck = ["duck", "duck", "duck", "duck", "duck"].map((k) => ({ card: `beast_${k}`, upgraded: false, tier: 0 as const }));
  const room = (key: string, difficulty: "regular" | "hard" = "hard"): GameState => encounterState(pack, { caseId: `beast_${key}` as CaseId, difficulty, soured: false, deck, relics: [], flags: [], hp: 70 } as never, 1);
  type Setup = { readonly block?: number; readonly bars?: number; readonly hp?: number; /** The places on the board of those in the cage. */ readonly caged?: readonly number[] };
  const given = (s: GameState, x: Setup): GameState =>
    edit(s, (es, cage) => {
      es.run.hp = x.hp ?? es.run.maxHp;
      es.enc.player.block = x.block ?? 0;
      for (const i of x.caged ?? []) putIn(es, cage, es.enc.enemies[i]!.uid);
      cage.bars = x.bars ?? 0;
    }, pack);
  const end = (s: GameState, payload = "press"): GameState => {
    const r = step(pack, s, { t: "endTurn", payload }, { events: false });
    if (!r.ok) throw new Error("refused");
    return r.state;
  };

  /** The page, with a card of the hand in the air where one is named; or one `part` of it alone. */
  function page(s: GameState, w: number, h: number, held: number | null = null, text: TextSize = "normal", part?: ReactElement): string {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant", text });
    store.loadFixture(s as Shape["state"]);
    store.settleNow();
    if (held !== null) store.send({ kind: "local", msg: { t: "aim", card: held } });
    const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
    if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, part ?? createElement(Page, { box: b.box })));
  }

  /** The three moths on their second turn, two of them hitting. */
  const moths = end(given(room("moths"), { block: 300 }));
  const pressed = (s: GameState): readonly EndOffer[] => turnOf(pack, s)!.ends;

  describe("what an end of the turn costs", () => {
    // Regression (1728 by 934 and 1280 by 720, 2026-12-24): with the words at their largest "2 get out" and "-10 bars" took a
    // row each under END TURN, and the price in the third stood off the page's foot.
    it("grows with the player's words, and what the door does over it keeps to one row", () => {
      const sizes = (text: TextSize, block: number) => {
        const markup = page(given(moths, { caged: [1], bars: 2, block }), 1728, 934, null, text);
        const from = markup.indexOf('<span data-end-under="press"');
        const at = (sign: string) => Number(/font-size:([\d.]+)px/.exec(markup.slice(markup.indexOf(sign, from)))![1]);
        return { door: [at("data-door-does"), at("data-door-breaks")], price: block > 0 ? 0 : at('data-costs="press"') };
      };
      expect(sizes("largest", 0).door).toEqual(sizes("normal", 0).door);
      expect(sizes("largest", 0).price).toBeGreaterThan(sizes("normal", 0).price);
      // With no price under them there is room for two rows of them.
      expect(sizes("largest", 300).door[0]).toBeGreaterThan(sizes("normal", 300).door[0]!);
    });
  });

  /**
   * How large what stands under an end is, by its own styles and the widths of the letters, as a browser lays it out: its rows,
   * each a width and a height, in a column `w` wide.
   */
  function rowsUnder(markup: string, payload: string, w: number): readonly { readonly w: number; readonly h: number }[] {
    type Node = { readonly css: Readonly<Record<string, string>>; readonly svg: number | null; readonly kids: (Node | string)[] };
    const root: Node = { css: {}, svg: null, kids: [] }, open = [root];
    for (const [, shut, tag, attrs, text] of markup.slice(markup.indexOf(`<span data-end-under="${payload}"`)).matchAll(/<(\/?)(\w+)([^>]*)>|([^<]+)/g)) {
      if (tag === undefined) open.at(-1)!.kids.push(text!);
      else if (shut === "/") open.pop();
      else {
        const css = Object.fromEntries((/ style="([^"]*)"/.exec(attrs!)?.[1] ?? "").split(";").map((x) => x.split(/:(.*)/) as [string, string]));
        const node: Node = { css, svg: tag === "svg" ? Number(/ width="([\d.]+)"/.exec(attrs!)![1]) : null, kids: [] };
        open.at(-1)!.kids.push(node);
        if (!attrs!.endsWith("/")) open.push(node);
      }
      if (open.length === 1) break;
    }
    const px = (x: string | undefined): number => Number.parseFloat(x ?? "0");
    const flat = (n: Node): readonly (Node | string)[] => n.kids.flatMap((k) => (typeof k !== "string" && k.css["display"] === "contents" ? flat(k) : [k]));
    const size = (n: Node | string, letters: number): { readonly w: number; readonly h: number } => {
      if (typeof n === "string") return { w: widthOf(n.replace(/\u00a0|&nbsp;/g, " "), letters, "loud"), h: letters };
      if (n.svg !== null) return { w: n.svg, h: n.svg };
      const at = n.css["font-size"] === undefined ? letters : px(n.css["font-size"]), kids = flat(n).map((k) => size(k, at));
      const [top = 0, right = top, bottom = top, left = right] = (n.css["padding"] ?? "0").split(" ").map(px), border = 2 * px(n.css["border"]);
      const down = n.css["flex-direction"] === "column", sum = (of: "w" | "h") => kids.reduce((a, k) => a + k[of], 0), most = (of: "w" | "h") => Math.max(0, ...kids.map((k) => k[of]));
      return { w: (down ? most("w") : sum("w") + px(n.css["gap"]) * Math.max(0, kids.length - 1)) + (n.css["padding-left"] === undefined ? left : px(n.css["padding-left"])) + right + border, h: Math.max(px(n.css["min-height"]), (down ? sum("h") : most("h")) + top + bottom + border) };
    };
    const rows: { w: number; h: number }[] = [];
    for (const k of flat(root.kids[0] as Node).map((x) => size(x, 16))) {
      const last = rows.at(-1);
      if (last === undefined || last.w + 6 + k.w > w) rows.push({ ...k });
      else Object.assign(last, { w: last.w + 6 + k.w, h: Math.max(last.h, k.h) });
    }
    return rows;
  }

  // Regression (1728 by 934, 2026-12-24): under a turn that ended the run the skull took a row of its own, and "-175 HEALTH" lost
  // its foot at the page's edge; with a cage short of bars it stood off the page.
  describe("a price under an end, on a desk", () => {
    const [press, hold] = (["press", "hold"] as const).map((p) => pressed(given(moths, { caged: [1], bars: 2 })).find((o) => o.payload === p)!) as [EndOffer, EndOffer];
    const none = { does: "none", out: [], hits: { total: 9, bars: 0, afterBlock: 9, unknown: false } } as const, breaks = { total: 99, bars: 60, afterBlock: 39, unknown: false } as const;
    const SIGNS: Readonly<Record<string, Partial<EndOffer>>> = {
      "nothing over it": none,
      "a cage that bursts": { does: "burst", out: [1, 2], hits: breaks },
      "a cage that bursts under Stampede": { does: "burst", out: [1, 2], hits: breaks, tramples: 12 },
      "a hidden move": { ...none, hits: { ...none.hits, unknown: true } },
      "the Doorman's own door": { does: "burst", out: [1], hits: { ...breaks, bars: 4 }, doors: { ...press.doors, swings: 8, shuts: false, back: false } as NonNullable<EndOffer["doors"]> },
      "a card that SCP-106 takes": { ...none, sinks: { card: 1, name: "One More Crisp" } },
      "a card that SCP-106 takes, and the cage bursts": { does: "burst", out: [1], hits: breaks, sinks: { card: 1, name: "One More Crisp" } },
    };
    /** What it takes, and what he has. */
    const TAKES = { "a little": [4, 70, false], "half": [54, 70, false], "all he has": [175, 70, true] } as const;

    it.each([[1728, 934], [1440, 900], [1024, 768]].flatMap(([w, h]) => (["normal", "largest"] as const).map((text) => [w!, h!, text] as const)))("ends above the page's foot, and beside the other end's, at %i by %i with the words %s", (w, h, text) => {
      const s = given(moths, { caged: [1], bars: 2 }), whole = page(s, w, h, null, text);
      const [, left, top, bw, bh] = /data-region="ends"[^>]*?left:([\d.]+)px;top:([\d.]+)px;width:([\d.]+)px;height:([\d.]+)px/.exec(whole)!.map(Number) as [number, number, number, number, number];
      const b = boxFor({ w, h });
      // The room is what the page has: from the ends' foot to its own.
      expect(b.ok && b.box.size.h - (top + bh) + 44).toBe(UNDER_ROOM);
      const box = { x: left, y: top, w: bw, h: bh }, column = endTurnColumn(box), other = bw - column - 6;
      for (const [over, signs] of Object.entries(SIGNS))
        for (const [much, [costs, hp, endsRun]] of Object.entries(TAKES)) {
          const ends = [{ ...press, ...signs, costs, endsRun }, { ...hold, costs, endsRun }] as const;
          const markup = page(s, w, h, null, text, createElement(Ends, { ends, free: null, hp, box, disabled: false } as never));
          const under = rowsUnder(markup, "press", column), beside = rowsUnder(markup, "hold", other), at = `${over}, ${much}`;
          const high = (rows: typeof under) => rows.reduce((sum, r) => sum + r.h, rows.length - 1);
          expect(Math.max(high(under), high(beside)), at).toBeLessThanOrEqual(UNDER_ROOM);
          // Each stands in the middle of its own column, and the two never touch; under Stampede, which no run is dealt any more, they may at 1024 wide.
          if (signs.tramples === undefined || w > 1024) under.slice(0, beside.length).forEach((r, i) => expect((r.w + beside[i]!.w) / 2, `${at}, row ${i}`).toBeLessThan((column + other) / 2 + 6));
        }
    });
  });
});

// The words of what a held card is over, in every room at three windows. Regression (a first-time player, shot 0133,
// 2026-12-22): with Surprise! held over the Fox Shield, their hover stood on what the card would do to them, on the Hall
describe("the words of a held card's things", () => {
  /** Every room but SCP-3125's second, where nobody stands on the first turn to hold a card over. */
  const ROOMS = (Object.keys(game.content.cases) as (keyof typeof game.content.cases)[]).filter((c) => c !== BOSSES_LATER.cases.last[1]);
  const WINDOWS = [[1728, 934, "desk"], [1024, 768, "desk"], [712, 300, "phone"]] as const;

  /** The room's first turn with a Surprise! in the hand picked up, as a click on it does, and the page as it draws then and before. */
  function pickedUp(room: (typeof ROOMS)[number], w: number, h: number, form: "desk" | "phone") {
    const fit = boxFor({ w, h }, form, client.fillsWindow);
    if (!fit.ok) throw new Error(`no box at ${w} by ${h}`);
    const s = cloneState(encounterState(game, { caseId: room, difficulty: "regular", soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, 4)) as BeastState;
    if (s.screen.screen !== "encounter") throw new Error(`${room} opens on ${s.screen.screen}`);
    const p = s.screen.enc.piles;
    const uid = [...p.hand.map((x) => x.uid), ...p.unseen].find((u) => s.run.deck[u]!.card === kindId("surprise"))!;
    p.unseen = [...p.unseen, ...p.hand.map((x) => x.uid)].filter((u) => u !== uid);
    p.hand = [{ uid, paired: false }];
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s);
    store.settleNow();
    const draw = () => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: fit.box })));
    const before = draw();
    store.send({ kind: "local", msg: { t: "aim", card: uid as unknown as number } });
    const m = store.getSnapshot().model as Model;
    return { before, held: draw(), l: fightLayout(DRESS, m, fit.box)!, m, room: fit.box.size };
  }

  const tags = (markup: string, attr: string): readonly string[] => markup.match(new RegExp(`<[a-z]+ [^>]*${attr}[= ][^>]*>`, "g")) ?? [];
  const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

  describe("the words of what a held card is over", () => {
    it.each(WINDOWS)("keep off every plate, every sign and END TURN in every room at %i by %i", (w, h, form) => {
      let placed = 0;
      // Each window with every third room, the next window with the next ones.
      const nth = WINDOWS.findIndex(([x]) => x === w), rooms = ROOMS.filter((_, k) => k % 3 === nth);
      for (const room of rooms) {
        const { before, held, l, m, room: size } = pickedUp(room, w, h, form);
        const aimed = form === "phone" ? "data-column-of" : "data-figure-tip";
        expect(tags(held, aimed).filter((t) => !t.includes("data-tip-over")), `${room}: a hover that does not wait`).toEqual([]);
        expect(tags(before, aimed).filter((t) => t.includes("data-tip-over")), `${room}: with no card held`).toEqual([]);
        const kept = form === "phone" ? [...tags(held, "data-column-of"), ...tags(held, 'data-region="ends"')] : [...tags(held, "data-thing-line"), ...tags(held, "data-cage-pays"), ...tags(held, "data-ends-clear")];
        expect(kept.length, room).toBeGreaterThan(1);
        expect(kept.filter((t) => !t.includes("data-tip-clear")), `${room}: a part a hover may cover`).toEqual([]);
        if (form === "phone") continue;
        // Where they stand by the page's own layout: over the thing or at an edge, on none of these.
        const signs = l.things.filter((t) => t.stand !== "cage" && t.stand !== "shut").map((t) => l.stands.get(t.figure)!.intent).map((i) => ({ x: i.x - INTENT_REACH, y: i.y - INTENT_ROOM, w: 2 * INTENT_REACH, h: INTENT_ROOM }));
        // His line as the fight opens (seen at 1024 by 768, 2026-12-22: the words lay over the middle of it).
        const line = captionBoxes(l, [l.stands.get(HERO)!, ...l.things.flatMap((t) => (t.stand === "shut" ? [] : [l.stands.get(t.figure)!]))], DRESS.captions?.(m) ?? []);
        expect(tags(held, "data-line-clear").length, `${room}: his line`).toBe(line.length);
        const clear = [...l.lines.values(), l.heroPlate, l.ends, ...signs, ...line];
        for (const t of l.things) {
          const e = encounterOf(pageObs(m)!)?.enemies.find((x) => (x.uid as unknown as number) === t.uid) ?? null;
          const tag = tags(held, `data-figure-tip="${t.figure}"`)[0];
          if (e === null || tag === undefined) continue;
          const words = / data-tip-line="([^"]*)"/.exec(tag)?.[1] ?? "";
          const tip = { w: 312, h: 40 + 19.5 * Math.ceil(words.length / 42) };
          const figure = figureBox(l.stands.get(t.figure)!, e.enemy as string);
          const at = placeOver(figure, tip, size, clear);
          // No such place: the words wait until the card is let go.
          if (at === null) continue;
          placed++;
          expect([figure, ...clear].filter((c) => meets({ ...at, ...tip }, c)), `${room}: ${e.name}`).toEqual([]);
        }
      }
      if (w === 1728) expect(placed).toBeGreaterThan(rooms.length);
    });
  });

  // Regression (Act 1 by finger, 2026-12-23): with a thing's words open, a drag of a card closed them and lifted nothing.
  it.each(WINDOWS)("a card of the hand takes the press that closes open words at %i by %i", (w, h, form) => {
    const { before } = pickedUp(ROOMS[0]!, w, h, form);
    // The bar's buttons that only open something take it too (the shell's `OPENS_ONLY`).
    expect(tags(before, 'data-card-zone="hand"').length).toBe(1);
    expect(tags(before, "data-tip-through").filter((t) => !t.includes("data-control=")).length).toBe(1);
  });
});

// The phone arrangement's tests (the YARD kit, beast stage 1, 2026-12-19; DESIGN 1.1, 1.2): every page's parts on every
// phone box from 660 by 340 to 932 by 430, and the shell's shorter boxes down to 712 by 300, stand inside the box, none
// over another, every tap target a finger's size, no text under 11 px and no card's rules under 12; the read band and
// the raised card's sheet hold the pool's longest words; the hand's tabs hold whole names; the captions hold every
describe("the phone", () => {
  // ---- the boxes and the pool --------------------------------------------------------------------------------------

  /**
   * The phone boxes: the four the kit names, a grid from the narrowest to the widest both ways, its corners, and the
   * shell's shorter boxes from 712 by 300 (rect.tsx `PHONE_SHORT`) up to the grid's foot.
   */
  const SIZES: readonly Size[] = (() => {
    const out: Size[] = [...PHONE_SIZES];
    for (let w = PHONE_NARROW.w; w <= PHONE_WIDE.w; w += 34) for (let h = PHONE_NARROW.h; h <= PHONE_WIDE.h; h += 18) out.push({ w, h });
    out.push(PHONE_WIDE, { w: PHONE_NARROW.w, h: PHONE_WIDE.h }, { w: PHONE_WIDE.w, h: PHONE_NARROW.h });
    for (let w = PHONE_SHORT.w; w <= PHONE_WIDE.w; w += 44) for (let h = PHONE_SHORT.h; h < PHONE_NARROW.h; h += 20) out.push({ w, h });
    return out;
  })();

  const played = gameForRun(game, {});
  const CARDS = Object.values(played.content.cards);
  /** Every card's name as a hand says it, made better ("+") where it can be, longest first: the hand's worst. */
  const NAMES = [...new Set(CARDS.flatMap((c) => [c.name, `${c.name}+`]))].sort((a, b) => b.length - a.length || (a < b ? -1 : 1));
  /** Trophies as the tags of their lockers say them, longest words first. */
  const tagged = (of: readonly RelicDef[]): readonly Tagged[] => of.map((r) => ({ name: r.name, text: relicText({ game: played, combat: null }, r) })).sort((a, b) => b.text.length - a.text.length);
  /** Every trophy; a boss's, of which three are offered; and the storeroom's ten, of which the run's opening draws three (content `firstChoice`). */
  const TROPHIES = tagged(Object.values(played.content.relics));
  const BOSSES = tagged(Object.values(played.content.relics).filter((r) => r.rarity === "boss"));
  const LOCKED = tagged(LOCKER_TEN.map((k) => played.content.relics[trophyId(k)]!));

  // ---- the rules every page keeps -------------------------------------------------------------------------------------

  /** Whether `a` stands in `b` by the `in` names, at any depth. */
  function within(parts: readonly Part[], a: Part, b: Part): boolean {
    for (let p: Part | undefined = a; p?.in !== undefined; p = parts.find((x) => x.name === p!.in)) if (p.in === b.name) return true;
    return false;
  }

  /** What breaks the phone's rules on a page: an empty list when nothing does. `narrow`: the parts that share less than a finger's width each (`shareCells`). */
  function broken(page: Laid, narrow: ReadonlySet<string> = new Set()): string[] {
    const out: string[] = [];
    const { size, parts } = page;
    const names = new Set<string>();
    for (const p of parts) {
      if (names.has(p.name)) out.push(`${p.name}: two parts of this name`);
      names.add(p.name);
      if (!inside(p.r, size)) out.push(`${p.name} ${JSON.stringify(p.r)} stands outside ${at(size)}`);
      if (!(p.r.w > 0 && p.r.h > 0)) out.push(`${p.name} ${JSON.stringify(p.r)} has no area`);
      if ((p.kind === "control" || p.kind === "explain") && (narrow.has(p.name) ? p.r.h : least(p.r)) < TAP - 0.001) out.push(`${p.name}, a tap target, is ${Math.round(least(p.r))} px on its smaller side`);
      if (p.px !== undefined && p.px < (p.rules === true ? RULES_LEAST : /^tab \d/.test(p.name) ? TAB_NAME_LEAST : TEXT_LEAST)) out.push(`${p.name}'s text is ${p.px} px`);
      if (p.in !== undefined) {
        const box = parts.find((x) => x.name === p.in);
        if (box === undefined) out.push(`${p.name} stands in ${p.in}, which the page has not`);
        else if (!inside({ x: p.r.x - box.r.x, y: p.r.y - box.r.y, w: p.r.w, h: p.r.h }, box.r)) out.push(`${p.name} ${JSON.stringify(p.r)} stands out of ${p.in} ${JSON.stringify(box.r)}`);
      }
    }
    for (let i = 0; i < parts.length; i++)
      for (let j = i + 1; j < parts.length; j++) {
        const a = parts[i]!;
        const b = parts[j]!;
        if ((a.layer ?? 0) < 0 || (a.layer ?? 0) !== (b.layer ?? 0)) continue;
        if (meets(a.r, b.r) && !within(parts, a, b) && !within(parts, b, a)) out.push(`${a.name} ${JSON.stringify(a.r)} stands over ${b.name} ${JSON.stringify(b.r)}`);
      }
    return out;
  }

  const keep = (page: Laid, what: string, narrow?: ReadonlySet<string>): void => expect(broken(page, narrow), `${what} at ${at(page.size)}`).toEqual([]);

  /** The bar with everything in it a fight, or a page between fights, can hold. */
  const FIGHT_BAR: BarNeeds = { fight: true, trophies: 9, behind: true, owed: false, cells: false, map: true, variant: true, unsaved: true };
  /** Every bonus of the pack a reward page offers for its prize money. */
  const BONUSES = Object.keys(game.content.cases).flatMap((id) => ((step) => (step?.judge.judge === "or-prize" ? [step.name] : []))(stepOf(game, id)));
  const RUN_BAR: BarNeeds = { fight: false, trophies: 9, behind: true, owed: true, cells: true, map: true, variant: true, unsaved: true };

  // ---- the bar ----------------------------------------------------------------------------------------------------

  // ---- the fight ---------------------------------------------------------------------------------------------------

  /** Every thing of the pack, the boss and the Hard ones first: a fight's roster of `n` takes the first `n`. */
  const ENEMIES = Object.entries(played.content.enemies)
    .sort(([, a], [, b]) => ["boss", "elite", "regular"].indexOf((a as { role?: string }).role ?? "regular") - ["boss", "elite", "regular"].indexOf((b as { role?: string }).role ?? "regular"))
    .map(([id]) => id);
  /** The most things a fight stands: the front gate, SCP-3125 and the nine Hard rooms walked past. */
  const MOST_THINGS = 10;

  /** How the things stand: all loose; some in the cage; some shut; a cell of three shut side by side and one in the cage. */
  const PATTERNS: readonly { readonly name: string; readonly stand: (k: number, n: number) => ThingStand; readonly cells?: (n: number) => number[][] }[] = [
    { name: "loose", stand: () => "loose" },
    { name: "caged", stand: (k) => (k % 3 === 1 ? "cage" : "loose") },
    { name: "shut", stand: (k) => (k % 3 === 2 ? "shut" : k % 3 === 1 ? "cage" : "loose") },
    { name: "cell", stand: (k, n) => (k >= n - 3 && n >= 4 ? "shut" : k === 0 ? "cage" : "loose"), cells: (n) => (n >= 4 ? [[n - 2, n - 1, n]] : []) },
  ];

  const enemyOf = (uid: number): string => ENEMIES[(uid - 1) % ENEMIES.length]!;

  function fightAt(s: Size, n: number, pattern: (typeof PATTERNS)[number], fallen = false): PhoneFightLayout {
    const roster = Array.from({ length: n }, (_, k) => k + 1);
    const i: LayoutInput = {
      box: { size: s },
      framed: null,
      roster,
      sizes: new Map(roster.map((uid) => [uid, sizeOf(enemyOf(uid), played)])),
      stands: new Map(roster.map((uid, k) => [uid, pattern.stand(k, n)])),
      ...(pattern.cells === undefined ? {} : { cells: pattern.cells(n) }),
      fallen: fallen ? [...fallenIn(7, 1, 1, "beast_x"), ...fallenIn(11, 1, 2, "beast_y"), ...fallenIn(13, 1, 3, "beast_z")] : [],
    };
    return phoneFightLayout(i);
  }

  const NEEDS: readonly FightNeeds[] = [
    { bar: FIGHT_BAR, hand: NAMES.slice(0, 5), hold: false, choice: false, dares: true, picked: false, raised: false, free: false },
    { bar: FIGHT_BAR, hand: NAMES.slice(0, 7), hold: true, choice: false, dares: true, picked: true, raised: false, free: true },
    { bar: FIGHT_BAR, hand: NAMES.slice(0, 3), hold: false, choice: true, dares: true, picked: false, raised: true, free: false },
    { bar: { ...FIGHT_BAR, trophies: 0 }, hand: [], hold: false, choice: false, dares: false, picked: false, raised: false, free: false },
  ];

  /**
   * The cells at the side that are narrower than a finger. Regression (2026-12-23): on the narrow phones the cells and the
   * lines of a crowd have not a finger's width each; the lines got less than one, and a cell's place lay over the next one's.
   * There the lines keep a finger's width, and the cells share what is left evenly, and touch.
   */
  function shareCells(l: PhoneFightLayout, where: string): ReadonlySet<string> {
    const shut = new Set(l.things.filter((t) => t.stand === "shut").map((t) => t.figure as string));
    const cells = l.phone.columns.filter((c) => c.r.w < TAP);
    if (cells.length === 0) return new Set();
    expect(cells.every((c) => shut.has(c.id)), `${where}: only cells are narrower than a finger`).toBe(true);
    expect(cells.length, `${where}: every cell alike`).toBe(shut.size);
    const wide = cells.map((c) => c.r.w);
    expect(Math.max(...wide) - Math.min(...wide), `${where}: even shares`).toBeLessThanOrEqual(1);
    // With up to four not shut in and three cells, every cell has a whole finger at every size.
    expect(l.phone.columns.length - cells.length > 4 || cells.length > 3, `${where}: narrower only with more than four beside them, or more than three cells`).toBe(true);
    const across = cells.map((c) => c.r).sort((a, b) => a.x - b.x);
    for (let k = 1; k < across.length; k++) expect(across[k]!.x, `${where}: cells touch`).toBe(across[k - 1]!.x + across[k - 1]!.w);
    const lines = l.phone.columns.filter((c) => !shut.has(c.id)).map((c) => c.r.w);
    expect(Math.min(...lines), `${where}: the lines have no width to give`).toBe(LINE.least);
    return new Set(cells.map((c) => c.id));
  }

  describe("the fight on a phone", () => {
    it("stands every part inside the box, none over another, every tap a finger's size, at every size and count", () => {
      for (const s of SIZES)
        for (let n = 1; n <= MOST_THINGS; n++)
          for (const p of PATTERNS) {
            const l = fightAt(s, n, p);
            const narrow = shareCells(l, `${at(s)}, ${n} things ${p.name}`);
            for (const need of NEEDS) keep(phoneFightPage(l, need), `the fight, ${n} things ${p.name}, ${need.hold ? "hold" : need.choice ? "choice" : "plain"}`, narrow);
          }
    });

    // Regression (the fresh player, 2026-12-22): DONE of a card's choice lay where END TURN stands. The pick closed the choice,
    // and the click he meant for DONE ended his turn.
    it("a choice's DONE stands on no part of END TURN's place", () => {
      for (const s of SIZES) for (let n = 1; n <= MOST_THINGS; n++) {
        const l = fightAt(s, n, PATTERNS[0]!);
        expect(overlap(l.done, l.ends, 0), `${at(s)}, ${n} things`).toBe(false);
      }
    });

    // Regression (2026-12-23): four in the cage each had a quarter of its width for the sign of their next move, so the signs lay
    // over each other: a hit of 10 read as 1, and an 8 was not seen at all.
    it("gives every caged thing's sign its whole width, over the cage or over its own line, and lays none over another", () => {
      for (const s of SIZES)
        for (let n = 1; n <= MOST_THINGS; n++) {
          const l = fightAt(s, n, { name: "all caged", stand: () => "cage" });
          if (l.phone.crowded) continue;
          const where = `${at(s)}, ${n} in the cage`;
          const signs = [...l.phone.intents];
          for (const [k, [uid, r]] of signs.entries()) {
            expect(r.w, `${where}: ${uid}'s sign`).toBeGreaterThanOrEqual(Math.min(MARK_W - 2, l.lines.get(uid)!.w));
            for (const [other, q] of signs.slice(k + 1)) expect(meets(r, q), `${where}: ${uid}'s sign over ${other}'s`).toBe(false);
          }
          for (const need of NEEDS) keep(phoneFightPage(l, need), where);
        }
    });
  });

  // ---- the pages between fights ------------------------------------------------------------------------------------

  describe("the pages between fights on a phone", () => {
    it("lays the reward, its cards at a read face's width and its trophies' words whole", () => {
      for (const s of SIZES) {
        // A fight's fullest cell gives two to five cards (mechanics/cage/pays.ts `cageOffer`), and is drawn over them.
        for (const cards of [1, 2, 3, 4, 5]) {
          const page = phoneRewardLayout(s, { bar: RUN_BAR, cell: true, cards, paid: true, ways: 1 });
          keep(page, `the reward, ${cards} cards`);
          expect(page.cardsScroll, `${at(s)}: ${cards} cards in sight`).toBe(false);
          expect(page.face.w, `${at(s)}: ${cards} cards' faces`).toBeGreaterThanOrEqual(cards > 3 ? 88 : 136);
          // A room's bonus (A4) a finger's row of its own above the way out.
          const bonus = phoneRewardLayout(s, { bar: RUN_BAR, cell: true, cards, paid: true, ways: 1, bonus: 1 });
          keep(bonus, `the reward, ${cards} cards and a bonus`);
          expect(bonus.parts.find((x) => x.name === "bonus 1")?.r.h, `${at(s)}: the bonus`).toBe(TAP);
          // Regression (seen on a phone, 2026-12-23): its name and its price stood side by side, and the price took all the
          // room: the offer read "this room's 1 prize m", with no name.
          const words = bonus.parts.find((x) => x.name === "bonus 1")!.r.w - BONUS_REST;
          for (const name of BONUSES) {
            const put = wrap(name, BONUS_PX, words);
            expect(put.fits && put.lines <= 2, `${at(s)}: ${name} on ${put.lines} lines of ${words} px`).toBe(true);
          }
          expect(wrap("For 16 prize money", 11, words - 16).lines, `${at(s)}: the price`).toBe(1);
        }
      }
    });

    // One of the Lockers, a Hard fight's two (economy `eliteRelicOffer`), a boss's three, the opening's three.
    it("lays each trophy offered in its locker, its name and its words whole on its tag and its picture over them", () => {
      for (const s of SIZES)
        for (const [n, of] of [[1, TROPHIES], [2, TROPHIES], [3, BOSSES], [LOCKER_DRAWS, LOCKED]] as const) {
          for (const ways of [1, 2]) for (const paid of [false, true]) keep(phoneRewardLayout(s, { bar: RUN_BAR, cards: 0, lockers: of.slice(0, n), paid, ways, bonus: 1 }), `${n} lockers, ${ways} ways on`);
          const page = phoneRewardLayout(s, { bar: RUN_BAR, cards: 0, lockers: of.slice(0, n), paid: false, ways: 1 });
          const locker = page.parts.find((p) => p.name === "locker 1")!.r;
          for (const t of of) {
            const on = inLocker(t, locker, "phone");
            // Its name stands on one line. Regression (2026-12-24): with TAKE beside it, "Confetti Cannon" broke in two.
            expect([t.name, nameW(t.name, on.name, on.track) <= locker.w - 2 * on.pad, on.name >= 14], at(s)).toEqual([t.name, true, true]);
            expect(on.tag - on.pad, `${at(s)}: the tag of ${t.name}, one of ${n}`).toBeLessThanOrEqual(locker.h);
            // On the lowest boxes a boss's three have words alone.
            if (s.h >= PHONE_NARROW.h) expect(on.thing, `${at(s)}: the picture of ${t.name}, one of ${n}`).toBeGreaterThanOrEqual(30);
          }
        }
    });

    it("lays the Shop's machine and Ruth's page", () => {
      for (const s of SIZES) {
        const shop = phoneShopLayout(s, { bar: RUN_BAR, trays: 5 });
        keep(shop, "the shop, five trays");
        // A thing on a tray says its whole name on one line. Regression (2026-12-23): "UNDER OBSER-VATION", a word broken in its middle.
        for (const name of [...Object.values(game.content.cards), ...Object.values(game.content.relics)].map((d) => d.name)) {
          const said = miniName(name, shop.thing.w);
          expect([name, setW(said) <= shop.thing.w - 8, said.h + 8 <= shop.thing.h], `${at(s)}, ${shop.thing.w} by ${shop.thing.h}`).toEqual([name, true, true]);
          expect(said.px, `${at(s)}, ${name}`).toBeGreaterThanOrEqual(s.w >= 844 ? 11 : 8);
        }
        // A tray raised: its two things a read face's width, clear of each other, of BUY and of the close mark.
        const room = { x: 0, y: BAR_H, w: s.w, h: s.h - BAR_H };
        const sheet = phoneTraySheet(room, 2);
        const [a, b] = [sheet.faces[0]!, sheet.faces[1]!];
        expect([a.x >= room.x, a.x + a.w <= b.x, b.x + b.w <= sheet.act.x, a.y + a.h <= room.y + room.h, sheet.close.y + sheet.close.h <= sheet.act.y], at(s)).toEqual([true, true, true, true, true]);
        expect(a.w, at(s)).toBeGreaterThanOrEqual(136);
        const says = Object.values(game.content.cards).map((c) => cardFace(c.id)!);
        for (const n of [0, 5, 12, 24]) keep(phoneStudyLayout(s, { bar: RUN_BAR, cards: says.slice(0, n), reading: true, ways: 3 }), `Ruth's page, ${n} cards`);
        // Every card's words stand whole at 15 px, and at the least three cards are read before the list is scrolled.
        const page = phoneStudyLayout(s, { bar: RUN_BAR, cards: says, reading: false, ways: 1 });
        for (const [i, c] of says.entries()) {
          const { w, h } = page.tabs[i]!, words = wrap(c.text, 15, w - 20);
          expect([c.title, words.fits, words.lines * lineH(15) + lineH(14) + 10 <= h], at(s)).toEqual([c.title, true, true]);
        }
        expect(page.parts.filter((p) => p.name.startsWith("card ")).length, at(s)).toBeGreaterThanOrEqual(3);
      }
    });
  });
});

// Beast's pages drawn on a phone's box (the YARD kit, beast stage 2, 2026-12-19): each page's markup, rendered through
// the shell's Page at the phone sizes the kit names and the shell's shortest (712 by 300), stands its parts where the
// phone's layouts put them (phone/fight.tsx, phone/pages.tsx), every tap target a finger's size; the words that name a
// mouse's gesture name a finger's for touch and stay the desk's for a mouse. The desk's own pages are the other tests';
describe("the pages of a phone", () => {
  /** The kit's four phones and the shell's shortest phone box. */
  const PHONES: readonly Size[] = [{ w: 712, h: 300 }, ...PHONE_SIZES];

  afterEach(() => setInputKind("mouse", undefined));

  /** The client's frames, played once for the file. */
  let played: ReturnType<typeof script>["frames"] | null = null;
  const frame = (id: string): BeastState => {
    played ??= script(null).frames;
    const f = played.find((x) => x.id === id);
    if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
    return f.save as BeastState;
  };

  function phoneBox(size: Size) {
    const b = boxFor(size, "phone");
    if (!b.ok) throw new Error(`no phone box at ${size.w} by ${size.h}`);
    expect(b.box.form).toBe("phone");
    return b.box;
  }

  /** A store on `state` (`then` may move it on), and its page's markup on a phone's box of `size`, as App gives it. */
  function onPhone(state: BeastState, size: Size, kind: InputKind = "mouse", then?: (store: Store<Shape>) => void): { readonly markup: string; readonly model: Model; readonly box: ReturnType<typeof phoneBox> } {
    setInputKind(kind, undefined);
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(state);
    store.settleNow();
    then?.(store);
    const box = phoneBox(size);
    const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
    return { markup, model: store.getSnapshot().model as unknown as Model, box };
  }

  /** The opening tags in markup that carry every attribute given (a value of null: the attribute at all). */
  const tagsWith = (markup: string, attrs: Readonly<Record<string, string | null>>): string[] =>
    [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => (v === null ? new RegExp(` ${k}(=|[ >])`).test(t) : t.includes(`${k}="${v}"`))));

  /** A tag's box as its style places it. */
  const boxOf = (tag: string): Rect => {
    const n = (k: string) => Number(new RegExp(`(?:^|[;"])${k}:(-?[\\d.]+)(?:px|(?=[;"]))`).exec(tag)?.[1]);
    return { x: n("left"), y: n("top"), w: n("width"), h: n("height") };
  };

  const near = (a: Rect, b: Rect, what: string): void => {
    for (const k of ["x", "y", "w", "h"] as const) expect(Math.abs(a[k] - b[k]), `${what}: ${k} ${a[k]} against ${b[k]}`).toBeLessThanOrEqual(1);
  };
  const attr = (tag: string, k: string): string | null => new RegExp(` ${k}="([^"]*)"`).exec(tag)?.[1]?.replaceAll("&#x27;", "'").replaceAll("&amp;", "&") ?? null;

  describe("the fight on a phone", () => {
    it("stands the hand's tabs, the columns, the captions and the ends where the layout puts them, each a finger's size", () => {
      for (const s of PHONES) {
        const { markup, model, box } = onPhone(frame("fight"), s);
        const l = layoutOf(model, box) as PhoneFightLayout | null;
        expect(l !== null && "phone" in l, at(s)).toBe(true);
        if (l === null) continue;
        // The hand: tabs, none of the desk's fanned cards.
        const tabs = tagsWith(markup, { "data-tab": null });
        expect(tabs.length, at(s)).toBeGreaterThan(0);
        const names = tabs.map((t) => attr(t, "aria-label")!.split(": ")[0]!);
        const slots = phoneHandSlots(l, names);
        // Each is named whole (names.ts).
        const drawn = [...markup.matchAll(/data-tab-name=""[^>]*>(.*?)<\/span><\/span>/g)].map((m) => [...m[1]!.concat("</span>").matchAll(/>([^<]*)<\/span>/g)].map((x) => x[1]!).join(" "));
        expect(drawn, at(s)).toEqual(names);
        tabs.forEach((t, i) => {
          near(boxOf(t), slots.slots[i]!, `${at(s)} tab ${i + 1}`);
          expect(Math.min(slots.slots[i]!.w, slots.slots[i]!.h), `${at(s)} tab ${i + 1}`).toBeGreaterThanOrEqual(TAP);
        });
        // A column for him, the cage and each thing the page shows, a finger wide, where the layout stands it.
        const columns = tagsWith(markup, { "data-column-of": null });
        const want = [{ id: HERO, r: l.phone.heroColumn }, { id: "cage", r: l.phone.cageColumn }, ...l.phone.columns.filter((c) => c.id !== HERO && c.id !== "cage")];
        for (const c of want) {
          const tag = columns.find((t) => attr(t, "data-column-of") === c.id);
          if (tag === undefined && c.id !== HERO && c.id !== "cage") continue;
          expect(tag, `${at(s)} ${c.id}'s column`).toBeDefined();
          near(boxOf(tag!), c.r, `${at(s)} ${c.id}'s column`);
          expect(c.r.w, `${at(s)} ${c.id}'s column`).toBeGreaterThanOrEqual(TAP);
        }
        expect(columns.length, at(s)).toBeGreaterThanOrEqual(3);
        // The captions' band and the ends, at the layout's.
        const captions = tagsWith(markup, { "data-region": "captions" });
        if (captions.length > 0) near(boxOf(captions[0]!), l.phone.caption, `${at(s)} captions`);
        const ends = tagsWith(markup, { "data-region": "ends" });
        expect(ends.length, at(s)).toBe(1);
        near(boxOf(ends[0]!), l.ends, `${at(s)} ends`);
        expect(l.ends.h, at(s)).toBeGreaterThanOrEqual(TAP);
        expect(tagsWith(markup, { "data-control": "end-turn" }).length, at(s)).toBe(1);
      }
    });
  });

  describe("the run's pages on a phone", () => {
    it("stands the reward's cards at the layout's faces, each a tap's whole, and its way on in the column", () => {
      for (const s of PHONES) {
        const { markup, model, box } = onPhone(frame("reward"), s);
        const o = pageObs(model)!;
        const parts = rewardParts(model);
        expect(parts.cards.length, at(s)).toBeGreaterThan(0);
        const faces = tagsWith(markup, { "data-card-zone": "reward" }).filter((t) => /data-control="face-/.test(t));
        expect(faces.length, at(s)).toBe(parts.cards.length);
        const l = phoneRewardLayout(box.size, {
          bar: barNeedsOf(o),
          cell: shutInOf(o).length > 0,
          cards: parts.cards.length,
          paid: o.paid !== undefined,
          ways: parts.plain.length,
        });
        for (const t of faces) {
          expect(boxOf(t).w, at(s)).toBe(l.face.w);
          expect(boxOf(t).h, at(s)).toBe(l.face.h);
          expect(Math.min(l.face.w, l.face.h)).toBeGreaterThanOrEqual(TAP);
        }
        // Regression (beast-phone's touch play, 2026-12-19): a tap on a face opened the tooltip of a mark in its words
        // (its kind, a keyword) and not its sheet. Nothing drawn inside the face takes a pointer.
        for (const m of markup.matchAll(/data-control="face-\d+"[^>]*>(<[^>]*>)/g)) expect(m[1]).toContain("pointer-events:none");
        for (const w of tagsWith(markup, { "data-way": null })) {
          expect(boxOf(w).h, at(s)).toBeGreaterThanOrEqual(TAP);
          expect(boxOf(w).y + boxOf(w).h, at(s)).toBeLessThanOrEqual(s.h);
        }
      }
    });
  });
});
