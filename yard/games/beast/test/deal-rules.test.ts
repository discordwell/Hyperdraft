// What each deal does in a fight and between two (mechanics/cage/deals.ts, deals/): played through the engine on the
// pack a run under the deal plays.

import { describe, expect, it } from "vitest";
import type { CardFace, CardUid, EnemyUid, Game, GameState, Op } from "../../../packages/core/src/index.ts";
import { createLog, deckCards, gameForRun, legalActions, newRun, relicPool, rewardCards, rulesOf, seed, startEncounter } from "../../../packages/core/src/index.ts";
import { ONE_HAND, pieceCaseId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KIND_KEYS, STARTER, kindId } from "../mechanics/cage/cards.ts";
import { cageCheck } from "../mechanics/cage/data.ts";
import { drawsNothing } from "../mechanics/cage/deals.ts";
import { blockOf } from "../mechanics/cage/index.ts";
import { oneHandOf } from "../mechanics/cage/one-hand.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import { cageCardText } from "../mechanics/cage/words.ts";
import { asItWas } from "./helpers/as-it-was.ts";
import { act, cageEvents, cageIn, deckOf, edit, endTurn, handKinds, inHand, play, putIn, read, toHand, won } from "./helpers/cage-fixture.ts";

const DEALT = ["enormous-trousers", "same-again-porridge", "back-to-front-earmuffs", "one-more-crisp", "a-cell-for-two", "shush-storage"] as const;
type Deal = (typeof DEALT)[number];

/** A run under a deal, `more` in its deck, and the game it plays. */
function runOf(deal: Deal, more: readonly KindKey[] = []): { readonly dealt: Game; readonly state: GameState } {
  const state = newRun(game, { seed: seed(1), difficulty: "hard", tuning: `deal-${deal}` });
  let next = Math.max(...Object.keys(state.run.deck).map(Number));
  for (const k of more) state.run.deck[(next += 1) as CardUid] = { ...Object.values(state.run.deck)[0]!, uid: next as CardUid, card: kindId(k), tier: 0 };
  state.run.nextCardUid = next + 1;
  return { dealt: asItWas(gameForRun(game, state.run), ["moths"]), state };
}

/** The run's next fight, in Act 1's room of this key. */
function fightIn(dealt: Game, from: GameState, room: string): GameState {
  const state = structuredClone(from);
  startEncounter({ game: dealt, state, log: createLog(false) }, { caseId: pieceCaseId({ key: room }), soured: false, street: null });
  return state;
}

/** Plays the first card of a kind he holds, on the `at`-th thing still on the board where the card is aimed. */
function playOne(dealt: Game, s: GameState, k: KindKey, at: number | null = null): ReturnType<typeof play> {
  const e = at === null ? null : (read(s, dealt).enc.enemies[at]!.uid as EnemyUid);
  return play(s, inHand(s, k, dealt)[0]!, e, dealt);
}

/** Plays several in order and hands back the state after. */
const playAll = (dealt: Game, s: GameState, cards: readonly (readonly [KindKey, number?])[]): GameState => cards.reduce((at, [k, on]) => playOne(dealt, at, k, on ?? null).state, s);

const words = (dealt: Game, k: KindKey, tier = 0): string => cageCardText(dealt, dealt.content.cards[kindId(k)]!, tier)!;

describe.each(DEALT)("%s", (deal) => {
  it("plays a pack its own check passes, with words on every card", () => {
    const { dealt } = runOf(deal);
    expect(cageCheck(dealt)).toEqual([]);
    for (const k of KIND_KEYS) for (const tier of [0, 1]) expect(words(dealt, k, tier).length, k).toBeGreaterThan(0);
  });
});

// Regression (the coordinator's read of the deals, 2026-12-22): Encore+ under Earmuffs, and Trending+ and Down the Chute+
// under Trousers, did what their plain faces do. A card the deal leaves out is offered nowhere, so it is not counted.
it.each(DEALT)("every card %s offers is better upgraded", (deal) => {
  const { dealt } = runOf(deal);
  // A draw finds nothing under two of the deals (deals.ts `drawsNothing`), and a count of 0 does nothing.
  const dead = (op: Op, draws: boolean): boolean => (!draws && (op.op === "draw" || (op.op === "mech" && op.ev.startsWith("draw")))) || (op.op === "mech" && op.n === 0);
  const same = (g: Game, draws: boolean): string[] => {
    const does = (f: CardFace): string => JSON.stringify({ ...f, effect: f.effect.filter((op) => !dead(op, draws)) });
    return Object.values(g.content.cards).flatMap((d) => (d.type === "junk" || dealt.content.notOffered?.includes(d.id) || does(d.base) !== does(d.upgraded) ? [] : [d.name]));
  };
  // Some differ in more than what their faces do, as in a run with no deal.
  const plain = same(game, true);
  expect(same(dealt, !drawsNothing(dealt)).filter((name) => !plain.includes(name))).toEqual([]);
});

describe("Enormous Trousers", () => {
  const deal = "enormous-trousers";

  it("the whole deck is the first hand, copies side by side, and six cards may be played", () => {
    const { dealt, state } = runOf(deal);
    const s = fightIn(dealt, state, "moths");
    expect(handKinds(s, dealt).filter((k) => STARTER.includes(k as KindKey))).toEqual(STARTER);
    expect(inHand(s, "surprise", dealt)).toHaveLength(4);
    // Three moths at 8 nerve on Hard, one Surprise! each, and two Put Up Bars cover their push of 12: won before anything moves.
    const six = playAll(dealt, s, [["surprise", 0], ["surprise", 1], ["surprise", 2], ["put_up_bars"], ["put_up_bars"], ["duck"]]);
    expect(() => playOne(dealt, six, "duck")).toThrow(/not legal/);
    expect(won(endTurn(six, "press", dealt).state)).toBe(true);
  });

  // Regression (the paper on staying in a won fight, 2026-12-24): what he had played stayed played in the next fight, so a
  // fight already won was best held open until his hand was played out. A run saved then has such a list still.
  it("every fight starts with the whole deck, in a run saved with cards still played too", () => {
    const { dealt, state } = runOf(deal);
    const first = playAll(dealt, fightIn(dealt, state, "moths"), [["surprise", 0], ["surprise", 1], ["surprise", 2], ["put_up_bars"], ["put_up_bars"]]);
    const between = endTurn(first, "press", dealt).state;
    expect(won(between)).toBe(true);
    const saved = structuredClone(between);
    Object.assign(saved.run.mech!["cage"] as object, { away: deckCards(saved.run).slice(0, 5).map((c) => c.uid) });
    for (const run of [between, saved]) {
      const second = fightIn(dealt, run, "guards");
      expect(handKinds(second, dealt).filter((k) => STARTER.includes(k as KindKey))).toEqual(STARTER);
      expect(read(second, dealt).enc.piles.discard).toEqual([]);
    }
  });

  it("what is played comes back when nothing held can be played", () => {
    const { dealt, state } = runOf(deal);
    // One thing, and more nerve than his four Surprise! take.
    const opened = fightIn(dealt, state, "padded");
    // Six of the ten, so nothing comes back.
    const six = playAll(dealt, opened, [["put_up_bars"], ["put_up_bars"], ["put_up_bars"], ["duck"], ["duck"], ["surprise", 0]]);
    const kept = endTurn(six, "press", dealt).state;
    expect(handKinds(kept, dealt).filter((k) => STARTER.includes(k as KindKey))).toEqual(["surprise", "surprise", "surprise", "hello"]);
    // The last of them: the next turn starts with the whole deck.
    const last = endTurn(playAll(dealt, kept, [["surprise", 0], ["surprise", 0], ["surprise", 0], ["hello"]]), "press", dealt);
    expect(cageEvents(last.events)).toContain("back:10");
    expect(handKinds(last.state, dealt).filter((k) => STARTER.includes(k as KindKey))).toEqual(STARTER);
  });

  it("a deck of nine never gets a card back before the rest is gone", () => {
    const { dealt, state } = runOf(deal);
    for (const c of deckCards(state.run)) if (c.card === kindId("hello") || !STARTER.map(kindId).includes(c.card)) delete state.run.deck[c.uid];
    const s = playAll(dealt, fightIn(dealt, state, "guards"), [["put_up_bars"], ["put_up_bars"], ["put_up_bars"], ["duck"], ["duck"]]);
    expect(handKinds(endTurn(s, "press", dealt).state, dealt)).toEqual(["surprise", "surprise", "surprise", "surprise"]);
  });

  it("a card draws nothing and says nothing of drawing", () => {
    const { dealt, state } = runOf(deal, ["musical_chairs"]);
    const s = playAll(dealt, fightIn(dealt, state, "moths"), [["duck"]]);
    const after = playOne(dealt, s, "musical_chairs").state;
    expect(read(after, dealt).enc.piles.discard).toHaveLength(2);
    expect(words(dealt, "musical_chairs")).not.toMatch(/draw/i);
  });
});

describe("Same Again Porridge", () => {
  const deal = "same-again-porridge";

  it("the four starters do twice as much and are no louder, and Duck leaves a quarter", () => {
    const { dealt } = runOf(deal);
    expect(words(dealt, "surprise")).toBe("Frighten a thing 11. Loud 1.");
    expect(words(dealt, "put_up_bars", 1)).toBe("Put up 12 bars, +6 for each calm thing in the cage. Quiet.");
    expect(words(dealt, "hello", 1)).toBe("Frighten every loose thing 6, +2 for each loose thing. Loud 2.");
    expect(words(dealt, "duck")).toContain("¼ of what it was");
    expect(rulesOf(dealt, dealt.rules.mechanics.defining).find((r) => r.id === "cage.panic")!.text).toContain("Duck leaves each thing ¼ of its extra push");
  });

  it("a found card says it is gone for good, is gone once played, and the next starter is made better", () => {
    const { dealt, state } = runOf(deal, ["jump_scare"]);
    expect(words(dealt, "jump_scare")).toContain("Gone for good. Loud 3.");
    const found = deckOf(state, "jump_scare")[0]!;
    const s = edit(fightIn(dealt, state, "guards"), (es) => {
      toHand(es, found);
      for (const k of ["put_up_bars", "duck"] as const) toHand(es, deckOf(state, k)[0]!);
    }, dealt);
    const gone = play(s, found, read(s, dealt).enc.enemies[0]!.uid, dealt);
    expect(cageEvents(gone.events)).toContain("gone:1");
    const bars = deckOf(state, "put_up_bars")[0]!;
    const better = play(gone.state, bars, null, dealt).state;
    // It is played as it was, and is better from then on; the one after it is not.
    expect(cageIn(better, dealt).bars).toBe(12);
    expect(better.run.deck[bars]!.tier).toBe(1);
    const next = play(better, deckOf(state, "duck")[0]!, null, dealt).state;
    expect(next.run.deck[deckOf(state, "duck")[0]!]!.tier).toBe(0);
  });

  it("a found card that wins the fight is out of the deck, and the next fight's first starter is made better", () => {
    const { dealt, state } = runOf(deal, ["hundred_days"]);
    const found = deckOf(state, "hundred_days")[0]!;
    const s = edit(fightIn(dealt, state, "padded"), (es, c) => {
      toHand(es, found);
      putIn(es, c, es.enc.enemies[0]!.uid);
    }, dealt);
    const after = play(s, found, null, dealt).state;
    expect(won(after)).toBe(true);
    expect(deckOf(after, "hundred_days")).toEqual([]);
    const next = fightIn(dealt, after, "moths");
    const first = read(next, dealt).enc.piles.hand.map((h) => h.uid).find((u) => next.run.deck[u]!.card === kindId("put_up_bars") || next.run.deck[u]!.card === kindId("duck"))!;
    expect(play(next, first, null, dealt).state.run.deck[first]!.tier).toBe(1);
  });
});

describe("Back-to-Front Earmuffs", () => {
  const { dealt, state } = runOf("back-to-front-earmuffs");

  it("every quiet card is Loud 3 and every loud card is quiet, at both tiers", () => {
    for (const k of KIND_KEYS) {
      for (const tier of [0, 1]) {
        const plain = cageCardText(game, game.content.cards[kindId(k)]!, tier)!;
        expect(words(dealt, k, tier), k).toMatch(/ Quiet\.$| Loud \d+( so far)?\.$|^Loud \d+\.$|^Quiet\.$/);
        expect(words(dealt, k, tier).endsWith("Loud 3."), k).toBe(plain.endsWith("Quiet."));
      }
    }
  });

  // Encore's better face is as loud as a count of its own makes it (2026-12-22): a loud card. Down the Chute is Loud 3.
  it("a card made loud by its own count is quiet, and makes no noise when it is played", () => {
    expect(words(dealt, "encore", 1)).toBe("Draw a card. Quiet.");
    for (const tier of [0, 1]) expect(words(dealt, "jumble_sale", tier)).toMatch(/ draw as many(, \+1)?\. Quiet\.$/);
    const own = runOf("back-to-front-earmuffs", ["encore"]);
    const encore = deckOf(own.state, "encore")[0]!;
    own.state.run.deck[encore] = { ...own.state.run.deck[encore]!, tier: 1 };
    const s = edit(fightIn(own.dealt, own.state, "guards"), (es) => {
      for (const uid of [encore, deckOf(own.state, "put_up_bars")[0]!]) toHand(es, uid);
    }, own.dealt);
    const nerve = (at: GameState): number[] => read(at, own.dealt).enc.enemies.map((e) => e.hp);
    // Put Up Bars is Loud 3 under the deal, so there is a loud card for Encore to be as loud as.
    const after = playOne(own.dealt, s, "put_up_bars").state;
    expect(nerve(after)).toEqual(nerve(s).map((n) => n - 3));
    expect(nerve(playOne(own.dealt, after, "encore").state)).toEqual(nerve(after));
  });

  it("the first hand of a fight still holds a Block card", () => {
    for (const room of ["moths", "guards", "drain"]) expect(handKinds(fightIn(dealt, state, room), dealt)).toContain("duck");
  });
});

describe("One More Crisp", () => {
  const deal = "one-more-crisp";
  /** A fight with these the next cards up, in this order; the rest of the deck is in the discard pile. "buffering" is Hard's junk. */
  function laid(room: string, next: readonly (KindKey | "buffering")[], more: readonly KindKey[] = []): { readonly dealt: Game; readonly s: GameState } {
    const { dealt, state } = runOf(deal, more);
    const s = edit(fightIn(dealt, state, room), (es) => {
      const { piles } = es.enc;
      const all = [...piles.hand.map((h) => h.uid), ...piles.unseen];
      const take = (k: string): CardUid => all.splice(all.findIndex((u) => es.run.deck[u]!.card === (k === "buffering" ? dealt.content.hardJunk : kindId(k as KindKey))), 1)[0]!;
      const [first, ...rest] = next.map(take);
      piles.hand = [];
      piles.unseen = rest;
      piles.discard = all;
      toHand(es, first!);
    }, dealt);
    return { dealt, s };
  }
  const nextOf = (s: GameState, dealt: Game): unknown => (dealt.rules.mechanics.defining.observe!(read(s, dealt), cageIn(s, dealt) as never) as { readonly next?: unknown }).next;

  it("one card is held, and the next comes up as it is played", () => {
    const { dealt, s } = laid("guards", ["put_up_bars", "duck", "surprise", "buffering"]);
    expect(handKinds(s, dealt)).toEqual(["put_up_bars"]);
    // Buffering is not one of the first cards of a turn, so it is not one of the next.
    expect(nextOf(s, dealt)).toEqual({ of: 4, stops: 0, safe: 4 });
    const one = playOne(dealt, s, "put_up_bars").state;
    expect(handKinds(one, dealt)).toEqual(["duck"]);
    expect(nextOf(one, dealt)).toEqual({ of: 3, stops: 0, safe: 3 });
    expect(handKinds(playOne(dealt, one, "duck").state, dealt)).toEqual(["surprise"]);
  });

  it("a fight starts with one card, never Buffering, whatever the shuffle", () => {
    const { dealt, state } = runOf(deal);
    for (let n = 1; n <= 40; n++) {
      const hand = read(fightIn(dealt, { ...state, run: { ...state.run, seed: seed(n) } }, "moths"), dealt).enc.piles.hand;
      expect(hand).toHaveLength(1);
      expect(state.run.deck[hand[0]!.uid]!.card).not.toBe(dealt.content.hardJunk);
    }
  });

  it("Buffering on top goes under the next card while the turn's first five come up, and then its odds are shown", () => {
    const { dealt, s } = laid("guards", ["put_up_bars", "buffering", "duck", "surprise", "surprise", "put_up_bars", "hello"]);
    const four = playAll(dealt, s, [["put_up_bars"], ["duck"], ["surprise", 0], ["surprise", 0]]);
    expect(handKinds(four, dealt)).toEqual(["put_up_bars"]);
    expect(nextOf(four, dealt)).toEqual({ of: 2, stops: 1, safe: 0 });
    expect(handKinds(playOne(dealt, four, "put_up_bars").state, dealt)).not.toEqual(["hello"]);
  });

  // Regression (seen on the page, 2026-12-23): "Safe, next 6" was read as six more safe cards, and Buffering came up sixth.
  it("as many cards as the next one's back calls safe come up before Buffering does", () => {
    const { dealt, state } = runOf(deal);
    let met = 0;
    for (let n = 1; n <= 20; n++) {
      let s = fightIn(dealt, { ...state, run: { ...state.run, seed: seed(n) } }, "guards");
      for (let nth = 1, safe = 1; ; nth++) {
        const next = nextOf(s, dealt) as { readonly of: number; readonly stops: number; readonly safe: number } | undefined;
        if (next === undefined) met += 1;
        if (next === undefined) expect(nth, `seed ${n}`).toBeGreaterThan(safe);
        if (next === undefined || next.of === 0) break;
        expect(next.safe > 0, `seed ${n}, card ${nth}`).toBe(next.stops === 0);
        safe = Math.max(safe, nth + next.safe);
        const card = legalActions(dealt, s).find((l) => l.action.t === "play");
        if (card === undefined) break;
        s = act(s, card.key, dealt).state;
      }
    }
    expect(met).toBeGreaterThan(5);
  });

  it("with only Buffering left to come up, the rest is shuffled under it first", () => {
    const { dealt, s } = laid("guards", ["put_up_bars", "buffering"]);
    expect(nextOf(s, dealt)).toMatchObject({ stops: 0, safe: 4 });
    expect(handKinds(playOne(dealt, s, "put_up_bars").state, dealt)).toHaveLength(1);
    expect(nextOf(playOne(dealt, s, "put_up_bars").state, dealt)).toBeDefined();
  });

  // The one card he holds can always be played (2026-12-24: also one that takes one loose thing and not another).
  it("Switcheroo puts him in the cage while nobody is in there, a second for nothing, and the next card comes up", () => {
    const { dealt, s } = laid("guards", ["switcheroo", "switcheroo", "duck"], ["switcheroo", "switcheroo"]);
    const ways = (state: typeof s): unknown[] => legalActions(dealt, state).flatMap((l) => (l.action.t === "play" ? [l.action.target] : []));
    expect(ways(s)).toEqual([null]);
    const one = playOne(dealt, s, "switcheroo");
    expect([cageEvents(one.events), cageIn(one.state, dealt).heHides, ways(one.state)]).toEqual([["crowd:hides:1"], true, [null]]);
    const two = playOne(dealt, one.state, "switcheroo");
    expect([cageEvents(two.events), cageIn(two.state, dealt).inCage, handKinds(two.state, dealt)]).toEqual([["crowd:hides:0"], [], ["duck"]]);
  });

  it("I'll Pay You to Get In is played for nothing while everyone asks too much, and no money goes", () => {
    const { dealt, s: rich } = laid("guards", ["pay_you_to_get_in", "duck"], ["pay_you_to_get_in"]);
    const s = edit(rich, (es) => void (es.run.gold = 1), dealt);
    const { state, events } = playOne(dealt, s, "pay_you_to_get_in", 0);
    expect(cageEvents(events)).toEqual([expect.stringMatching(/^crowd:dear:/)]);
    expect([cageIn(state, dealt).inCage, read(state, dealt).run.gold, handKinds(state, dealt)]).toEqual([[], 1, ["duck"]]);
  });

  it("Buffering bursts the cage whatever the bars, and nothing more can be played", () => {
    const { dealt, s } = laid("moths", ["put_up_bars", "surprise", "surprise", "duck", "put_up_bars", "buffering", "hello"]);
    const up = playAll(dealt, s, [["put_up_bars"], ["surprise", 0], ["surprise", 0], ["duck"]]);
    expect(cageIn(up, dealt).inCage).toHaveLength(3);
    const last = playOne(dealt, up, "put_up_bars");
    expect(cageEvents(last.events)).toContain("burst:3");
    expect(cageIn(last.state, dealt)).toMatchObject({ inCage: [], bars: 12 });
    expect(nextOf(last.state, dealt)).toBeUndefined();
    expect(legalActions(dealt, last.state).filter((l) => l.action.t === "play")).toEqual([]);
    // The next turn starts with a card that can be played.
    const next = endTurn(last.state, "press", dealt).state;
    expect(handKinds(next, dealt)).toEqual(["hello"]);
  });

  it("no card comes up twice in a turn, so the last one is the last", () => {
    const { dealt, s } = laid("guards", ["put_up_bars", "duck"]);
    const { discard } = read(s, dealt).enc.piles;
    const once = edit(s, (es) => void (es.enc.piles.discard = []), dealt);
    expect(discard.length).toBeGreaterThan(0);
    const done = playAll(dealt, once, [["put_up_bars"], ["duck"]]);
    expect(handKinds(done, dealt)).toEqual([]);
    expect(nextOf(done, dealt)).toEqual({ of: 0, stops: 0, safe: 0 });
  });

  it("a card draws nothing past the next one, and says nothing of drawing", () => {
    const { dealt, s } = laid("moths", ["musical_chairs", "duck", "surprise"], ["musical_chairs"]);
    expect(words(dealt, "musical_chairs")).not.toMatch(/draw/i);
    expect(handKinds(playOne(dealt, s, "musical_chairs").state, dealt)).toEqual(["duck"]);
  });

  // 2026-12-22: both do something as a card is done, and each stood alone in the cage's hooks until they were joined.
  it("in Two of Everything the last card he played is noted, and then the next one comes up", () => {
    const { dealt, state } = runOf(deal);
    let s = structuredClone(state);
    s.run.act = 2;
    const room = ONE_HAND.flat().find((c) => oneHandOf(dealt, c)!.rungs.some((r) => r.pays.pays === "copy"))!;
    startEncounter({ game: dealt, state: s, log: createLog(false) }, { caseId: room, soured: false, street: { act: 2, day: 1 } });
    const held = (): CardUid => read(s, dealt).enc.piles.hand[0]!.uid;
    for (const n of [1, 2]) {
      const card = held();
      s = act(s, legalActions(dealt, s).find((l) => l.action.t === "play" && l.action.card === card)!.key, dealt).state;
      expect(cageIn(s, dealt).oneHand!.last, `card ${n}`).toBe(card);
      expect(held(), `after card ${n}`).not.toBe(card);
    }
  });

  it("the card he holds can always be played: one with nobody loose to take is aimed at what is in the cage", () => {
    const { dealt, s } = laid("padded", ["surprise", "duck"]);
    const shut = edit(s, (es, c) => {
      for (const e of es.enc.enemies) putIn(es, c, e.uid);
    }, dealt);
    expect(handKinds(playOne(dealt, shut, "surprise", 0).state, dealt)).toEqual(["duck"]);
  });

  // Regression (found 2026-12-25): each of these was refused, and all he could do was end the turn.
  it("a card that finds nothing to do is played for nothing, and the next one comes up", () => {
    const { dealt, s } = laid("padded", ["group_photo", "final_round", "duck"], ["group_photo", "final_round"]);
    const caged = edit(s, (es, c) => putIn(es, c, es.enc.enemies[0]!.uid), dealt);
    expect(handKinds(playAll(dealt, caged, [["group_photo"], ["final_round"]]), dealt)).toEqual(["duck"]);
    // SCP-3125's second fight starts with the portal alone, which nobody can aim at.
    const last = laid("a3_last_again", ["surprise", "duck"]);
    const none = playOne(last.dealt, last.s, "surprise");
    expect([cageEvents(none.events), handKinds(none.state, last.dealt)]).toEqual([[], ["duck"]]);
  });
});

describe("A Cell for Two", () => {
  const deal = "a-cell-for-two";
  const { dealt, state } = runOf(deal, ["plus_one"]);
  /** A room with its first `n` things in the cage, each with this panic. */
  const caged = (room: string, n: number, panic: number): GameState =>
    edit(fightIn(dealt, state, room), (es, c) => {
      for (const e of es.enc.enemies.slice(0, n)) putIn(es, c, e.uid, panic);
    }, dealt);
  const cage = (s: GameState): CageView => dealt.rules.mechanics.defining.observe!(read(s, dealt), cageIn(s, dealt) as never) as unknown as CageView;
  // A D-Class pushes 4 on its own.
  const own = 4;

  const pairs = (s: GameState): readonly (string | undefined)[] => cage(s).things.filter((x) => x.inCage).map((x) => x.pair);

  it("a pair pushes only its panic, and the one left over twice as hard", () => {
    expect([1, 2, 3].map((n) => cage(caged("moths", n, 0)).push)).toEqual([own * 2, 0, own * 2]);
    expect([1, 2, 3].map((n) => cage(caged("moths", n, 3)).push)).toEqual([(own + 3) * 2, 6, 6 + (own + 3) * 2]);
    expect([1, 2, 3].map((n) => pairs(caged("moths", n, 0)))).toEqual([["leftOver"], ["paired", "paired"], ["paired", "paired", "leftOver"]]);
  });

  it("the one left over is the last to run in, wherever it stands in the room", () => {
    const s = edit(fightIn(dealt, state, "moths"), (es, c) => {
      for (const e of [...es.enc.enemies].reverse()) putIn(es, c, e.uid);
    }, dealt);
    expect(pairs(s)).toEqual(["leftOver", "paired", "paired"]);
  });

  // The D-Class run in behind one another, so of three the one that goes first is paired by the next.
  it("a loose thing says what it would push with as the next one in", () => {
    const pushes = (n: number): readonly (readonly [number, string | undefined])[] => cage(caged("moths", n, 0)).things.filter((x) => !x.inCage).map((x) => [x.push, x.pair]);
    expect(pushes(0)).toEqual([[0, "paired"], [0, "paired"], [0, "paired"]]);
    expect(pushes(1)).toEqual([[0, "paired"], [0, "paired"]]);
    expect(pushes(2)).toEqual([[own * 2, "leftOver"]]);
  });

  it("a Special Guest is two heads, so it is a pair on its own, and whoever is left over stays so", () => {
    const loose = edit(fightIn(dealt, state, "moths"), (es) => toHand(es, deckOf(state, "plus_one")[0]!), dealt);
    const guest = playOne(dealt, loose, "plus_one", 0).state;
    const after = (n: number): GameState => edit(guest, (es, c) => es.enc.enemies.slice(0, n).forEach((e) => putIn(es, c, e.uid)), dealt);
    expect([1, 2, 3].map((n) => cage(after(n)).push)).toEqual([0, own * 2, 0]);
  });

  it("Traffic Jam counts one of the pushes as they pair off, and Tug of War pulls with what a loose thing pushes on its own", () => {
    const more = runOf(deal, ["traffic_jam", "tug_of_war"]);
    const holds = (k: KindKey, inside: number): GameState =>
      edit(fightIn(more.dealt, more.state, "moths"), (es, c) => {
        for (const e of es.enc.enemies.slice(0, inside)) putIn(es, c, e.uid, 3);
        toHand(es, deckOf(more.state, k)[0]!);
      }, more.dealt);
    const seen = (s: GameState): CageView => more.dealt.rules.mechanics.defining.observe!(read(s, more.dealt), cageIn(s, more.dealt) as never) as unknown as CageView;
    // Two paired moths push their 3 panic each, and the one left over twice its all.
    expect(seen(holds("traffic_jam", 3)).push).toBe(6 + (own + 3) * 2);
    expect(seen(playOne(more.dealt, holds("traffic_jam", 3), "traffic_jam").state).push).toBe((own + 3) * 2);
    // The second in the cage would make a pair, and still pulls with its own push.
    const pulled = playOne(more.dealt, holds("tug_of_war", 1), "tug_of_war");
    expect(cageEvents(pulled.events)).toContain(`build:tug:${own * 2}`);
  });

  it("a pair with no panic is shut in with no bars up, and one alone bursts", () => {
    const shut = endTurn(caged("moths", 2, 0), "press", dealt);
    expect(cageIn(shut.state, dealt).inCage).toEqual([]);
    expect(read(shut.state, dealt).enc.enemies).toHaveLength(1);
    expect(cageEvents(endTurn(caged("moths", 1, 0), "press", dealt).events)).toContain("burst:1");
  });
});

describe("Shush Storage", () => {
  const deal = "shush-storage";
  const { dealt, state } = runOf(deal);
  const cage = (s: GameState): CageView => dealt.rules.mechanics.defining.observe!(read(s, dealt), cageIn(s, dealt) as never) as unknown as CageView;
  /** The run's next fight, in this room, once this many of the last one's things were shut in. */
  const after = (last: number, room = "moths"): GameState => {
    const from = structuredClone(state);
    from.run.mech = { ...from.run.mech, cage: { cells: [], last: Array.from({ length: last }, () => "beast_moth") } as never };
    return fightIn(dealt, from, room);
  };
  const holding = (s: GameState, kinds: readonly KindKey[], inside = 0): GameState =>
    edit(s, (es, c) => {
      for (const k of kinds) toHand(es, deckOf(s, k)[0]!);
      for (const e of es.enc.enemies.slice(0, inside)) putIn(es, c, e.uid);
    }, dealt);

  it("Peer Pressure is in the first deck, and the run's first fight has the intern alone", () => {
    expect(deckOf(state, "peer_pressure")).toHaveLength(1);
    expect(cage(fightIn(dealt, state, "guards")).stored).toMatchObject({ heads: 1, push: 0 });
  });

  // Everything else here pushes for it, and here all of that is in the cage: the Eyes, and who sleeps there.
  it("the ones asleep push nothing for his cards either, and a loud card first makes each push for Peer Pressure", () => {
    const s = holding(after(4, "eyes"), ["peer_pressure", "hello"], 1);
    const on = (x: GameState): number => (cage(x).things.find((t) => t.uid === (read(s, dealt).enc.enemies[1]!.uid as unknown as number))!).fright;
    const { push } = cage(s);
    const asleep = playOne(dealt, s, "peer_pressure", 1).state;
    expect([on(asleep), cage(asleep).stored]).toEqual([push, expect.objectContaining({ heads: 5, push: 0 })]);
    const awake = playOne(dealt, s, "hello").state;
    expect(cage(awake).stored).toMatchObject({ heads: 5, push: 15 });
    expect(on(playOne(dealt, awake, "peer_pressure", 1).state) - on(awake)).toBe(cage(awake).push);
    expect(cage(awake).push).toBeGreaterThanOrEqual(push + 15);
  });

  it("a whisper leaves them asleep, Loud 2 wakes them for the turn, and next turn they sleep again", () => {
    const s = edit(holding(after(4, "wheels"), ["surprise", "hello"], 1), (_es, c) => void (c.bars = 60), dealt);
    const whisper = playOne(dealt, s, "surprise", 1).state;
    expect(cage(whisper).stored).toMatchObject({ heads: 5, push: 0 });
    const loud = playOne(dealt, whisper, "hello");
    expect(cageEvents(loud.events)).toContain("woken:5");
    expect(cage(loud.state).stored).toMatchObject({ heads: 5, push: 15 });
    expect(cage(loud.state).push).toBe(cage(loud.state).things.filter((x) => x.inCage).reduce((n, x) => n + x.push, 15));
    const next = edit(holding(after(4, "guards"), ["hello"]), () => undefined, dealt);
    expect(cage(endTurn(playOne(dealt, next, "hello").state, "press", dealt).state).stored).toMatchObject({ heads: 5, push: 0 });
  });

  it("a door shuts in only tonight's, and they are the next fight's", () => {
    const s = edit(holding(after(4), [], 3), (es, c) => void (c.bars = 40), dealt);
    const over = endTurn(s, "press", dealt).state;
    expect(won(over)).toBe(true);
    expect(blockOf(over.run.mech!["cage"]!)).toMatchObject({ cells: [{ heads: 3 }], last: ["beast_moth", "beast_moth", "beast_moth"] });
    expect(cage(fightIn(dealt, over, "guards")).stored).toMatchObject({ heads: 4, push: 0 });
  });
});

describe("what a deal keeps out", () => {
  it("is offered nowhere, on top of what left the game", () => {
    for (const deal of ["enormous-trousers", "back-to-front-earmuffs", "one-more-crisp", "a-cell-for-two", "shush-storage"] as const) {
      const { dealt, state } = runOf(deal);
      const out = new Set(dealt.content.notOffered);
      expect(out.size).toBeGreaterThan(0);
      expect(relicPool(dealt, state.run, ["common", "uncommon", "rare", "boss"]).filter((r) => out.has(r))).toEqual([]);
      expect(rewardCards(dealt).filter((c) => out.has(c.id))).toEqual([]);
    }
    // A plain run keeps out the cards that left the game, and so does every deal.
    const gone = game.content.notOffered!;
    expect(gone.filter((id) => !new Set(runOf("a-cell-for-two").dealt.content.notOffered).has(id))).toEqual([]);
    expect(rewardCards(game).filter((c) => gone.includes(c.id))).toEqual([]);
    expect(rewardCards(game).map((c) => c.id)).toEqual(expect.arrayContaining(["beast_hold_it_in", "beast_just_a_rehearsal", "beast_pay_you_to_get_in"]));
  });
});
