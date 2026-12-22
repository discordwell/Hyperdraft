// What happens in a fight is told: what a card gives or changes in the log's own sentence, and a blow, a grown card and
// a foe that sank as they are.

import { describe, expect, it } from "vitest";
import { observe } from "../../../packages/core/src/index.ts";
import { aheadText, renderObservation } from "../../../packages/protocol/src/index.ts";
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
  const screen = (w: Water): string => renderObservation(observe(w.game, w.state));

  it("a halved strike hits for its half, and one that misses hits for nothing", () => {
    const guarded = (w: Water): readonly string[] => aheadText(w.game, w.state, "end turn: Rockfish 100 guards the hunter's strike").filter((l) => /hits|misses|reaches/.test(l));
    const w = new Water({ hand: ["bomber-worm", "jet-away"], floor: ["rockfish"] });
    expect(guarded(w)).toEqual(["  The hunter's strike reaches you for 1."]);
    expect(guarded(w.cast("bomber-worm", { at: "hunter" }))).toEqual(["  Test Hunter hits for 2: 2 stopped, and you take nothing."]);
    expect(guarded(w.cast("jet-away"))).toEqual(["  The hunter's strike misses."]);
  });

  it("a follower that grew stands in her hand with the body it comes back in", () => {
    const w = new Water({ floor: ["lanternfish"] });
    w.end([["lanternfish", "r"]]);
    expect(screen(w)).toMatch(/Lanternfish #\d+ \([^)]*2\/2 follower, grown 1\)/);
  });

  it("who makes room is said ahead, whatever the cards drawn before it", () => {
    const w = new Water({ hand: ["krill"], floor: ["fry", "rockfish", "rockfish", "rockfish", "rockfish", "rockfish"], keepsakes: ["cork"], turn: { joined: 3 } });
    expect(ahead(w, "play Krill")).toContain("The floor is full, and Fry 100 makes room.");
  });
});

/** What "try" says of an order, without its heading. */
const ahead = (w: Water, order: string): readonly string[] => aheadText(w.game, w.state, order).slice(1).map((l) => l.trim());

// Regression (four who played the rares by hand, 2026-12-22): "try" stopped at the first card drawn or looked at, and the
// best cards do most of what they do after it.
describe("what comes past a card nobody has seen is said ahead", () => {
  it("The Feast's growth, from the follower that sank and not only from who sank for room", () => {
    const w = new Water({ hand: ["the-feast+", "sinking"], floor: ["rockfish^10", "krill"] }).cast("the-feast+");
    const said = ahead(w, "play Sinking on Rockfish 100");
    expect(said).toEqual(expect.arrayContaining(["You draw 6 unseen cards.", "The Feast: Krill 101 grows 12, to 13/13.", "The Feast: Fry 200 grows 12, to 13/13."]));
  });

  it("the kin a Black Swallower gives back", () => {
    const w = new Water({ hand: ["black-swallower+", "sinking"], kin: ["kin-squid-1"] }).cast("black-swallower+", { at: "kin-squid-1" });
    expect(ahead(w, "play Sinking on Black Swallower")).toContainEqual(expect.stringMatching(/^Black Swallower \d+: Squid \d+ joins your floor, 2\/2\.$/));
  });

  it("every Vent of Down They Go", () => {
    const w = new Water({ hand: ["down-they-go"], floor: ["rockfish", "krill"] });
    expect(ahead(w, "play Down They Go on Rockfish 100 and Krill 101").filter((l) => l === "Down They Go: the hunter takes 3.")).toHaveLength(2);
  });

  it("whoever joins after a follower that looks at cards", () => {
    const w = new Water({ hand: ["down-they-go", "whale-fall"], floor: ["feather-star", "rockfish", "krill"] });
    w.cast("down-they-go", { name: ["feather-star", "rockfish", "krill"] });
    const said = ahead(w, "play Whale Fall").join("\n");
    for (const who of ["Feather Star", "Rockfish", "Krill"]) expect(said).toMatch(new RegExp(`Whale Fall: ${who} \\d+ joins your floor`));
  });

  it("the turn's end, after a strike that draws", () => {
    const w = new Water({ floor: ["rockfish^6", "krill"], keepsakes: ["ambergris"], food: 2 });
    const said = ahead(w, "end turn: Rockfish 100 strikes, Krill 101 eats");
    const drew = said.indexOf("You draw 2 unseen cards.");
    expect([drew > 0, said.slice(drew).some((l) => l.startsWith("The hunter's strike reaches you for"))]).toEqual([true, true]);
  });

  it("and never what the player could not know: a card's name, or a strike hidden by the dark", () => {
    const deck = new Water({ hand: ["sinking"], floor: ["rockfish"], deck: ["moray", "grouper", "goatfish"] });
    expect(ahead(deck, "play Sinking on Rockfish 100").join("\n")).not.toMatch(/Moray|Grouper|Goatfish/);
    const dark = new Water({ hunt: "a2-first-lamp", floor: ["rockfish"] });
    const said = ahead(dark, "end turn: Rockfish 100 guards the hunter's strike");
    expect(said).toContain("A foe whose intent is hidden acts too, and what it does is not told here.");
    // Little Light, a kin beside it, is no secret.
    expect(said.join("\n")).not.toMatch(/hunter|Dragonfish|pulls|Rockfish/);
  });
});
