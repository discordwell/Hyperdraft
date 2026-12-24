// What the table shows while a card is held (place-mark.tsx): where it may be let go is lit, what its line is about is
// marked, and a card that would do nothing says why. What is marked is held to what then happens in test/marks.test.ts;
// this holds that the page draws it. The owner, 24 December 2026: "we should show highlights of the acceptable
// positions". Run from yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/lights.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { handNow } from "../../../../packages/shell/src/ui/hand/now.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { CardUid, GameState } from "../../../../packages/core/src/index.ts";
import { CINDER, card, fight, fitting } from "../../content/keys.ts";
import type { CardKey, FightKey, FittingKey } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import { TRAIN, at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { Fight } from "../fight.tsx";
import { client } from "../index.tsx";
import { movedTo } from "../laid.tsx";
import type { Model, Shape } from "../shape.tsx";
import { movePayload } from "../../mechanics/train/lays.ts";
import { DROP, ZONE } from "../shape.tsx";
import { encounterOf, laysOf, playsOf, presentedHand } from "../table.tsx";
import { elements } from "./elements.ts";
import { createCard, gainPlace } from "../../../../packages/core/src/index.ts";

type Stands = { readonly hand: readonly (CardKey | "cinder")[]; readonly cars?: readonly (CardKey | null)[]; readonly flatcars: number; readonly at?: FightKey; readonly fittings?: readonly FittingKey[] };

/** A first turn with this hand, and these cards coupled from the front, null for an empty carriage. */
function stands(o: Stands): { readonly s: GameState; readonly hand: readonly number[]; readonly cars: readonly (number | null)[] } {
  const cars = o.cars ?? [];
  const kinds = [...o.hand, ...cars].filter((k): k is CardKey => k !== null && k !== "cinder");
  const fresh = fightStart(game, { caseId: fight(o.at ?? "a1_heelers"), deck: [...kinds, ...Array.from({ length: 8 }, (): CardKey => "brace")].map((k) => ({ card: card(k), tier: 0 })), relics: (o.fittings ?? []).map(fitting), hp: 60, maxHp: 80, flatcars: o.flatcars, seed: 11 });
  const out = { hand: [] as number[], cars: [] as (number | null)[] };
  const s = edit(fresh, (es, t) => {
    const left = Object.values(es.run.deck).map((c) => c.uid);
    const take = (k: CardKey | "cinder"): CardUid => (k === "cinder" ? createCard(es.run, CINDER, 0, "encounter", gainPlace(es.state)) : left.splice(left.findIndex((u) => es.run.deck[u]!.card === card(k)), 1)[0]!);
    const hand = o.hand.map(take);
    const on = cars.map((k) => (k === null ? null : take(k)));
    const { piles } = es.enc;
    piles.hand = hand.map((uid) => ({ uid, paired: false }));
    piles.exhausted = on.flatMap((c) => c ?? []);
    [piles.discard, piles.unseen, piles.window] = [[], [], left];
    t.cars = Object.fromEntries(on.flatMap((uid, i) => (uid === null ? [] : [[at(i + 1), uid]])));
    t.order = on.flatMap((c) => c ?? []);
    es.enc.player.energy = 6;
    [out.hand, out.cars] = [hand, on];
  }, game);
  return { s, ...out };
}

const boxOf = (w: number, h: number, form: "desk" | "phone") => { const b = boxFor({ w, h }, form, true); return b.ok ? b.box : null!; };
const DESK = boxOf(1728, 934, "desk");
const PHONE = boxOf(800, 360, "phone");

/** The fight's page, `change`d as a test hands it more than the engine lists. */
function page(s: GameState, change: (m: Model) => Model = (m) => m, box = DESK) {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture({ inner: s, seam: [] });
  const m = change(store.getSnapshot().model as Model);
  const draw = () => {
    const els = elements(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box, model: m, send: sendOf(store) }))));
    const all = (name: string): string[] => els.flatMap((e) => (name in e.attrs ? [e.attrs[name]!] : []));
    const places = els.flatMap((e) => ("data-mark" in e.attrs ? e.kids.map((k) => ({ place: e.attrs["data-mark"]!, stands: k.attrs["data-place-mark"] === "lit" ? "lit" : "data-quiet" in k.attrs ? "quiet" : "rests", whole: k.kids.some((x) => x.attrs["d"]?.endsWith("z") === true) })) : []));
    return { marked: all("data-about"), places, els, all };
  };
  return { m, draw };
}

/** The page with a card of the hand held over a place, as the shell's hand tells it. */
function holding(p: ReturnType<typeof page>, uid: number, over: string | null): ReturnType<ReturnType<typeof page>["draw"]> {
  const ways = [...laysOf(p.m.legal, uid).map((l) => ({ on: DROP.flatcar(l.flatcar), key: l.key })), ...playsOf(p.m.legal, uid).map((x) => ({ on: x.target === null ? DROP.stage : DROP.foe(x.target), key: x.key }))];
  drags.set({ uid, from: ZONE.hand, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 10, h: 10, over });
  handNow.set({ uid, by: "drag", over, key: ways.find((w) => w.on === over)?.key ?? null, marked: [] });
  return p.draw();
}
afterEach(() => (drags.set(null), handNow.set(null)));

// Regression (played on a phone, 2026-12-24): END TURN stopped the page. The next turn's cards are dealt while the page still
// reads the fight that turn ended, and it asked that fight, whose hand they are not in, what each of them would do played now. One
// picked up and held over the ground then stopped it by its marks too.
describe("a turn that plays out", () => {
  /** The page of a fight at each tenth of a second its turn takes to play out, and the cards in the hand there. */
  function* playing(s: GameState, box: typeof DESK) {
    const clock = new ManualClock();
    const store = new Store<Shape>({ game: client, clock, storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
    store.loadFixture({ inner: s, seam: [] });
    store.settleNow();
    expect(store.press("endTurn:")).toBeNull();
    for (let t = 0; t < 600 && store.getSnapshot().shell.busy; t++, clock.advance(100)) {
      const model = store.getSnapshot().model as Model;
      const draw = () => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box, model, send: sendOf(store) })));
      yield { model, draw, late: presentedHand(model)!.hand.map((h) => h.uid).filter((uid) => !(encounterOf(model.shown)?.hand ?? []).some((h) => (h.uid as number) === uid)) };
    }
    expect(store.getSnapshot().shell.busy).toBe(false);
  }

  it("draws the next turn's cards as they are dealt, at rest and held over the ground and each carriage", { timeout: 60_000 }, () => {
    const { s } = stands({ hand: ["brace", "stampede", "headbutt"], cars: ["brace", null, null], flatcars: 3 });
    const stopped = new Set<string>();
    const whole = (at: string, draw: () => string): void => {
      try {
        draw();
      } catch (e) {
        stopped.add(`${at}: ${(e as Error).message}`);
      }
    };
    for (const box of [DESK, PHONE]) {
      let dealt = 0;
      for (const { model, draw, late } of playing(s, box)) {
        whole("at rest", draw);
        dealt = Math.max(dealt, late.length);
        for (const uid of late) {
          const ways = [...playsOf(model.legal, uid).map((x) => ({ on: x.target === null ? DROP.stage : DROP.foe(x.target), key: x.key })), ...laysOf(model.legal, uid).map((x) => ({ on: DROP.flatcar(x.flatcar), key: x.key }))];
          for (const { on, key } of ways) {
            drags.set({ uid, from: ZONE.hand, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 10, h: 10, over: on });
            handNow.set({ uid, by: "drag", over: on, key, marked: [] });
            whole(`held over ${on}`, draw);
          }
          drags.set(null), handNow.set(null);
        }
      }
      expect(dealt).toBe(5);
    }
    expect([...stopped]).toEqual([]);
  });
});

describe("a card held", () => {
  it("lights every place that takes it, the one it is over whole and the others quieter", () => {
    const { s, hand } = stands({ hand: ["brace"], flatcars: 4 });
    const p = page(s);
    const cars = [1, 2, 3, 4].map(DROP.flatcar);
    expect(holding(p, hand[0]!, null).places.filter((x) => cars.includes(x.place)).map((x) => x.stands)).toEqual(["rests", "rests", "rests", "rests"]);
    for (const on of cars) {
      const { places } = holding(p, hand[0]!, on);
      expect(cars.map((c) => places.find((x) => x.place === c)?.stands), on).toEqual(cars.map((c) => (c === on ? "lit" : "quiet")));
      expect(places.find((x) => x.place === DROP.stage)?.stands).toBe("quiet");
    }
  });

  it("marks what its line is about: the back carriage for Cut Loose, the front two for Tune-Up, the one ahead for Double Shift over an empty carriage", () => {
    const { s, hand } = stands({ hand: ["cut_loose", "tune_up", "double_shift"], cars: ["brace", "coal_shovel", "steam_hammer", null, "brace"], flatcars: 7 });
    const p = page(s);
    const [cut, tune, shift] = hand as [number, number, number];
    expect(holding(p, cut, DROP.stage).marked).toEqual(["carriage:5"]);
    expect(holding(p, tune, DROP.stage).marked).toEqual(["carriage:1", "carriage:2"]);
    expect(holding(p, shift, DROP.stage).marked).toEqual(["carriage:5"]);
    expect(holding(p, shift, DROP.flatcar(4)).marked).toEqual(["carriage:3"]);
    expect(holding(p, shift, DROP.flatcar(6)).marked).toEqual(["carriage:5"]);
    drags.set(null), handNow.set(null);
    expect(p.draw().marked).toEqual([]);
  });

  // Regression (a stranger's look, 2026-12-24): over a full carriage the word there was FULL and the back carriage was still
  // ringed as for a play. Let go there the card came home.
  it("marks nothing where letting go would do nothing, and up by a press what its Play line is about", () => {
    const { s, hand } = stands({ hand: ["double_shift"], cars: ["brace", "coal_shovel"], flatcars: 4 });
    const p = page(s);
    for (const over of [null, DROP.flatcar(1), DROP.flatcar(2)]) expect(holding(p, hand[0]!, over).marked, String(over)).toEqual([]);
    drags.set(null), handNow.set(null);
    expect(page(s, (m) => ({ ...m, aim: hand[0]! })).draw().marked).toEqual(["carriage:2"]);
  });

  it("on a phone frames the ground it is played on whole, as any place under the card, and only while it would be played", () => {
    const { s, hand } = stands({ hand: ["tune_up"], cars: ["brace", "coal_shovel"], flatcars: 4 });
    const ground = (box: typeof DESK, over: string | null) => holding(page(s, undefined, box), hand[0]!, over).places.find((x) => x.place === DROP.stage);
    expect(ground(PHONE, DROP.stage)).toMatchObject({ stands: "lit", whole: true });
    expect(ground(PHONE, null)).toMatchObject({ stands: "rests", whole: false });
    expect(ground(DESK, DROP.stage)).toMatchObject({ stands: "lit", whole: false });
  });

  it("marks with a sign of its own, drawn on no place that is lit by it", () => {
    const { s, hand } = stands({ hand: ["double_shift"], cars: ["brace", "coal_shovel"], flatcars: 4 });
    const { els } = holding(page(s), hand[0]!, DROP.flatcar(3));
    const drawnIn = (name: string) => els.filter((e) => name in e.attrs).flatMap((e) => e.kids.map((k) => k.attrs["stroke"]));
    expect(drawnIn("data-about")).not.toEqual([]);
    expect(drawnIn("data-about")).not.toContain("var(--game-ring)");
    expect(drawnIn("data-place-mark")).toContain("var(--game-ring)");
  });
});

describe("a card held that would do nothing", () => {
  const said = (p: ReturnType<typeof page>, uid: number): string | undefined => holding(p, uid, DROP.stage).els.find((e) => "data-idle-play" in e.attrs)?.kids[0]?.text;

  it("says why over the hand", () => {
    const { s, hand } = stands({ hand: ["cut_loose", "holy_cow", "brace"], flatcars: 4 });
    const [cut, cow, brace] = hand as [number, number, number];
    const once = edit(s, (_, t) => void (t.fight.used[`${cow}/leaves/noHits`] = 1), game);
    expect(said(page(s), cut)).toBe("No carriage is coupled yet, so played now it does nothing.");
    expect([said(page(s), cow), said(page(s), brace)]).toEqual([undefined, undefined]);
    expect(said(page(once), cow)).toBe("It has stopped hits once this fight, so played now it does nothing.");
  });

  // Regression (a stranger's look by finger, 2026-12-24): dragged, the card took its energy and nothing was said.
  it("says it on a phone's bar while it is in the air", () => {
    const { s, hand } = stands({ hand: ["double_shift", "brace"], flatcars: 4 });
    const why = "No carriage is coupled yet, so played now it does nothing.";
    const says = (uid: number): boolean => holding(page(s, undefined, PHONE), uid, DROP.stage).els.some((e) => e.attrs["data-region"] === "captions" && e.text === why);
    expect([says(hand[0]!), says(hand[1]!)]).toEqual([true, false]);
  });

  it("is not told a carriage is full that took its card this turn, where another full one would take one", () => {
    const { s, hand, cars } = stands({ hand: ["brace"], cars: ["brace", "coal_shovel"], flatcars: 2, fittings: ["swing_coupling"] });
    const swung = edit(s, (_, t) => void t.turn.swung.push(cars[1]!), game);
    const shut = (g: GameState): string[] => {
      const p = page(g, (m) => ({ ...m, aim: hand[0]! }));
      return p.draw().all("data-refuses");
    };
    expect(shut(s)).toEqual([]);
    expect(shut(swung)).toEqual([DROP.flatcar(2)]);
  });
});

describe("a coupled carriage that can be moved", () => {
  const { s, cars } = stands({ hand: ["brace"], cars: ["brace", "coal_shovel", null, "steam_hammer"], flatcars: 5 });
  const uid = cars[1]!;
  const key = (f: number): ActionKey => `mech:${TRAIN}:${movePayload({ card: uid, flatcar: f })}` as ActionKey;
  /** The page of a fight whose legal acts hold these moves. */
  const moving = (to: readonly number[]) => page(s, (m) => ({ ...m, legal: [...m.legal, ...to.map((f) => ({ key: key(f), action: { t: "inner" as const, action: { t: "mech" as const, id: TRAIN, payload: movePayload({ card: uid, flatcar: f }) } } }))] }));
  const lift = (to: string): void => drags.set({ uid, from: ZONE.car(2), x: 0, y: 0, grab: { x: 0, y: 0 }, w: 10, h: 10, over: to });
  const lit = (p: ReturnType<typeof page>) => p.draw().els.flatMap((e) => ("data-laid-mark" in e.attrs ? e.kids.map((k) => (k.attrs["data-place-mark"] === "lit" ? "lit" : "data-quiet" in k.attrs ? "quiet" : "rests")) : []));

  it("is picked up only where the legal acts move it", () => {
    expect(moving([]).draw().all("data-moves")).toEqual([]);
    expect(moving([1, 3]).draw().all("data-moves")).toEqual([String(uid)]);
  });

  it("lights each place the acts name, loaded or empty, and neither its own nor the hand", () => {
    const p = moving([1, 3, 5]);
    lift("back");
    expect(lit(p)).toEqual(["rests", "rests", "rests"]);
    lift("carriage:3");
    expect(lit(p)).toEqual(["quiet", "lit", "quiet"]);
  });

  it("shows the one it would change places with where that will stand", () => {
    const p = moving([1, 3]);
    lift("carriage:1");
    expect(p.draw().all("data-changes")).toEqual(["1"]);
    lift("carriage:3");
    expect(p.draw().all("data-changes")).toEqual([]);
  });

  it("goes home from anywhere but a place that takes it", () => {
    const places = [{ flatcar: 1, rect: { x: 100, y: 80, w: 100, h: 90 }, key: key(1) }];
    expect(movedTo(places, 150, 100)).toEqual({ to: "carriage", flatcar: 1 });
    for (const [x, y] of [[250, 100], [150, 700]] as const) expect(movedTo(places, x, y)).toEqual({ to: "back" });
  });
});
