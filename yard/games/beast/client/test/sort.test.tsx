// Sneak Peek played through the shared look the shell draws (packages/shell/src/ui/Sort.tsx). Regression (the owner,
// 2026-12-20, on the hosted build): "the card with scry mechanic doesn't work and instead soft-locked my game". The
// engine waited on the look's answer and the fight page drew nothing to answer it with, and no end of the turn either.
// From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/sort.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { caseId, cloneState } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { sortLayout } from "../../../../packages/shell/src/ui/Sort.tsx";
import { SORT_WORDS, moveTo, sortChoiceOf, sortGesture, sortKey, sortSel } from "../../../../packages/shell/src/ui/sort.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { PREFIX } from "../../content/keys.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import { DRESS } from "../dress.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { BeastState, Model, Shape } from "../shape.tsx";
import { fightLayout } from "../table.tsx";

type Enc = { piles: { hand: { uid: number }[]; window: number[]; unseen: number[]; discard: number[] }; pending: unknown };
const encOf = (s: BeastState): Enc => (s.screen as unknown as { enc: Enc }).enc;

/** A fight of the moths with Sneak Peek (at a tier) in hand among the starter's cards, the rest of the deck unseen. */
function withPeek(tier: 0 | 1, extra = 0): BeastState {
  const deck: { card: string; upgraded: boolean }[] = [...STARTER, ...Array.from({ length: extra }, (): KindKey => "duck")].map((k) => ({ card: kindId(k), upgraded: false }));
  deck.push({ card: kindId("sneak_peek"), upgraded: tier === 1 });
  const s = cloneState(encounterState(game, { caseId: caseId(`${PREFIX}moths`), difficulty: "regular", soured: false, deck: deck as never, relics: [], flags: [], hp: 70 }, 4));
  const p = encOf(s).piles;
  const peek = [...p.hand.map((h) => h.uid), ...p.unseen].find((u) => (s.run.deck as unknown as Record<number, { card: string }>)[u]!.card === kindId("sneak_peek"))!;
  if (!p.hand.some((h) => h.uid === peek)) {
    // Sneak Peek swaps places with the hand's last card, so the draw pile keeps its size.
    const last = p.hand.pop()!;
    p.unseen.splice(p.unseen.indexOf(peek), 1, last.uid);
    p.hand.push({ uid: peek, paired: false } as never);
  }
  return s;
}

const peekUid = (s: BeastState): number => encOf(s).piles.hand.map((h) => h.uid).find((u) => (s.run.deck as unknown as Record<number, { card: string }>)[u]!.card === kindId("sneak_peek"))!;

function press(s: BeastState, key: string): BeastState {
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
}

function storeAt(state: BeastState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  store.settleNow();
  return store;
}

function markupOf(store: Store<Shape>, w = 1440, h = 900): string {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** Whether some opening tag in the markup carries every `[attr="value"]` of a selector. */
function onPage(markup: string, selector: string): boolean {
  const want = [...selector.matchAll(/\[([\w-]+)="([^"]*)"\]/g)].map((x) => `${x[1]}="${x[2]}"`);
  if (want.length === 0) throw new Error(`no attributes in ${selector}`);
  return [...markup.matchAll(/<[a-z][^>]*>/g)].some((t) => want.every((a) => t[0].includes(a)));
}

/** The cards the panel draws, in the order it draws them. */
const panelOrder = (markup: string): number[] => [...markup.matchAll(/data-sort-card="(\d+)"/g)].map((m) => Number(m[1]));

describe("Sneak Peek through the shared look", () => {
  it("opens a look the page draws: the cards face up in draw order, the line, DONE, and the hand still in sight", () => {
    const s = press(withPeek(0), `play:${peekUid(withPeek(0))}`);
    const store = storeAt(s);
    const look = sortChoiceOf(store.obs());
    expect(look?.cards.map((c) => c.uid)).toEqual(encOf(s).pending === null ? [] : (encOf(s).pending as { choice: { revealed: number[] } }).choice.revealed);
    const markup = markupOf(store);
    expect(panelOrder(markup)).toEqual(look!.cards.map((c) => c.uid));
    expect(markup).toContain(SORT_WORDS.line);
    // DONE answers with the cards as shown: the engine's first listed answer.
    const first = store.getSnapshot().legal[0]!.key as string;
    expect(onPage(markup, `${sortSel.done}[data-action-key="${first}"]`)).toBe(true);
    // The hand stays drawn under the panel, and the panel ends above the band the hand stands in.
    for (const h of encOf(s).piles.hand) expect(onPage(markup, `[data-card-uid="${h.uid}"][data-card-zone="hand"]`)).toBe(true);
    const b = boxFor({ w: 1440, h: 900 });
    if (!b.ok) throw new Error("no box");
    const L = sortLayout(b.box, look!.cards.length);
    const fl = fightLayout(DRESS, store.getSnapshot().model as Model, b.box)!;
    expect(L.top + L.height).toBeLessThanOrEqual(fl.hand.y);
  });

  it("every answer the engine lists is made on the panel: its cards moved, its discards marked, then DONE", () => {
    const s = press(withPeek(0), `play:${peekUid(withPeek(0))}`);
    const store = storeAt(s);
    const look = sortChoiceOf(store.obs())!;
    const markup = markupOf(store);
    for (const l of store.getSnapshot().legal) {
      const g = sortGesture(look, l.key as string);
      expect(g, l.key as string).not.toBeNull();
      const steps = g!.kind === "steps" ? g!.steps : [g!];
      for (const st of steps) if (st.kind === "click") expect(onPage(markup, st.at), `${l.key}: ${st.at}`).toBe(true);
    }
  });

  it("plays to its end: the order sorted on the panel is the order drawn, the card left out is discarded, and the draw takes from below", () => {
    const s0 = withPeek(0);
    const s = press(s0, `play:${peekUid(s0)}`);
    const store = storeAt(s);
    const shown = sortChoiceOf(store.obs())!.cards.map((c) => c.uid);
    const [a, b, c] = shown as [number, number, number];
    // On the panel: the last card brought to the front (tap it, tap the first), the middle one marked to discard.
    const order = moveTo(shown, c, 0);
    const key = sortKey(order, new Set([b]));
    expect(key).toBe(`scryPlace:${c},${a}`);
    const below = encOf(s).piles.unseen[0];
    // DONE's press, through the shell's one input path, as the panel sends it.
    expect(store.press(key)).toBeNull();
    const after = press(s, key);
    const e = encOf(after);
    expect((store.obs() as unknown as { screen: { hand: { uid: number }[] } }).screen.hand.map((h) => h.uid)).toEqual(e.piles.hand.map((h) => h.uid));
    expect(e.pending).toBeNull();
    // The kept cards wait on top for the next hand, the first sorted first; the card left out is in the discard pile.
    expect(e.piles.window).toEqual([c, a]);
    expect(e.piles.discard).toContain(b);
    // Sneak Peek's "Draw a card" takes the card below them, as its words say.
    expect(e.piles.hand.map((h) => h.uid)).toContain(below);
    expect(e.piles.hand.map((h) => h.uid)).not.toContain(c);
    // The page has the turn's end back and no look.
    expect(onPage(markupOf(store), sortSel.done)).toBe(false);
  });

  it("upgraded, it shows five, and a look saved and loaded mid-way opens again where it was", () => {
    const s0 = withPeek(1, 4);
    const s = press(s0, `play:${peekUid(s0)}`);
    const loaded = JSON.parse(JSON.stringify(s)) as BeastState;
    const store = storeAt(loaded);
    expect(sortChoiceOf(store.obs())!.cards).toHaveLength(5);
    expect(panelOrder(markupOf(store))).toEqual(sortChoiceOf(storeAt(s).obs())!.cards.map((c) => c.uid));
  });
});
