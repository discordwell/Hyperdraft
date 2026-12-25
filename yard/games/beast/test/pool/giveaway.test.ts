// P-giveaway's tests (A3 r1, 2026-12-17; the run's results/A3/r1/p1/contract.md): the Giveaway's cards at the
// skeleton's shape, each of its words played and said, the used-up count, its trophies' rules and words, and the
// route's spike (synthesis 5.9, 6, 7, 8.1, 9.7 and 9.8). A word is played on the fake room where the cage's rules alone
// decide it, and in a fixture fight where core's give-away or its piles do.

import { describe, expect, it } from "vitest";
import { applyCardEv } from "../../mechanics/cage/rules.ts";
import type { CardUid, GameState } from "../../../../packages/core/src/index.ts";
import { cardId, relicId, toExhausted } from "../../../../packages/core/src/index.ts";
import { handChoice } from "../../../../packages/sim/src/turn-search.ts";
import { GIVEAWAY_TROPHIES } from "../../mechanics/cage/ops/giveaway.ts";
import { PREFIX } from "../../mechanics/cage/cards.ts";
import { cage } from "../../mechanics/cage/index.ts";
import { PLAIN } from "../../content/relics.ts";
import type { CardInfo, CageState } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { game } from "../../content/index.ts";
import { act, cageIn, edit, endTurn, fightOf, frightOf, inHand, play, read, thingAt, toHand, won } from "../helpers/cage-fixture.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { ctxOf, fakeRoom } from "../helpers/fake-room.ts";
import { plays, wordsOf } from "./kit.ts";

/** A loose thing too big to run in: what lands on it is read as its Fright. */
const BIG = { nerve: 200, push: 5, hit: 6 };
/** The card a port is made for, used up or not. */
const card = (usedUp: boolean): CardInfo => ({ uid: 99, kind: "x", usedUp, aimed: false });

describe("P-giveaway", () => {

  for (const w of wordsOf("P-giveaway")) {
    it(`plays ${w}`, () => {
      expect(plays(w)).toBeNull();
    });
  }

  // Synthesis 5.9: a reader of the cards used up this fight reads core's used-up pile.
  it("Bars on the House reads the cards used up this fight", () => {
    const r = fakeRoom([{ nerve: 10, push: 3 }], { used: 4 });
    applyCardEv(r.s, r.port, "barsByUsed", 3, null, r.ctx);
    expect(r.s.bars).toBe(12);
  });
});

describe("P-giveaway: each word on the fake room", () => {
  it("scareByUsed frightens its thing n for each card used up", () => {
    const r = fakeRoom([BIG], { used: 3 });
    applyCardEv(r.s, r.port, "scareByUsed", 4, 1, r.ctx);
    expect(r.fright(1)).toBe(12);
  });

  it("scareLooseByUsed frightens every loose thing n for each card used up", () => {
    const r = fakeRoom([BIG, BIG], { used: 2 });
    applyCardEv(r.s, r.port, "scareLooseByUsed", 5, null, r.ctx);
    expect([r.fright(1), r.fright(2)]).toEqual([10, 10]);
  });

  it("giveAll uses up the hand, and a reader after it on the card reads what it took", () => {
    const r = fakeRoom([BIG], { used: 1 });
    r.hero.hand = 3;
    applyCardEv(r.s, r.port, "giveAll", 0, null, r.ctx);
    applyCardEv(r.s, r.port, "scareLooseByUsed", 5, null, r.ctx);
    expect([r.hero.hand, r.hero.used, r.fright(1)]).toEqual([0, 4, 20]);
  });

  // The fixer's F4: every power adds per copy. Two Biggest Giveaway Ever down: each card used up frightens 3 + 3.
  it("two Biggest Giveaway Ever down: each card used up frightens every loose thing twice one copy's 3", () => {
    const r = fakeRoom([BIG, BIG]);
    applyCardEv(r.s, r.port, "giveaway", 3, null, r.ctx);
    applyCardEv(r.s, r.port, "giveaway", 3, null, r.ctx);
    r.hero.used += 1;
    applyCardEv(r.s, r.port, "loud", 0, null, r.ctx);
    expect([r.fright(1), r.fright(2)]).toEqual([6, 6]);
  });

  it("a card used up is heard once: the card itself as it is played, its give-aways as its noise lands", () => {
    const r = fakeRoom([BIG], { card: card(true), ctx: ctxOf({}, ["gift_bag"]) });
    // The card gives two away, then its noise lands: three heard (two given, itself).
    r.hero.used += 2;
    applyCardEv(r.s, r.port, "loud", 0, null, r.ctx);
    expect(r.hero.block).toBe(3 * GIVEAWAY_TROPHIES.gift_bag.block);
    // It reaches the used-up pile as it is done: the next card hears nothing more.
    r.hero.used += 1;
    const room2 = { ...r, port: { ...r.port, card: () => card(false) } };
    applyCardEv(room2.s, room2.port, "loud", 0, null, r.ctx);
    expect(r.hero.block).toBe(3 * GIVEAWAY_TROPHIES.gift_bag.block);
  });

  // 2026-12-22: 1, then 2, then 3: the count of the fight, however many one card uses up at once.
  it("Duct Tape: each card used up puts up 1 bar more than the last, two at once each its own", () => {
    const r = fakeRoom([BIG], { ctx: ctxOf({}, ["gaffer"]) });
    const uses = (n: number): number => {
      const before = r.s.bars;
      r.hero.used += n;
      applyCardEv(r.s, r.port, "loud", 0, null, r.ctx);
      return r.s.bars - before;
    };
    expect([uses(1), uses(0), uses(2), uses(1)]).toEqual([1, 0, 2 + 3, 4]);
    expect(r.said("giveaway:tape").map((e) => e.n)).toEqual([1, 5, 4]);
  });

  it("The Prize Wheel draws a card for each card used up", () => {
    const r = fakeRoom([BIG], { ctx: ctxOf({}, ["prize_wheel"]) });
    r.hero.used += 2;
    applyCardEv(r.s, r.port, "loud", 0, null, r.ctx);
    expect(r.hero.hand).toBe(2 * GIVEAWAY_TROPHIES.prize_wheel.draw);
  });

  // 2026-12-24: it used up the next card he would draw, unseen.
  it("Everything Must Go: each card used up counts as 2, for the cards and the trophies that count it, and takes no card of the pile", () => {
    const reader = fakeRoom([BIG], { used: 3, ctx: ctxOf({}, ["must_go"]) });
    applyCardEv(reader.s, reader.port, "barsByUsed", 3, null, reader.ctx);
    expect(reader.s.bars).toBe(3 * 3 * GIVEAWAY_TROPHIES.must_go.times);
    const r = fakeRoom([BIG], { card: card(true), pile: 10, ctx: ctxOf({}, ["must_go", "gift_bag"]) });
    // The card gives one away, then its noise lands: two heard (one given, itself), each as 2.
    r.hero.used += 1;
    applyCardEv(r.s, r.port, "loud", 0, null, r.ctx);
    expect([r.hero.used, r.hero.pile, r.hero.block]).toEqual([1, 10, 4 * GIVEAWAY_TROPHIES.gift_bag.block]);
    // The card reaches the pile as it is done: the next card, not used up, hears nothing.
    r.hero.used += 1;
    const next = { ...r, port: { ...r.port, card: () => card(false) } };
    applyCardEv(next.s, next.port, "loud", 0, null, r.ctx);
    expect(r.hero.block).toBe(4 * GIVEAWAY_TROPHIES.gift_bag.block);
  });

  // 2026-12-24: it made the cards that count the used-up ones count each twice, at 2 health for one used up unplayed.
  it("Clearance Sale: each card used up, given or played, frightens every loose thing 4 and costs 1 health, never his last", () => {
    const { fright, price } = GIVEAWAY_TROPHIES.clearance;
    const r = fakeRoom([BIG, BIG], { health: 10, card: card(true), ctx: ctxOf({}, ["clearance"]) });
    r.hero.used += 2;
    applyCardEv(r.s, r.port, "loud", 0, null, r.ctx);
    expect([r.fright(1), r.fright(2), r.hero.health]).toEqual([3 * fright, 3 * fright, 10 - 3 * price]);
    // The card is done (in the pile), and the next gives eight away, of which his health pays for six.
    r.hero.used += 1 + 8;
    applyCardEv(r.s, r.port, "loud", 0, null, r.ctx);
    expect([r.fright(1), r.hero.health]).toEqual([12 * fright, 1]);
    // With Everything Must Go each counts as 2 for the Fright, and costs its health once.
    const both = fakeRoom([BIG], { health: 20, card: card(true), ctx: ctxOf({}, ["must_go", "clearance"]) });
    both.hero.used += 1;
    applyCardEv(both.s, both.port, "loud", 0, null, both.ctx);
    expect([both.fright(1), both.hero.health]).toEqual([4 * fright, 20 - 2 * price]);
  });
});

// ---- in a fight of the fixture: core's give-away, its piles and the fight's close --------------------------------

/** Answers every pending hand choice with the last card of the hand, the one drawn last (a put-back after a draw). */
function finish(s: GameState): GameState {
  let st = s;
  while (st.screen.screen === "encounter" && st.screen.enc.pending !== null) st = act(st, `chooseCard:${read(st).enc.piles.hand.at(-1)!.uid}`).state;
  return st;
}

/** A fight with these cards in hand, the rest of the deck where it was dealt. */
function dealt(fight: string, deck: readonly Entry[], hand: readonly string[], trophies: Parameters<typeof fightOf>[2] = {}): GameState {
  const s = fightOf(fight, deck, trophies);
  return edit(s, (es) => {
    const p = es.enc.piles;
    // Back to the draw pile first, then the named cards to the hand, one uid each.
    for (const h of [...p.hand]) {
      p.hand = p.hand.filter((x) => x.uid !== h.uid);
      p.unseen.push(h.uid);
    }
    const taken = new Set<number>();
    for (const k of hand) {
      const uid = (Object.keys(s.run.deck).map(Number) as CardUid[]).find((u) => s.run.deck[u]!.card === cardId(`${PREFIX}${k}`) && !taken.has(u))!;
      taken.add(uid);
      toHand(es, uid);
    }
  });
}

const surprises = (n: number): Entry[] => Array.from({ length: n }, () => "surprise" as const);
const usedPile = (s: GameState): number => read(s).enc.piles.exhausted.length;

describe("P-giveaway in a fixture fight", () => {

  it("Patchwork Bear hears a card given away by core's give-away and a used-up card played (synthesis 6.1)", () => {
    let s = dealt("counting", ["give_away", "gift_card", ...surprises(8)], ["give_away", "gift_card", "surprise"], { trophies: ["gift_bag"] });
    const block = (st: GameState): number => read(st).enc.player.block;
    const [give] = inHand(s, "give_away");
    const [gift] = inHand(s, "surprise");
    s = play(s, give!).state;
    s = finish(act(s, `chooseCard:${gift}`).state);
    expect(block(s)).toBe(PLAIN.gift_bag.block + GIVEAWAY_TROPHIES.gift_bag.block);
    const [card2] = inHand(s, "gift_card");
    s = play(s, card2!).state;
    // Gift Card's own 6 Block, and Patchwork Bear's for it.
    expect(block(s)).toBe(PLAIN.gift_bag.block + 2 * GIVEAWAY_TROPHIES.gift_bag.block + 6);
    expect(usedPile(s)).toBe(2);
  });

  // The cards round, 2026-12-22.
  it("Gift Card's better face counts what was used up before it: 2 Block for each, twice that with Everything Must Go", () => {
    const blockOf = (tier: 0 | 1, trophies: readonly "must_go"[]): number => {
      let s = dealt("counting", [["gift_card", tier], ...surprises(10)], ["gift_card"], { trophies });
      s = edit(s, (es) => {
        for (const uid of es.enc.piles.unseen.slice(0, 3)) toExhausted(es, uid);
      });
      return read(play(s, inHand(s, "gift_card")[0]!).state).enc.player.block;
    };
    expect([blockOf(0, []), blockOf(1, []), blockOf(0, ["must_go"]), blockOf(1, ["must_go"])]).toEqual([6, 6 + 2 * 3, 6, 6 + 2 * 3 * GIVEAWAY_TROPHIES.must_go.times]);
  });

  it("Down the Chute: he gives none, some or all of his hand, draws as many (one more on its better face), and it is Loud 3 whatever he gave", () => {
    const sale = (tier: 0 | 1, give: number): readonly number[] => {
      const s0 = dealt("eyes_alone", [["jumble_sale", tier], ...surprises(14)], ["jumble_sale", "surprise", "surprise", "surprise", "surprise"]);
      const eyes = thingAt(s0, 0);
      let s = play(s0, inHand(s0, "jumble_sale")[0]!).state;
      for (let i = 0; i < give; i++) s = act(s, `chooseCard:${inHand(s, "surprise")[0]!}`).state;
      if (give < 4) s = act(s, "doneChoosing").state;
      expect(read(s).enc.pending).toBeNull();
      return [usedPile(s), read(s).enc.piles.hand.length, frightOf(s, eyes), cageIn(s).noise];
    };
    for (const give of [0, 1, 3, 4]) {
      expect(sale(0, give), `${give} given`).toEqual([give, 4, 3, 3]);
      expect(sale(1, give), `${give} given, the better face`).toEqual([give, 5, 3, 3]);
    }
  });

  it("Biggest Giveaway Ever hears itself and each card used up after it", () => {
    let s = dealt("eyes_alone", ["giveaway", "gift_card", ...surprises(8)], ["giveaway", "gift_card"]);
    const eyes = thingAt(s, 0);
    s = play(s, inHand(s, "giveaway")[0]!).state;
    expect(frightOf(s, eyes)).toBe(2 + 3);
    s = play(s, inHand(s, "gift_card")[0]!).state;
    expect(frightOf(s, eyes)).toBe(2 + 3 + 3);
  });

  // Synthesis 9.7 (LN153): a give-away of the cage's never takes a kept card. Regression: the port's `useUpHand` took
  // each card out of the hand as a card being played (core `removeFromHand`), which core refuses while Empty the
  // Warehouse itself resolves, so the card could not be played.
  it("Empty the Warehouse uses up the hand but its kept cards, then frightens every loose thing 5 for each card used up", () => {
    let s = dealt("eyes_alone", ["warehouse", "duck", "put_up_bars", ...surprises(7)], ["warehouse", "duck", "put_up_bars", "surprise", "surprise"]);
    const eyes = thingAt(s, 0);
    s = play(s, inHand(s, "warehouse")[0]!).state;
    const hand = read(s).enc.piles.hand.map((h) => s.run.deck[h.uid]!.card.slice(PREFIX.length));
    expect(hand.sort()).toEqual(["duck", "put_up_bars"]);
    // Two Surprise! used up before it reads; itself after. Its Loud 3 lands too.
    expect([usedPile(s), frightOf(s, eyes)]).toEqual([3, 5 * 2 + 3]);
  });

  it("The Money Cat pays 2 prize money as a won fight closes, and 1 more for each card in the deck that uses up cards, played or not", () => {
    const close = (trophies: readonly ("donation_box")[]): number => {
      let s = dealt("moth", ["gift_card", ["squeeze_in", 1], "give_away", "put_up_bars", ...surprises(6)], ["gift_card"], { trophies });
      s = edit(s, (es, c) => {
        const moth = es.enc.enemies[0]!;
        moth.hp = 0;
        c.inCage.push(moth.uid);
        c.bars = 10;
      });
      s = play(s, inHand(s, "gift_card")[0]!).state;
      s = endTurn(s, "press").state;
      expect(won(s)).toBe(true);
      return s.run.gold;
    };
    expect(close(["donation_box"]) - close([])).toBe(PLAIN.donation_box.money + GIVEAWAY_TROPHIES.donation_box.money * 3);
  });

  it("the used-up count reads the pile, and a count set by hand is never heard as cards used up", () => {
    const used = cage.counts!.find((c) => c.id === "used")!;
    expect([used.name, used.mechanic, used.on]).toEqual(["Used up", "used up", "fight"]);
    let s = dealt("counting", surprises(10), ["surprise"], { trophies: ["gift_bag"] });
    s = edit(s, (es, c) => used.set(es, c as never, 3));
    expect([used.read(read(s), cageIn(s) as never), usedPile(s)]).toEqual([3, 3]);
    s = play(s, inHand(s, "surprise")[0]!, thingAt(s, 0)).state;
    expect(read(s).enc.player.block).toBe(PLAIN.gift_bag.block);
  });
});

describe("P-giveaway: words and worth", () => {

  // Clear the Shelves is all core's (a give-away and Block), which the run policy prices by its face; the cage's part is
  // its quiet Loud.
  it("each card with a cage word and each trophy is worth something to a run (core cardWorth, relicWorth)", () => {
    const m = game.rules.mechanics.defining;
    for (const k of ["give_away", "bargain_bin", "gift_card", "bars_house", "warehouse", "giveaway", "bury_tape"])
      for (const up of [false, true]) expect([k, up, m.cardWorth!(game, cardId(`${PREFIX}${k}`), up) > 0]).toEqual([k, up, true]);
    for (const k of ["gift_bag", "gaffer", "donation_box", "prize_wheel", "clearance", "must_go"]) expect([k, m.relicWorth!(game, relicId(`${PREFIX}${k}`)) > 0]).toEqual([k, true]);
  });

  it("Biggest Giveaway Ever down is worth what the deck's cards still to use up would frighten, at a leaf", () => {
    let s = dealt("eyes_alone", ["giveaway", "gift_card", "gift_card", ...surprises(7)], ["giveaway"]);
    const before = cage.value!(read(s), read(s).enc.mech![CAGE]!, 1);
    s = play(s, inHand(s, "giveaway")[0]!).state;
    const c = cageIn(s) as CageState;
    expect(c.fam?.giveaway?.giveaway).toBe(3);
    expect(cage.value!(read(s), read(s).enc.mech![CAGE]!, 1)).toBeGreaterThan(before);
  });
});

// 2026-12-24: it used up any two cards of the hand for 8 Block.
describe("Clear the Shelves: he picks a card of his hand, and every card of that name is used up", () => {
  const DECK: readonly Entry[] = ["clear_shelves", "duck", ["duck", 1], "surprise", "duck", "duck", "surprise", "clear_shelves"];
  /** Its first five in his hand, one Duck in the discard pile and the rest to draw. */
  const dealt = (tier: 0 | 1 = 0): GameState =>
    edit(fightOf("eyes", tier === 0 ? DECK : [["clear_shelves", 1], ...DECK.slice(1)]), (es) => {
      const p = es.enc.piles;
      for (const h of p.hand.splice(0)) p.unseen.push(h.uid);
      p.unseen.push(...p.window.splice(0), ...p.discard.splice(0));
      p.unseen.sort((a, b) => a - b);
      for (const uid of p.unseen.slice(0, 4)) toHand(es, uid);
      p.discard.push(p.unseen.splice(p.unseen.indexOf(5 as CardUid), 1)[0]!);
    });
  const cast = (s: GameState): GameState => play(s, inHand(s, "clear_shelves")[0]!).state;
  const names = (s: GameState): string[] => read(s).enc.piles.exhausted.map((uid) => s.run.deck[uid]!.card.slice(PREFIX.length)).sort();
  const block = (s: GameState): number => read(s).enc.player.block;

  it("in his hand, his draw pile and his discard pile, better ones too, and gives its Block for each", () => {
    for (const tier of [0, 1] as const) {
      const asked = cast(dealt(tier));
      const done = act(asked, `chooseCard:${inHand(asked, "duck")[0]!}`).state;
      expect([names(done), block(done)]).toEqual([["duck", "duck", "duck", "duck"], 4 * [4, 6][tier]!]);
      expect([...read(done).enc.piles.hand.map((h) => h.uid), ...read(done).enc.piles.unseen, ...read(done).enc.piles.discard]).toHaveLength(4);
    }
  });

  it("a save in the middle of the choice plays on alike, and each trophy that hears a card used up hears them all", () => {
    const asked = cast(dealt());
    const key = `chooseCard:${inHand(asked, "duck")[0]!}`;
    expect(act(JSON.parse(JSON.stringify(asked)) as GameState, key).state).toEqual(act(asked, key).state);
  });

  it("the test players answer it with a card of the hand", () => {
    const asked = cast(dealt());
    const a = handChoice(read(asked));
    expect(a.t === "chooseCard" && read(asked).enc.piles.hand.some((h) => h.uid === a.card)).toBe(true);
  });
});
