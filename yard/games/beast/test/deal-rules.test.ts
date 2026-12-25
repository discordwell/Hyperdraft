// What each deal does in a fight and between two (mechanics/cage/deals.ts, deals/): played through the engine on the
// pack a run under the deal plays.

import { describe, expect, it } from "vitest";
import type { CardFace, CardUid, EnemyUid, Game, GameState, Op } from "../../../packages/core/src/index.ts";
import { createLog, deckCards, gameForRun, legalActions, newRun, rulesOf, seed, startEncounter } from "../../../packages/core/src/index.ts";
import { pieceCaseId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KIND_KEYS, STARTER, kindId } from "../mechanics/cage/cards.ts";
import { drawsNothing } from "../mechanics/cage/deals.ts";
import { blockOf } from "../mechanics/cage/index.ts";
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

  it("a door shuts in only tonight's, and they are the next fight's", () => {
    const s = edit(holding(after(4), [], 3), (es, c) => void (c.bars = 40), dealt);
    const over = endTurn(s, "press", dealt).state;
    expect(won(over)).toBe(true);
    expect(blockOf(over.run.mech!["cage"]!)).toMatchObject({ cells: [{ heads: 3 }], last: ["beast_moth", "beast_moth", "beast_moth"] });
    expect(cage(fightIn(dealt, over, "guards")).stored).toMatchObject({ heads: 4, push: 0 });
  });
});
