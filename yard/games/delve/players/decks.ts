// The forks' decks (bible/forks.json), ported from docs/yard/delve/mechanic/synthesis/sim.ts's specs (`starterSpec`,
// `BASE`, `ADDS`, `baseOf`, `deckFor`) into the probe pack's card kinds (mechanics/course/kinds.ts). The simulation's
// ids differ from the kinds' in four places: its `whet`, `clear`, `glare` and `ring` are Hone, Set a Prop, Dazzle and
// Burst the Vein, here `hone`, `prop`, `dazzle` and `burst`. A tier is the instance tier of types.ts (1 stone to 4
// roots-metal); the simulation lists the same numbers.
//
// A deck is a list in a fixed order: a card's place in it is its uid's place in the run, so two decks that differ in
// one card at one place (a Brace in the Lampstone's place; the starter plus a spike against the starter plus a Pick)
// shuffle alike on one seed. The forks' controls rely on that ("the same deck and draws").
//
// A road's deck for a whole run (T4 round 4; the forks mason-blow, temper-step and light-room) is the starter and its
// road's first-morning seed (content/seeds.ts), each at the starter's tier: `seedDeck`. The run adds the rest as it
// goes (players/runs.ts).

import type { DelveArchetype, Place, Road, Tier } from "../mechanics/types.ts";
import type { KeepsakeKey, PoolKey } from "../content/pool/skeleton.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { KINDS, STARTER } from "../mechanics/course/kinds.ts";
import { SEEDS } from "../content/seeds.ts";

export type DeckCard = { readonly key: KindKey; readonly tier: Tier };

/** [kind, tier, copies]: sim.ts's `Spec` in the kinds' words. */
type Spec = readonly (readonly [KindKey, Tier, number?])[];

/**
 * The archetypes with a deck by place, which the settled forks play fight by fight (sim.ts). The cairn road has none: it
 * is played in whole runs from its seed. The pool's quarry (A3 r1) is no fork's: it has none either.
 */
export type PlaceArchetype = Exclude<DelveArchetype, "cairn" | "quarry">;

export const ARCHETYPES: readonly PlaceArchetype[] = ["edge", "mason", "lamplight", "lode"];

/** Each archetype's spike (sim.ts `SPIKE_OF`). */
export const SPIKE_OF: Readonly<Record<PlaceArchetype, KindKey>> = { edge: "temper", mason: "fold", lamplight: "lightroom", lode: "lode" };

/** The four spikes, in the archetypes' order. */
export const SPIKES: readonly KindKey[] = ARCHETYPES.map((a) => SPIKE_OF[a]);

/**
 * Wren's full health by place for a fight played alone: sim.ts `PLACES` (70, 80, 90). The probe pack's economy holds
 * the first (`maxHp` 70); the later two stand in for the run layer's growth, which T4 does not build.
 */
export const PLACE_HP: Readonly<Record<Place, number>> = { fell: 70, salt: 80, hall: 90 };

/** The Salt's and the Hall's base, as sim.ts `BASE` lists them before the starter's Lampstone is carried in. */
const BASE: Readonly<Record<Exclude<Place, "fell">, Spec>> = {
  salt: [["pick", 2, 2], ["chisel", 2, 1], ["mattock", 2, 1], ["brace", 2, 3], ["swing", 1, 1], ["hone", 1, 1], ["wall", 2, 1], ["prop", 1, 1]],
  hall: [["pick", 3, 2], ["chisel", 3, 1], ["mattock", 3, 1], ["brace", 3, 2], ["swing", 1, 2], ["hone", 1, 1], ["wall", 3, 1], ["prop", 1, 1]],
};

/** What each archetype has taken by each place (sim.ts `ADDS`). The Fell's decks hold no spike; the later ones do. */
const ADDS: Readonly<Record<PlaceArchetype, Readonly<Record<Place, Spec>>>> = {
  edge: {
    fell: [["hone", 1], ["pick", 2, 2], ["swing", 1]],
    salt: [["grain", 1], ["mattock", 2], ["pick", 2], ["temper", 1], ["chisel", 2]],
    hall: [["grain", 1, 2], ["mattock", 4], ["pick", 4], ["temper", 1], ["chisel", 3], ["sledge", 3]],
  },
  mason: {
    fell: [["wall", 1, 1], ["topple", 1, 2], ["brace", 1]],
    salt: [["wall", 2, 2], ["topple", 1], ["fold", 2], ["grain", 1], ["brace", 2]],
    hall: [["wall", 3, 2], ["topple", 1, 2], ["fold", 3], ["grain", 1], ["brace", 3]],
  },
  // 2026-12-24: these held False Dawn, which no run finds any more; Lamp in the Eyes has its place.
  lamplight: {
    fell: [["lamp", 1], ["dazzle", 2], ["ineyes", 1], ["dazzle", 1]],
    salt: [["lamp", 1], ["dazzle", 2, 2], ["ineyes", 1], ["lightroom", 1], ["grain", 1]],
    hall: [["lamp", 1], ["dazzle", 3, 2], ["ineyes", 1], ["lightroom", 1], ["grain", 1], ["sledge", 3]],
  },
  lode: {
    fell: [["mattock", 1], ["muffle", 1], ["burst", 1], ["pick", 2]],
    salt: [["mattock", 2], ["muffle", 1], ["burst", 1], ["lode", 1], ["grain", 1]],
    hall: [["mattock", 3], ["muffle", 1], ["burst", 1, 2], ["lode", 1], ["grain", 1], ["pick", 4]],
  },
};

const expand = (spec: Spec): DeckCard[] => spec.flatMap(([key, tier, copies]) => Array.from({ length: copies ?? 1 }, () => ({ key, tier })));

/** The starter (kinds.ts `STARTER`) at the starting tier: stone, as X4b's `Tuning.starterTier` 1 has it. */
export function starterDeck(starterTier: Tier): DeckCard[] {
  return STARTER.map((key) => ({ key, tier: starterTier }));
}

/** The place's base as the run has it: the starter's Lampstone carried in place of the base's first Brace (sim.ts `baseOf`). */
function baseOf(place: Exclude<Place, "fell">): Spec {
  let swapped = false;
  const out: [KindKey, Tier, number][] = [];
  for (const [key, tier, copies] of BASE[place]) {
    if (key === "brace" && !swapped) {
      swapped = true;
      if ((copies ?? 1) > 1) out.push([key, tier, (copies ?? 1) - 1]);
      out.push(["lamp", 1, 1]);
    } else out.push([key, tier, copies ?? 1]);
  }
  return out;
}

/**
 * A deck by name for a place (sim.ts `deckFor`): "starter"; "starter+<kind>" (the starter with that card at the
 * starting tier added last, so it takes the same place in every such deck); or an archetype's deck, the place's base
 * (the starter on the Fell) and what that archetype has taken by then.
 */
export function deckFor(name: string, place: Place, starterTier: Tier): DeckCard[] {
  const starter = starterDeck(starterTier);
  if (name === "starter") return starter;
  if (name.startsWith("starter+")) return [...starter, ...name.slice("starter+".length).split("+").map((k) => ({ key: kindKey(k), tier: starterTier }))];
  const a = ARCHETYPES.find((x) => x === name);
  if (a === undefined) throw new Error(`no deck "${name}": a deck is "starter", "starter+<kind>" or one of ${ARCHETYPES.join(", ")}`);
  return [...(place === "fell" ? starter : expand(baseOf(place))), ...expand(ADDS[a][place])];
}

/**
 * A road's deck as a run starts it (content/seeds.ts; synthesis 4.3, promise 31): the starter, then the road's seed, each
 * card at the starter's tier. The seed comes last, so the starter's cards keep their places in every road's deck.
 */
export function seedDeck(road: Road, starterTier: Tier): DeckCard[] {
  const seed = SEEDS.find((s) => s.road === road);
  if (seed === undefined) throw new Error(`no first-morning seed for the road "${road}" (content/seeds.ts)`);
  return [...starterDeck(starterTier), ...seed.cards.map((key) => ({ key, tier: starterTier }))];
}

/** The deck with every `from` swapped for a `to` of the same tier, each in its place (fork fell-light's Brace control). */
export function swapped(deck: readonly DeckCard[], from: KindKey, to: KindKey): DeckCard[] {
  return deck.map((c) => (c.key === from ? { key: to, tier: c.tier } : c));
}

function kindKey(k: string): KindKey {
  if (!(k in KINDS)) throw new Error(`no card kind "${k}" (mechanics/course/kinds.ts)`);
  return k as KindKey;
}

// ---- the pool's best decks (A3 r1; LN166) -------------------------------------------------------------------------------

/**
 * One archetype's best deck at a run's end in the Old Country, after Tansy's removals (the pool's synthesis 10.3): its
 * cards by the decided pool's keys (content/pool/skeleton.ts), what the forge raises first, and its keepsakes. LN166 (2):
 * a card worth its partner is measured as a pair, in a deck that holds the partner; these are the decks the routes and
 * the census read a road's cards in. A3 r1, author-2-p-rules, 2026-12-12; draft decks, tuned on the built pool.
 */
export type BestDeck = { readonly cards: readonly PoolKey[]; readonly forgeFirst: readonly PoolKey[]; readonly keepsakes: readonly KeepsakeKey[] };

const times = (k: PoolKey, n: number): PoolKey[] => Array.from({ length: n }, () => k);

export const BEST_DECKS: Readonly<Record<DelveArchetype, BestDeck>> = {
  cairn: {
    cards: [...times("drive", 2), ...times("cairn", 2), "waymark", "standing", "heaped", "guide", "capstone", "foot", "landslide", "counting", "behindstones", "spit", "swing", "mattock", ...times("brace", 2)],
    forgeFirst: ["drive", "mattock"],
    keepsakes: ["mallet", "masongloves", "dovetail"],
  },
  mason: {
    cards: ["fold", ...times("wall", 3), "turf", "hurdle", "rampart", "buttress", "gatepost", "raisecourse", "staggered", "rebuild", "topple", "behindwall", "prop", "mattock", ...times("brace", 2)],
    forgeFirst: ["fold", "wall", "turf", "hurdle", "rampart"],
    keepsakes: ["crook", "masonplumb", "annex"],
  },
  // A3 r2 fixer (the referee's F11): under the card bar only a card works an edge, so the Anvil, a maker that stands, takes
  // the Hatchet's place; the census reads the edge road with it (players/census.ts).
  edge: {
    cards: ["temper", ...times("pick", 3), "mattock", "chisel", "hammer", "anvil", "crowbar", "hone", "drawedge", "edgeonedge", "heirloom", "mark", "brace"],
    forgeFirst: ["mattock", "chisel", "hammer", "crowbar", "heirloom", "pick"],
    keepsakes: ["stamp", "file", "bellows"],
  },
  lamplight: {
    cards: ["lightroom", "mirror", ...times("lamp", 2), ...times("glowworm", 2), "moonstone", "niche", ...times("ineyes", 2), "dazzle", "noon", "cast", "eyes", "mattock", ...times("brace", 2)],
    forgeFirst: ["ineyes"],
    keepsakes: ["everlit", "glowglass", "sunstone"],
  },
  lode: {
    cards: [...times("burst", 2), "motherlode", "gad", "auger", "follow", "dowsing", "cart", "echo", "tailings", "lode", "shake", "muffle", "paydirt", "mattock", ...times("brace", 2), "lamp"],
    forgeFirst: ["burst", "auger", "mattock"],
    keepsakes: ["bottomless", "ropebell", "echostone"],
  },
  quarry: {
    cards: [...times("wedge", 3), ...times("featherplug", 2), "runcrack", "split", "shatter", "bar", "brittle", "faultline", "drill", "holdsplit", "swing", ...times("brace", 2), "wall", "lamp"],
    forgeFirst: ["wedge"],
    keepsakes: ["wedgebag", "splitting", "crackedbell"],
  },
};

/** Keld's bench's kinds (content/map.ts `BENCH`): a starter kind among them may join a deck beyond the starter's copies. */
const BENCH_KINDS: ReadonlySet<string> = new Set(["cairn", "wall", "lamp"]);

/**
 * How a run reaches a best deck from the starter: the starter's cards it must remove at Tansy's door, and the starter
 * kinds it holds more of than the starter and the bench can give (empty for a deck a run can build). The referee's
 * finding 15: each best deck leans on several removals at a door whose price rises.
 */
export function bestDeckReach(deck: BestDeck): { readonly removals: number; readonly unreachable: readonly PoolKey[] } {
  const starter = new Map<string, number>();
  for (const k of STARTER) starter.set(k, (starter.get(k) ?? 0) + 1);
  const held = new Map<string, number>();
  for (const k of deck.cards) held.set(k, (held.get(k) ?? 0) + 1);
  let removals = 0;
  for (const [k, n] of starter) removals += Math.max(0, n - (held.get(k) ?? 0));
  const unreachable = [...held].filter(([k, n]) => starter.has(k) && !BENCH_KINDS.has(k) && n > starter.get(k)!).map(([k]) => k as PoolKey);
  return { removals, unreachable };
}

/** A best deck as cards a run deals, at `tier`: the kinds the pack holds, and the decided cards not yet in it. */
export function bestDeckFor(a: DelveArchetype, tier: Tier): { readonly deck: readonly DeckCard[]; readonly unwritten: readonly PoolKey[] } {
  const cards = BEST_DECKS[a].cards;
  return { deck: cards.filter((k) => k in KINDS).map((k) => ({ key: k as KindKey, tier })), unwritten: [...new Set(cards.filter((k) => !(k in KINDS)))] };
}
