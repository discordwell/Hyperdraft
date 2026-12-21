// Ask beast T5-shop-remove-ends: taking a card out at the shop ended the visit with no word, where it left nothing to
// do (core run/fence.ts `leaveIfOneWay`). The cleaners' clean-out says "Ends your visit" exactly where the engine's
// step ends it. Regression (T7 stops unit, 2026-12-20): the template's rule counted only what is left to pay for, and
// said so where the fall's button, listed at the cleaners while the deck's basics differ from its answer, kept the visit
// open; whether a removal ends the visit is each card's own, as the card taken out changes the button's answer.

import { describe, expect, it } from "vitest";
import type { FenceView, GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { renderState } from "../../../../harness/checks/page/sweep.tsx";
import { game } from "../../content/index.ts";
import { STOP } from "../../content/keys.ts";
import client from "../index.tsx";
import type { PgState } from "../shape.tsx";
import { removalEnds } from "../shop.tsx";


/** The client's state holding a pack's state (the engine's `pack.enter`: the draft proposed). */
function enter(s: GameState): PgState {
  const e = client.engine.pack?.enter;
  if (e === undefined) throw new Error("the engine enters no pack state");
  return e(s) as PgState;
}

/** A run of the first seed from `first` come to its map's first shop with catch to buy anything. */
function atShop(first: number): GameState {
  for (let n = first; n < first + 40; n++) {
    const s = cloneState(newRun(game, { seed: seed(n), difficulty: "regular" }));
    const map = s.run.map!;
    const to = map.stops.filter((x) => x.kind === STOP.shop).sort((a, b) => a.row - b.row)[0];
    const from = to === undefined ? undefined : map.stops.find((x) => x.to.includes(to.id));
    if (to === undefined || from === undefined) continue;
    Object.assign(map, { at: from.id, taken: [from.id] });
    Object.assign(s, { screen: { screen: "board" } });
    Object.assign(s.run, { day: from.row + 2, gold: 1000 });
    const go = legalActions(game, s).find((l) => l.action.t === "travel" && l.action.stop === to.id);
    const r = go === undefined ? null : step(game, s, go.action);
    if (r !== null && r.ok) return r.state;
  }
  throw new Error("no seed comes to a shop");
}

const withGold = (s: GameState, gold: number): GameState => ({ ...s, run: { ...s.run, gold } });
const fenceOf = (s: GameState): FenceView => {
  const o = observe(game, s);
  if (o.screen.view !== "fence") throw new Error("not at the cleaners");
  return o.screen;
};
const page = (s: GameState): string => renderState(client, enter(s), [1440, 900]);

/** Whether the engine's step taking card `uid` out leaves the cleaners. */
function leaves(s: GameState, uid: number): boolean {
  const l = legalActions(game, s).find((x) => x.action.t === "removeCard" && x.action.card === uid);
  if (l === undefined) throw new Error(`no removal of ${uid}`);
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error("the removal was refused");
  return r.state.screen.screen !== "fence";
}

/** The template's rule: nothing left that can be paid for, and no word of any act listed. */
function paysOnly(f: FenceView, gold: number): boolean {
  const left = gold - f.removalPrice;
  return !f.cards.some((c) => !c.sold && c.price <= left) && !f.relics.some((r) => !r.sold && r.price <= left);
}

/** The cleaners as come to, and with the button pressed (the deck's basics then its answer, the button no longer listed). */
function shops(seedFrom: number): readonly GameState[] {
  const shop = atShop(seedFrom);
  const button = legalActions(game, shop).find((l) => (l.key as string) === "mech:fall:button");
  if (button === undefined) return [shop];
  const r = step(game, shop, button.action);
  if (!r.ok) throw new Error("the button was refused");
  return [shop, r.state];
}

describe("a removal that ends the cleaners' visit", () => {
  it("is said for each card exactly where the engine's step ends the visit, the button counted", () => {
    let buttonKeptOpen = 0;
    for (const n of [1, 4, 7]) {
      for (const base of shops(n)) {
        const f = fenceOf(base);
        const cheapest = Math.min(...f.cards.map((c) => c.price), ...f.relics.map((r) => r.price));
        for (const gold of [f.removalPrice, f.removalPrice + cheapest]) {
          const s = withGold(base, gold);
          const o = observe(game, s);
          const uids = legalActions(game, s).flatMap((l) => (l.action.t === "removeCard" ? [l.action.card as number] : []));
          expect(uids.length).toBeGreaterThan(0);
          const said = uids.map((uid) => removalEnds(f, gold, o.run.deck, uid));
          uids.forEach((uid, i) => {
            const left = leaves(s, uid);
            expect(said[i], `card ${uid} at ${gold} catch`).toBe(left);
            if (paysOnly(f, gold) && !left) buttonKeptOpen++;
          });
          // At rest the clean-out says so only where every removal ends the visit.
          expect(page(s).includes('data-removal-ends="true"'), `at ${gold} catch`).toBe(said.every((x) => x));
        }
      }
    }
    // The regression: removals the template's rule called an end, which the button kept open.
    expect(buttonKeptOpen).toBeGreaterThan(0);
  });

  it("is said where nothing is left to pay for and the button stays unlisted", () => {
    const [, pressed] = shops(7);
    if (pressed === undefined) throw new Error("the button was not listed at the cleaners");
    const f = fenceOf(pressed);
    const deck = observe(game, pressed).run.deck;
    const cheapest = Math.min(...f.cards.map((c) => c.price), ...f.relics.map((r) => r.price));
    // A deck the removal leaves at the button's answer (here: one that loses no card of it), with catch for the
    // removal alone, ends the visit; with catch for more, or with the button listed after it, it does not.
    expect(removalEnds(f, f.removalPrice, deck, -1)).toBe(true);
    expect(removalEnds(f, f.removalPrice + cheapest, deck, -1)).toBe(false);
    expect(removalEnds(fenceOf(atShop(7)), f.removalPrice, observe(game, atShop(7)).run.deck, -1)).toBe(false);
    expect(removalEnds({ ...f, removalUsed: true }, f.removalPrice, deck, -1)).toBe(false);
  });
});
