// What the cards' own words do in a fight: who is about to swing, and what each job built on it pays.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "@yard/core";
import { observe } from "@yard/core";
import { act, edit, enc, end, noir, play, setHand, start } from "./verify/helpers.ts";

/** Two men at a bar who both swing this turn: the Bouncer for 12 (enemy 1) and a squad dick (enemy 2). */
const bar = (...deck: string[]): GameState => start(noir, { case: "last_call_at_the_gilded_bell", deck: [...deck, ...Array<string>(12 - deck.length).fill("jab")] });
const energy = (s: GameState, n: number): GameState => edit(s, (x) => void (enc(x).player.energy = n));
const hp = (s: GameState, uid: number): number => enc(s).enemies.find((e) => e.uid === uid)?.hp ?? 0;
const hand = (s: GameState): number => enc(s).piles.hand.length;

describe("about to attack", () => {
  it("counts who swings this turn, and not a man made to Hesitate or one just in", () => {
    const s = bar("bluff", "sleeve_card");
    expect(enc(play(noir, s, 2)).player.block).toBe(12);
    expect(enc(play(noir, play(noir, s, 1, 1), 2)).player.block).toBe(6);
    const justIn = edit(s, (x) => { for (const e of enc(x).enemies) e.justIn = true; });
    expect(enc(play(noir, justIn, 2)).player.block).toBe(0);
  });

  it("splits a card on whether its own target swings: Tail Him draws from a quiet man only", () => {
    const s = bar("bluff", "tail_him");
    expect(hand(play(noir, s, 2, 1))).toBe(4);
    const quiet = play(noir, s, 1, 1);
    expect(hand(play(noir, quiet, 2, 1))).toBe(5);
    expect(hand(play(noir, quiet, 2, 2))).toBe(3);
  });

  it("Caught Red-Handed stops the blow and doubles; on a man who does nothing it is a plain hit", () => {
    const s = energy(edit(bar("caught_red_handed", "bluff"), (x) => void (enc(x).enemies[0]!.hp = 60)), 9);
    const caught = play(noir, s, 1, 1);
    expect([hp(caught, 1), enc(caught).enemies[0]!.intent?.hesitate]).toEqual([36, true]);
    expect(hp(play(noir, play(noir, s, 2, 1), 1, 1), 1)).toBe(48);
  });

  it("pays a pitch before the blows land: Peephole's 3 Block for each of the two", () => {
    const s = setHand(bar("peephole", "jab"), [1, 2]);
    expect(end(noir, s, [1]).run.hp - end(noir, s, []).run.hp).toBe(6);
  });
});

describe("what a card's words and its pitch do for each other", () => {
  const steps = (s: GameState): number[] => { const o = observe(noir, s).screen; return o.view === "encounter" ? o.beats.flatMap((b) => b.steps).map((x) => x.placed) : []; };
  const placed = (s: GameState): number => steps(s).reduce((a, b) => a + b, 0);

  it("Stool Pigeon moves the case by 2 and every man in the room hits 2 harder", () => {
    const s = bar("stool_pigeon");
    const t = play(noir, s, 1);
    expect(placed(t) - placed(s)).toBe(2);
    expect(enc(t).enemies.map((e) => e.statuses.grit)).toEqual([2, 2]);
  });

  it("Snap Judgment fills 1 for each card played before it", () => {
    const s = energy(bar("snap_judgment", "duck", "duck"), 9);
    expect(placed(play(noir, play(noir, play(noir, s, 2), 3), 1)) - placed(s)).toBe(2);
  });

  it("Stack the Deck puts 2 cards and 2 energy into next turn", () => {
    let s = play(noir, bar("stack_the_deck", "duck", "duck"), 1);
    for (const card of [2, 3]) s = act(noir, s, { t: "chooseCard", card: card as CardUid }).state;
    const next = end(noir, s);
    expect(enc(next).player.energy).toBe(5);
    expect(enc(next).piles.hand.map((h) => h.uid)).toEqual(expect.arrayContaining([2, 3]));
  });

  it("Throw Out the Duds burns 3 cards, and pitched later hits everyone 3 for each", () => {
    const s = energy(setHand(bar("throw_out_the_duds", "throw_out_the_duds", "duck", "duck", "duck"), [1, 2, 3, 4, 5]), 9);
    let t = play(noir, s, 1);
    for (const card of [3, 4, 5]) t = act(noir, t, { t: "chooseCard", card: card as CardUid }).state;
    const after = end(noir, t, [2]);
    expect([hp(t, 1) - hp(after, 1), hp(t, 2) - hp(after, 2)]).toEqual([9, 9]);
  });

  it("Grease Palm pitched gives next turn a third pitch", () => {
    const limit = (x: GameState): number => { const o = observe(noir, x).screen; return o.view === "encounter" ? o.spendLimit : -1; };
    expect(limit(end(noir, bar("grease_palm"), [1])) - limit(end(noir, bar("grease_palm"), []))).toBe(1);
  });
});
