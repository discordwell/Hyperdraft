// A card's raised face (raised.tsx; the G2 fight unit, 2026-12-17): the card made better, read off the observation's own
// `CardFaceView.upgrade` and drawn by `faceOf`; none for a card with nothing to raise; opened on a right-click, a long
// press or a frame's tag, it stands beside its card, above a card of the hand and clear of what is in the way; Escape or
// a press elsewhere shuts it, so does a step; opening it takes no action and moves no card. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/raised.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { CardFaceView, CardId, GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { PREFIX } from "../../content/keys.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { Listens } from "../raised.tsx";
import { RAISE_LINE, RaisedFace, closesOn, openRaised, raisedAt, raisedOf } from "../raised.tsx";
import type { Shape } from "../shape.tsx";
import { cardNumbers, faceOf, loudNumber, raisedNumbers } from "../table.tsx";

/** The moths' room on Regular, the starter in hand. */
function moths(): GameState {
  return cloneState(encounterState(game, { caseId: caseId(`${PREFIX}moths`), difficulty: "regular", soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, 4));
}

function storeOn(s: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  return store;
}

const box = boxFor({ w: 1280, h: 720 });
if (!box.ok) throw new Error("no box at 1280 by 720");
const page = (store: Store<Shape>): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: box.box })));

/** The hand of the fight on `s`, as the observation shows it. */
function handOf(s: GameState): readonly (CardFaceView & { readonly uid: number })[] {
  const o = engine.observe(s);
  if (o.screen.view !== "encounter") throw new Error("no fight");
  return o.screen.hand as unknown as readonly (CardFaceView & { readonly uid: number })[];
}

afterEach(() => openRaised(null));

describe("a card's raised face", () => {
  it("is the observation's own face one tier up, drawn by faceOf, and none where nothing would change", () => {
    const o = engine.observe(moths());
    const card = o.run.deck.find((c) => c.upgrade !== null && c.upgrade.from.text !== c.upgrade.to.text)!;
    const r = raisedOf(card, card.uid as unknown as number, o);
    expect(r).not.toBeNull();
    expect(r!.face.text).toBe(card.upgrade!.to.text);
    expect(r!.face.upgraded).toBe(true);
    expect(r!.said.title).toBe(`${card.name}, made better`);
    // At its top tier (no upgrade), or junk: nothing to show.
    expect(raisedOf({ ...card, upgrade: null }, 1, o)).toBeNull();
    expect(raisedOf({ ...card, type: "junk" }, 1, o)).toBeNull();
    // A raise that changes neither its words nor its Loud number shows nothing new.
    const same = o.run.deck.find((c) => c.upgrade !== null && !loudChanges(c))!;
    expect(raisedOf({ ...same, upgrade: { from: same.upgrade!.from, to: same.upgrade!.from } }, 1, o)).toBeNull();
  });

  it("opens over the hand's card on its frame's tag, says how it opens, and takes no action and moves no card", () => {
    const s = moths();
    const store = storeOn(s);
    const card = handOf(s).find((c) => raisedOf(c, c.uid, engine.observe(s)) !== null)!;
    const before = page(store);
    expect(before).not.toContain("data-region=\"raised\"");
    expect(before).toContain(RAISE_LINE);
    const revision = store.getSnapshot().shell.revision;
    const local = store.getSnapshot().model;
    openRaised(card.uid);
    const after = page(store);
    expect(after).toContain(`data-raised-of="${card.uid}"`);
    expect(after).toContain(card.upgrade!.to.text.split(".")[0]!);
    expect(store.getSnapshot().shell.revision).toBe(revision);
    expect((store.getSnapshot().model as { aim: unknown }).aim).toBe((local as { aim: unknown }).aim);
  });

  it("is shut by a step, and by a new session on the page", () => {
    const s = moths();
    const store = storeOn(s);
    const card = handOf(s).find((c) => raisedOf(c, c.uid, engine.observe(s)) !== null)!;
    openRaised(card.uid);
    expect(page(store)).toContain(`data-raised-of="${card.uid}"`);
    const end = store.getSnapshot().model.legal.find((l) => l.action.t === "endTurn")!.key as ActionKey;
    store.send({ kind: "act", key: end });
    store.settleNow();
    expect(page(store)).not.toContain("data-region=\"raised\"");
    const now = store.getSnapshot().model.obs!;
    const next = (now.screen.view === "encounter" ? now.screen.hand : []).find((c) => raisedOf(c, c.uid as unknown as number, now) !== null)!;
    openRaised(next.uid as unknown as number);
    expect(page(store)).toContain("data-region=\"raised\"");
    store.loadFixture(s as Shape["state"]);
    store.settleNow();
    expect(page(store)).not.toContain("data-region=\"raised\"");
  });

  it("stands in the card's place under the deck's toggle", () => {
    const o = engine.observe(moths());
    const card = o.run.deck.find((c) => raisedOf(c, c.uid as unknown as number, o) !== null)!;
    const store = storeOn(moths());
    const draw = (shown: boolean) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(RaisedFace, { card, uid: card.uid as unknown as number, o, w: 120, h: 170, shown, zone: "deck", children: createElement("span", { "data-plain": "" }) })));
    expect(draw(false)).toContain("data-plain");
    const shown = draw(true);
    expect(shown).not.toContain("data-plain");
    expect(shown).toContain('data-card-zone="deck"');
    expect(shown).toContain(faceOf({ ...card, tier: 1 }, 0, o).title);
  });
});

describe("where a raised face stands", () => {
  const room = { w: 1280, h: 720 };
  const size = { w: 120, h: 170 };
  const meets = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

  it("stands wholly above a card of the hand, clear of what is in the way", () => {
    const card = { x: 500, y: 530, w: 120, h: 170 };
    const plate = { x: 470, y: 470, w: 220, h: 56 };
    const at = raisedAt(card, size, room, "above", [plate]);
    expect(at.y + size.h).toBeLessThanOrEqual(card.y);
    expect(meets({ ...at, ...size }, plate)).toBe(false);
    expect(meets({ ...at, ...size }, card)).toBe(false);
  });

  it("keeps the place it stood in while that stands clear, as the window is resized", () => {
    const card = { x: 300, y: 200, w: 120, h: 170 };
    const first = raisedAt(card, size, room, "right");
    const kept = raisedAt({ ...card, x: 310 }, size, { w: 1300, h: 720 }, "left", [], { dx: first.x - card.x, dy: first.y - card.y });
    expect(kept.x - 310).toBe(first.x - card.x);
    expect(kept.side).toBe(first.side);
  });
});

describe("what shuts a raised face", () => {
  /** A window stand-in: the listeners it holds, and a way to send them an event. */
  function fakeWindow(): Listens & { fire(type: string, e: object): void } {
    const ls = new Map<string, Set<(e: never) => void>>();
    return {
      addEventListener: (t: string, f: (e: never) => void) => void (ls.get(t) ?? ls.set(t, new Set()).get(t)!).add(f),
      removeEventListener: (t: string, f: (e: never) => void) => void ls.get(t)?.delete(f),
      fire: (t: string, e: object) => {
        for (const f of ls.get(t) ?? []) f(e as never);
      },
    } as unknown as Listens & { fire(type: string, e: object): void };
  }
  const ev = (key: string) => ({ key, preventDefault: () => {}, stopImmediatePropagation: () => {} });

  it("is Escape, and a press off the card and its face; a press on either keeps it", () => {
    const w = fakeWindow();
    let shut = 0;
    const card = { nodeType: 1, contains: (n: unknown) => n === card };
    const stop = closesOn(w, () => [card as unknown as Node], () => shut++);
    w.fire("pointerdown", { target: card });
    expect(shut).toBe(0);
    w.fire("pointerdown", { target: { nodeType: 1 } });
    expect(shut).toBe(1);
    w.fire("keydown", ev("Enter"));
    expect(shut).toBe(1);
    w.fire("keydown", ev("Escape"));
    expect(shut).toBe(2);
    stop();
    w.fire("keydown", ev("Escape"));
    expect(shut).toBe(2);
  });
});

/** Whether a card's Loud number changes as it is made better (then a raise with the same words still shows). */
function loudChanges(c: CardFaceView): boolean {
  return faceOf(c, 0, null).loud !== faceOf({ ...c, tier: c.tier + 1 }, 0, null).loud;
}

describe("a card in the deck's list, made better", () => {
  // Regression (a fresh player on Hard, 2026-12-23): with MADE BETTER on, Plus One stood in the list with the signs of
  // the plain one ("5" and Loud 1), and so did 53 other cards; seven of them had no sign at all.
  const cards = Object.values(game.content.cards).filter((c) => c.type !== "junk").map((c) => c.id);
  const signs = (card: CardId, tier: number): string => JSON.stringify([(tier === 0 ? cardNumbers : raisedNumbers)(null, { card, tier }), loudNumber(null, { card, tier })]);

  it("shows other signs than the plain one, and marks what is new, whatever the card", () => {
    expect(cards.length).toBeGreaterThan(100);
    expect(cards.filter((c) => signs(c, 0) === signs(c, 1))).toEqual([]);
    for (const card of cards) {
      const now = raisedNumbers(null, { card, tier: 1 });
      expect(now.length, card).toBeLessThanOrEqual(3);
      if (loudNumber(null, { card, tier: 0 }) === loudNumber(null, { card, tier: 1 })) expect(now.filter((x) => x.fresh === true).length, card).toBeGreaterThan(0);
    }
    // Four Fright more for each Special Guest, and the guest it makes as before.
    expect(raisedNumbers(null, { card: kindId("plus_one"), tier: 1 })).toEqual([{ glyph: "guest", n: null }, { glyph: "scare", n: 5 }, { glyph: "scare", n: 4, per: "guest", scaled: true, fresh: true }]);
  });

  it("has a sign for everything a card does, but for Lights Out, whose noise is all it does and stands on its own chip", () => {
    expect(cards.filter((card) => cardNumbers(null, { card, tier: 0 }).length === 0)).toEqual([kindId("lights_out")]);
  });
});
