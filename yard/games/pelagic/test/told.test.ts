// What happens in a fight is told: what a card gives or changes in the log's own sentence, and a blow, a grown card and
// a foe that sank as they are.

import { describe, expect, it } from "vitest";
import { observe } from "../../../packages/core/src/index.ts";
import { aheadText, renderObservation } from "../../../packages/protocol/src/index.ts";
import type { Given } from "./helpers/water.ts";
import { fallView } from "../mechanics/fall/observe.ts";
import { Water, saidAs } from "./helpers/water.ts";

type Said = readonly [given: Given, does: (w: Water) => unknown, sentence: string];

const GIVEN: Readonly<Record<string, Said>> = {
  "a strike that will miss": [{ hand: ["jet-away"] }, (w) => w.cast("jet-away"), "Jet Away: the next strike at you this turn will miss."],
  "one that did": [{ hand: ["jet-away"] }, (w) => w.cast("jet-away").end(), "The hunter's strike misses."],
  "one more strike": [{ hand: ["cleaner-shrimp"], floor: ["rockfish"] }, (w) => w.cast("cleaner-shrimp", { name: ["rockfish"] }), "Cleaner Shrimp 200: Rockfish 100 strikes once more this turn."],
  "a rise": [{ floor: ["nautilus"] }, (w) => w.rise("nautilus"), "Nautilus 100 rises to your hand, and costs 2 mana now."],
  "one more source": [{ hand: ["flapjack-octopus"] }, (w) => w.cast("flapjack-octopus"), "Flapjack Octopus 200: you may lay one more source this turn."],
  "two halves": [{ floor: ["splitting-star"] }, (w) => w.act("splitting-star"), "Splitting Star 100 is 1/1 now."],
  "growth in her hand": [{ floor: ["lanternfish"] }, (w) => w.rise("lanternfish"), "Lanternfish 100: Lanternfish #1 grows 1, to 2/2 in your hand."],
  // Regression (four who played the rares by hand, 2026-12-22): these said nothing in the log, or too little.
  "two that become one": [{ hand: ["one-body"], floor: ["ocean-sunfish", "frilled-shark"] }, (w) => w.cast("one-body", { name: ["ocean-sunfish", "frilled-shark"] }), "One Body: Ocean Sunfish 100 and Frilled Shark 101 become one: 9/13, strikes 3 times."],
  "a keyword Siphonophore gets": [{ hand: ["siphonophore", "snipe-eel"], floor: ["rockfish"] }, (w) => w.cast("siphonophore").cast("snipe-eel"), "Siphonophore 200 has Rise from the others now, 4/5."],
  "and one it loses": [{ hand: ["siphonophore", "sinking"], floor: ["snipe-eel"] }, (w) => w.cast("siphonophore").cast("sinking", { name: ["snipe-eel"] }), "Siphonophore 200 has no keyword from the others now, 2/3."],
  "who can rise under Night Rise": [{ hand: ["night-rise"], floor: ["rockfish", "krill", "fry"] }, (w) => w.cast("night-rise"), "The Night Rise: Rockfish 100 and Krill 101 can rise now."],
  "what costs less under it": [{ hand: ["night-rise+"], floor: ["nautilus"] }, (w) => w.rise("nautilus").cast("night-rise+"), "The Night Rise: Nautilus #2 costs 1 mana now."],
  "a trick held twice": [{ hand: ["eight-arms", "marine-snow"] }, (w) => w.cast("eight-arms").cast("marine-snow"), "Marine Snow stays in your arms, and all it does happens twice."],
  "a trick that comes back": [{ hand: ["everything-she-knows+"], spent: ["scraps", "krill"] }, (w) => w.cast("everything-she-knows+"), "Everything She Knows: Scraps #10 comes to your hand."],
  "that the next trick alone is free": [{ hand: ["everything-she-knows+"], spent: ["scraps", "krill"] }, (w) => w.cast("everything-she-knows+"), "Everything She Knows: the next trick you play that costs mana costs nothing."],
  "the mana of a source as it is laid": [{ hand: ["whale-ribs"] }, (w) => w.cast("whale-ribs"), "Whale Ribs is laid and gives 1 mana of any colour."],
  "a source that gives none yet": [{ hand: ["drop-off"] }, (w) => w.cast("drop-off"), "Drop-off is laid, and gives no mana this turn."],
  "what the rope gives a guard": [{ floor: ["rockfish^3"], keepsakes: ["mooring-rope"] }, (w) => w.end([["rockfish", "g>h"]]), "Mooring Rope: Rockfish 100 has +1 toughness this turn."],
  "what a card grows for the run": [{ floor: ["greenland-shark"], health: 3 }, (w) => w.end([["greenland-shark", "s"]]), "Greenland Shark 100 grows 2 for the rest of the run, and joins as 5/7."],
  "a kin swallowed": [{ hand: ["black-swallower"], kin: ["kin-squid-1"] }, (w) => w.cast("black-swallower", { at: "kin-squid-1" }), "Black Swallower 200 swallows Squid 2."],
  "what a copy of a young one still needs": [{ hand: ["ocean-sunfish", "mimic-octopus"] }, (w) => w.cast("ocean-sunfish", { young: true }).cast("mimic-octopus", { name: ["ocean-sunfish"] }), "Mimic Octopus 201 becomes Ocean Sunfish 201, 1/1, and is young until it has eaten 2 more food."],
  "one that leaves to join again": [{ hand: ["beaked-whale"], floor: ["rockfish"] }, (w) => w.cast("beaked-whale"), "Beaked Whale 200: Rockfish 100 leaves your floor."],
  "a card taken by a look nobody is asked about": [{ floor: ["feather-star", "beaked-whale+"], deck: ["krill", "grouper", "nip"] }, (w) => w.end([["beaked-whale", "s"]]), "Feather Star 200: Bosun #4 comes to your hand."],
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
    w.rise("lanternfish");
    expect(screen(w)).toMatch(/Lanternfish #\d+ \([^)]*2\/2 follower, grown 1\)/);
  });

  // Regression (four who played the rares by hand, 2026-12-22): every trick read "costs nothing now", and the Sunfish 6 food.
  it("a cost and a need as they are: only the next trick is free, and each food counts three times for a Sunfish", () => {
    const w = new Water({ hand: ["everything-she-knows+", "nip", "ocean-sunfish"] }).cast("everything-she-knows+").cast("ocean-sunfish", { young: true });
    expect(screen(w)).toMatch(/Nip #\d+: costs nothing now, if it is the next trick you play that costs mana\./);
    expect(screen(w)).toMatch(/Ocean Sunfish 200, 1\/1 \(young, needs 2 more food/);
  });

  it("whom a Black Swallower holds", () => {
    const w = new Water({ hand: ["black-swallower"], kin: ["kin-squid-1"] }).cast("black-swallower", { at: "kin-squid-1" });
    expect(screen(w)).toMatch(/Black Swallower 200, 4\/5 \([^)]*holds Squid 2\/2/);
  });

  it("who makes room is said ahead, whatever the cards drawn before it", () => {
    const w = new Water({ hand: ["krill"], floor: ["fry", "rockfish", "rockfish", "rockfish", "rockfish", "rockfish"], keepsakes: ["cork"], turn: { joined: 3 } });
    expect(ahead(w, "play Krill")).toContain("The floor is full, and Fry 100 makes room.");
  });

  // Regression (who played the bosses by hand, 2026-12-22): the line under the hand weighed a card by its print, so one the
  // Barnacles grow as it joins "would itself sink", and it was silent of a card that brings a fry on to a floor of five.
  it("who makes room is said under the hand as the card would do it, whatever grows it or comes with it", () => {
    const full = ["krill", "rockfish", "rockfish", "rockfish", "rockfish", "rockfish"];
    const grown = new Water({ hand: ["krill"], floor: full, keepsakes: ["barnacles"] });
    expect(ahead(grown, "play Krill")).toContain("The floor is full, and Krill 100 makes room.");
    expect(screen(grown)).toMatch(/Krill #\d+: [^\n]*Krill 100 would sink to make room\./);
    expect(screen(new Water({ hand: ["krill"], floor: full }))).toMatch(/Krill #\d+: [^\n]*it would sink to make room\./);
    // Two fry come with it on to a floor of five, and she could not even pay for it now.
    const five = new Water({ hand: ["herring-ball"], floor: full.slice(1) });
    five.s.mana.any = 0;
    expect(screen(five)).toMatch(/Herring Ball #\d+: [^\n]*2 Fry that it brings would sink to make room\./);
  });

  // Regression (who planned a run by hand, 2026-12-23): "54 damage will reach you" of 63, as she had 54 left, and a guard for 1 looked like enough.
  it("all that will reach her is said, also where less of it is the end of her", () => {
    const w = new Water({ hunt: "twice" });
    w.end();
    const all = fallView(w.es, w.s).reaches!;
    w.state.run.hp = all - 3;
    expect(screen(w)).toContain(`${all} damage will reach you, and you go down.`);
  });

  // Regression (the same run): the strike that sank a hunter with 1 health left "strikes the hunter for 1".
  it("the strike that ends a hunt is told as hard as it was", () => {
    const w = new Water({ floor: ["rockfish^6"], health: 1 });
    expect(saidAs(w, () => w.end([["rockfish", "s"]]))).toContain("Rockfish 100 strikes the hunter for 8.");
  });

  // Regression (who planned a run by hand, 2026-12-23): of a trick that makes a fry "would itself sink", and of one she casts young who sinks for it whole.
  it("who makes room for a trick's fry is that fry, and a card she can cast young is said both ways where they differ", () => {
    const w = new Water({ hand: ["the-bloom", "wreckfish"], floor: ["pup", "pup", "pup", "pup", "pup", "pup"] });
    expect(screen(w)).toMatch(/The Bloom #\d+: [^\n]*6 Fry that it brings would sink to make room\./);
    expect(screen(w)).toMatch(/Wreckfish #\d+: cast whole, Pup 105 would sink to make room; cast young, it would sink to make room\./);
  });

  // Regression (the same players): "6 damage will reach you" of a strike of 8 and the Ledger's 2.
  it("what the strikes take and what she heals are said apart", () => {
    const w = new Water({ hunt: "a2-first-teeth", keepsakes: ["sailors-ledger"] });
    w.s.mana.any = 0;
    w.end();
    w.s.mana.any = 3;
    const { reaches } = fallView(w.es, w.s);
    expect(screen(w)).toContain(`${reaches} damage will reach you. You heal `);
    const hurt = w.hurt;
    const { heals } = fallView(w.es, w.s);
    w.end();
    expect(w.hurt - hurt).toBe(reaches! - heals!);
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

  it("that nothing would change, where nothing would", () => {
    expect(ahead(new Water({ hand: ["hatching"], floor: ["rockfish"] }), "play Hatching")).toEqual(["Nothing would change."]);
  });

  it("a kin that joins or is swallowed flees nobody, and one hers for the run is a card of her deck", () => {
    const w = new Water({ hand: ["open-arms+", "black-swallower"], kin: ["kin-squid-1"] });
    const said = [...ahead(w, "play Open Arms on Squid 2"), ...ahead(w, "play Black Swallower on Squid 2")];
    expect(said.filter((l) => l.includes("flees"))).toEqual([]);
    expect(said).toContain("Squid joins your deck.");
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
