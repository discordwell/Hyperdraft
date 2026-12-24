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
import type { ActionKey, DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { sortLayout } from "../../../../packages/shell/src/ui/Sort.tsx";
import { SORT, SORT_WORDS, moveTo, sortChoiceOf, sortGesture, sortKey, sortSel } from "../../../../packages/shell/src/ui/sort.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { PREFIX } from "../../content/keys.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import { DRESS } from "../dress.tsx";
import { engine } from "../engine.tsx";
import { DRAWN_FIRST } from "../first-drawn.tsx";
import client, { LOOK_ASKS, LOOK_LINE } from "../index.tsx";
import { rightCorner } from "../phone/bar.tsx";
import { textW } from "../phone/rect.tsx";
import { lookHead } from "../run-corner.tsx";
import type { BeastState, Model, Shape } from "../shape.tsx";
import { fightLayout, pileCards, presentedHand } from "../table.tsx";

type Enc = { piles: { hand: { uid: number }[]; window: number[]; unseen: number[]; discard: number[]; exhausted: number[] }; pending: unknown };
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
    expect(markup).toContain(`>${LOOK_ASKS}<`);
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
      // The places come up with the first card lifted.
      for (const st of steps) if (st.kind === "click" && !st.at.includes(SORT.placeAttr)) expect(onPage(markup, st.at), `${l.key}: ${st.at}`).toBe(true);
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

  // Regression (the check of the look, 2026-12-20): the draw pile's count and drawer read the unseen cards alone, so the
  // cards a look kept on top were counted nowhere: after Sneak Peek kept three the pile read 1 while it held 4, and after
  // Sneak Peek+ kept all five of a five-card pile it read 0.
  it("counts the cards kept on top in the draw pile and lists them in its drawer", () => {
    const s0 = withPeek(1);
    // A pile of exactly five and nothing to shuffle in: one unseen card used up.
    const p0 = encOf(s0).piles;
    p0.exhausted.push(p0.unseen.pop()!);
    expect(p0.unseen).toHaveLength(5);
    expect(p0.discard).toHaveLength(0);
    const s = press(s0, `play:${peekUid(s0)}`);
    const store = storeAt(s);
    const shown = sortChoiceOf(store.obs())!.cards.map((c) => c.uid);
    expect(shown).toHaveLength(5);
    const key = sortKey(shown, new Set());
    expect(store.press(key)).toBeNull();
    store.settleNow();
    const e = encOf(press(s, key));
    expect(e.piles.window).toEqual(shown);
    const model = store.getSnapshot().model as Model;
    expect(presentedHand(model)!.draw).toBe(5);
    expect(pileCards(model, "draw").map((c) => c.uid).sort((a, b) => a - b)).toEqual([...shown].sort((a, b) => a - b));
    // The page's count says so too.
    expect(markupOf(store)).toMatch(/data-value-of="draw"[^>]*>5</);
    // The plain look: three kept on a bigger pile, all three counted with the cards under them.
    const t0 = withPeek(0);
    const t = press(t0, `play:${peekUid(t0)}`);
    const st = storeAt(t);
    const three = sortChoiceOf(st.obs())!.cards.map((c) => c.uid);
    expect(st.press(sortKey(three, new Set()))).toBeNull();
    st.settleNow();
    const te = encOf(press(t, sortKey(three, new Set())));
    expect(presentedHand(st.getSnapshot().model as Model)!.draw).toBe(te.piles.window.length + te.piles.unseen.length);
    expect(te.piles.window).toEqual(three);
  });

  // Regression (the check of the look, 2026-12-20): the line said "The card on the left is drawn first.", and Sneak
  // Peek's own draw right after the look took a card from under the kept ones, as a card put back waits (cage.put-back).
  // The line says what happens: the kept cards wait for the next hand, the left one first; with one card, no left.
  it("says the cards kept wait for the next hand, the left one first, and the next hand starts with them in that order", () => {
    const s0 = withPeek(0);
    const s = press(s0, `play:${peekUid(s0)}`);
    const store = storeAt(s);
    const markup = markupOf(store);
    // Under the pointer on the look's own words, and in no sentence on the page (the owner's rule, 2026-12-23).
    expect(markup).toContain(`data-tip-line="${LOOK_LINE(3)}"`);
    expect(markup).not.toContain(`>${LOOK_LINE(3)}<`);
    expect(markup).not.toContain(SORT_WORDS.line(3));
    // The draw pile's sign is on each of them, and the page's sheet shows it on the first kept.
    expect(markup.match(/data-drawn-first=""/g)).toHaveLength(3);
    expect(markup).toContain(`data-tip-line="${DRAWN_FIRST.line}"`);
    const shown = sortChoiceOf(store.obs())!.cards.map((c) => c.uid);
    const order = moveTo(shown, shown[2]!, 0);
    const after = press(s, sortKey(order, new Set()));
    // This turn's draw (Sneak Peek's) took none of them.
    for (const u of order) expect(encOf(after).piles.hand.map((h) => h.uid)).not.toContain(u);
    const next = press(after, "endTurn:press");
    expect(encOf(next).piles.hand.map((h) => h.uid).slice(0, 3)).toEqual(order);
    // One card: the line names no left.
    expect(LOOK_LINE(1)).not.toMatch(/left/);
    expect(SORT_WORDS.line(1)).not.toMatch(/left/);
  });

  // Regression (seen on a phone, 2026-12-24): the map, the wiki and the menu lay over PEEK and DONE.
  it("ends its first row before the corner's signs on a phone, with room for its line", () => {
    for (const [w, h] of [[844, 390], [667, 331], [932, 430], [712, 300]] as const)
      for (const n of [1, 3, 5]) {
        const box = { ...(boxFor({ w, h }) as { box: DesignBox }).box, form: "phone" as const, size: { w, h } };
        const { left, width } = sortLayout(box, n), padding = Number(/padding-right: (\d+)px/.exec(lookHead(box, n))![1]);
        expect(left + width - padding, `${w} by ${h}, ${n} cards`).toBeLessThanOrEqual(rightCorner(w).map.x);
        // PEEK, DONE, and the longer word of the line.
        expect(width - padding, `${w} by ${h}, ${n} cards`).toBeGreaterThanOrEqual(96 + 120 + textW("DISCARD", 16, "display") + 40);
      }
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
