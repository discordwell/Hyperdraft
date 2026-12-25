// Her deck stands in one order wherever it is laid out: on its own page, and to have a card removed, sold, given at a stop,
// upgraded or put on the Berth. And a card picked there is only marked: until its button is pressed the page says
// nothing as done. Regression (strangers' runs, 2026-12-24: bench.tsx `kindsOf`, `Laid.take`). From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/one-order.test.tsx

import { describe, expect, it } from "vitest";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { listed, sellable } from "../../mechanics/road/ask.ts";
import { game } from "../../content/index.ts";
import type { Laid } from "../bench.tsx";
import { kindsOf } from "../bench.tsx";
import { runParts } from "../chart.tsx";
import { REMOVE_WORDS, outLaid } from "../outs.tsx";
import { keptDeck, pageObs } from "../shape.tsx";
import type { LtObs } from "../shape.tsx";
import { shedLaid } from "../shed.tsx";
import { HIS_BILL, givenLaid } from "../stop.tsx";
import { drawnAt, frameOf } from "./page-at.tsx";

const DESK = { w: 1728, h: 934 };
const key = (uid: number) => `k${uid}` as ActionKey;
const uidsOf = (o: LtObs): readonly number[] => o.inner.run.deck.map((c) => c.uid as unknown as number);
/** The kinds as the deck's own page has them (pages.tsx `DeckDrawer`), each by all its copies. */
const own = (o: LtObs) => kindsOf(o, keptDeck(o.inner.run.deck).map((c) => c.uid as unknown as number));
/** Where each thing laid out stands on the deck's own page. */
const places = (o: LtObs, laid: readonly number[]): readonly number[] => laid.map((uid) => own(o).findIndex((k) => k.includes(uid)));
const rising = (at: readonly number[]): void => {
  expect(at.length).toBeGreaterThan(2);
  expect(at).not.toContain(-1);
  expect(at).toEqual([...at].sort((a, b) => a - b));
};
const uids = (laid: readonly Laid[]): readonly number[] => laid.map((t) => t.uid);

describe("her deck, laid out to choose from", () => {
  const shop = drawnAt("shop-remove", DESK, "desk");
  const o = pageObs(shop.model)!;

  it("has one place for a kind of card, whichever of its copies are asked for and in what order", () => {
    const all = uidsOf(o);
    expect(kindsOf(o, [...all].reverse())).toEqual(kindsOf(o, all));
    // Of a kind with copies all through the deck, only the last is asked for: it stands where the first of them does.
    const last = own(o).map((k) => k.at(-1)!);
    expect(kindsOf(o, last)).toEqual(last.map((uid) => [uid]));
  });

  it("stands as on its own page where a card is removed, with those that stay in their places", () => {
    const stays = new Set(own(o)[0]!);
    const laid = outLaid(o, (uid) => (stays.has(uid) ? null : key(uid)), 75);
    expect(laid[0]!.key).toBeNull();
    rising(places(o, uids(laid)));
    expect(laid).toHaveLength(own(o).length);
  });

  it("stands so where a card is sold or given, though the stop lists the best of them first", () => {
    const { run } = frameOf("shop-remove").save!.inner;
    const offers = listed(game, run, sellable(game, run)).map(({ uid, label }) => ({ key: key(uid as unknown as number), it: String(uid), way: { name: `Sell ${label}`, asks: "", gives: "" } }));
    const named = offers.map((g) => Number(g.it));
    expect(places(o, named)).not.toEqual([...places(o, named)].sort((a, b) => a - b));
    rising(places(o, uids(givenLaid(o, offers))));
  });

  it("stands so where a card is upgraded", () => {
    const shed = pageObs(drawnAt("shed", DESK, "desk").model)!;
    rising(places(shed, uids(shedLaid(shed, key))));
  });

  it("stands so where one is put on the Berth", () => {
    const { model } = drawnAt("run-berth", DESK, "desk");
    rising(places(pageObs(model)!, runParts(model).berth.flatMap((b) => (b.card === null ? [] : [b.card]))));
  });
});

describe("a card picked out of her deck", () => {
  const o = pageObs(drawnAt("shop-remove", DESK, "desk").model)!;
  const uid = uidsOf(o)[0]!;

  it("is said to be gone by the button that takes it, and by nothing on the page before that is pressed", () => {
    const take = outLaid(o, key, 75)[0]!.take!;
    expect(take).toMatchObject({ word: REMOVE_WORDS.take, gone: REMOVE_WORDS.gone, also: "" });
    const given = givenLaid(o, [{ key: key(uid), it: String(uid), way: { name: "Give up Headbutt", asks: "5 health for good", gives: "Headbutt leaves your deck." } }])[0]!.take!;
    expect(given).toMatchObject({ gone: "Headbutt leaves your deck.", also: "" });
  });

  it("still has said under the title what no sign says: a bill on it goes on another card", () => {
    const billed = { ...o, billed: [uid] };
    expect(outLaid(billed, key, 75).find((t) => t.uid === uid)!.take!.also).toBe(HIS_BILL);
  });
});
