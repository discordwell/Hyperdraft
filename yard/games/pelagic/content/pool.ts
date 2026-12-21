// The slice's other cards and the practised forms 11.6 left open (T4 unit pool, round 1, 2026-12-19;
// docs/yard/pelagic/mechanic/synthesis.md 8.1, 8.2, 11.4 and 11.6; LN2063a, LN2063c, LN2079).
//
// - `POOL_CARDS`: the eighteen cards that make the slice 56 (11.4): two sources beyond the basic a colour (Reef Edge,
//   Drop-off, Hot Seep and three seams, each seam counted in one of its colours), Glow three followers and two tricks,
//   Drift two followers, Heat four followers and a trick. Each colour then holds 14 (8 followers, 4 tricks, 2 sources),
//   8 common, 4 uncommon and 2 rare (11.4's four, two and one in every seven), and its followers cost 1 to 4 twice over
//   (Drift's six named cards leave it one short at 1 and 3).
// - `PRACTISED_FORMS`: the practised face of every named card 11.6 leaves open (cards.ts `UNPRACTISED`). Each gains a
//   clause or changes when it plays, from the closed clause list (LN2068b), never one number raised (LN2062d), and none
//   turns a guard into a second striker while it still guards (LN141).
//
// Every card is the contract's data (mechanics/types.ts `FallCard`): `cardDefOf` builds it, the fall words it and plays
// it. Sources are not practised: a source's `SourceData` is the card's and not a face's, so both faces are the same.
// The file imports no value from cards.ts, so cards.ts or the pack may import it without a cycle.

import type { NamedCard } from "./cards.ts";
import type { Clause, Colour, FallCard, FallFace, Keyword, ManaCost, Pips, SourceData } from "../mechanics/types.ts";

// ---- small makers (as cards.ts writes them) ---------------------------------------------------------------------------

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
const draw = (n: number): Clause => ({ do: "draw", n });
const feed = (n: number): Clause => ({ do: "feed", n });
const vent = (n: number): Clause => ({ do: "vent", n });
const dazzleBiggest: Clause = { do: "daze", status: "dazzled", to: "biggestKin", n: 1 };
const anyMana: Clause = { do: "mana", any: 1 };
const eatsOne: Clause = { do: "eat", who: "self", n: 1 };

const body = (c: ManaCost, power: number, toughness: number, more: Omit<FallFace, "cost" | "body"> = {}): FallFace => ({ cost: c, body: { power, toughness }, ...more });
const trick = (c: ManaCost, does: readonly Clause[]): FallFace => ({ cost: c, does });
const follower = (base: FallFace, practised: FallFace): FallCard => ({ kind: "follower", faces: [base, practised] });
const spell = (base: FallFace, practised: FallFace): FallCard => ({ kind: "trick", faces: [base, practised] });
/** A source beyond the basic ones (11.4): never better than a basic one outright, it comes in rested or does a small thing once. */
const source = (src: SourceData): FallCard => {
  const face: FallFace = { cost: cost(0) };
  return { kind: "source", faces: [face, face], source: src };
};
/** A seam: a source of either of two colours, rested as it is laid, so it gives nothing that turn (mana.ts spends an unrested seam). */
const seam = (a: Colour, b: Colour): FallCard => source({ colours: [a, b], rested: true });

// ---- the eighteen (11.4) ---------------------------------------------------------------------------------------------

export const POOL_CARDS: Readonly<Record<string, NamedCard>> = {
  // ---- Glow: three followers, two tricks, two sources ----
  // A Shoal body at 1 that feeds the fall when it dies: Shoal's maker at common that also serves Gorge (LN2013, LN2014).
  krill: {
    name: "Krill",
    rarity: "common",
    line: "glow",
    data: follower(body(cost(0, G), 1, 1, { keywords: [shoal, rich(1)] }), body(cost(0, G), 1, 1, { keywords: [shoal, rich(1)], statics: [{ st: "ready" }] })),
  },
  // Width at 4: three bodies from one card, the fry Shoal's.
  "flashlight-fish": {
    name: "Flashlight Fish",
    rarity: "uncommon",
    line: "glow",
    data: follower(
      body(cost(3, G), 2, 3, { triggers: [{ when: "joins", does: [fry(2)] }] }),
      body(cost(3, G), 2, 3, { triggers: [{ when: "joins", does: [fry(2)] }, { when: "dies", does: [fry(1)] }] }),
    ),
  },
  // Shoal's second payoff beside Lantern Shark (11.4): a card for each turn with three or more Shoal strikers.
  barreleye: {
    name: "Barreleye",
    rarity: "rare",
    line: "glow",
    data: follower(
      // Shoal on its payoff (the owner, 2026-12-21).
      body(cost(2, { glow: 2 }), 2, 4, { keywords: [shoal], triggers: [{ when: "shoalStrike", least: 3, does: [draw(1)] }] }),
      body(cost(2, { glow: 2 }), 2, 4, { keywords: [shoal], triggers: [{ when: "joins", does: [dazzleBiggest] }, { when: "shoalStrike", least: 3, does: [draw(1)] }] }),
    ),
  },
  // Glow's payoff trick: the wide floor strikes harder this round.
  "light-up": { name: "Light Up", rarity: "common", line: "glow", data: spell(trick(cost(1, G), [{ do: "pump", who: "all", power: 1, toughness: 0 }]), trick(cost(1, G), [{ do: "pump", who: "all", power: 1, toughness: 0 }, draw(1)])) },
  // Glow's draw: a Shoal maker that replaces itself.
  "little-fry": { name: "Little Fry", rarity: "common", line: "glow", data: spell(trick(cost(0, G), [fry(1), draw(1)]), trick(cost(0, G), [fry(1), dazzleBiggest, draw(1)])) },
  // 11.4: the floor glows the round after it is laid, not the round it is (a basic Glow source's glow, a round late).
  "reef-edge": { name: "Reef Edge", rarity: "common", line: "glow", data: source({ colours: ["glow"], onLay: [{ do: "glow", next: true }] }) },
  "dim-water": { name: "Dim Water", rarity: "uncommon", line: "glow", data: seam("glow", "drift") },

  // ---- Drift: two followers, two sources ----
  // Piling up and waiting: it eats a little each round it lives through, as a guard or a waiter.
  "tripod-fish": {
    name: "Tripod Fish",
    rarity: "uncommon",
    line: "drift",
    data: follower(body(cost(2, D), 2, 4, { triggers: [{ when: "survives", does: [eatsOne] }] }), body(cost(2, D), 2, 4, { keywords: [gulp(1)], triggers: [{ when: "survives", does: [eatsOne] }] })),
  },
  // A Gulp body at 4 for the Pelican Eel that gives food back when it dies.
  "basket-star": { name: "Basket Star", rarity: "uncommon", line: "drift", data: follower(body(cost(3, D), 2, 5, { keywords: [gulp(2), rich(2)] }), body(cost(3, D), 2, 5, { keywords: [gulp(2), rich(2), through] })) },
  // 11.4: when laid, put 1 into the fall.
  "drop-off": { name: "Drop-off", rarity: "common", line: "drift", data: source({ colours: ["drift"], onLay: [feed(1)] }) },
  "warm-silt": { name: "Warm Silt", rarity: "uncommon", line: "drift", data: seam("drift", "heat") },

  // ---- Heat: four followers, one trick, two sources ----
  limpet: { name: "Limpet", rarity: "common", line: "heat", data: follower(body(cost(0, H), 0, 3, { keywords: [shell(1)] }), body(cost(0, H), 0, 3, { keywords: [shell(1), rich(1)] })) },
  // Reach on a striker: each strike takes a food and wounds the hunter past every kin.
  "squat-lobster": {
    name: "Squat Lobster",
    rarity: "uncommon",
    line: "heat",
    data: follower(body(cost(1, H), 1, 2, { triggers: [{ when: "strikes", does: [vent(1)] }] }), body(cost(1, H), 1, 2, { keywords: [shell(1)], triggers: [{ when: "strikes", does: [vent(1)] }] })),
  },
  // A follower lost on purpose for the Vent line (8.1): it sinks, then vents.
  eelpout: {
    name: "Eelpout",
    rarity: "common",
    line: "heat",
    data: follower(body(cost(2, H), 2, 2, { triggers: [{ when: "dies", does: [vent(1)] }] }), body(cost(2, H), 2, 2, { triggers: [{ when: "dies", does: [vent(1)] }], statics: [{ st: "ready" }] })),
  },
  // Vent's second payoff beside the Keeper (11.4): a wall that vents each round it lives through.
  "vent-octopus": {
    name: "Vent Octopus",
    rarity: "rare",
    line: "heat",
    data: follower(
      body(cost(2, { heat: 2 }), 2, 5, { keywords: [shell(1)], triggers: [{ when: "survives", does: [vent(1)] }] }),
      body(cost(2, { heat: 2 }), 2, 5, { keywords: [shell(1), tend(1)], triggers: [{ when: "survives", does: [vent(1)] }] }),
    ),
  },
  // Heat's maker: food and a jet at once.
  "boil-up": { name: "Boil Up", rarity: "common", line: "heat", data: spell(trick(cost(1, H), [feed(2), vent(1)]), trick(cost(1, H), [feed(2), vent(1), draw(1)])) },
  // 11.4: when laid, Vent 1.
  "hot-seep": { name: "Hot Seep", rarity: "common", line: "heat", data: source({ colours: ["heat"], onLay: [vent(1)] }) },
  "warm-shallows": { name: "Warm Shallows", rarity: "uncommon", line: "heat", data: seam("glow", "heat") },
};

/** The eighteen by line, as keys.ts `NAMED` lists the named cards (kept here: the pack reads them through cards.ts `sliceCards`). */
export const POOL = {
  glow: ["krill", "flashlight-fish", "barreleye", "light-up", "little-fry", "reef-edge", "dim-water"],
  drift: ["tripod-fish", "basket-star", "drop-off", "warm-silt"],
  heat: ["limpet", "squat-lobster", "eelpout", "vent-octopus", "boil-up", "hot-seep", "warm-shallows"],
} as const;

// ---- the practised forms 11.6 left open (LN2063c, LN2062d) ----------------------------------------------------------

/** A face with more of a follower's own: keywords, triggers and statics added after its plain ones. */
const plus = (face: FallFace, more: Omit<FallFace, "cost" | "body" | "does">): FallFace => ({
  ...face,
  ...(more.keywords === undefined ? {} : { keywords: [...(face.keywords ?? []), ...more.keywords] }),
  ...(more.triggers === undefined ? {} : { triggers: [...(face.triggers ?? []), ...more.triggers] }),
  ...(more.statics === undefined ? {} : { statics: [...(face.statics ?? []), ...more.statics] }),
});
/** A trick's face with its clauses replaced. */
const doing = (face: FallFace, does: readonly Clause[]): FallFace => ({ ...face, does });

/**
 * How each named card of `UNPRACTISED` is practised, from its plain face: the practised face is `of(plain)`. Written
 * as a change to the plain face, so a cost or a body moved on the plain card moves on the practised one too.
 */
const FORMS: Readonly<Record<string, (plain: FallFace) => FallFace>> = {
  // The starter's grouper holds the line.
  grouper: (f) => plus(f, { keywords: [shell(1)] }),
  // Glow.
  hatchetfish: (f) => plus(f, { keywords: [shell(1)] }),
  moray: (f) => plus(f, { keywords: [through] }),
  "firefly-squid": (f) => plus(f, { triggers: [{ when: "dies", does: [dazzleBiggest] }] }),
  "spawning-run": (f) => doing(f, [...(f.does ?? []), dazzleBiggest]),
  dazzle: (f) => doing(f, [...(f.does ?? []), draw(1)]),
  // Drift.
  grenadier: (f) => plus(f, { keywords: [gulp(1)] }),
  "brittle-star": (f) => plus(f, { statics: [{ st: "ready" }] }),
  "sea-lily": (f) => plus(f, { keywords: [rich(2)] }),
  // A waiter that feeds the fall as well as looking. Not a second look (LN2080: the pool's looks stay three, F9).
  "feather-star": (f) => plus(f, { keywords: [tend(1)] }),
  sinking: (f) => doing(f, [{ do: "sink", who: "smallest" }, feed(2), draw(1)]),
  gobble: (f) => doing(f, [...(f.does ?? []), { do: "eat", who: "smallest", n: 1 }]),
  "what-falls": (f) => doing(f, [...(f.does ?? []), draw(1)]),
  // Heat.
  "scaly-snail": (f) => plus(f, { keywords: [tend(1)] }),
  "vent-shrimp": (f) => plus(f, { triggers: [{ when: "dies", does: [vent(1)] }] }),
  "tube-worms": (f) => plus(f, { keywords: [shell(1)] }),
  jet: (f) => doing(f, [...(f.does ?? []), vent(1)]),
  spout: (f) => doing(f, [...(f.does ?? []), draw(1)]),
  // LN2075: Hot Plume stays the strongest card on the whale; practised, it never vents nothing.
  "hot-plume": (f) => doing(f, [feed(1), ...(f.does ?? [])]),
  // The bridges.
  "slime-eel": (f) => plus(f, { keywords: [gulp(1)] }),
  "glass-shrimp": (f) => plus(f, { keywords: [rich(1)] }),
  // Hairy crabs farm food on their arms (story 14, "figures from memory"): it eats a little each round it lives through.
  "hairy-crab": (f) => plus(f, { triggers: [{ when: "survives", does: [eatsOne] }] }),
  "scale-worm": (f) => plus(f, { keywords: [rich(1)] }),
  pyrosome: (f) => ({ ...f, triggers: [{ when: "joins", does: [fry(1)] }, ...(f.triggers ?? [])] }),
  "hot-light": (f) => doing(f, [{ do: "glow" }, fry(1), ...(f.does ?? []).filter((c) => c.do !== "glow")]),
  // Maren's own.
  "feel-around": (f) => doing(f, [...(f.does ?? []), anyMana]),
  grab: (f) => doing(f, [...(f.does ?? []), draw(1)]),
  "change-colour": (f) => doing(f, [...(f.does ?? []), draw(1)]),
  "out-of-the-cloud": (f) => doing(f, [...(f.does ?? []), { do: "away" }]),
  "long-jet": (f) => doing(f, (f.does ?? []).map((c) => (c.do === "damage" ? { ...c, rich: 1 } : c))),
  "pick-through": (f) => doing(f, [...(f.does ?? []), anyMana]),
};

/** The named cards this unit practises (cards.ts `UNPRACTISED` as the architect left it). */
export const PRACTISED_KEYS: readonly string[] = Object.keys(FORMS);

/** The practised face of each, from the named cards as given. Throws for a key the named cards lack. */
export function practisedForms(named: Readonly<Record<string, NamedCard>>): Readonly<Record<string, FallFace>> {
  return Object.fromEntries(
    Object.entries(FORMS).map(([key, of]) => {
      const card = named[key];
      if (card === undefined) throw new Error(`no named card ${key} to practise`);
      return [key, of(card.data.faces[0])];
    }),
  );
}

/** The named cards with this unit's practised forms in place: what cards.ts `NAMED_CARDS` holds. */
export function withPractised(named: Readonly<Record<string, NamedCard>>): Readonly<Record<string, NamedCard>> {
  const forms = practisedForms(named);
  return Object.fromEntries(
    Object.entries(named).map(([key, card]) => {
      const practised = forms[key];
      return [key, practised === undefined ? card : { ...card, data: { ...card.data, faces: [card.data.faces[0], practised] } }];
    }),
  );
}

/** The slice whole (11.4): the named cards practised, and the eighteen. What the pack builds its cards from. */
export const sliceCards = (named: Readonly<Record<string, NamedCard>>): Readonly<Record<string, NamedCard>> => ({ ...withPractised(named), ...POOL_CARDS });
