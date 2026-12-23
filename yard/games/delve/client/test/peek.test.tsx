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
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { Listens } from "../peek.tsx";
import { IN_THE_WAY, PEEK_GAP, PEEK_LIFT, Peekable, closesOn, inDrawer, nextFace, peekAt } from "../peek.tsx";
import type { DelveState, Model, Shape } from "../shape.tsx";
import { DRAWER, FRAME } from "../shape.tsx";
import { HAND_SAYS, heldFor } from "../phone/words.tsx";
import { PEEK_LINE, courseOf, faceOf, raisesTo } from "../table.tsx";
import { script } from "./scripted.ts";

const frames = script(null).frames;
const scripted = (id: string): DelveState => {
  const f = frames.find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
  return f.save as DelveState;
};
const PAGE_BOX = (() => {
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box at 1440 by 900");
  return b.box;
})();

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

/** Every card face the observation holds with this name (the deck's, a reward's, the trader's, a hand's), in no order. */
function facesNamed(o: unknown, name: string): CardFaceView[] {
  const out: CardFaceView[] = [];
  const walk = (x: unknown): void => {
    if (Array.isArray(x)) x.forEach(walk);
    else if (typeof x === "object" && x !== null) {
      const r = x as Record<string, unknown>;
      if (r["name"] === name && "upgrade" in r && "tier" in r) out.push(r as unknown as CardFaceView);
      Object.values(r).forEach(walk);
    }
  };
  walk(o);
  return out;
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
        // A card a raise changes nothing of has no next tier to show (G2 r2, looker-first-timer F8).
        expect(next === null, `${c.name} at ${t}`).toBe(!raisesTo(c));
        if (next === null) continue;
        // The raised face is a picture no press peeks further: its words are the raised card's, with no word of a peek.
        const truth = faceOf({ ...cardIn(up, uid), upgrade: null }, uid, up);
        expect(next!.face, `${c.name} at ${t}`).toEqual(truth.face);
        expect(next!.said.line, `${c.name} at ${t}`).toBe(truth.said.line);
        expect(next!.said.title).toBe(`${c.name}, raised to ${tierName(t + 1)}`);
      }
    }
  });

  // Regression (G2 r2, looker-first-timer F8): the Lampstone's and the Cairn's tooltips said "Right-click it to see it
  // raised." and their peek differed only by the tier's number, where the forge, which raises only a card whose words a
  // tier changes (course/forge.ts `raisable`), never offered them. A raise adds to both now (2026-12-22), so the card
  // with no raise is one whose words are made the same a tier up.
  it("is none, and its card says nothing of one, where a tier up changes nothing of the card", () => {
    const o = observe(game, REGULAR);
    const pool = Object.values(game.content.cards).filter((d) => d.type !== "junk");
    for (const d of pool) {
      const s = { ...REGULAR, run: { ...REGULAR.run, deck: { ...REGULAR.run.deck, 9001: { uid: 9001, card: d.id, tier: 1, lifetime: "run", origin: "9001" } } } } as typeof REGULAR;
      const ob = observe(game, s);
      const c = ob.run.deck.find((x) => (x.uid as unknown as number) === 9001)!;
      const said = faceOf(c, 9001, ob).said.line;
      if (raisesTo(c)) {
        expect(said, d.name).toContain(PEEK_LINE);
        expect(nextFace(c, 9001, ob), d.name).not.toBeNull();
      } else {
        expect(said, d.name).not.toContain(PEEK_LINE);
        expect(nextFace(c, 9001, ob), d.name).toBeNull();
      }
    }
    // The Lampstone and the Cairn, as the finding names them.
    for (const name of ["Lampstone", "Cairn"]) {
      const d = pool.find((x) => x.name === name)!;
      const s = { ...REGULAR, run: { ...REGULAR.run, deck: { ...REGULAR.run.deck, 9002: { uid: 9002, card: d.id, tier: 1, lifetime: "run", origin: "9002" } } } } as typeof REGULAR;
      const c = observe(game, s).run.deck.find((x) => (x.uid as unknown as number) === 9002)!;
      expect(raisesTo(c), name).toBe(true);
      const same = { ...c, upgrade: { ...c.upgrade!, to: c.upgrade!.from } };
      expect(raisesTo(same), name).toBe(false);
      expect(faceOf(same, 9002, observe(game, s)).said.line, name).not.toContain(PEEK_LINE);
      expect(nextFace(same, 9002, observe(game, s)), name).toBeNull();
    }
    expect(o.run.deck.length).toBeGreaterThan(0);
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

  // Regression (G2 r1 p1, looker-first-timer F8, looker-screen 3): the raised face was drawn as any card is, and over an
  // empty block of the course it read as a card laid there; only its tooltip said it was the card raised.
  it("marks its raised face at rest as the card raised: the next tier's chip over its top edge, in a ring", () => {
    const store = storeOf({ inner: REGULAR, row: [] });
    peekOf(store, uid);
    const open = drawn(store, card, uid, o);
    const peek = open.slice(open.indexOf('data-region="peek"'));
    const head = peek.slice(0, peek.indexOf(">"));
    expect(head).toContain("outline:var(--stroke) solid var(--focus)");
    expect(peek).toContain("data-peek-badge");
    expect(peek.slice(peek.indexOf("data-peek-badge"))).toContain('data-glyph="peek"');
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

// G2 verifier, finding 3: breaks M03, M05 and M06 passed every test, since a page's markup runs no listener. Here the
// page's window is a stand-in that runs its listeners as a browser does: those at capture first, in the order added,
// then the others (the shell's keys listen on the window without capture, App.tsx), until one stops the event.
describe("what closes an open peek", () => {
  type Heard = { readonly type: string; readonly fn: (e: never) => void; readonly capture: boolean };
  type Fired = { key?: string; target?: unknown; prevented: boolean; stopped: boolean; preventDefault(): void; stopImmediatePropagation(): void };
  function page() {
    const heard: Heard[] = [];
    const capture = (o: unknown) => typeof o === "object" && o !== null && (o as { capture?: boolean }).capture === true;
    const on = {
      addEventListener: (type: string, fn: (e: never) => void, o?: unknown) => void heard.push({ type, fn, capture: capture(o) }),
      removeEventListener: (type: string, fn: (e: never) => void, o?: unknown) => {
        const i = heard.findIndex((h) => h.type === type && h.fn === fn && h.capture === capture(o));
        if (i >= 0) heard.splice(i, 1);
      },
    };
    const fire = (type: string, init: { key?: string; target?: unknown }): Fired => {
      const e: Fired = {
        ...init,
        prevented: false,
        stopped: false,
        preventDefault() {
          e.prevented = true;
        },
        stopImmediatePropagation() {
          e.stopped = true;
        },
      };
      for (const h of [...heard.filter((x) => x.capture), ...heard.filter((x) => !x.capture)]) {
        if (e.stopped) break;
        if (h.type === type) h.fn(e as never);
      }
      return e;
    };
    return { on: on as unknown as Listens, heard, fire };
  }
  /** A node of the page: what it holds, as `contains` reads it. */
  const node = (...inside: object[]): Node => {
    const n = { nodeType: 1, contains: (o: unknown) => o === n || inside.includes(o as object) } as unknown as Node;
    return n;
  };

  it("on Escape, closes first and goes no further, so the drawer the peek stands in stays open", () => {
    const p = page();
    let drawerShut = false;
    let closed = 0;
    const stop = closesOn(p.on, () => [], () => closed++);
    p.on.addEventListener("keydown", ((e: KeyboardEvent) => {
      if (e.key === "Escape") drawerShut = true;
    }) as EventListener);
    const e = p.fire("keydown", { key: "Escape" });
    expect(closed).toBe(1);
    expect(e.prevented).toBe(true);
    expect(drawerShut).toBe(false);
    // Any other key is not the peek's, and goes on.
    const other = p.fire("keydown", { key: "Enter" });
    expect(closed).toBe(1);
    expect(other.stopped).toBe(false);
    // Once the peek has closed, Escape is the drawer's again.
    stop();
    p.fire("keydown", { key: "Escape" });
    expect(drawerShut).toBe(true);
  });

  it("on a press off the card and its peek, closes and lets the press go on; on a press on either, stays", () => {
    const p = page();
    const inCard = node();
    const inFace = node();
    const card = node(inCard);
    const face = node(inFace);
    let closed = 0;
    let pressed = 0;
    closesOn(p.on, () => [card, face], () => closed++);
    p.on.addEventListener("pointerdown", (() => pressed++) as EventListener);
    for (const t of [card, inCard, face, inFace]) p.fire("pointerdown", { target: t });
    expect(closed).toBe(0);
    const off = p.fire("pointerdown", { target: node() });
    expect(closed).toBe(1);
    expect(off.stopped).toBe(false);
    expect(pressed).toBe(5);
  });

  it("listens no more once stopped", () => {
    const p = page();
    const stop = closesOn(p.on, () => [], () => undefined);
    expect(p.heard.length).toBe(2);
    stop();
    expect(p.heard.length).toBe(0);
  });

  it("is held back for a card of the page under an open drawer, never for a card in the drawer", () => {
    const o = observe(game, REGULAR);
    const card = o.run.deck[0]!;
    const uid = card.uid as unknown as number;
    const store = storeOf({ inner: REGULAR, row: [] });
    peekOf(store, uid);
    const Drawer = inDrawer((p: { readonly children: ReturnType<typeof createElement> }) => p.children);
    const wrapped = (inside: boolean) => {
      const peekable = createElement(Peekable, { card, uid, o, w: 120, h: 168, children: createElement("div") });
      return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, inside ? createElement(Drawer, { children: peekable }) : peekable));
    };
    expect(wrapped(false)).toContain(`data-peek-of="${uid}"`);
    expect(wrapped(true)).toContain(`data-peek-of="${uid}"`);
    store.openDrawer(DRAWER.deck);
    expect(wrapped(false)).not.toContain('data-region="peek"');
    expect(wrapped(true)).toContain(`data-peek-of="${uid}"`);
    // Every drawer of the game draws its cards as cards in a drawer.
    for (const [name, v] of Object.entries(client.views.drawers)) expect(v.displayName ?? "", name).toMatch(/^InDrawer\(/);
  });
});

describe("where a peek stands", () => {
  const BOX = { w: 1024, h: 768 } as const;
  const SIZE = { w: 120, h: 168 } as const;
  const inside = (p: { readonly x: number; readonly y: number }) => p.x >= 0 && p.y >= 0 && p.x + SIZE.w <= BOX.w && p.y + SIZE.h <= BOX.h;
  const meets = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

  const LIFT = Math.round(SIZE.h * PEEK_LIFT);

  it("is beside its card on the side asked, the gap between, and takes the other side where that leaves the window", () => {
    expect(peekAt({ x: 100, y: 200, ...SIZE }, SIZE, BOX, "right")).toEqual({ x: 100 + SIZE.w + PEEK_GAP, y: 200 - LIFT, side: "right" });
    expect(peekAt({ x: 900, y: 200, ...SIZE }, SIZE, BOX, "right")).toEqual({ x: 900 - PEEK_GAP - SIZE.w, y: 200 - LIFT, side: "left" });
    expect(peekAt({ x: 10, y: 200, ...SIZE }, SIZE, BOX, "left")).toEqual({ x: 10 + SIZE.w + PEEK_GAP, y: 200 - LIFT, side: "right" });
    expect(peekAt({ x: 300, y: 20, ...SIZE }, SIZE, BOX, "above").side).toBe("right");
    // At the window's top there is no room to raise it: it stands level with its card.
    expect(peekAt({ x: 100, y: 10, ...SIZE }, SIZE, BOX, "right")).toEqual({ x: 100 + SIZE.w + PEEK_GAP, y: 10, side: "right" });
  });

  // Regression (G2 r1 p1, looker-screen 3): a reward card's peek stood one place to its left in the reward's row, at the
  // cards' height and a card's size, and the row read "Read the Grain, Read the Grain, Cairn, Chisel".
  it("beside a card in a row of cards, stands raised out of the row", () => {
    const row = [0, 1, 2].map((i) => ({ x: 266 + i * (SIZE.w + 18), y: 252, ...SIZE }));
    for (const c of row) {
      const p = peekAt(c, SIZE, BOX, c.x + c.w / 2 > BOX.w / 2 ? "left" : "right", row.filter((o) => o !== c));
      // Above the row, or beside it raised: never level with it.
      expect(c.y - p.y, `${c.x}`).toBe(p.side === "above" ? PEEK_GAP + SIZE.h : LIFT);
      for (const o of row) expect(meets({ ...p, ...SIZE }, o)).toBe(false);
    }
  });

  // Regression (G2 r1 p1, looker-screen 6): the place was chosen afresh at each layout, so an open peek hopped from up and
  // left of its card to straight above it between windows 32 px apart.
  it("keeps where it stood from its card while that still stands clear, as the window is resized", () => {
    const card = { x: 500, y: 560, ...SIZE };
    const work = { x: 500, y: 360, w: 200, h: 60 };
    const first = peekAt(card, SIZE, BOX, "above", [work]);
    const rel = { dx: first.x - card.x, dy: first.y - card.y };
    // The thing in its way moves off as the window grows: asked afresh, the peek would stand straight above.
    const grown = { ...BOX, w: 1056 };
    const moved = { ...card, x: 516 };
    expect(peekAt(moved, SIZE, grown, "above", [])).toEqual({ x: moved.x, y: moved.y - PEEK_GAP - SIZE.h, side: "above" });
    const kept = peekAt(moved, SIZE, grown, "above", [], rel);
    expect({ dx: kept.x - moved.x, dy: kept.y - moved.y }).toEqual(rel);
    // A kept place that no longer fits is given up.
    const blocked = peekAt(moved, SIZE, grown, "above", [{ x: moved.x + rel.dx, y: moved.y + rel.dy, w: 10, h: 10 }], rel);
    expect({ dx: blocked.x - moved.x, dy: blocked.y - moved.y }).not.toEqual(rel);
  });

  // Regression (G2 r2, looker-screen 6): a kept place that stopped fitting was given up for a fresh search, so on a sweep
  // from 1280 to 1568 px fight-peek stood up and left of its card, straight above it, then up and left again.
  it("moves, when where it stood no longer fits, to the place nearest to it", () => {
    const card = { x: 500, y: 560, ...SIZE };
    const rel = { dx: -60, dy: -PEEK_GAP - SIZE.h };
    const kept = { x: card.x + rel.dx, y: card.y + rel.dy };
    // A thing comes into a corner of where it stood.
    const thing = { x: kept.x + 5, y: kept.y + 5, w: 10, h: 10 };
    const fresh = peekAt(card, SIZE, BOX, "above", [thing]);
    expect(fresh).toEqual({ x: card.x, y: card.y - PEEK_GAP - SIZE.h, side: "above" });
    const p = peekAt(card, SIZE, BOX, "above", [thing], rel);
    expect(meets({ ...p, ...SIZE }, thing)).toBe(false);
    expect(Math.hypot(p.x - kept.x, p.y - kept.y)).toBeLessThan(Math.hypot(fresh.x - kept.x, fresh.y - kept.y));
    // Slid just past the thing, still up and left of its card, never moved straight above it.
    expect(p).toEqual({ x: thing.x + thing.w + PEEK_GAP, y: kept.y, side: "above" });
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

  // The frame `fight-peek` at 1440 by 900 once the seam's face stood in a peek's way (G2 fixer, 2026-12-12): the raised
  // Pick slid into the hand's row, left of Lampstone, a card's size, and read as a sixth card of the hand. The boxes are
  // that page's, measured in the built page.
  it("from the hand, stands above the hand's row wherever above is clear, never in the row beside the hand", () => {
    const size = { w: 112, h: 157 };
    const box = { w: 1440, h: 900 };
    const hand = [415, 535, 655, 775, 895].map((x) => ({ x, y: 733, ...size }));
    const card = hand[1]!;
    const work = { x: 560, y: 605, w: 150, h: 65 };
    const wall = { x: 80, y: 565, w: 112, h: 145 };
    const face = { x: 434, y: 597, w: 112, h: 115 };
    const ore = { x: 507, y: 570, w: 40, h: 18 };
    const avoid = [work, wall, face, ore, ...hand.filter((c) => c !== card)];
    for (const c of hand) {
      const p = peekAt(c, size, box, "above", [work, wall, face, ore, ...hand.filter((o) => o !== c)]);
      expect(p.y + size.h, `card at ${c.x}`).toBeLessThanOrEqual(c.y);
      expect(p.side).toBe("above");
    }
    const p = peekAt(card, size, box, "above", avoid);
    for (const o of [card, ...avoid]) expect(meets({ ...p, ...size }, o), JSON.stringify(o)).toBe(false);
    // With no room above at all, it stands beside its card.
    expect(peekAt({ x: 300, y: 20, ...size }, size, box, "above", [work]).side).not.toBe("above");
  });

  // Regression (G2 r2, looker-screen 7): with part of the course laid, a hand card's peek stood over the plates, the
  // front wolf's health and statuses hidden while the card was read against them.
  it("stands clear of every plate, its marks and each foe's intent on the fight page", () => {
    const named = [...IN_THE_WAY.matchAll(/\[([a-z-]+)\]/g)].map((m) => m[1]!);
    for (const a of ["data-plate-of", "data-marks-of", "data-head-of"]) expect(named, a).toContain(a);
    const s = scripted(FRAME.fightPeek);
    const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(s) as unknown as Store<GameShape> }, createElement(Page, { box: PAGE_BOX })));
    for (const a of ["data-plate-of", "data-marks-of", "data-head-of"]) expect(page, a).toContain(`${a}="`);
  });

  // G2 verifier, finding 7: on `fight-peek` at 1440 by 900 the raised Pick stood over the seam's face and hid its ore
  // chip, since what a peek stands clear of held controls and cards and nothing the course shows to read.
  it("stands clear of the seam's face and its ore, a thing built and frost, but not of an empty block", () => {
    const named = [...IN_THE_WAY.matchAll(/\[([a-z-]+)\]/g)].map((m) => m[1]!);
    const inWay = (tag: string) => named.some((a) => tag.includes(` ${a}="`));
    const blocksOf = (s: DelveState) => {
      const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(s) as unknown as Store<GameShape> }, createElement(Page, { box: PAGE_BOX })));
      return { page, tags: new Map([...page.matchAll(/<div[^>]* data-block="(\d+)"[^>]*>/g)].map((m) => [Number(m[1]), m[0]])) };
    };
    const s = scripted(FRAME.fightPeek);
    const course = courseOf(engine.observe(s))!;
    const { page, tags } = blocksOf(s);
    const face = course.blocks.find((b) => b.face)!;
    expect(course.seam.ore).toBeGreaterThan(0);
    expect(inWay(tags.get(face.at)!), tags.get(face.at)).toBe(true);
    const seam = [...page.matchAll(/<div[^>]* data-seam-row="\d+"[^>]*>/g)].map((m) => m[0]);
    expect(seam).toHaveLength(1);
    expect(inWay(seam[0]!)).toBe(true);
    // The first fight's guide (the shell's, which took the page's hint): a peek clear of the face stood over the hint to
    // press Work and cut it to "ress Work." (G2 fixer).
    expect(IN_THE_WAY).toContain('[data-region="guide"]');
    // An empty block, with no card laid over it, is no control and shows nothing: a peek may stand over it.
    const empty = course.blocks.filter((b) => !b.face && b.stands === null && !b.rime && !s.row.some((l) => l.at === b.at));
    expect(empty.length).toBeGreaterThan(0);
    for (const b of empty) expect(inWay(tags.get(b.at)!), tags.get(b.at)).toBe(false);
    // A thing built and frost show something too, on whichever frames hold them.
    let built = 0;
    let frost = 0;
    for (const f of frames) {
      if (f.save === null || (built > 0 && frost > 0)) continue;
      const c = courseOf(engine.observe(f.save as DelveState));
      const shows = c?.blocks.filter((b) => (b.stands !== null && built === 0) || (b.rime && frost === 0)) ?? [];
      if (shows.length === 0) continue;
      const t = blocksOf(f.save as DelveState).tags;
      for (const b of shows) {
        expect(inWay(t.get(b.at)!), `${f.id} block ${b.at}`).toBe(true);
        if (b.stands !== null) built++;
        if (b.rime) frost++;
      }
    }
    expect(built).toBeGreaterThan(0);
    expect(frost).toBeGreaterThan(0);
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

// G2 verifier, finding 4: break M19 emptied a reward card's next tier and every test passed, since the pages' tests draw
// a stand-in peek and the peek's tests draw a card alone. Here each page that draws cards is drawn with each of its
// cards' peeks open in turn, as a right-click opens it.
describe("a peek opens on every page that draws a card (any card anywhere shows its upgraded face)", () => {
  /** Each card a page draws in its peek, by the uid it is drawn under. */
  const peekables = (markup: string): number[] => [...new Set([...markup.matchAll(/data-peekable="(\d+)"/g)].map((m) => Number(m[1])))];
  const drawnOn = (store: Store<Shape>, drawer: string | null): string => {
    const inner = drawer === null ? createElement(Page, { box: PAGE_BOX }) : createElement(client.views.drawers[drawer]!, { box: PAGE_BOX, model: store.getSnapshot().model, send: () => null });
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, inner));
  };
  const PAGES: readonly { readonly name: string; readonly frame: string; readonly drawer?: string }[] = [
    { name: "a reward, its cards and the forge's tiles", frame: "reward" },
    { name: "the trader", frame: FRAME.trader },
    { name: "the forge's whole list", frame: FRAME.forgeAll },
    { name: "the deck's drawer", frame: FRAME.deckRun, drawer: DRAWER.deck },
    { name: "a fight, its hand and the card laid", frame: FRAME.fightPeek },
    { name: "the draw pile's drawer", frame: FRAME.fightPeek, drawer: DRAWER.draw },
    { name: "the discard pile's drawer", frame: "fell-discard", drawer: DRAWER.discard },
  ];

  for (const p of PAGES)
    it(`on ${p.name}: every card with a next tier opens its raised face, one tier up`, () => {
      const store = storeOf(scripted(p.frame));
      const o = store.getSnapshot().obs!.inner;
      if (p.drawer !== undefined) store.openDrawer(p.drawer);
      const uids = peekables(drawnOn(store, p.drawer ?? null));
      expect(uids.length, p.name).toBeGreaterThan(0);
      let opened = 0;
      for (const uid of uids) {
        peekOf(store, uid);
        const page = drawnOn(store, p.drawer ?? null);
        const at = page.indexOf(`data-peek-of="${uid}"`);
        // A card at the top tier, junk, and a card a tier up changes nothing of have none (G2 r2, looker-first-timer F8):
        // the card as the observation holds it says which.
        // The name as the markup escapes it (ADDENDUM-12, 2026-12-19: Keld's Commission at the trader's read as no card's).
        const name = /data-card="([^"]+)"/.exec(page.slice(page.indexOf(`data-peekable="${uid}"`)))?.[1]?.replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
        const own = o.run.deck.find((c) => (c.uid as unknown as number) === uid) ?? facesNamed(o, name ?? "")[0];
        if (own !== undefined && !raisesTo(own)) {
          expect(at, `${p.name}: ${own.name}`).toBe(-1);
          continue;
        }
        expect(at, `${p.name}: card ${uid}`).toBeGreaterThan(0);
        const tag = page.slice(page.lastIndexOf("<", at), page.indexOf(">", at));
        expect(Number(/data-peek-tier="(\d+)"/.exec(tag)?.[1]), `${p.name}: card ${uid}`).toBeGreaterThan(0);
        opened++;
      }
      expect(opened, p.name).toBeGreaterThan(0);
      peekOf(store, null);
    });

  it("on a reward, each card offered opens a face one tier above its own", () => {
    const store = storeOf(scripted("reward"));
    const screen = store.getSnapshot().obs!.inner.screen;
    if (screen.view !== "reward" || screen.choice.choice !== "card") throw new Error("the reward offers no card");
    const offered = screen.choice.options;
    expect(offered.length).toBeGreaterThan(0);
    const uids = peekables(drawnOn(store, null)).filter((u) => u >= 1000);
    expect(uids).toHaveLength(offered.length);
    uids.forEach((uid, i) => {
      peekOf(store, uid);
      const page = drawnOn(store, null);
      // A card a tier up changes nothing of opens none (G2 r2, looker-first-timer F8).
      if (!raisesTo(offered[i]!)) expect(page, offered[i]!.name).not.toContain(`data-peek-of="${uid}"`);
      else expect(page, offered[i]!.name).toContain(`data-peek-of="${uid}" data-peek-tier="${offered[i]!.tier + 1}"`);
    });
  });
});

// The owner's fresh player, 2026-12-22: the right-click's own view, open on the raised faces, still said "Right-click it to
// see it raised."
describe("a card's words once they are held", () => {
  const words = { title: "Pick", line: `Hit the front foe for 5. ${PEEK_LINE}` };

  it("no longer say how to open what is open, by a mouse or a finger", () => {
    expect(heldFor("mouse", words)).toEqual({ ...words, held: "Hit the front foe for 5." });
    expect(heldFor("touch", words)).toMatchObject({ line: "Hit the front foe for 5. Hold it to see it raised.", held: "Hit the front foe for 5." });
  });

  it("keep a phone's hand card's way to its faces, a tap, and any other words as they are", () => {
    expect(heldFor("touch", words, HAND_SAYS).held).toBeUndefined();
    expect(heldFor("mouse", { title: "Rubble", line: "It is never laid." })).toEqual({ title: "Rubble", line: "It is never laid." });
  });
});
