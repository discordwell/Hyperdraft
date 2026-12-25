// A real bug (a reader, 2026-12-25): Patchwork Bear gives Block "each time a card is used up", and for a card the Doorman's fire
// burned it came in the middle of the next card he played, after the hit it was burned for.

import { describe, expect, it } from "vitest";
import { legalAction } from "../../../packages/core/src/index.ts";
import { ACT_THREE_THINGS } from "../content/act3/things.ts";
import { GIVEAWAY_TROPHIES } from "../mechanics/cage/ops/giveaway.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import type { Entry } from "./helpers/cage-fixture.ts";
import { act, read } from "./helpers/cage-fixture.ts";
import type { FoeFight } from "./helpers/foe-fight.ts";
import { asShown, foeFight, playIn } from "./helpers/foe-fight.ts";

const HITS = ACT_THREE_THINGS.gate_fire.moves[1] as { readonly name: string };
/** The Doorman and the fire, about to hit, with a hand of one card: the one he burns. */
const facing = (trophies: readonly TrophyKey[], pile?: readonly Entry[]): FoeFight => foeFight([{ key: "gate_fire", move: HITS.name }], ["hello"], { hp: 300, trophies, ...(pile === undefined ? {} : { pile }) });
const plate = (f: FoeFight) => ((es) => ({ block: es.enc.player.block, hand: es.enc.piles.hand.length }))(read(f.s, f.game));
/** His next turn, that card burned, with the hand it dealt him. */
const nextTurn = (f: FoeFight): FoeFight => ((after) => ({ ...after, hand: read(after.s, after.game).enc.piles.hand.map((h) => h.uid) }))(asShown(f).after);

describe("a card a thing burned", () => {
  it("gives Patchwork Bear's Block with the burning, before the hit it feeds, as the turn's end showed", () => {
    // The Block he starts the fight with counts too, so it is added back.
    const lost = (trophies: readonly TrophyKey[]): number => ((f) => asShown(f).lost + plate(f).block)(facing(trophies));
    expect(lost([]) - lost(["gift_bag"])).toBe(GIVEAWAY_TROPHIES.gift_bag.block);
    expect(lost(["must_go"]) - lost(["gift_bag", "must_go"])).toBe(GIVEAWAY_TROPHIES.must_go.times * GIVEAWAY_TROPHIES.gift_bag.block);
  });

  it("gives none with his next card, and The Prize Wheel still draws for it there", () => {
    const block = (trophies: readonly TrophyKey[]): number => plate(playIn(nextTurn(facing(trophies)), 0)).block;
    expect(block(["gift_bag"])).toBe(block([]));
    const drew = (trophies: readonly TrophyKey[]): number => plate(playIn(nextTurn(facing(trophies)), 0)).hand;
    expect(drew(["prize_wheel"]) - drew([])).toBe(GIVEAWAY_TROPHIES.prize_wheel.draw);
  });

  it("is none that his next card gave: Down the Chute with none given draws none", () => {
    const f = nextTurn(facing(["gift_bag"], Array.from({ length: 10 }, (): Entry => "jumble_sale")));
    const asked = playIn(f, 0);
    const done = legalAction(asked.game, asked.s, "doneChoosing") === null ? asked : { ...asked, s: act(asked.s, "doneChoosing", asked.game).state };
    expect(plate(done).hand).toBe(plate(f).hand - 1);
  });
});
