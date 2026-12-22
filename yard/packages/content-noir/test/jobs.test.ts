// What the cards' own words do in a fight: who is about to swing, and what each job built on it pays.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { edit, enc, end, noir, play, setHand, start } from "./verify/helpers.ts";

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
