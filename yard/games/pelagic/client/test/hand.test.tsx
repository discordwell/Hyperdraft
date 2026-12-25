// The hand as this client lays it (table.tsx `slotsOf`; the T7 fight unit, round 1, 2026-12-20; side by side always since
// 2026-12-22): a hand of twelve (she ends a turn with eight, and draws and rises past it) stands inside the hand's row at
// every size of both forms, no card over another, each with its picture, its cost, its name whole and a fish its numbers.
// A slot draws only a card (ask T7-hand-wells: a well the size of a card
// read as a missing card). Each card that can be played says it leaves the hand on its plays, and the engine's step
// holds it to that. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/hand.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NEW_PROFILE } from "../../../../packages/core/src/index.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { drags, reachOf } from "../../../../packages/shell/src/ui/drag.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { PHONE_GRID, SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { Water } from "../../test/helpers/water.ts";
import { engine } from "../engine.tsx";
import { Fight } from "../fight.tsx";
import { boardOf } from "../board/board.ts";
import { measureOf } from "../board/measure.ts";
import { tallOf } from "../board/stand.ts";
import { PHONE_GHOST, hollowRect, placesOf } from "../hand.tsx";
import { handNow } from "../../../../packages/shell/src/ui/hand/now.ts";
import { TABLE, spotUnder, spotsOf } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { giveInk, inkKey, inkOf, playsOf } from "../play.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { DROP, mechOf } from "../shape.tsx";
import { layoutFor, slotsOf } from "../table.tsx";
import { NO_DRAFT, ahead } from "../turn.tsx";
import { modelOf } from "./told.ts";

type State = Shape["state"];
const DEV_SEED = 7;

function firstFight(): State {
  const s = engine.newRun({ seed: DEV_SEED, difficulty: "regular", variant: null }, NEW_PROFILE as Shape["profile"]);
  for (const l of engine.legal(engine.observe(s))) {
    if (!(l.key as string).startsWith("travel:")) continue;
    const r = engine.step(s, l.key);
    if (r.ok && engine.observe(r.state).screen.view === "encounter") return r.state;
  }
  throw new Error("no stop of the first row opens a fight");
}

function storeOf(s: State): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}

function boxOf(w: number, h: number, form: "desk" | "phone"): DesignBox {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`no ${form} box at ${w} by ${h}`);
  return b.box;
}

const GRIDS: readonly { readonly form: "desk" | "phone"; readonly sizes: readonly (readonly [number, number])[] }[] = [
  { form: "desk", sizes: SIZE_GRID },
  { form: "phone", sizes: PHONE_GRID },
];

// Regression (three of four players at a whole run, 2026-12-23): the turn drew past the hand's limit and the new cards went, and nothing before it showed them or asked.
describe("a hand that the turn itself fills past its limit", () => {
  it("shows the card to come face down, marked to go until she picks another", () => {
    const w = new Water({ hunt: "a1-shark", floor: ["basket-star", "grouper"], hand: ["nip", "scraps", "krill", "moray", "settle", "goatfish", "rockfish", "grouper"], food: 6 });
    const nip = w.es.enc.piles.hand[0]!.uid as number;
    const eats = { orders: [{ follower: w.follower("grouper").id, kind: "e" as const }], spend: [] as readonly number[] };
    const backs = (spend: readonly number[], spending = true): readonly (string | undefined)[] => {
      const store = storeOf({ inner: w.state, draft: { ...eats, spend }, spending });
      const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: store.getSnapshot().model, send: () => null, box: boxOf(1728, 934, "desk") })));
      return [/data-draws="(\d+)"/.exec(page)?.[1], /data-going="(\d+)"/.exec(page)?.[1]];
    };
    expect([backs([], false), backs([]), backs([nip])]).toEqual([[undefined, undefined], ["1", "1"], ["1", "0"]]);
  });
});

describe("the tooltip of a card", () => {
  it("lets go on an empty place of the floor and not into the ink, one she can only ink with", () => {
    // Regression (a stranger and the lead, 2026-12-24): Maren took what was let go up to half a card beside her.
    const m = modelOf({ inner: new Water({ hunt: "a1-shark", hand: ["rockfish"], mana: { any: 1 } }).state, draft: NO_DRAFT, spending: false });
    const card = { ways: [], gives: [DROP.maren], why: "It costs 2 mana." };
    for (const { form, sizes } of GRIDS)
      for (const [w, h] of sizes) {
        const box = boxOf(w, h, form);
        const [l, b, held] = [layoutFor(m, box)!, boardOf(m)!, slotsOf(box, layoutFor(m, box)!, 1)[0]!];
        const u = measureOf(l.stage, form === "phone", tallOf(b.hunter));
        const { fall } = mechOf(m.obs)!;
        const places = placesOf({ board: b, u, stage: l.stage, fall, held: null, given: 0, planning: true, pool: l.sources, sources: [], spent: [] });
        const over = (x: number, y: number): string | null => spotUnder(spotsOf(card, places), l.hand, l.stage, l.stage.x + x, l.stage.y + y, null, reachOf(held));
        expect(over(u.maren.x * u.k, u.maren.y * u.k), `${w} by ${h}, on Maren`).toBe(DROP.maren);
        for (const seat of [0, 1, 2, 3, 4, 5]) {
          const r = hollowRect(u, seat);
          expect(over(r.x + r.w / 2, r.y + r.h / 2), `${w} by ${h}, on place ${seat + 1}`).toBe(TABLE);
          const byItsEdge = (form === "phone" ? PHONE_GHOST.w : held.w) * 0.42;
          expect(over(r.x + r.w / 2 + byItsEdge, r.y + r.h / 2), `${w} by ${h}, on place ${seat + 1}, held by its left edge`).toBe(TABLE);
        }
      }
  });

  it("has its one price beside the empty place it was let go on, while it still asks whom it means", () => {
    // Regression (a stranger, 2026-12-24): the Sixgill Shark's small price hung low in the middle, and the presses beside its place went to Maren.
    const m = modelOf({ inner: new Water({ hunt: "a1-gannets", hand: ["sixgill-shark"], kin: ["kin-isopod-1"] }).state, draft: NO_DRAFT, spending: false });
    const { fall } = mechOf(m.obs)!;
    const view = fall.hand[0]!;
    const plays = playsOf(view, (key) => ahead(m.obs!.turn!, { t: "key", key }) !== null, []);
    for (const { form, sizes } of GRIDS)
      for (const [w, h] of sizes) {
        const l = layoutFor(m, boxOf(w, h, form))!;
        const b = boardOf(m)!;
        const u = measureOf(l.stage, form === "phone", tallOf(b.hunter));
        for (const seat of [0, 1, 2, 3, 4, 5]) {
          const held = { now: { uid: view.card, by: "up", over: null, key: null, marked: [] }, view, plays, key: null, seat, waits: [] } as const;
          const price = placesOf({ board: b, u, stage: l.stage, fall, held, given: 0, planning: true, pool: l.sources, sources: [], spent: [] }).find((x) => x.name === DROP.way("young"))!.rect;
          const r = hollowRect(u, seat);
          const [right, middle] = [l.stage.x + r.x + r.w, l.stage.y + r.y + r.h / 2];
          expect(price.x - right, `${w} by ${h}, place ${seat + 1}: beside it`).toBeGreaterThanOrEqual(0);
          expect(price.x - right, `${w} by ${h}, place ${seat + 1}: near it`).toBeLessThan(r.w / 2);
          expect(price.y < middle && middle < price.y + price.h, `${w} by ${h}, place ${seat + 1}: at its height`).toBe(true);
        }
      }
  });
});

describe("a card given to her ink", () => {
  it("of no colour does nothing until she picks one, and one that has its own needs no picking", () => {
    // Regression (a stranger's whole run, 2026-12-23): "The game chose for me without a word. Misread for a whole fight."
    // A card of no colour let go on Maren was taken for the first colour there is.
    const fall = (hand: readonly string[]) => mechOf(modelOf({ inner: new Water({ hunt: "a1-first-stragglers", hand: [...hand] }).state, draft: null, spending: false }).obs)!.fall;
    const [wild, own] = [fall(["nip"]), fall(["source-drift"])];
    const give = (f: typeof wild, colour: "glow" | null) => inkOf(f, giveInk(f, f.hand[0]!, [], colour));
    expect(wild.hand[0]!.clouds).toEqual([]);
    expect(give(wild, null)).toBeNull();
    expect(give(wild, "glow")).toBe(inkKey([{ card: wild.hand[0]!.card, colour: "glow" }]));
    expect(give(own, null)).toBe(inkKey([{ card: own.hand[0]!.card }]));
  });
});

describe("a card carried", () => {
  it("that would come young shows what of it does not count yet, and one that comes whole does not", () => {
    // Regression (a stranger's whole run, 2026-12-23): a Wreckfish was played young for the food its words give, and gave none.
    const box = boxOf(1728, 934, "desk");
    const page = (mana: number, over: string): string => {
      const w = new Water({ hunt: "a1-first-stragglers", hand: ["wreckfish"] });
      Object.assign(w.s.mana, { glow: mana, drift: 0, heat: 0, any: 0 });
      const store = storeOf({ inner: w.state, draft: NO_DRAFT, spending: false });
      drags.set({ uid: 1, from: "hand", x: 900, y: 300, grab: { x: 60, y: 60 }, w: 190, h: 240, over });
      handNow.set({ uid: 1, by: "drag", over, key: null, marked: [] });
      return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Fight, { model: store.getSnapshot().model, send: () => null, box }))));
    };
    try {
      expect([page(1, "stage"), page(6, "way:young"), page(6, "way:whole")].map((x) => x.includes("--not-yet"))).toEqual([true, true, false]);
    } finally {
      drags.set(null);
      handNow.set(null);
    }
  });

  it("over a foe is drawn small with its picture and its name, and the page stands", () => {
    // Regression (2026-12-23): the first card carried to a foe took the whole page down.
    const store = storeOf(firstFight());
    const m = store.getSnapshot().model;
    const box = boxOf(1728, 934, "desk");
    const uid = (m.obs as unknown as { screen: { hand: { uid: number }[] } }).screen.hand[0]!.uid;
    const page = (over: string | null): string => {
      drags.set({ uid, from: "hand", x: 900, y: 300, grab: { x: 60, y: 60 }, w: 190, h: 240, over });
      return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Fight, { model: m, send: () => null, box }))));
    };
    try {
      for (const over of [null, "foe:1", "maren"]) expect(page(over), String(over)).toContain(`data-drag-ghost="${uid}"`);
    } finally {
      drags.set(null);
    }
  });
});
