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
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { drags, reachOf } from "../../../../packages/shell/src/ui/drag.ts";
import { compiledTerms } from "../../../../packages/shell/src/wiki/terms.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { saysIn } from "../../../../packages/shell/node/sweep.tsx";
import { PHONE_GRID, SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { Water } from "../../test/helpers/water.ts";
import { engine } from "../engine.tsx";
import { Fight } from "../fight.tsx";
import { boardOf } from "../board/board.ts";
import { measureOf } from "../board/measure.ts";
import { tallOf } from "../board/stand.ts";
import { PHONE_GHOST, hollowRect, placesOf, playsIn } from "../hand.tsx";
import { handNow } from "../../../../packages/shell/src/ui/hand/now.ts";
import { TABLE, spotUnder, spotsOf } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { meant, ownWords } from "../meant.ts";
import { giveInk, inkKey, inkOf, playsOf } from "../play.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { DROP, mechOf } from "../shape.tsx";
import { headOf } from "../cards.tsx";
import { rulesTexts } from "../words.ts";
import { layoutFor, slotsOf } from "../table.tsx";
import { NO_DRAFT, ahead } from "../turn.tsx";
import { modelOf } from "./told.ts";

type State = Shape["state"];
const DEV_SEED = 7;
/** More than she comes to hold in a turn; the pack's own cap (60) is only the engine's guard. */
const MOST = 12;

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

describe("a hand of the most cards the game holds", () => {
  it("stands inside its row at every size of both forms, side by side, no card over another and each a finger wide", () => {
    const m = storeOf(firstFight()).getSnapshot().model;
    const most = MOST;
    for (const { form, sizes } of GRIDS)
      for (const [w, h] of sizes) {
        const box = boxOf(w, h, form);
        const laid = layoutFor(m, box);
        if (laid === null) throw new Error("no layout");
        const slots = slotsOf(box, laid, most);
        const at = `${most} cards on a ${form} at ${w}x${h}`;
        expect(slots.length, at).toBeGreaterThanOrEqual(most);
        for (const s of slots) {
          expect(s.x, at).toBeGreaterThanOrEqual(0);
          // A phone's hand scrolls along past the cards a finger can tell apart in its room.
          if (form === "desk") expect(s.x + s.w, at).toBeLessThanOrEqual(laid.hand.w + 0.5);
          expect(s.w, at).toBeGreaterThanOrEqual(PHONE.tap);
        }
        for (let i = 1; i < slots.length; i++) expect(slots[i]!.x, at).toBeGreaterThanOrEqual(slots[i - 1]!.x + slots[i - 1]!.w);
      }
  });

  it("shows every card's picture and every fish's numbers at every size of both forms, however many are held", () => {
    // Regression (Pelagic's screen, 2026-12-22): with nine cards on a desk eight were white strips with a name and a cost,
    // and a phone's cards ended under their names, with no picture and no 2/2.
    const inner = structuredClone(firstFight().inner) as unknown as { screen: { enc: { piles: { hand: { uid: number }[]; unseen: number[] } } } };
    const { piles } = inner.screen.enc;
    while (piles.hand.length < MOST && piles.unseen.length > 0) piles.hand.push({ ...piles.hand[0]!, uid: piles.unseen.pop()! });
    const s = { ...firstFight(), inner: inner as unknown as State["inner"] };
    const m = storeOf(s).getSnapshot().model;
    const obs = engine.observe(s);
    const held = obs.screen.view === "encounter" ? obs.screen.hand : [];
    expect(held.length).toBeGreaterThanOrEqual(MOST);
    let fish = 0;
    for (const { form, sizes } of GRIDS)
      for (const [w, h] of sizes) {
        const box = boxOf(w, h, form);
        const store = storeOf(s);
        const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Fight, { model: m, send: () => null, box }))));
        const cards = html.split('data-hand-card="').slice(1).map((x) => x.split("data-region=")[0]!);
        expect(cards.length).toBe(held.length);
        held.forEach((c, i) => {
          const at = `${c.name} on a ${form} at ${w}x${h}`;
          expect(cards[i], at).toContain(`data-art="card/${c.card}"`);
          expect(cards[i], at).not.toContain("visibility:hidden");
          // Regression (2026-12-23): from ten cards on, each was asked for tall and drawn so, its fish squeezed to half their width.
          const asked = /<img src="([^"]+)"/.exec(cards[i]!)?.[1] ?? "", [pw, ph] = [/width="(\d+)" height="(\d+)"/.exec(decodeURIComponent(asked))].flatMap((x) => [Number(x?.[1]), Number(x?.[2])]);
          expect(Math.abs(pw! / ph! - 2), at).toBeLessThan(0.05);
          const body = headOf(c.card, c.tier)?.body;
          if (body != null) {
            expect(cards[i], at).toMatch(new RegExp(`data-body="${body.power}/${body.toughness}"|>${body.power}/${body.toughness}<`));
            fish++;
          }
        });
      }
    expect(fish).toBeGreaterThan(20);
  });
});

// The slice's integrator, 2026-12-20: the resize sweep failed the fight at 1101 by 754, seven cards shrinking from 118
// to 81 px as the window widened, where the shell's rule 2 (side by side smaller) took over from the fan.
describe("the hand as the window widens", () => {
  it("moves and sizes every card by the room alone, with no jump from one rule of the row to another", () => {
    const m = storeOf(firstFight()).getSnapshot().model;
    const step = 2;
    for (let n = 1; n <= MOST; n++) {
      let before: readonly { readonly x: number; readonly w: number }[] | null = null;
      for (let w = 1024; w <= 1440; w += step) {
        const box = boxOf(w, 768, "desk");
        const laid = layoutFor(m, box);
        if (laid === null) throw new Error("no layout");
        const slots = slotsOf(box, laid, n);
        if (before !== null)
          for (let i = 0; i < slots.length; i++) {
            const at = `${n} cards, ${w - step} to ${w} wide, card ${i + 1}`;
            expect(Math.abs(slots[i]!.w - before[i]!.w), at).toBeLessThanOrEqual(step + 1);
            // A card is a whole number of px wide, so all of a row grow by one at once, and its ends go out by half of that.
            expect(Math.abs(slots[i]!.x - before[i]!.x), at).toBeLessThanOrEqual(step + 1 + (n * Math.abs(slots[i]!.w - before[i]!.w)) / 2);
          }
        before = slots;
      }
    }
  });
});

describe("the hand drawn", () => {
  const s = firstFight();
  const store = storeOf(s);
  const m = store.getSnapshot().model;
  const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: m, send: () => null, box: boxOf(1440, 900, "desk") })));
  const obs = engine.observe(s);
  const hand = obs.screen.view === "encounter" ? obs.screen.hand : [];

  it("draws one slot for each card held and nothing in a slot without one", () => {
    expect(hand.length).toBeGreaterThan(0);
    expect((html.match(/data-fan="hand"/g) ?? []).length).toBe(hand.length);
  });

  it("says each card it can play leaves the hand on its plays, which the engine's step holds", () => {
    const claims = saysIn(html).flatMap((c) => ("bad" in c || c.what !== "leaves" ? [] : [c]));
    let held = 0;
    for (const h of hand) {
      const plays = playsIn(engine.legal(obs), h.uid as number);
      const claim = claims.find((c) => c.of === `card:${h.uid}`);
      if (plays.length === 0) {
        expect(claim, `${h.name} has no play and says nothing`).toBeUndefined();
        continue;
      }
      expect(claim?.on, `${h.name}'s claim names its plays`).toEqual(plays);
      for (const p of plays) {
        const r = engine.step(s, p);
        if (!r.ok) throw new Error(`${p} refused: ${r.reason}`);
        const after = engine.observe(r.state);
        expect(after.screen.view === "encounter" && after.screen.hand.some((x) => x.uid === h.uid), `${h.name} leaves the hand on ${p}`).toBe(false);
        held++;
      }
    }
    expect(held).toBeGreaterThan(0);
  });
});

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
  const said = (text: string): string => meant(compiledTerms(client.words.terms, client.words.title), text);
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

  it("says what the words mean that are the card's own, with its own number, and no more than three", () => {
    expect(said("Dazzle a foe, then Vent 1. Drop 1 food.").split("\n").map((l) => l.split(":")[0])).toEqual(["Dazzled", "Vent 1", ""]);
    const all = rulesTexts(game).map(said);
    expect(all.filter((l) => l !== "").length).toBeGreaterThan(all.length * 0.9);
    expect(Math.max(...all.map((l) => l.split("\n").length - 1))).toBeLessThanOrEqual(3);
  });

  it("says of a card that is only read what is its own, short enough for a glance, and nothing for one of plain words", () => {
    const own = (text: string): readonly string[] => ownWords(compiledTerms(client.words.terms, client.words.title), text).split("\n").filter((l) => l !== "");
    expect(own("When it is hit, drop 2 food.")).toEqual([]);
    expect(own("Shoal. As it joins, a fry joins too if another follower joined this turn.").map((l) => l.split(":")[0])).toEqual(["Shoal", "Fry"]);
    // Regression (a stranger, 2026-12-24): of Hot Plume he was told what Vent is, and took kin for his own followers.
    expect(own("Vent all the food. Each kin takes 1 for every three food burned.").map((l) => l.split(":")[0])).toEqual(["Vent", "Kin"]);
    for (const text of rulesTexts(game)) expect(own(text).length < 2 || own(text).join("").length <= 5 * 41, text).toBe(true);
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
