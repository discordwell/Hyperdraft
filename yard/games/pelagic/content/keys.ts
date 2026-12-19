// The probe pack's keys (the T4 architect, round 1, 2026-12-19): every card, keepsake, foe, fight, status, stop kind
// and kit piece the plan's counts name (docs/yard/pelagic/mechanic/synthesis.md 14.5), so the units build against one
// list. Keys are roles and plain animals, never a cast name or a word of the title (test/story.test.ts's rule for the
// bible, held here too): Bosun is the starter's grouper, Whisk its goatfish, the bosses `boss-1` to `boss-3`.
// Shared: nobody edits it but the integrator. The pool unit's eighteen new cards and ten new keepsakes stay keyed in
// its own files (content/pool.ts `POOL`, content/keepsakes.ts `POOL_KEEPSAKES`); the integrator joined them where the
// pack reads them (content/cards.ts `NAMED_CARDS`, mechanics/fall/data.ts `KEEPSAKES_FALL`), not into these lists.

import type { CaseTier } from "../../../packages/core/src/index.ts";
import type { Colour, Family } from "../mechanics/types.ts";

// ---- cards (8.1, 11.1, 11.4) ---------------------------------------------------------------------------------------

/** The starter's kinds (11.1): Bosun, Whisk, Rockfish, Curl Up, Nip. */
export const STARTER_KINDS = ["grouper", "goatfish", "rockfish", "curl-up", "nip"] as const;

/** The basic sources, one a colour: added and removed freely between fights (11.2), never offered, removed or practised. */
export const BASIC: Readonly<Record<Colour, string>> = { glow: "source-glow", drift: "source-drift", heat: "source-heat" };

/**
 * The starter (11.1), fourteen cards: three Glow sources, three Drift sources, Bosun, Whisk, three Rockfish, Curl Up,
 * two Nip.
 */
export const STARTER: readonly string[] = [
  BASIC.glow, BASIC.glow, BASIC.glow,
  BASIC.drift, BASIC.drift, BASIC.drift,
  "grouper", "goatfish", "rockfish", "rockfish", "rockfish", "curl-up", "nip", "nip",
];

/** The pool's 38 named cards (8.1), by line. The slice's other 18 are the pool unit's (11.4, LN2063a). */
export const NAMED = {
  glow: ["lanternfish", "hatchetfish", "moray", "firefly-squid", "lantern-shark", "spawning-run", "dazzle"],
  drift: ["sea-cucumber", "grenadier", "brittle-star", "sea-lily", "feather-star", "pelican-eel", "settle", "sinking", "gobble", "what-falls"],
  heat: ["scaly-snail", "vent-shrimp", "tube-worms", "vent-keeper", "jet", "spout", "hot-plume"],
  bridges: ["slime-eel", "glass-shrimp", "hairy-crab", "scale-worm", "pyrosome", "hot-light"],
  own: ["feel-around", "grab", "change-colour", "black-water", "jet-away", "out-of-the-cloud", "long-jet", "pick-through"],
} as const;

/** The slice's shape (11.4): what each colour holds once the pool unit's cards are in, and the bridges and Maren's own. */
export const SLICE = {
  colour: { cards: 14, followers: 8, tricks: 4, sources: 2 },
  bridges: 6,
  own: 8,
  /** Cards beside the starter's kinds and the basics: 3 x 14 + 6 + 8. */
  cards: 56,
} as const;

/** The token a card makes (a fry: 1/1, Shoal). It has no card of its own. */
export const FRY = "fry";

// ---- keepsakes (8.3) -----------------------------------------------------------------------------------------------

/** The twelve named keepsakes: ten of round 1's pool and the two bosses' own. The pool unit writes the slice's ten more. */
export const KEEPSAKES = [
  "glass-bottle", "mussel-shell", "old-shell", "squirt", "comb-of-light", "shark-tooth", "hollow-stone", "warm-stone", "lantern-shard", "blot",
] as const;
export const BOSS_KEEPSAKES = ["boss-1-keepsake", "boss-2-keepsake"] as const;
/** The slice's keepsake pool beside the bosses' own (8.3, 16 #27). */
export const KEEPSAKE_POOL = 20;

// ---- the hunts (10; 14.5; bible/story.ts `chart`) --------------------------------------------------------------------

/** The six kinds of kin (14.5). */
export const KIN = ["kin-squid", "kin-thread", "kin-light", "kin-drawn", "kin-hagfish", "kin-isopod"] as const;

/**
 * The twenty fights (14.5): three plain fights an act, hard fights 3, 3 and 2, and the three bosses. A fight's key is
 * the story's page key (`chart`), its family the chart's; each has a hunter of its own, `hunter-<key>`.
 */
export const FIGHTS: readonly { readonly key: string; readonly act: 1 | 2 | 3; readonly tier: CaseTier; readonly family: Family }[] = [
  { key: "a1-first-stragglers", act: 1, tier: "normal", family: "flashes" },
  { key: "a1-first-threads", act: 1, tier: "normal", family: "threads" },
  { key: "a1-first-fangs", act: 1, tier: "normal", family: "teeth" },
  { key: "a1-long", act: 1, tier: "elite", family: "threads" },
  // Section 9's example fight: the blue shark, 24 health, no kin.
  { key: "a1-shark", act: 1, tier: "elite", family: "teeth" },
  { key: "a1-biggest", act: 1, tier: "elite", family: "flashes" },
  { key: "a2-first-lamp", act: 2, tier: "normal", family: "lure" },
  { key: "a2-first-teeth", act: 2, tier: "normal", family: "jaws" },
  { key: "a2-first-cold", act: 2, tier: "normal", family: "flashes" },
  { key: "a2-fangtooth", act: 2, tier: "elite", family: "jaws" },
  { key: "a2-red", act: 2, tier: "elite", family: "lure" },
  { key: "a2-giant", act: 2, tier: "elite", family: "eye" },
  { key: "a3-first-slime", act: 3, tier: "normal", family: "slime" },
  { key: "a3-first-shells", act: 3, tier: "normal", family: "legs" },
  { key: "a3-first-frozen", act: 3, tier: "normal", family: "flashes" },
  { key: "a3-unfed", act: 3, tier: "elite", family: "legs" },
  { key: "a3-spider", act: 3, tier: "elite", family: "legs" },
  // The bosses (10): Broadbill, Auntie Glim, Carmine on the whale (it opens on a fall of 20 with the kit).
  { key: "boss-1", act: 1, tier: "boss", family: "teeth" },
  { key: "boss-2", act: 2, tier: "boss", family: "lure" },
  { key: "boss-3", act: 3, tier: "boss", family: "flashes" },
];

/** A fight's hunter's key. */
export const hunterOf = (fight: string): string => `hunter-${fight}`;

/** The 26 foes (14.5): a hunter for each fight, and the six kin. */
export const FOES: readonly string[] = [...FIGHTS.map((f) => hunterOf(f.key)), ...KIN];

/** Who comes to the whale (story 7.6; draft-2 11.4): followers with no card, on Maren's side as Carmine's fight opens. */
export const KIT = ["kit-first", "kit-freed", "kit-sparks", "kit-deserter", "kit-deserter-late", "kit-unfed", "kit-pigs"] as const;

// ---- statuses (8.4): the chassis's table; New, Rested and Glowing are the fall's view of its own -----------------------

/** The statuses that stand on a chassis unit (Maren, a foe), as the pack's status table states them. */
export const STATUS = {
  inked: "inked", // Maren: one stack an ink this fight
  away: "away", // Maren, this round
  grown: "grown", // a foe: what it ate (and the hunter's Grow); hitBonus, so a shown strike reads true (6.4 item 4)
  bold: "bold", // the hunter: the sum of Bold's rises; hitBonus
  dazzled: "dazzled", // a kin, this round: it cannot block
  grabbed: "grabbed", // a kin, this round: it neither acts nor blocks
} as const;
/** The nine of 8.4, the three that are the fall's view and the six above. */
export const STATUSES_SHOWN = ["new", "rested", "grown", "dazzled", "grabbed", "glowing", "bold", "inked", "away"] as const;

// ---- the map (draft-2 11.1, kept by 12) ------------------------------------------------------------------------------

/** The map's kinds of stop; the act's last fight is core's `LAST_STOP`. */
export const STOP = { fight: "fight", hard: "hard", unknown: "unknown", treasure: "treasure", shop: "shop", rest: "rest" } as const;
