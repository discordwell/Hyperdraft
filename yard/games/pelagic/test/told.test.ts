// What happens in a fight is told: what a card gives or changes in the log's own sentence, and a blow, a grown card and
// a foe that sank as they are.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { aheadText, renderObservation } from "../../../packages/protocol/src/index.ts";
import { game } from "../content/index.ts";
import type { Given } from "./helpers/water.ts";
import { Water, saidAs } from "./helpers/water.ts";

type Said = readonly [given: Given, does: (w: Water) => unknown, sentence: string];

const GIVEN: Readonly<Record<string, Said>> = {
  "a strike that will miss": [{ hand: ["jet-away"] }, (w) => w.cast("jet-away"), "Jet Away: the next strike at you this turn will miss."],
  "one that did": [{ hand: ["jet-away"] }, (w) => w.cast("jet-away").end(), "The hunter's strike misses."],
  "one more strike": [{ hand: ["cleaner-shrimp"], floor: ["rockfish"] }, (w) => w.cast("cleaner-shrimp"), "Cleaner Shrimp 200: Rockfish 100 strikes once more this turn."],
  "Rise": [{ hand: ["dim-water"], floor: ["rockfish"] }, (w) => w.cast("dim-water"), "Dim Water: Rockfish 100 has Rise this turn."],
  "one more source": [{ hand: ["flapjack-octopus"] }, (w) => w.cast("flapjack-octopus"), "Flapjack Octopus 200: you may lay one more source this turn."],
  "two halves": [{ floor: ["splitting-star"] }, (w) => w.act("splitting-star"), "Splitting Star 100 is 1/1 now."],
  "growth in her hand": [{ floor: ["lanternfish"] }, (w) => w.end([["lanternfish", "r"]]), "Lanternfish 100: Lanternfish #1 grows 1, to 2/2 in your hand."],
  "who sank a guard, though it sank first": [{ kin: ["kin-squid-1"], floor: ["rockfish"] }, (w) => w.end([["rockfish", "g>kin-squid-1"]]), "Squid 2: Rockfish 100 sinks."],
};

describe("what a card gives or changes is told", () => {
  it.each(Object.entries(GIVEN))("%s", (_, [given, does, sentence]) => {
    const w = new Water(given);
    expect(saidAs(w, () => does(w))).toContain(sentence);
  });
});

describe("the text game shows a thing as it is", () => {
  const screen = (state: GameState): string => renderObservation(observe(game, state));

  it("a halved strike hits for its half, and one that misses hits for nothing", () => {
    const guarded = (w: Water): readonly string[] => aheadText(game, w.state, "end turn: Rockfish 100 guards the hunter's strike").filter((l) => /hits|misses|reaches/.test(l));
    const w = new Water({ hand: ["bomber-worm", "jet-away"], floor: ["rockfish"] });
    expect(guarded(w)).toEqual(["  The hunter's strike reaches you for 1."]);
    expect(guarded(w.cast("bomber-worm", { at: "hunter" }))).toEqual(["  Lancetfish hits for 2: 2 stopped, and you take nothing."]);
    expect(guarded(w.cast("jet-away"))).toEqual(["  The hunter's strike misses."]);
  });

  it("a follower that grew stands in her hand with the body it comes back in", () => {
    const w = new Water({ floor: ["lanternfish"] });
    w.end([["lanternfish", "r"]]);
    expect(screen(w.state)).toMatch(/Lanternfish #\d+ \([^)]*2\/2 follower, grown 1\)/);
  });

  it("who makes room is said ahead, whatever the cards drawn before it", () => {
    const w = new Water({ hand: ["krill"], floor: ["fry", "rockfish", "rockfish", "rockfish", "rockfish", "rockfish"], keepsakes: ["cork"], turn: { joined: 3 } });
    expect(aheadText(game, w.state, "play Krill").at(-1)).toBe("  Whatever they are: the floor is full, and Fry 100 makes room.");
  });
});
