// What the page says of a card that would do nothing (mechanics/train/idle.ts), held to what the game then does as it is
// really played: every card, as printed and better, on trains and in hands that leave one act or another nothing to do. A
// card that comes to the game is held to it with no line written here.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../packages/core/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { HIRED } from "../content/keys.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { idleNow } from "../mechanics/train/idle.ts";
import type { Fight, Named, Ride } from "./helpers/card-fights.ts";
import { ride } from "./helpers/card-fights.ts";
import { read, trainIn } from "./helpers/train-fixture.ts";

/** The Hired Hand is only ever made by a foe that joined, with that foe's damage on it (hired.ts). */
const KEYS = (Object.keys(KINDS) as CardKey[]).filter((k) => String(k) !== HIRED);
const PILE: readonly CardKey[] = Array.from({ length: 6 }, (): CardKey => "brace");
/** A fight with this card the first of the hand. */
const holding = (held: Named, o: Ride): Fight => ride({ energy: 9, draw: PILE, ...o, hand: [held, ...(o.hand ?? [])] });
const said = (f: Fight): string | null => idleNow(f.game, f.s, f.hand[0]! as unknown as CardUid);

/** All there is of a fight but what any play changes: where the card itself is, what it cost, the count of the plays, and which card was played last. */
function besides(f: Fight, s: GameState): string {
  const { enc, run } = read(s, f.game);
  const { hand, discard, ...piles } = enc.piles;
  const { turn, fight, plays: _p, ...train } = trainIn(s, f.game);
  const [{ count: _t, cards: _c, ...rest }, { count: _f, used: _u, ...ever }] = [turn, fight];
  const own = f.hand[0]! as unknown as CardUid;
  return JSON.stringify({ hp: run.hp, gold: run.gold, block: enc.player.block, foes: enc.enemies, hand: hand.filter((h) => h.uid !== own), discard: discard.filter((c) => c !== own), piles, train, rest, ever, ash: enc.mech?.["ash"] });
}
/** Whether playing the first of the hand does anything: energy it gives counts, energy it takes does not. */
function does(f: Fight): boolean | null {
  const l = legalActions(f.game, f.s).find((x) => x.action.t === "play" && x.action.card === (f.hand[0]! as unknown as CardUid));
  if (l === undefined) return null;
  const r = step(f.game, f.s, l.action);
  if (!r.ok) throw new Error(`${l.key} is refused`);
  if (r.state.screen.screen !== "encounter") return true;
  return besides(f, r.state) !== besides(f, f.s) || read(r.state, f.game).enc.player.energy > read(f.s, f.game).enc.player.energy;
}

const TRAINS: Readonly<Record<string, Ride>> = {
  "no carriage": {},
  "two carriages": { cars: ["brace", "brace"] },
  "no card to draw": { cars: ["brace", "brace"], draw: [] },
  "a little Heat, a Cinder and Block": { cars: ["brace", "brace"], heat: 1, block: 4, hand: ["cinder"] },
  "cows, and every carriage alight": { cars: ["brace", "brace"], heat: 9, cows: { 1: 2 }, alight: { 1: 2, 2: 2 }, pan: 2 },
  "a full train": { cars: Array.from({ length: 8 }, (): Named => "brace+"), hand: ["brace"], heat: 9, block: 4 },
};

describe("a card that would do nothing played now", () => {
  it("says so, and why, and no other does", () => {
    const wrong: string[] = [];
    const met = new Set<string>();
    for (const [name, o] of Object.entries(TRAINS))
      for (const key of KEYS)
        for (const held of [key, `${key}+`] as const) {
          const f = holding(held, o);
          const kept = JSON.stringify(f.s);
          const [is, why] = [does(f), said(f)];
          if (is === null) continue;
          expect(JSON.stringify(f.s), held).toBe(kept);
          if (is !== (why === null)) wrong.push(`${held}, ${name}: it ${is ? "does something" : "does nothing"}, and the page says ${why}`);
          if (why === null) continue;
          met.add(why);
          if (!why.endsWith(", so played now it does nothing.")) wrong.push(`${held}, ${name}: no reason (${why})`);
        }
    expect(wrong).toEqual([]);
    expect(met.size).toBeGreaterThan(10);
  });

  // Regressions: Kerosene on cards laid and not coupled yet went to the discard pile without a word (a player's run,
  // 2026-12-23); so did Stampede with no cow aboard and Spare Parts on turn 1 (a stranger's look, 2026-12-24).
  it("names what is missing", () => {
    const two: Ride = { cars: ["brace", "brace"] };
    expect(said(holding("kerosene+", {}))).toBe("No carriage is coupled yet, so played now it does nothing.");
    expect(said(holding("stampede", two))).toBe("No cow is aboard your train, so played now it does nothing.");
    expect(said(holding("stampede", { ...two, cows: { 2: 1 } }))).toBeNull();
    expect(said(holding("spare_parts", two))).toBe("Your discard pile is empty, so played now it does nothing.");
  });

  it("counts the cards coupled this turn as the play does, and leaves them to be taken back", () => {
    const f = holding("blast_pipe", { hand: ["brace"] });
    const lay = legalActions(f.game, f.s).find((x) => x.key.includes(`lay:${f.hand[1]}@`))!;
    const r = step(f.game, f.s, lay.action);
    if (!r.ok) throw new Error("the lay is refused");
    expect(said(f)).toBe("No carriage is loaded yet, so played now it does nothing.");
    expect(said({ ...f, s: r.state })).toBeNull();
    expect(trainIn(r.state, f.game).laid.some((l) => l.read === true)).toBe(false);
  });
});
