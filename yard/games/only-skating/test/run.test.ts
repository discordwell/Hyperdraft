// What a run is offered between its fights: its first three parts, the cards after the first fight, a shop, a fight's coin, and how far apart
// lie the halves of what breaks the game. Whole runs from stop to stop, each fight won where it stands.

import { expect, it } from "vitest";
import type { GameState, Profile } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, capitalize, profileAfterRun, rewardCards } from "../../../packages/core/src/index.ts";
import { FIRST_PARTS, game } from "../content/index.ts";
import { PART_KEYS, STARTER, card, fight, part } from "../content/keys.ts";
import type { CardKey, PartKey } from "../content/keys.ts";
import { PARTS } from "../content/parts.ts";
import { blessingDef, blessingsOf } from "../mechanics/debt/blessings.ts";
import { POOL } from "../mechanics/line/cards.ts";
import { lineOffersCard } from "../mechanics/line/data.ts";
import { cardFit, fitOf, giftFit, heldOf, lineSuits } from "../mechanics/line/fit.ts";
import { glanceOf } from "../mechanics/line/glance.ts";
import { NAMES } from "../mechanics/line/names.ts";
import { partWords } from "../mechanics/line/parts.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { lineCardText } from "../mechanics/line/words.ts";
import type { BlessingId } from "../mechanics/types.ts";
import { fightOf, lineIn } from "./helpers/fight.ts";
import { keysOf, run, stepped, until, wonHere } from "./helpers/stops.ts";

const SEASONED: Profile = { ...NEW_PROFILE, coldOpensSeen: [fight("a1-new-boots")] };
/** The run's first parts, where it stands before them. */
const firstOf = (s: GameState): readonly string[] | null => {
  const head = s.screen.screen === "reward" ? s.screen.queue[0] : undefined;
  return head?.choice === "prizeRelic" && head.opening === true ? head.options : null;
};
const opening = (n: number, profile = SEASONED): GameState => {
  for (const s of run(n, "regular", undefined, profile)) if (firstOf(s) !== null) return s;
  throw new Error("no first parts");
};

// 5.57, LN545. Regression (2026-12-22): a run opened on a part the last one had opened on.
it("a run begins with three parts dealt, one of them taken, and none of them of the last run's three", () => {
  const dealt = [1, 2, 3, 4, 5, 6].map((n) => {
    const s = opening(n), three = firstOf(s)!, took = stepped(s, `takeRelic:${three[1]!}`);
    expect([three.length, new Set(three).size, took.run.relics.filter((r) => three.includes(r))]).toEqual([3, 3, [three[1]]]);
    expect(firstOf(opening(n + 1, profileAfterRun(SEASONED, s)))!.filter((r) => three.includes(r))).toEqual([]);
    return [...three].sort().join();
  });
  expect(new Set(dealt).size).toBeGreaterThan(1);
});

// Regression (2026-12-23, one who played a first act by hand): after the first fight she was offered cards that speak of the bar, of Grip, of a
// Style and of the multiplier, and nothing had shown her any of them.
it("the first cards a new player is offered do only what the first fight has shown", () => {
  for (const difficulty of ["regular", "hard"] as const)
    for (let n = 1; n <= 12; n++) {
      const s = until(n, (x) => x.screen.screen === "reward", difficulty, undefined, NEW_PROFILE);
      const cards = s.screen.screen === "reward" ? s.screen.queue.flatMap((c) => (c.choice === "card" ? c.options.map((o) => o.card) : [])) : [];
      expect([cards.length, cards.filter((id) => glanceOf(game, game.content.cards[id]!, 0).more)], `run ${n}`).toEqual([3, []]);
    }
});

// 5.56, LN538 and LN540.
it("the cart sells what no fight pays, and a fight's coin varies", () => {
  const fights = new Set(rewardCards(game).map((c) => c.id)), paid = new Set<number>();
  for (let n = 1; n <= 6; n++) {
    const shop = until(n, (s) => s.screen.screen === "fence"), first = until(n, (s) => s.screen.screen === "encounter");
    expect(shop.screen.screen === "fence" && shop.screen.stock.cards.some((c) => !fights.has(c.offer.card)), `run ${n}`).toBe(true);
    expect(keysOf(shop)).toContain("leaveFence");
    paid.add(wonHere(first).run.gold - first.run.gold);
  }
  expect(paid.size).toBeGreaterThan(1);
});

/** The strongest two together, worth the most beyond the two alone, as players/pairs.ts counts them. */
const TOGETHER = `flat_bar nine_hundred, flat_bar triple_flip, blood_tape triple_flip, flat_bar impossible, sawdust powerslide, sawdust bank_it, pro_model too_easy,
  sawdust push, wood_chipper nine_hundred, sponsors_sticker triple_flip, flat_bar long_rail, pro_model red_mist, double_set broken_record, flat_bar double_flip,
  pro_model kinetic, double_set bolts, patchwork_deck kitchen_sink, swellbow loose_trucks, bald_grip_tape foresight, foresight afterglow, primo seeing_stars,
  take_the_hit primo, showboat juggling_act`.split(/,\s+/).map((x) => x.split(" ") as [PartKey | BlessingId | CardKey, PartKey | BlessingId | CardKey]);
/** The first act a run can hope for it in: a boss's part and a rare card come after the first boss. */
const from = (x: string): number =>
  x in PARTS ? (PARTS[x as PartKey].rarity === "boss" ? 2 : (PARTS[x as PartKey].since ?? 1)) : x in POOL ? (POOL[x as CardKey].rarity === "rare" ? 2 : 1) : blessingDef(x as BlessingId).from;

// 5.111, the owner, 2026-12-23: "it feels good to break the game; I guess I'm just a little disappointed because I got it in like my first couple of
// fights". With the Wood Chipper 15 of the 21 cards the first fight can give won the second by turn 2.
it("two that break the game together are never both at hand in Act 1, and the Wood Chipper, which needs no second, isn't there either", () => {
  for (const pair of TOGETHER) expect(Math.max(...pair.map(from)), pair.join(" and ")).toBeGreaterThan(1);
  expect([FIRST_PARTS.includes(part("wood_chipper")), from("wood_chipper") > 1]).toEqual([false, true]);
  const later = new Set<string>(PART_KEYS.filter((k) => (PARTS[k].since ?? 1) > 1).map(part));
  for (let n = 1; n <= 12; n++)
    for (const s of run(n)) {
      if (s.run.act > 1) break;
      const head = s.screen.screen === "reward" ? s.screen.queue[0] : undefined;
      const shown = s.screen.screen === "fence" ? s.screen.stock.relics.map((r) => r.relic) : head?.choice === "prizeRelic" || head?.choice === "eliteRelic" ? head.options : [];
      expect(shown.filter((r) => later.has(r)), `run ${n}`).toEqual([]);
    }
});

// Regression (2026-12-22): All-Nighter "suited" every deck with a card still to fix, so nine runs in ten were offered it.
it("a part that only throws cards away or fixes them never stands as the one that suits", () => {
  const { run: hers } = fightOf(game, fight("a1-first-boots"), STARTER);
  expect((["all_nighter", "dumpster_key", "wood_chipper"] as const).filter((k) => lineSuits(game, hers)(part(k)))).toEqual([]);
});

// Regression (2026-12-24, somebody new, on Hard): "4/11" stood on a page whose corner said 12. The Pebble was left out.
it("what a part counts of her deck is out of all her cards", () => {
  const deck = ["fifty_fifty", "five_forty", "brace", "pebble"];
  expect(fitOf(part("organ_trucks"), heldOf(deck.map((card) => ({ card, upgraded: false })), {}), lineTuning(game))!.each).toHaveLength(deck.length);
});

// The owner, 2026-12-28 (BRIEF 5.237): "make sure that you're not relying on the feature". What goes with what is for her to find out.
it("the count under a part, a card or a gift names only what its own words name", () => {
  const t = lineTuning(game), held = heldOf([...STARTER, "vertigo", "smith", "smith"].map((c) => ({ card: c, upgraded: false })), { coin: 180 });
  const told = [
    ...PART_KEYS.map((k) => ({ id: k, says: partWords(k, t), fit: fitOf(part(k), held, t) })),
    ...blessingsOf().map((b) => ({ id: b.id, says: b.says, fit: giftFit(b.id, held) })),
    ...Object.values(game.content.cards).flatMap((c) => [0, 1].map((tier) => ({ id: `${c.id} ${tier}`, says: lineCardText(game, c, tier), fit: cardFit(c.id, tier, held) }))),
  ].flatMap(({ id, says, fit }) => (fit === null || fit.named === null ? [] : [{ id, says: (says ?? "").toLowerCase(), named: fit.named }]));
  const stands = (named: string, says: string): boolean => Object.values(NAMES).some((n) => named === `${capitalize(n.called(held))} in your deck` && says.includes(n.word.toLowerCase()));
  expect(told.length).toBeGreaterThan(0);
  expect(told.filter((x) => !stands(x.named, x.says))).toEqual([]);
});

// Regression (played by thumb, 2026-12-28): Slate Tape counted a Boneless that nobody had fixed, which puts no hand trick up, and gave Grip for it.
it("a part that goes by her hand tricks counts a card that a fix makes one once it is fixed, and gives as much as it says", () => {
  const { slatePer } = lineTuning(game).parts, deck = [...Array.from({ length: slatePer - 1 }, () => "nose_grab"), "boneless"], last = deck.length - 1;
  const grip = (cards: readonly string[], fixed: readonly number[] = []): number => lineIn(game, fightOf(game, fight("a1-first-boots"), cards, { parts: ["slate_tape"], fixed })).grip;
  const says = (fixed: boolean): number => fitOf(part("slate_tape"), heldOf(deck.map((card, i) => ({ card, upgraded: fixed && i === last })), {}), lineTuning(game))!.lit;
  expect([grip(deck) - grip(deck.slice(0, last)), grip(deck, [last]) - grip(deck)]).toEqual([0, 1]);
  expect([says(false), says(true)]).toEqual([last, last + 1]);
});

// Regression (2026-12-25): On the Nose, which keeps away whoever comes in next, was offered all through Act 1, whose rooms hold one lot each.
it("no card is offered in an act where it does nothing", () => {
  const { run: hers } = fightOf(game, fight("a1-first-boots"), STARTER);
  expect([1, 2, 3].map((act) => lineOffersCard(game, { ...hers, act } as typeof hers, card("on_the_nose")))).toEqual([false, true, true]);
});
