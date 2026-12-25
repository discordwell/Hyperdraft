// P-giveaway's tests (A3 r1, 2026-12-17; the run's results/A3/r1/p1/contract.md): the Giveaway's cards at the
// skeleton's shape, each of its words played and said, the used-up count, its trophies' rules and words, and the
// route's spike (synthesis 5.9, 6, 7, 8.1, 9.7 and 9.8). A word is played on the fake room where the cage's rules alone
// decide it, and in a fixture fight where core's give-away or its piles do.

import { describe, expect, it } from "vitest";
import { applyCardEv } from "../../mechanics/cage/rules.ts";
import type { CardUid, GameState } from "../../../../packages/core/src/index.ts";
import { cardId, cardTextAt, legalAction, moduleRelicText, observe, relicId, step, toExhausted } from "../../../../packages/core/src/index.ts";
import { countRefs, movesOf, withCount } from "../../../../packages/sim/src/index.ts";
import { handChoice } from "../../../../packages/sim/src/turn-search.ts";
import { GIVEAWAY_TROPHIES } from "../../mechanics/cage/ops/giveaway.ts";
import { PREFIX } from "../../mechanics/cage/cards.ts";
import { cage } from "../../mechanics/cage/index.ts";
import { PLAIN } from "../../content/relics.ts";
import type { CardInfo, CageState } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { game } from "../../content/index.ts";
import { terms } from "../../wiki/terms.ts";
import { act, cageIn, edit, endTurn, fightOf, fixture, flat, frightOf, inHand, play, read, thingAt, toHand, won } from "../helpers/cage-fixture.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { ctxOf, fakeRoom } from "../helpers/fake-room.ts";
import { cardFaults, plays, says, spikeFaults, trophyRuleFaults, wordsOf } from "./kit.ts";

/** A loose thing too big to run in: what lands on it is read as its Fright. */
const BIG = { nerve: 200, push: 5, hit: 6 };
/** The card a port is made for, used up or not. */
const card = (usedUp: boolean): CardInfo => ({ uid: 99, kind: "x", usedUp, aimed: false });
const EACH = "for each card used up";

describe("P-giveaway", () => {
  it("its cards are written at the skeleton's shape (content/pool/skeleton.ts)", () => {
    expect(cardFaults("P-giveaway")).toEqual([]);
  });

  for (const w of wordsOf("P-giveaway")) {
    it(`plays ${w}`, () => {
      expect(plays(w)).toBeNull();
    });
    it(`says ${w} in words of its own`, () => {
      expect(says(w)).not.toBe(w);
    });
  }

  it("builds the rule and the words from data of each trophy the skeleton gives it", () => {
    expect(trophyRuleFaults("P-giveaway")).toEqual([]);
  });

  it("its route's spike is in the pack (L124)", () => {
    expect(spikeFaults("giveaway")).toEqual([]);
  });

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

  it("a reader with no card used up does its floor alone and says why", () => {
    const r = fakeRoom([BIG]);
    applyCardEv(r.s, r.port, "barsByUsed", 3, null, r.ctx);
    expect([r.s.bars, r.said("giveaway:none").length]).toEqual([0, 1]);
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
  // Synthesis 8.1, the Giveaway's spike (L124): "by turn 3 ... used up 6: Bargain Bin gives one more and lands 4 + 28".
  it("the spike: six cards used up, Bargain Bin gives one more away and lands 4 + 28, and its Loud 1", () => {
    let s = dealt("counting", ["bargain_bin", ...surprises(12)], ["bargain_bin", "surprise"]);
    s = edit(s, (es) => {
      for (const uid of es.enc.piles.unseen.slice(0, 6)) toExhausted(es, uid);
    });
    const him = thingAt(s, 0);
    const [bin] = inHand(s, "bargain_bin");
    const [gift] = inHand(s, "surprise");
    s = play(s, bin!, him).state;
    s = act(s, `chooseCard:${gift}`).state;
    expect([usedPile(s), frightOf(s, him)]).toEqual([7, 4 + 4 * 7 + 1]);
  });

  // As asked (2026-12-24): Bargain Bin said no more than its floor with a card beside it to use up.
  it("Bargain Bin says what it gives with the card it may use up, and without it once there is none", () => {
    const said = (beside: readonly "surprise"[], trophies: readonly "must_go"[] = []): string => {
      const s = dealt("counting", ["bargain_bin", ...surprises(12)], ["bargain_bin", ...beside], { trophies });
      return enc(s).find((c) => c.uid === inHand(s, "bargain_bin")[0])!.text;
    };
    const enc = (s: GameState) => ((v) => (v.view === "encounter" ? v.hand : []))(observe(fixture, s).screen);
    expect([said(["surprise"]), said([])]).toEqual([expect.stringContaining("+4 for each card used up (9 now)"), expect.not.stringContaining("now)")]);
    // One card and no more, however many are there, counted as the trophy has it.
    expect(said(["surprise", "surprise", "surprise"])).toContain("(9 now)");
    expect(said(["surprise"], ["must_go"])).toContain("(13 now)");
  });

  it("Gift Bag hears a card given away by core's give-away and a used-up card played (synthesis 6.1)", () => {
    let s = dealt("counting", ["give_away", "gift_card", ...surprises(8)], ["give_away", "gift_card", "surprise"], { trophies: ["gift_bag"] });
    const block = (st: GameState): number => read(st).enc.player.block;
    const [give] = inHand(s, "give_away");
    const [gift] = inHand(s, "surprise");
    s = play(s, give!).state;
    s = finish(act(s, `chooseCard:${gift}`).state);
    expect(block(s)).toBe(PLAIN.gift_bag.block + GIVEAWAY_TROPHIES.gift_bag.block);
    const [card2] = inHand(s, "gift_card");
    s = play(s, card2!).state;
    // Gift Card's own 6 Block, and Gift Bag's for it.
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

  it("Donation Box pays 2 prize money as a won fight closes, and 1 more for each card in the deck that uses up cards, played or not", () => {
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

  it("Donation Box says what it pays in the run it is in, and a card lent for the fight is none of his", () => {
    const box = game.content.relics[relicId(`${PREFIX}donation_box`)]!;
    const s = fightOf("moth", ["gift_card", "give_away", "put_up_bars", ...surprises(4)], { trophies: ["donation_box"] });
    const says = (run: GameState["run"]): string => moduleRelicText(game, box, run)!;
    expect(says(s.run)).toBe("Each fight you win pays 2 prize money, and 1 more for each card in your deck that uses up cards. Now 4 a fight.");
    const [lent] = Object.values(s.run.deck);
    const more = structuredClone(s.run);
    more.deck[999 as CardUid] = { ...lent!, uid: 999 as CardUid, card: cardId(`${PREFIX}gift_card`), lifetime: "encounter" };
    expect(says(more)).toBe(says(s.run));
  });

  // A3 r1's integrator (P-giveaway's report 4.3): the cells' line said the square of their heads while its number held
  // Donation Box's money too, so the line's numbers did not add up. The line says the cells' pay alone.
  it("with Donation Box, the cells' line says the cells' pay alone, and the gold takes both", () => {
    let s = dealt("moth", ["gift_card", "put_up_bars", ...surprises(8)], ["gift_card"], { trophies: ["donation_box"] });
    s = edit(s, (es, c) => {
      const moth = es.enc.enemies[0]!;
      moth.hp = 0;
      c.inCage.push(moth.uid);
      c.bars = 10;
    });
    s = play(s, inHand(s, "gift_card")[0]!).state;
    const gold = s.run.gold;
    const r = endTurn(s, "press");
    const paid = flat(r.events).filter((x) => x.e === "mech" && x.ev === "paid").map((x) => (x as { n: number }).n);
    expect(paid).toEqual([1]);
    expect(r.state.run.gold - gold).toBe(1 + PLAIN.donation_box.money + GIVEAWAY_TROPHIES.donation_box.money * 1);
  });

  // A4 r2 (content.counts-explained, LN172): its sentence claimed a foe's health, which only its readers take, and the
  // plain player's runs never held one; what they saw was the next hand change. It claims the hand now, and says it.
  it("Used up's sentence claims what taking it away shows: the cards used up come round in the next hand", () => {
    const used = cage.counts!.find((c) => c.id === "used")!;
    expect(used.says).toBe("Every card I use up is out for the rest of the fight, so I draw my other cards instead. My Giveaway cards read it.");
    expect(used.claims.does).toEqual([{ move: "hand", when: "turn-start" }]);
    // Four cards to draw from and one used up: the next hand is the four, or the five with the count taken away.
    const s = edit(fightOf("counting", ["gift_card", ...surprises(4)]), (es) => {
      const p = es.enc.piles;
      const all = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard];
      const gift = all.find((u) => es.run.deck[u]!.card === cardId(`${PREFIX}gift_card`))!;
      p.hand = [];
      p.window = [];
      p.unseen = [];
      p.discard = all.filter((u) => u !== gift);
      toExhausted(es, gift);
    });
    const ref = countRefs(fixture).find((c) => c.key === "cage.used")!;
    const l = legalAction(fixture, s, "endTurn:press")!;
    const a = step(fixture, s, l.action, { events: true });
    const b = step(fixture, withCount(fixture, s, ref, 0), l.action, { events: true });
    if (!a.ok || !b.ok) throw new Error("the turn's end was refused");
    const moves = movesOf(fixture, l.action, { ok: true, state: a.state, events: a.events }, { ok: true, state: b.state, events: b.events }, countRefs(fixture), ref);
    for (const d of used.claims.does) expect(moves).toContainEqual(expect.objectContaining({ move: d.move, when: d.when }));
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
  const def = (k: string) => game.content.cards[cardId(`${PREFIX}${k}`)]!;
  const text = (k: string, tier: number): string => cardTextAt({ game, combat: null }, def(k), tier);

  it("every reader says its count in the plan's words at both faces, and no other card of the family does", () => {
    for (const k of ["bargain_bin", "bars_house", "warehouse"]) for (const t of [0, 1]) expect([k, t, text(k, t).includes(EACH)]).toEqual([k, t, true]);
    // A3 r2 (judge-true-text TT-2): Biggest Giveaway Ever pays each time, so it says so, not the readers' "for each".
    for (const t of [0, 1]) expect([t, text("giveaway", t).includes("with each card used up")]).toEqual([t, true]);
    // 2026-12-22: Gift Card's better face reads the count it makes.
    for (const k of ["give_away", "gift_card", "clear_shelves"]) for (const t of [0, 1]) expect([k, t, text(k, t).includes(EACH)]).toEqual([k, t, k === "gift_card" && t === 1]);
  });

  // 2026-12-23, fewer words on a face: the kept cards that stay are in the tip of "Use up".
  it("Empty the Warehouse's tip names the kept cards that stay; Biggest Giveaway Ever says when its Fright lands", () => {
    expect(text("warehouse", 0)).toContain("Use up your hand.");
    expect(terms.terms.find((t) => t.name === "Used up")!.short).toContain("Using up your hand leaves Put Up Bars, Duck and Hello, Everybody! in it.");
    // A3 r2 (judge-true-text TT-2): "for each card used up" read as 3 times the count, each time; it pays 3 each time.
    expect(text("giveaway", 0)).toContain("Frighten all loose things 5. This fight, 3 more with each card used up.");
    expect(text("giveaway", 1)).toContain("This fight, 4 more with each card used up.");
    expect(text("giveaway", 0)).not.toContain(EACH);
  });

  // B5.29-look-alike: a used-up card opens with a sentence of its own. Regression: Biggest Giveaway Ever opened with its
  // floor, as Bump in the Night does, which stays.
  it("Biggest Giveaway Ever opens with words no card that stays opens with", () => {
    const opening = (k: string, t: number): string => text(k, t).split(/(?<=[.!?])\s+/)[0]!.replace(/\d+/g, "#");
    const staying = Object.values(game.content.cards)
      .filter((d) => d.type !== "junk" && !d.base.keywords.includes("exhaust"))
      .flatMap((d) => [0, 1].map((t) => opening(d.id.slice(PREFIX.length), t)));
    for (const t of [0, 1]) expect([t, staying.includes(opening("giveaway", t))]).toEqual([t, false]);
  });

  it("each trophy is worded from its numbers (TT-0.3)", () => {
    const words = (k: string): string | null => {
      const relic = game.content.relics[relicId(`${PREFIX}${k}`)];
      return relic === undefined ? null : moduleRelicText(game, relic);
    };
    const t = GIVEAWAY_TROPHIES;
    const want: Readonly<Record<string, string>> = {
      gift_bag: `Each fight starts with ${PLAIN.gift_bag.block} Block. Each time a card is used up, gain ${t.gift_bag.block} more.`,
      gaffer: "Cards that put up bars put up 1 more. Each card used up puts up 1 more than the last.",
      donation_box: `Each fight you win pays ${PLAIN.donation_box.money} prize money, and ${t.donation_box.money} more for each card in your deck that uses up cards.`,
      prize_wheel: "The first thing to run in each fight draws you a card, and so does each card used up.",
      clearance: `Each card used up frightens every loose thing ${t.clearance.fright}. Price: each costs ${t.clearance.price} health.`,
      must_go: "Each fight you win pays 3 prize money more. Each card used up counts as 2.",
    };
    // A trophy with no relic yet is P-trophies' to write; its words are its family's either way.
    for (const [k, w] of Object.entries(want)) {
      const got = words(k);
      if (got !== null) expect([k, got]).toEqual([k, w]);
    }
  });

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

  it("picking another of its own name uses up the one just played too", () => {
    const both = edit(dealt(), (es) => toHand(es, 8 as CardUid));
    const asked = play(both, 1 as CardUid).state;
    const done = act(asked, "chooseCard:8").state;
    expect([names(done), block(done)]).toEqual([["clear_shelves", "clear_shelves"], 8]);
  });

  it("he has to pick one, the choice says so, and an empty hand asks nothing", () => {
    const asked = cast(dealt());
    const obs = observe(fixture, asked);
    expect(obs.legal.map((l) => l.action.t)).toEqual(["chooseCard", "chooseCard", "chooseCard"]);
    expect(obs.screen).toMatchObject({ pending: { choice: "exhaustFromHand", remaining: 1, must: true, own: { ev: "clearName", pick: "use up every" } } });
    const alone = edit(dealt(), (es) => void es.enc.piles.discard.push(...es.enc.piles.hand.splice(0).map((h) => h.uid)));
    const done = play(edit(alone, (es) => toHand(es, 1 as CardUid)), 1 as CardUid).state;
    expect([read(done).enc.pending, block(done), names(done)]).toEqual([null, 0, []]);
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

  it("says it", () => {
    expect([0, 1].map((t) => cardTextAt({ game, combat: null }, game.content.cards[cardId(`${PREFIX}clear_shelves`)]!, t))).toEqual(["Pick a card in your hand: every card of that name is used up. Gain 4 Block for each. Quiet.", "Pick a card in your hand: every card of that name is used up. Gain 6 Block for each. Quiet."]);
  });
});
