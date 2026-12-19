// The hand (T4 unit fall-play): kept between turns, the extra over the limit spent at the turn's end, Maren's picks
// first and then the newest, and no draw past ten (promise 3); the opening six and a draw, dealt again once when the six
// hold no source or nothing but sources (promise 19).

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import { drawCards } from "../../../packages/core/src/index.ts";
import { BASIC, STARTER } from "../content/keys.ts";
import { cardOf } from "../mechanics/fall/data.ts";
import { dealAgain, fallDraw, handLimit, openingIsBad, openingSize } from "../mechanics/fall/hand.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { endTurn, fallIn, read } from "./helpers/fight.ts";
import { HUNT, deal, game, withFall } from "./helpers/fixture.ts";

const hand = (s: GameState): number[] => read(game, s).enc.piles.hand.map((h) => h.uid as number);
const isSource = (s: GameState, uid: number): boolean => {
  const es = read(game, s);
  return cardOf(game, es.run.deck[uid as CardUid]!.card)?.kind === "source";
};

describe("the hand", () => {
  it("promise 3: the hand is kept between turns; above the limit the extra are spent at the turn's end, Maren's picks and then the newest", () => {
    let s = deal(game, HUNT.alone, STARTER);
    const t = fallTuning(game);
    // Turn 1 holds the opening and its draw; nothing is played, and the hand is kept with one more each turn. The
    // first ink is given as turn 1 ends, and its bill is turn 2's draw (synthesis 5, LN2069), so turn 2 holds turn 1's.
    const opening = hand(s);
    expect(opening).toHaveLength(openingSize(game) + 1);
    s = endTurn(game, s).state;
    expect(hand(s)).toEqual(opening);
    s = endTurn(game, s).state;
    expect(hand(s).slice(0, opening.length)).toEqual(opening);
    expect(hand(s)).toHaveLength(t.hand.limit);
    // Turn 3's end holds the limit, so nothing is spent; turn 4 holds one over it.
    s = endTurn(game, s).state;
    expect(hand(s)).toHaveLength(t.hand.limit + 1);
    // With no pick, the newest (the rightmost) goes to the spent pile.
    const turn4 = hand(s);
    const plain = endTurn(game, s).state;
    expect(read(game, plain).enc.piles.discard).toContain(turn4[turn4.length - 1]);
    expect(hand(plain).slice(0, t.hand.limit)).toEqual(turn4.slice(0, t.hand.limit));
    // With her pick, the card she names goes, and the newest stays.
    const picked = endTurn(game, s, { orders: [], ink: false, bite: false, spend: [turn4[0]!] }).state;
    expect(read(game, picked).enc.piles.discard).toContain(turn4[0]);
    expect(hand(picked)).toContain(turn4[turn4.length - 1]);
  });

  it("promise 3: from Act 3 the limit is seven", () => {
    const t = fallTuning(game);
    const run = read(game, deal(game, HUNT.alone, STARTER, { act: 3 })).run;
    expect(handLimit(game, run)).toBe(t.hand.late);
    let s = deal(game, HUNT.alone, STARTER, { act: 3 });
    // Turn 2 draws nothing (the given first ink's bill), and turn 3 draws to eight.
    s = endTurn(game, s).state;
    expect(hand(s)).toHaveLength(t.hand.late);
    s = endTurn(game, s).state;
    expect(hand(s)).toHaveLength(t.hand.late + 1);
    // Turn 3's eight are one over seven: one is spent, and turn 4 draws to eight again.
    s = endTurn(game, s).state;
    expect(hand(s)).toHaveLength(t.hand.late + 1);
  });

  it("promise 3: a draw draws nothing while ten cards are in the hand", () => {
    const s = deal(game, HUNT.alone, STARTER);
    const planted = withFall(game, s, (_f, es) => {
      while (es.enc.piles.hand.length < game.content.economy.handCap) drawCards(es, 1);
      const before = es.enc.piles.hand.length;
      drawCards(es, 1);
      expect(es.enc.piles.hand.length).toBe(before);
    });
    expect(hand(planted)).toHaveLength(game.content.economy.handCap);
  });

  it("promise 19: the fight opens on six cards and a draw on turn one, and one a turn after", () => {
    const s = deal(game, HUNT.alone, STARTER);
    const es = read(game, s);
    expect(fallDraw(es, fallIn(game, s), game.content.tuning.draw)).toBe(openingSize(game) + 1);
    expect(hand(s)).toHaveLength(openingSize(game) + 1);
    const later = endTurn(game, s).state;
    expect(fallDraw(read(game, later), fallIn(game, later), game.content.tuning.draw)).toBe(1);
  });

  it("promise 19: a six with no source, or nothing but sources, is dealt again, once and free", () => {
    // Every dev seed: an opening the fall kept holds a source and a card that is not one; a redeal is marked.
    for (let seed = 1; seed <= 40; seed++) {
      const s = deal(game, HUNT.alone, STARTER, { seed });
      const six = hand(s).slice(0, openingSize(game));
      const f = fallIn(game, s);
      if (!f.dealtAgain) {
        expect(six.some((u) => isSource(s, u))).toBe(true);
        expect(six.every((u) => isSource(s, u))).toBe(false);
      }
      expect(hand(s)).toHaveLength(openingSize(game) + 1);
      expect(read(game, s).run.hp).toBe(game.content.economy.maxHp);
    }
    // A deck with no source is dealt again once, and only once.
    const none = deal(game, HUNT.alone, ["rockfish", "rockfish", "nip", "nip", "grouper", "goatfish", "curl-up", "rockfish"]);
    expect(fallIn(game, none).dealtAgain).toBe(true);
    expect(read(game, none).enc.shuffles).toBe(2);
    const all = deal(game, HUNT.alone, [BASIC.glow, BASIC.glow, BASIC.drift, BASIC.drift, BASIC.heat, BASIC.heat, BASIC.glow, BASIC.drift]);
    expect(fallIn(game, all).dealtAgain).toBe(true);
  });

  it("promise 19: the redeal is the fight's own keyed shuffle, once", () => {
    const s = deal(game, HUNT.alone, STARTER, { seed: 3 });
    const planted = withFall(game, s, (f, es) => {
      // Plant a pile whose top six hold no source, as a fight would open on.
      const piles = es.enc.piles;
      const pile = [...piles.hand.map((h) => h.uid), ...piles.unseen];
      piles.hand = [];
      const plain = pile.filter((u) => cardOf(game, es.run.deck[u]!.card)?.kind !== "source");
      const sources = pile.filter((u) => cardOf(game, es.run.deck[u]!.card)?.kind === "source");
      piles.unseen = [...plain, ...sources];
      expect(openingIsBad(es, piles.unseen.slice(0, openingSize(game)))).toBe(true);
      f.dealtAgain = false;
      const shuffles = es.enc.shuffles;
      dealAgain(es, f);
      expect(f.dealtAgain).toBe(true);
      expect(es.enc.shuffles).toBe(shuffles + 1);
      expect([...piles.unseen].sort((a, b) => a - b)).toEqual([...pile].sort((a, b) => a - b));
      // Once: a second call leaves the pile as it is.
      const after = [...piles.unseen];
      dealAgain(es, f);
      expect(piles.unseen).toEqual(after);
    });
    expect(fallIn(game, planted).dealtAgain).toBe(true);
  });
});
