// The named cards as data (the T4 architect, round 1, 2026-12-19): the starter's five kinds, the three basic sources and
// the pool's 38 named cards of docs/yard/pelagic/mechanic/synthesis.md 8.1, each with its practised form where 11.6
// gives one. A card's chassis definition is made from this by `cardDefOf` (mechanics/fall/data.ts); the fall words it
// (`cardText`) and plays it (`cardOp`) from the same data, so its words never part from what it does.
//
// The practised form of a card 11.6 does not name is the pool unit's to design (`UNPRACTISED`; LN2063c: an upgrade
// changes what the card does or how it is played, never one number by a little). Until it does, such a card's two
// faces are the same, and promise 27's test lists it.
// Shared: nobody edits it but the integrator (the pool unit sends its practised forms through the integrator).

import { sliceCards } from "./pool.ts";
import type { Rarity } from "../../../packages/core/src/index.ts";
import type { Clause, Colour, FallCard, FallFace, Keyword, ManaCost, Pips } from "../mechanics/types.ts";

/** Where a card stands in the pool (8.1, 11.4): a colour's own, a bridge, Maren's own, the starter's, or a basic source. */
export type Line = Colour | "bridge" | "own" | "starter" | "basic";

export type NamedCard = { readonly name: string; readonly rarity: Rarity; readonly line: Line; readonly data: FallCard };

const cost = (generic: number, pips: Pips = {}): ManaCost => ({ generic, pips });
const G: Pips = { glow: 1 };
const D: Pips = { drift: 1 };
const H: Pips = { heat: 1 };
const shoal: Keyword = { kw: "shoal" };
const through: Keyword = { kw: "through" };
const gulp = (n: number): Keyword => ({ kw: "gulp", n });
const rich = (n: number): Keyword => ({ kw: "rich", n });
const tend = (n: number): Keyword => ({ kw: "tend", n });
const shell = (n: number): Keyword => ({ kw: "shell", n });
const fry = (n: number): Clause => ({ do: "fry", n });
const look = (n: number): Clause => ({ do: "look", n });

/** A follower's face. */
const body = (c: ManaCost, power: number, toughness: number, more: Omit<FallFace, "cost" | "body"> = {}): FallFace => ({ cost: c, body: { power, toughness }, ...more });
/** A trick's face. */
const trick = (c: ManaCost, does: readonly Clause[]): FallFace => ({ cost: c, does });

const follower = (base: FallFace, practised: FallFace = base): FallCard => ({ kind: "follower", faces: [base, practised] });
const spell = (base: FallFace, practised: FallFace = base, aim?: "foe" | "kin"): FallCard => (aim === undefined ? { kind: "trick", faces: [base, practised] } : { kind: "trick", faces: [base, practised], aim });
const basic = (colour: Colour, onLay?: readonly Clause[]): FallCard => {
  const face: FallFace = { cost: cost(0) };
  return { kind: "source", faces: [face, face], source: onLay === undefined ? { colours: [colour], basic: true } : { colours: [colour], basic: true, onLay } };
};

const NAMED_38: Readonly<Record<string, NamedCard>> = {
  // ---- the starter (11.1) and its practised forms (11.6) ----
  grouper: { name: "Bosun", rarity: "starter", line: "starter", data: follower(body(cost(1, D), 2, 3)) },
  goatfish: {
    name: "Whisk",
    rarity: "starter",
    line: "starter",
    // A look takes a card (2026-12-21, cardop.ts `look`): the least one there is, on the starter's cheapest body.
    data: follower(body(cost(0, G), 1, 2, { triggers: [{ when: "joins", does: [look(2)] }] }), body(cost(0, G), 1, 2, { triggers: [{ when: "joins", does: [look(2)] }, { when: "eats", does: [look(2)] }] })),
  },
  rockfish: { name: "Rockfish", rarity: "starter", line: "starter", data: follower(body(cost(2), 2, 2), body(cost(2), 2, 2, { statics: [{ st: "ready" }] })) },
  "curl-up": {
    name: "Curl Up",
    rarity: "starter",
    line: "starter",
    data: spell(trick(cost(1), [{ do: "pump", who: "biggest", power: 0, toughness: 3 }]), trick(cost(1), [{ do: "pump", who: "biggest", power: 0, toughness: 3, eatsIfLives: 1 }])),
  },
  nip: { name: "Nip", rarity: "starter", line: "starter", data: spell(trick(cost(1), [{ do: "damage", n: 2, to: "aimed" }]), trick(cost(1), [{ do: "damage", n: 2, to: "aimed", rich: 1 }]), "foe") },

  // ---- the basic sources (11.2): a Glow source makes the floor glow the round it is laid (3.2 step 4) ----
  "source-glow": { name: "Glow Source", rarity: "starter", line: "basic", data: basic("glow", [{ do: "glow" }]) },
  "source-drift": { name: "Drift Source", rarity: "starter", line: "basic", data: basic("drift") },
  "source-heat": { name: "Heat Source", rarity: "starter", line: "basic", data: basic("heat") },

  // ---- Glow: Shoal (8.1) ----
  lanternfish: { name: "Lanternfish", rarity: "common", line: "glow", data: follower(body(cost(0, G), 1, 1, { keywords: [shoal] }), body(cost(0, G), 1, 1, { keywords: [shoal], triggers: [{ when: "dies", does: [fry(1)] }] })) },
  hatchetfish: { name: "Hatchetfish", rarity: "common", line: "glow", data: follower(body(cost(1, G), 1, 2, { keywords: [shoal] })) },
  moray: { name: "Moray", rarity: "common", line: "glow", data: follower(body(cost(2, G), 3, 2)) },
  "firefly-squid": {
    name: "Firefly Squid",
    rarity: "uncommon",
    line: "glow",
    data: follower(body(cost(1, G), 1, 1, { keywords: [shoal], triggers: [{ when: "joins", does: [{ do: "daze", status: "dazzled", to: "biggestKin", n: 1 }] }] })),
  },
  "lantern-shark": {
    name: "Lantern Shark",
    rarity: "rare",
    line: "glow",
    data: follower(
      // Shoal on its payoff: the owner, 2026-12-21, "At least lantern shark should have it".
      body(cost(1, { glow: 2 }), 2, 3, { keywords: [shoal], statics: [{ st: "shoalStrikers", power: 1 }], triggers: [{ when: "shoalStrike", least: 3, does: [fry(1)] }] }),
      body(cost(1, { glow: 2 }), 2, 3, { keywords: [shoal], statics: [{ st: "shoalStrikers", power: 1 }], triggers: [{ when: "shoalStrike", least: 3, does: [fry(1)] }, { when: "joins", does: [fry(1)] }] }),
    ),
  },
  "spawning-run": { name: "Spawning Run", rarity: "common", line: "glow", data: spell(trick(cost(1, G), [fry(2)])) },
  dazzle: { name: "Dazzle", rarity: "uncommon", line: "glow", data: spell(trick(cost(0, G), [{ do: "daze", status: "dazzled", to: "biggestKin", n: 2 }])) },

  // ---- Drift: Gorge (8.1) ----
  "sea-cucumber": {
    name: "Sea Cucumber",
    rarity: "common",
    line: "drift",
    data: follower(body(cost(0, D), 0, 3, { keywords: [gulp(3)] }), body(cost(0, D), 0, 3, { keywords: [gulp(3)], triggers: [{ when: "dies", does: [{ do: "returnEaten" }] }] })),
  },
  grenadier: { name: "Grenadier", rarity: "common", line: "drift", data: follower(body(cost(1, D), 2, 1, { keywords: [rich(1)] })) },
  "brittle-star": { name: "Brittle Star", rarity: "common", line: "drift", data: follower(body(cost(1, D), 1, 3, { keywords: [gulp(3)] })) },
  "sea-lily": { name: "Sea Lily", rarity: "common", line: "drift", data: follower(body(cost(1, D), 0, 3, { keywords: [tend(2)] })) },
  "feather-star": { name: "Feather Star", rarity: "common", line: "drift", data: follower(body(cost(1, D), 1, 4, { triggers: [{ when: "joins", does: [look(3)] }] })) },
  "pelican-eel": {
    name: "Pelican Eel",
    rarity: "rare",
    line: "drift",
    data: follower(
      body(cost(2, { drift: 2 }), 2, 4, { keywords: [through], statics: [{ st: "gulpBites", each: 2 }] }),
      body(cost(2, { drift: 2 }), 2, 4, { keywords: [through, gulp(2)], statics: [{ st: "gulpBites", each: 2, self: true }] }),
    ),
  },
  settle: { name: "Settle", rarity: "common", line: "drift", data: spell(trick(cost(1, D), [{ do: "feed", n: 3 }]), trick(cost(1, D), [{ do: "feed", n: 3 }, { do: "eat", who: "biggest", n: 1 }])) },
  sinking: { name: "Sinking", rarity: "common", line: "drift", data: spell(trick(cost(0, D), [{ do: "sink", who: "smallest" }, { do: "draw", n: 1 }])) },
  gobble: { name: "Gobble", rarity: "uncommon", line: "drift", data: spell(trick(cost(2, D), [{ do: "eat", who: "biggest", n: 3 }])) },
  "what-falls": { name: "What Falls", rarity: "rare", line: "drift", data: spell(trick(cost(2, { drift: 2 }), [{ do: "double" }])) },

  // ---- Heat: Vent (8.1; LN2075: Vent pays 4, Hot Plume the strongest card on the whale) ----
  "scaly-snail": { name: "Scaly Snail", rarity: "common", line: "heat", data: follower(body(cost(1, H), 1, 4, { keywords: [shell(1)] })) },
  "vent-shrimp": { name: "Vent Shrimp", rarity: "common", line: "heat", data: follower(body(cost(0, H), 1, 2, { keywords: [tend(1)] })) },
  "tube-worms": { name: "Tube Worms", rarity: "uncommon", line: "heat", data: follower(body(cost(2, H), 0, 5, { keywords: [tend(2)] })) },
  "vent-keeper": {
    name: "Vent Keeper",
    rarity: "rare",
    line: "heat",
    data: follower(
      body(cost(2, { heat: 2 }), 1, 4, { keywords: [shell(1)], triggers: [{ when: "turnEnd", does: [{ do: "vent", n: "putDown" }] }] }),
      body(cost(2, { heat: 2 }), 1, 4, { keywords: [shell(1)], triggers: [{ when: "turnEnd", does: [{ do: "vent", n: "putDown" }] }], statics: [{ st: "ventFirst" }] }),
    ),
  },
  jet: { name: "Jet", rarity: "common", line: "heat", data: spell(trick(cost(1, H), [{ do: "damage", n: 3, to: "aimed" }]), undefined, "foe") },
  spout: { name: "Spout", rarity: "common", line: "heat", data: spell(trick(cost(1, H), [{ do: "vent", n: 4 }])) },
  "hot-plume": { name: "Hot Plume", rarity: "uncommon", line: "heat", data: spell(trick(cost(2, { heat: 2 }), [{ do: "vent", n: "all" }])) },

  // ---- bridges, two a pair of colours (8.1, 8.2, LN2014) ----
  "slime-eel": { name: "Slime Eel", rarity: "uncommon", line: "bridge", data: follower(body(cost(0, { glow: 1, drift: 1 }), 1, 1, { keywords: [shoal, rich(2)] })) },
  "glass-shrimp": { name: "Glass Shrimp", rarity: "common", line: "bridge", data: follower(body(cost(0, { glow: 1, drift: 1 }), 1, 2, { keywords: [shoal, gulp(1)] })) },
  "hairy-crab": { name: "Hairy Crab", rarity: "uncommon", line: "bridge", data: follower(body(cost(1, { drift: 1, heat: 1 }), 2, 3, { keywords: [tend(2)] })) },
  "scale-worm": { name: "Scale Worm", rarity: "common", line: "bridge", data: follower(body(cost(0, { drift: 1, heat: 1 }), 1, 3, { keywords: [shell(1), tend(1)] })) },
  pyrosome: {
    name: "Pyrosome",
    rarity: "uncommon",
    line: "bridge",
    data: follower(body(cost(1, { glow: 1, heat: 1 }), 1, 3, { keywords: [shoal], triggers: [{ when: "strikes", strikesWith: 2, does: [{ do: "vent", n: 1 }] }] })),
  },
  "hot-light": { name: "Hot Light", rarity: "common", line: "bridge", data: spell(trick(cost(0, { glow: 1, heat: 1 }), [{ do: "glow" }, { do: "vent", n: { each: 1, per: "shoal" } }])) },

  // ---- Maren's own, colourless but Long Jet (8.1; 5: the cards that count inks are the fall's) ----
  "feel-around": { name: "Feel Around", rarity: "common", line: "own", data: spell(trick(cost(2), [{ do: "draw", n: 2 }])) },
  grab: { name: "Grab", rarity: "common", line: "own", data: spell(trick(cost(1), [{ do: "daze", status: "grabbed", to: "aimed", n: 1 }]), undefined, "kin") },
  "change-colour": { name: "Change Colour", rarity: "common", line: "own", data: spell(trick(cost(0), [{ do: "mana", any: 1 }])) },
  "black-water": {
    name: "Black Water",
    rarity: "uncommon",
    line: "own",
    data: {
      ...spell(trick(cost(2), [{ do: "damage", n: { each: 3, per: "inks" }, to: "hunter" }]), trick(cost(2), [{ do: "damage", n: { each: 3, per: "inks" }, to: "hunter", chosen: true }])),
      // F7's other arm (14.3): lasting, 2 for each ink this fight each inked turn, only while a follower of hers struck
      // that turn (15.3 refused it with no condition). The T4 fixer (2026-12-19): the arm was read by no module; its
      // practised form draws a card as well, so it is played as early as the plain one and pays itself back.
      lasting: [trick(cost(2), [{ do: "inkLine", each: 2 }]), trick(cost(2), [{ do: "inkLine", each: 2 }, { do: "draw", n: 1 }])],
    },
  },
  "jet-away": { name: "Jet Away", rarity: "common", line: "own", data: spell(trick(cost(1), [{ do: "away" }]), trick(cost(1), [{ do: "away", draws: 1 }])) },
  "out-of-the-cloud": { name: "Out of the Cloud", rarity: "uncommon", line: "own", data: spell(trick(cost(2), [{ do: "pump", who: "all", power: { each: 1, per: "inks" }, toughness: 0 }])) },
  "long-jet": { name: "Long Jet", rarity: "uncommon", line: "own", data: spell(trick(cost(1, H), [{ do: "damage", n: { base: 2, each: 1, per: "inks" }, to: "aimed" }]), undefined, "kin") },
  "pick-through": { name: "Pick Through", rarity: "common", line: "own", data: spell(trick(cost(1), [look(4), { do: "draw", n: 1, ifLooked: true }])) },
};

/** The slice whole: the named cards with the pool unit's practised forms, and its eighteen (content/pool.ts). */
export const NAMED_CARDS: Readonly<Record<string, NamedCard>> = sliceCards(NAMED_38);

/**
 * The named cards whose practised form 11.6 does not give: the pool unit designs each (LN2063c, LN2062d), and until
 * then both faces are the same. The basic sources are never practised (11.2, `T3-settings`) and are not listed.
 */
export const UNPRACTISED: readonly string[] = Object.entries(NAMED_CARDS)
  .filter(([, c]) => c.line !== "basic" && JSON.stringify(c.data.faces[0]) === JSON.stringify(c.data.faces[1]))
  .map(([k]) => k);
