// SCP-2006 (mechanics/cage/foes/scp_2006.ts): a card it has seen before in the fight scares it half as much, and the card in
// the hand says what it gives.

import { describe, expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import type { FoeFight, FoeFightOpts } from "../helpers/foe-fight.ts";
import { foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const fight = (hand: Parameters<typeof foeFight>[1], opts: FoeFightOpts = {}): FoeFight => foeFight(["scp_2006"], hand, opts);
/** The Fright on it, and what of it is panic. */
const fright = (f: FoeFight): number => lineOf(f, 0).fright + lineOf(f, 0).panic;
/** The fight after he plays a card of his hand, on it where the card is aimed; null where he cannot. */
function plays(f: FoeFight, card: number): ReturnType<typeof playIn> | null {
  const { legal } = observe(f.game, f.s);
  const on = [0, null].find((x) => legal.some((l) => l.key === `play:${f.hand[card]}${x === null ? "" : `:e${f.things[x]}`}`));
  return on === undefined ? null : playIn(f, card, on);
}
/** What each of these cards gives it, played one after the other. */
function gives(f: FoeFight, ...cards: readonly number[]): readonly number[] {
  let at = f;
  return cards.map((c) => {
    const was = fright(at);
    at = plays(at, c)!;
    return fright(at) - was;
  });
}

describe("SCP-2006", () => {
  it("takes a card's Fright whole the first time and half from then on, by the card's name, with or without its +", () => {
    const f = fight(["surprise", "surprise", ["surprise", 1], "hello"]);
    const [first, again, better, other] = gives(f, 0, 1, 2, 3) as [number, number, number, number];
    const [plain, plus, hello] = [gives(f, 0), gives(f, 2), gives(f, 3)].map(([n]) => n) as [number, number, number];
    expect([first, other]).toEqual([plain, hello]);
    // Its Fright and its Loud are halved each by itself and rounded up.
    for (const [half, whole] of [[again, plain], [better, plus]] as const) expect([half, half >= whole / 2 && half <= whole / 2 + 1]).toEqual([half, true]);
  });
});
