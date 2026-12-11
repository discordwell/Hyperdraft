// The hand of half the deck (docs/yard/beast/mechanic/synthesis.md 2.2; the T4 architect's unit "press"): promise 22,
// on a small model of his piles, with L26 shown in its example: two cards that draw bring more of the deck round in a
// turn than one. The example is a function of `handSize`, so the deliberate break runs it on a planted copy.

import { describe, expect, it } from "vitest";
import { SEED_POOLS } from "../../../packages/sim/src/seeds.ts";
import { handSize } from "../mechanics/pen/hand.ts";
import type { PenTuning } from "../mechanics/types.ts";
import { tuning } from "./helpers/fake-room.ts";

const T = tuning();
const CHASSIS = 5;
const STARTER = ["surprise1", "surprise2", "surprise3", "surprise4", "bars1", "bars2", "lean1", "lean2", "duck", "hello"];
/** Read Me the Rules: quiet, draw 2. */
const RULES_DRAW = 2;

/** A small seeded generator (mulberry32) for the piles' shuffles, from the dev pool. */
function generator(n: number): () => number {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * His piles over a fight (2.2): the draw pile (its top last), the discard pile, the hand, and the cards played this
 * turn, which stay out until the turn ends. The draw pile is shuffled again from the discard pile whenever it runs out,
 * at a turn's start or under a card that draws.
 */
class Piles {
  draw: string[];
  discard: string[] = [];
  hand: string[] = [];
  out: string[] = [];
  readonly drawn = new Map<string, number>();
  private readonly rand: () => number;
  constructor(top: readonly string[], rand: () => number) {
    this.draw = [...top].reverse();
    this.rand = rand;
  }
  private shuffle(cards: string[]): string[] {
    const xs = [...cards];
    for (let i = xs.length - 1; i > 0; i--) {
      const j = Math.floor(this.rand() * (i + 1));
      [xs[i], xs[j]] = [xs[j]!, xs[i]!];
    }
    return xs;
  }
  take(n: number): void {
    for (let i = 0; i < n; i++) {
      if (this.draw.length === 0) {
        if (this.discard.length === 0) return;
        this.draw = this.shuffle(this.discard);
        this.discard = [];
      }
      const c = this.draw.pop()!;
      this.hand.push(c);
      this.drawn.set(c, (this.drawn.get(c) ?? 0) + 1);
    }
  }
  /** The turn's draw: `hs` of his deck as the turn starts (the two piles, his hand empty). */
  startTurn(turn: number, hs: typeof handSize, t: PenTuning): number {
    const n = hs(this.draw.length + this.discard.length, turn, CHASSIS, t);
    this.take(n);
    return n;
  }
  /** Play a card from his hand: it stays out until the turn ends; a card that draws takes from the same pile. */
  play(card: string, draws: number): void {
    const i = this.hand.indexOf(card);
    expect(i, `${card} is in his hand`).toBeGreaterThanOrEqual(0);
    this.hand.splice(i, 1);
    this.out.push(card);
    this.take(draws);
  }
  endTurn(): void {
    this.discard.push(...this.hand, ...this.out);
    this.hand = [];
    this.out = [];
  }
}

const deckOf = (n: number): string[] => Array.from({ length: n }, (_, i) => `card${i + 1}`);

/** Ten turns with no card that draws: how often each card of the deck was drawn. */
function drawsOverTenTurns(deck: readonly string[], hs: typeof handSize, t: PenTuning, seed: number): number[] {
  const rand = generator(seed);
  const piles = new Piles([], rand);
  piles.discard = [...deck];
  for (let turn = 1; turn <= 10; turn++) {
    piles.startTurn(turn, hs, t);
    piles.endTurn();
  }
  return deck.map((c) => piles.drawn.get(c) ?? 0);
}

/** The cards he holds on turn 1 with `drawers` copies of Read Me the Rules on top and all played, and his next two hands. */
function withDrawers(drawers: number, hs: typeof handSize, seed: number): { readonly held: number; readonly next: readonly number[] } {
  const rules = Array.from({ length: drawers }, (_, i) => `rules${i + 1}`);
  const piles = new Piles([...rules, ...STARTER], generator(seed));
  const first = piles.startTurn(1, hs, T);
  for (const c of rules) piles.play(c, RULES_DRAW);
  const held = piles.hand.length + piles.out.length;
  expect(held).toBe(first + RULES_DRAW * drawers);
  piles.endTurn();
  const next: number[] = [];
  for (let turn = 2; turn <= 3; turn++) {
    next.push(piles.startTurn(turn, hs, T));
    piles.endTurn();
  }
  return { held, next };
}

const SEEDS = SEED_POOLS.dev.slice(0, 3);

/** Promise 22: half his deck by count, the bigger half on odd turns, never fewer than five; a found card never makes another come round less often, and a card that draws takes nothing from the next hand. */
function promise22(hs: typeof handSize): void {
  // Decks of 10, 11, 17 and 30 draw 5 and 5, 6 and 5, 9 and 8, 15 and 15; a deck of 8 draws 5 a turn.
  const sizes = [10, 11, 17, 30, 8].map((d) => [hs(d, 1, CHASSIS, T), hs(d, 2, CHASSIS, T), hs(d, 3, CHASSIS, T)]);
  expect(sizes).toEqual([[5, 5, 5], [6, 5, 6], [9, 8, 9], [15, 15, 15], [5, 5, 5]]);
  // Over ten turns with no card that draws, every card of a deck of ten or more is drawn exactly five times.
  for (const seed of SEEDS) {
    for (const d of [10, 11, 17, 30]) expect(new Set(drawsOverTenTurns(deckOf(d), hs, T, seed)), `a deck of ${d}, seed ${seed}`).toEqual(new Set([5]));
    // Under the chassis's five, a card of the deck of seventeen comes round only twice.
    expect(Math.min(...drawsOverTenTurns(deckOf(17), hs, { ...T, hand: "five" }, seed))).toBe(2);
  }
  // The starter with Read Me the Rules, played on turn 1: he holds 8 cards that turn, and draws 5 on turn 2 and 6 on turn 3.
  const one = withDrawers(1, hs, SEEDS[0]!);
  expect(one).toEqual({ held: 8, next: [5, 6] });
  // L26: with two cards that draw he sees more of his deck that turn than with one, and his next hands are half his deck as ever.
  const two = withDrawers(2, hs, SEEDS[0]!);
  expect(two).toEqual({ held: 10, next: [6, 6] });
  expect(two.held).toBeGreaterThan(one.held);
}

/** A hand of five whatever the deck. */
const handOfFive: typeof handSize = (deck, turn, chassis, t) => handSize(deck, turn, chassis, { ...t, hand: "five" });

describe("the hand (synthesis 2.2)", () => {
  it("promise 22: he draws half his deck by count, the bigger half on odd turns, never fewer than five; a card that draws adds to this hand and takes nothing from the next", () => promise22(handSize));

  it("break: a hand of five from a deck of seventeen, caught by promise 22", () => {
    expect(() => promise22(handOfFive)).toThrow();
  });

  it("the chassis's number under \"five\", and the least a hand draws from the tuning", () => {
    expect(handSize(30, 1, 7, { ...T, hand: "five" })).toBe(7);
    expect(handSize(4, 2, CHASSIS, { ...T, handLeast: 3 })).toBe(3);
    expect(handSize(2, 1, CHASSIS, { ...T, handLeast: 3 })).toBe(3);
  });
});
