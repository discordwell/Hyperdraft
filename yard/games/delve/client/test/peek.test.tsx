// A card's next tier on its peek (peek.tsx; G2, the bar unit, 2026-12-12; L118: "when I right-click on a card, I should
// be able to see the upgraded version"; L143: opening a choice never moves the cards a player has laid). The raised
// face is the card as the pack shows it one tier up, drawn as `faceOf` draws any card; a card at the top tier and junk
// have none. Opening a peek is local: it takes no action, moves no laid card and leaves the legal actions as they were;
// Escape and a step close it. The peek stands beside its card inside the window and, from the hand, above it, clear of
// every card in reach. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/peek.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CardFaceView, GameState, Observation } from "../../../../packages/core/src/index.ts";
import { newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { tierName } from "../../mechanics/course/words.ts";
import { TIER_NAMES } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { PEEK_GAP, Peekable, nextFace, peekAt } from "../peek.tsx";
import type { DelveState, Model, Shape } from "../shape.tsx";
import { DRAWER } from "../shape.tsx";
import { faceOf } from "../table.tsx";

const TOP = game.content.tuning.topTier ?? 1;

/** A new run's state, every card of its deck set to `tier`. */
function atTier(s: GameState, tier: number): GameState {
  const deck = Object.fromEntries(Object.entries(s.run.deck).map(([uid, c]) => [uid, { ...c, tier }]));
  return { ...s, run: { ...s.run, deck: deck as GameState["run"]["deck"] } };
}

const REGULAR = newRun(game, { seed: seed(3), difficulty: "regular" });
const HARD = newRun(game, { seed: seed(3), difficulty: "hard" });

/** A deck card's view by its uid in an observation. */
const cardIn = (o: Observation, uid: number): CardFaceView => o.run.deck.find((c) => (c.uid as unknown as number) === uid)!;

function storeOf(s: DelveState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}

const modelOf = (store: Store<Shape>): Model => store.getSnapshot().model;
const peekOf = (store: Store<Shape>, uid: number | null): void => void store.send({ kind: "local", msg: { t: "peek", card: uid } });

/** A card drawn in its `Peekable`, with the store's model, as a page draws it. */
function drawn(store: Store<Shape>, card: CardFaceView, uid: number, o: Observation, side?: "left" | "right" | "above"): string {
  const child = createElement("div", { "data-the-card": String(uid) });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Peekable, { card, uid, o, w: 120, h: 168, ...(side === undefined ? {} : { side }), children: child })));
}

/** The first fight of a run, with two cards of its hand laid on the course by the client's own lays. */
function laidFight(): DelveState {
  let s: DelveState = { inner: REGULAR, row: [] };
  for (let i = 0; i < 4 && engine.observe(s).inner.screen.view !== "encounter"; i++) {
    const o = engine.observe(s);
    const k = o.legal.find((l) => l.action.t === "inner" && l.action.action.t === "skipCard") ?? o.legal[0]!;
    const r = engine.step(s, k.key);
    if (!r.ok) throw new Error(r.reason);
    s = r.state;
  }
  for (let n = 0; n < 2; n++) {
    const lay = engine.observe(s).legal.find((l) => l.action.t === "lay");
    if (lay === undefined) throw new Error("no lay");
    const r = engine.step(s, lay.key);
    if (!r.ok) throw new Error(r.reason);
    s = r.state;
  }
  expect(s.row.length).toBe(2);
  return s;
}

describe("a card's next tier", () => {
  it("is the card as the pack shows it one tier up, drawn as faceOf draws it, for every card of the deck at every tier below the top", () => {
    for (let t = 0; t < TOP; t++) {
      const s = atTier(REGULAR, t);
      const o = observe(game, s);
      const up = observe(game, atTier(REGULAR, t + 1));
      for (const c of o.run.deck) {
        const uid = c.uid as unknown as number;
        const next = nextFace(c, uid, o);
        expect(next, `${c.name} at ${t}`).not.toBeNull();
        // The raised face is a picture no press peeks further: its words are the raised card's, with no word of a peek.
        const truth = faceOf({ ...cardIn(up, uid), upgrade: null }, uid, up);
        expect(next!.face, `${c.name} at ${t}`).toEqual(truth.face);
        expect(next!.said.line, `${c.name} at ${t}`).toBe(truth.said.line);
        expect(next!.said.title).toBe(`${c.name}, raised to ${tierName(t + 1)}`);
      }
    }
  });

  it("is none for a card at the top tier, and for junk", () => {
    const top = observe(game, atTier(REGULAR, TOP));
    for (const c of top.run.deck) expect(nextFace(c, c.uid as unknown as number, top), c.name).toBeNull();
    const hard = observe(game, HARD);
    const junk = hard.run.deck.filter((c) => c.type === "junk");
    expect(junk.length).toBeGreaterThan(0);
    for (const c of junk) expect(nextFace(c, c.uid as unknown as number, hard), c.name).toBeNull();
  });
});

describe("a peek", () => {
  const o = observe(game, REGULAR);
  const card = o.run.deck[0]!;
  const uid = card.uid as unknown as number;

  it("draws nothing beside its card until it is opened, and then the raised face, in its new metal, its words a tooltip", () => {
    const store = storeOf({ inner: REGULAR, row: [] });
    const closed = drawn(store, card, uid, o);
    expect(closed).toContain(`data-the-card="${uid}"`);
    expect(closed).not.toContain('data-region="peek"');
    peekOf(store, uid);
    const open = drawn(store, card, uid, o);
    const next = nextFace(card, uid, o)!;
    const tier = card.tier + 1;
    expect(open).toContain(`data-the-card="${uid}"`);
    expect(open).toContain(`data-peek-of="${uid}"`);
    expect(open).toContain(`data-peek-tier="${tier}"`);
    expect(open).toContain('data-card-zone="peek"');
    expect(open).toContain(`--card-frame:var(--game-metal-${TIER_NAMES[tier]})`);
    expect(open).toContain(`data-tip="${next.said.title}"`);
    // A picture, not a control: nothing on it takes an action or a press.
    const peek = open.slice(open.indexOf('data-region="peek"'));
    expect(peek).not.toContain("data-action-key");
    expect(peek).not.toContain("<button");
  });

  // The frame `forge-peek` with Names on (G2 integrator, 2026-12-12): a forge tile's raised face was drawn in the tile's
  // 150 by 60 box, and its words stood 30 px past it.
  it("draws its raised face at a card's size where the page draws the card as a tile", () => {
    const store = storeOf({ inner: REGULAR, row: [] });
    peekOf(store, uid);
    const tile = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Peekable, { card, uid, o, w: 150, h: 60, face: { w: 152, h: 212 }, children: createElement("div") })));
    const peek = tile.slice(tile.indexOf('data-region="peek"'));
    expect(peek).toContain("width:152px;height:212px");
    expect(tile.slice(0, tile.indexOf('data-region="peek"'))).toContain("width:150px;height:60px");
  });

  // LN121 (G2 integrator, 2026-12-12): the skin's card.frame is the game's, so a card whose wrapper sets no metal drew
  // its frame in the keyline's ink. Every card a page wraps wears its tier's metal; a laid card keeps its block's.
  it("draws the card it holds in its tier's metal, and a card laid in its block in the block's", () => {
    const store = storeOf({ inner: REGULAR, row: [] });
    for (const t of [0, 1, 2]) {
      const c = { ...card, tier: t };
      const page = drawn(store, c, uid, o);
      expect(page.slice(0, page.indexOf(`data-the-card="${uid}"`)), `tier ${t}`).toContain(`--card-frame:var(--game-metal-${TIER_NAMES[t]})`);
      const laid = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Peekable, { card: c, uid, o, w: 120, h: 168, frame: false, children: createElement("div") })));
      expect(laid, `tier ${t} laid`).not.toContain("--card-frame");
    }
  });

  it("draws only for the card it was opened on, and none for a card with no next tier", () => {
    const store = storeOf({ inner: REGULAR, row: [] });
    const other = o.run.deck[1]!;
    peekOf(store, other.uid as unknown as number);
    expect(drawn(store, card, uid, o)).not.toContain('data-region="peek"');
    const top = observe(game, atTier(REGULAR, TOP));
    const t = top.run.deck[0]!;
    peekOf(store, t.uid as unknown as number);
    expect(drawn(store, t, t.uid as unknown as number, top)).not.toContain('data-region="peek"');
  });

  // L143 (the owner): "it shouldn't move cards that I've placed in the ... symbol box back into the main deck".
  it("takes no action and moves no laid card, opened over a laid row, with the deck and the statistics drawers opened over it", () => {
    const store = storeOf(laidFight());
    const before = store.getSnapshot();
    const row = before.obs!.row;
    const legal = before.legal.map((l) => l.key);
    const hand = before.obs!.inner.screen.view === "encounter" ? before.obs!.inner.screen.hand : [];
    for (const c of [...hand.map((h) => h.uid as unknown as number), ...row.map((l) => l.uid)]) {
      peekOf(store, c);
      for (const d of [null, DRAWER.deck, DRAWER.stats]) {
        if (d !== null) store.openDrawer(d);
        const now = store.getSnapshot();
        expect(modelOf(store).peek, `card ${c}`).toBe(c);
        expect(now.shell.revision).toBe(before.shell.revision);
        expect(now.obs!.row).toEqual(row);
        expect(now.legal.map((l) => l.key)).toEqual(legal);
        if (d !== null) store.openDrawer(d);
      }
    }
  });

  it("closes on Escape and on a step, and the row laid stays as it was", () => {
    const store = storeOf(laidFight());
    const row = store.getSnapshot().obs!.row;
    peekOf(store, row[0]!.uid);
    store.send({ kind: "cancel" });
    expect(modelOf(store).peek).toBeNull();
    expect(store.getSnapshot().obs!.row).toEqual(row);
    peekOf(store, row[0]!.uid);
    const lift = store.getSnapshot().legal.find((l) => l.action.t === "lift")!;
    expect(store.press(lift.key)).toBeNull();
    store.settleNow();
    expect(modelOf(store).peek).toBeNull();
  });
});

describe("where a peek stands", () => {
  const BOX = { w: 1024, h: 768 } as const;
  const SIZE = { w: 120, h: 168 } as const;
  const inside = (p: { readonly x: number; readonly y: number }) => p.x >= 0 && p.y >= 0 && p.x + SIZE.w <= BOX.w && p.y + SIZE.h <= BOX.h;
  const meets = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

  it("is beside its card on the side asked, the gap between, and takes the other side where that leaves the window", () => {
    expect(peekAt({ x: 100, y: 200, ...SIZE }, SIZE, BOX, "right")).toEqual({ x: 100 + SIZE.w + PEEK_GAP, y: 200, side: "right" });
    expect(peekAt({ x: 900, y: 200, ...SIZE }, SIZE, BOX, "right")).toEqual({ x: 900 - PEEK_GAP - SIZE.w, y: 200, side: "left" });
    expect(peekAt({ x: 10, y: 200, ...SIZE }, SIZE, BOX, "left")).toEqual({ x: 10 + SIZE.w + PEEK_GAP, y: 200, side: "right" });
    expect(peekAt({ x: 300, y: 20, ...SIZE }, SIZE, BOX, "above").side).toBe("right");
  });

  it("stands inside the window wherever its card is", () => {
    for (let x = 0; x + SIZE.w <= BOX.w; x += 37) for (let y = 0; y + SIZE.h <= BOX.h; y += 41) for (const side of ["left", "right", "above"] as const) expect(inside(peekAt({ x, y, ...SIZE }, SIZE, BOX, side)), `${x},${y} ${side}`).toBe(true);
  });

  it("from the hand, stands above the hand clear of every card in reach", () => {
    const hand = Array.from({ length: 8 }, (_, i) => ({ x: 16 + i * (SIZE.w + 6), y: BOX.h - SIZE.h - 12, ...SIZE }));
    for (const c of hand) {
      const p = peekAt(c, SIZE, BOX, "above");
      expect(p.side).toBe("above");
      for (const other of hand) expect(meets({ ...p, ...SIZE }, other)).toBe(false);
    }
  });

  // The frame `fight-peek` at 1440x900 (G2 integrator, 2026-12-12): a hand card's peek stood above it, over Work.
  it("from the hand, slides clear of a control and the laid cards that stand where above would put it", () => {
    const hand = Array.from({ length: 5 }, (_, i) => ({ x: 300 + i * (SIZE.w + 6), y: BOX.h - SIZE.h - 12, ...SIZE }));
    const card = hand[1]!;
    const work = { x: card.x + 60, y: card.y - 130, w: 110, h: 64 };
    const laid = { x: card.x - SIZE.w - 30, y: card.y - SIZE.h - 24, ...SIZE };
    const avoid = [work, laid, ...hand.filter((c) => c !== card)];
    const p = peekAt(card, SIZE, BOX, "above", avoid);
    expect(inside(p)).toBe(true);
    for (const o of [card, ...avoid]) expect(meets({ ...p, ...SIZE }, o), JSON.stringify(o)).toBe(false);
    expect(peekAt(card, SIZE, BOX, "above")).toEqual({ x: card.x, y: card.y - PEEK_GAP - SIZE.h, side: "above" });
  });

  it("is drawn on the side it stands, in a test's markup beside its card in the wrapper", () => {
    const store = storeOf({ inner: REGULAR, row: [] });
    const o = observe(game, REGULAR);
    const c = o.run.deck[0]!;
    peekOf(store, c.uid as unknown as number);
    expect(drawn(store, c, c.uid as unknown as number, o, "above")).toContain(`top:-${SIZE.h + PEEK_GAP}px`);
    expect(drawn(store, c, c.uid as unknown as number, o, "above")).toContain('data-peek-side="above"');
  });
});
