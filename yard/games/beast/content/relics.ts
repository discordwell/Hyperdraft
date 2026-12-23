// The pool's trophies (A3 r1, P-trophies, 2026-12-17; the run's results/A3/r1/p0/synthesis.md section 6 and
// results/A3/r1/p1/contract.md): every trophy as a relic, with its name and rarity, and no words written by hand (TT-0.3).
//
// A trophy's words are rendered from the data its rule reads (core `relicText`: `says`, else its module's
// `Mechanic.relicText`, else its passives'): the cage's family that builds its rule words it (mechanics/cage/ops/family.ts
// `trophies`; who builds each is content/pool/skeleton.ts `TROPHIES[key].builder`), the probe's thirteen by the cage
// itself and the dare's by the dare. So `engine.text-from-data` holds every trophy's words to its numbers.
//
// Four act through core's own passives and nothing reads them by id: Snack Bag (heal after a fight won), Clipboard (draw as
// a fight starts), Sticky Note (core `endOfTurnKeep`) and Reading Glasses (core `economy` `studyUpgrades`). Every other
// trophy's passives are empty: the cage and the dare read it by its id at the point its rule names. The numbers the cage's
// trophies of P-trophies act on are `TROPHY_NUMBERS`, carried on each relic as its `mech` (core `RelicDef.mech`), and
// mechanics/cage/trophies.ts acts and words from the same table.
//
// Rarity (synthesis 6): 17 common, 19 uncommon, 12 rare, 10 boss (offered three at a time after a boss, never dropped or
// sold: core `relicPool`; A3 r2 adds Feedback Loop, and its referee's G2 Everything Must Go); Nan's shelf (`fence`) holds none until ask A3-run-trophies lands (Knitting Basket, Tea Cosy).

import type { Passives, RelicDef, RelicRarity } from "../../../packages/core/src/index.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { TROPHY_KEYS } from "../mechanics/types.ts";
import { trophyId } from "./keys.ts";

/** A trophy's name and rarity: the chassis's three, a boss's, or Nan's shelf (`fence`: sold at the hatch, never dropped). */
export type Trophy = { readonly name: string; readonly rarity: RelicRarity };

export const TROPHIES: Readonly<Record<TrophyKey, Trophy>> = {
  // ---- common (17) ----
  chalk: { name: "The Stick of Chalk", rarity: "common" },
  biscuit: { name: "The Biscuit Tin", rarity: "common" },
  ring_light: { name: "Ring Light", rarity: "common" },
  stunt_mat: { name: "Stunt Mat", rarity: "common" },
  boombox: { name: "Old Boombox", rarity: "common" },
  creepy_doll: { name: "Creepy Doll", rarity: "common" },
  bedtime: { name: "Bedtime Story", rarity: "common" },
  glow_stick: { name: "Glow Stick", rarity: "common" },
  clicker: { name: "Clicker", rarity: "common" },
  toolbox: { name: "Toolbox", rarity: "common" },
  hard_hat: { name: "Hard Hat", rarity: "common" },
  poker_chip: { name: "Poker Chip", rarity: "common" },
  gift_bag: { name: "Gift Bag", rarity: "common" },
  donation_box: { name: "Donation Box", rarity: "common" },
  snack_bag: { name: "Snack Bag", rarity: "common" },
  clipboard: { name: "Clipboard", rarity: "common" },
  night_vision: { name: "Night-Vision Camera", rarity: "common" },
  // ---- uncommon (19) ----
  indoor: { name: "Indoor Voice", rarity: "uncommon" },
  // Synthesis 6.2 (B8): it draws on every big card now, so it moves up from common.
  popper: { name: "Party Popper", rarity: "uncommon" },
  padlock: { name: "The Old Padlock", rarity: "uncommon" },
  spare_key: { name: "Spare Key", rarity: "uncommon" },
  padded: { name: "The Padded Cage", rarity: "uncommon" },
  confetti: { name: "Confetti Cannon", rarity: "uncommon" },
  pleaser: { name: "Crowd Pleaser", rarity: "uncommon" },
  double: { name: "Double or Nothing", rarity: "uncommon" },
  whistle: { name: "Whistle", rarity: "uncommon" },
  laugh_track: { name: "Laugh Track", rarity: "uncommon" },
  catch_release: { name: "Catch and Release", rarity: "uncommon" },
  foam_finger: { name: "Foam Finger", rarity: "uncommon" },
  velvet_rope: { name: "Velvet Rope", rarity: "uncommon" },
  name_tags: { name: "Name Tags", rarity: "uncommon" },
  folding_chairs: { name: "Folding Chairs", rarity: "uncommon" },
  gaffer: { name: "Gaffer Tape", rarity: "uncommon" },
  tally_wall: { name: "The Tally Wall", rarity: "uncommon" },
  prop_box: { name: "Prop Box", rarity: "uncommon" },
  sticky_note: { name: "Sticky Note", rarity: "uncommon" },
  // ---- rare (12) ----
  earplugs: { name: "Earplugs", rarity: "rare" },
  mixed_bag: { name: "Mixed Bag", rarity: "rare" },
  teleprompter: { name: "Teleprompter", rarity: "rare" },
  studio_audience: { name: "Studio Audience", rarity: "rare" },
  echo_chamber: { name: "Echo Chamber", rarity: "rare" },
  night_light: { name: "Night Light", rarity: "rare" },
  blackout: { name: "Blackout Curtains", rarity: "rare" },
  collector_shelf: { name: "Collector's Shelf", rarity: "rare" },
  prize_wheel: { name: "The Prize Wheel", rarity: "rare" },
  // A3 r2 referee (G2): the Giveaway's maker trophy.
  must_go: { name: "Everything Must Go", rarity: "rare" },
  turnstile: { name: "Turnstile", rarity: "rare" },
  reading_glasses: { name: "Reading Glasses", rarity: "rare" },
  // ---- boss (10): each with a price of its own (P1), offered after a boss (ask G2-boss-trophies) ----
  // Synthesis 6.4 (B14): no "first" any more, at the boss tier.
  bullhorn: { name: "The Bullhorn", rarity: "boss" },
  second_camera: { name: "Second Camera", rarity: "boss" },
  seekers_lamp: { name: "The Seeker's Lamp", rarity: "boss" },
  clown_car: { name: "Clown Car", rarity: "boss" },
  commentary: { name: "Running Commentary", rarity: "boss" },
  late_checkout: { name: "Late Checkout", rarity: "boss" },
  prize_budget: { name: "Prize Budget", rarity: "boss" },
  found_footage: { name: "Found Footage", rarity: "boss" },
  clearance: { name: "Clearance Sale", rarity: "boss" },
  // A3 r2 (judge-bold B19; L21: a relic that takes a limit off the defining mechanic so a player can go all in).
  feedback_loop: { name: "Feedback Loop", rarity: "boss" },
};

/**
 * The numbers each trophy whose rule mechanics/cage/trophies.ts builds acts on (synthesis 6, every one a draft number
 * set high, to be tuned down from strong). The rule and its words read this one table; each relic carries its entry as
 * its `mech`. Shares are in basis points of a whole, as the cage's tuning keeps them.
 */
export const TROPHY_NUMBERS = {
  /** Old Boombox: the big noise each fight's first turn starts with. */
  boombox: { noise: 4 },
  /**
   * Clicker: the heads a card that counts heads in the cage counts more than there are, on an empty cage too. 2026-12-22 (the
   * trophies round): it gave 2 Block for each thing that ran in, the same small help to every deck, and saved a Crowd deck
   * no health at all (68 fights).
   */
  clicker: { heads: 2 },
  /** Toolbox: bars up as each fight starts. */
  toolbox: { bars: 8 },
  /**
   * Hard Hat: Block as each turn ends for every `per` bars up, before the door takes any. 2026-12-22 (the trophies round): it
   * gave 4 Block at each door, to every deck alike. For every 5 bars it was worth twice what any other trophy is to a deck
   * that builds its bars; for every 2 that deck lost next to nothing in a Hard room.
   */
  hard_hat: { block: 1, per: 10 },
  /**
   * Night-Vision Camera: the bars a thing that runs in puts up for each Creeped Out on it. 2026-12-22 (the trophies round):
   * it showed the intents of things that hide, which most rooms have none of. A Creeped Out deck has Fright to spare and no
   * bars as its landing runs things in: the same stack as Fright on every aimed card saved it no health (160 fights), as
   * bars 4 a fight (120).
   */
  night_vision: { bars: 1 },
  /**
   * The Padded Cage: a card of the big noise's size gives its Loud, as it lands, this many times in Block. 2026-12-22
   * (the trophies round): it let a burst's things out at three quarters of their nerve, and was the least wanted trophy of all.
   */
  padded: { times: 1 },
  /**
   * Double or Nothing: with `at` Hype or more, every Hype he gains counts this many times. 2026-12-22 (the trophies round):
   * it paid a won dare twice, and half the runs met no dare by the end of Act 1 ("I never met a dare, so it felt like no
   * prize").
   */
  double: { at: 10, times: 2 },
  /** Whistle: bars each card of the big noise's size puts up as its noise lands. */
  whistle: { bars: 3 },
  /**
   * Laugh Track: Hype for every `per` panic a calm takes off the cage. 2026-12-21 (LN743): every 1, was every 2, so the
   * starter's Duck, which takes half as much off, gives what it gave, and a found calm gives twice that.
   */
  laugh_track: { hype: 1, per: 1 },
  /** Catch and Release: Hype for each thing a burst lets out. */
  catch_release: { hype: 3 },
  /**
   * Foam Finger: Hype for each thing that runs into the cage after another this turn (A3 r2, judge-sameness 1.4: Hype
   * for every run-in was The Crowd Goes Wild's count, every thing a won fight cages having run in once; the chain is the
   * Crowd's own to arrange).
   */
  foam_finger: { hype: 2 },
  /** Folding Chairs (the fixer's F1, no cap): bars a door leaves standing for each head it shuts on. */
  folding_chairs: { bars: 2 },
  /**
   * The Tally Wall: Block as each fight starts, `block` for every `every` things shut in this run, counted as Tally Marks
   * counts them (2026-12-22, the cards round; Block and not bars: A3 r2, judge-sameness 5 and LN171).
   */
  tally_wall: { block: 2, every: 5 },
  /** Prop Box: Fright more on an aimed card's thing, for each status and mark on it. */
  prop_box: { fright: 2 },
  /** Teleprompter: a card drawn at each turn's start for every `per` Hype. */
  teleprompter: { per: 10 },
  /**
   * Studio Audience: Hype as each fight starts, for each head in the block's biggest cell (A3 r2, judge-bold B17: no
   * threshold, L124; the block's job a person can say, ask T5-block-job).
   */
  studio_audience: { hype: 2 },
  /** Echo Chamber: the share of a turn's big noise that carries into the next turn, rounded down. */
  echo_chamber: { carryBps: 5000 },
  /** Turnstile: cards drawn for each door shut in the middle of a turn. */
  turnstile: { draw: 2 },
  /** Second Camera: what a card that reads Hype reads it times; its price, the Loud more on every card aimed. */
  second_camera: { times: 2, loud: 1 },
  /**
   * The Seeker's Lamp: the times each Jittery counts; its price, the push more of a thing aimed at this fight (A3 r2,
   * judge-sameness 1.3: 4 Fright on every aimed card was Jittery's act whole on every thing from the first turn, with no
   * card to place it, and it paid for the starter's Surprise!, LN297; as Jittery's multiplier it pays only for the Jittery
   * the player put on, as Collector's Shelf multiplies Special Guest).
   */
  seekers_lamp: { times: 3, push: 2 },
  /** Late Checkout: its price, the health more a held door costs; it gives Block equal to the health the hold cost. */
  late_checkout: { price: 2 },
  /**
   * Feedback Loop (A3 r2, judge-bold B19): the share of each turn's big noise that carries into the next, all of it, so the
   * noise never falls in a fight; its price, a card of the big noise's size lands its noise once more on what is in the cage.
   */
  feedback_loop: { carryBps: 10000 },
} as const satisfies Partial<Readonly<Record<TrophyKey, Readonly<Record<string, number>>>>>;

/**
 * The trophies that carry the big noise into the next turn: each one whose numbers give a `carryBps`. The cage's rule
 * carries the biggest share held (mechanics/cage/trophies.ts), and the big noise's sentence on the screen names each
 * (A3 r2 referee, G4: the sentence named Echo Chamber alone, and under Feedback Loop the noise never falls).
 */
export const NOISE_CARRIERS: readonly TrophyKey[] = (Object.keys(TROPHY_NUMBERS) as TrophyKey[]).filter((k) => "carryBps" in (TROPHY_NUMBERS as Readonly<Record<string, object>>)[k]!);

/** The share of a turn's big noise a carrier carries, in basis points. */
export const carryBpsOf = (k: TrophyKey): number => (TROPHY_NUMBERS as unknown as Readonly<Record<string, { readonly carryBps?: number }>>)[k]?.carryBps ?? 0;

/** Snack Bag, Clipboard, Sticky Note and Reading Glasses act through core (synthesis 6, "core"): their passives, their numbers. */
export const TROPHY_PASSIVES: Partial<Readonly<Record<TrophyKey, Passives>>> = {
  // A fight won heals 4: health carries from fight to fight (content/index.ts `healAfterCase` is none).
  snack_bag: { triggers: [{ on: "caseClosed", when: null, effect: [{ op: "heal", amount: 4 }] }], statics: [] },
  // Two cards drawn as each fight starts, before the first turn's five.
  clipboard: { triggers: [{ on: "encounterStart", when: null, effect: [{ op: "draw", n: 2 }] }], statics: [] },
  // The fixer's F1: one card, the leftmost; keeping the whole hand would do the Volume's pocket readers' job.
  sticky_note: { triggers: [], statics: [{ mod: "endOfTurnKeep", which: "leftmost", to: "hand" }] },
  // A Read stop makes one card more better.
  reading_glasses: { triggers: [], statics: [{ mod: "economy", field: "studyUpgrades", delta: 1 }] },
};

const NO_PASSIVES: Passives = { triggers: [], statics: [] };

/** The relic a trophy makes: `beast_<key>`, its name and rarity, its passives where core acts it, its numbers as `mech`. */
export function relicDefOf(k: TrophyKey): RelicDef {
  const mech = (TROPHY_NUMBERS as Partial<Readonly<Record<TrophyKey, Readonly<Record<string, number>>>>>)[k];
  return { id: trophyId(k), name: TROPHIES[k].name, rarity: TROPHIES[k].rarity, passives: TROPHY_PASSIVES[k] ?? NO_PASSIVES, ...(mech === undefined ? {} : { mech }) };
}

/** Every trophy, in types.ts's order (the probe's fifteen first, then the pool's). */
export const RELICS: readonly RelicDef[] = TROPHY_KEYS.map(relicDefOf);

/**
 * Nan's ten (synthesis 6, "Nan's opening"; LN125, LN364): the trophies the run's first choice draws `NAN_DRAWS` of (core
 * `FirstChoice.drawRelics`; A3 r2, ask A3-nan-draw). 2026-12-23, the coordinator: here only what does something with the
 * cards he starts with, for a player whose three held Night-Vision Camera found it "does nothing at all with starting
 * cards". The Biscuit Tin, the Boombox, Clicker, the Poker Chip, Gift Bag and the Camera left her box for it, and come
 * later in a run as every other trophy does (test/nan-first.test.ts plays each of the ten with the starting deck).
 */
export const NAN_TEN: readonly TrophyKey[] = ["creepy_doll", "toolbox", "snack_bag", "clipboard", "name_tags", "sticky_note", "folding_chairs", "padlock", "spare_key", "chalk"];

/** How many of Nan's ten the opening offers: three, so no given one shows in half the runs (LN340: under 67%). */
export const NAN_DRAWS = 3;

/**
 * Those of the ten that act in every fight of any deck: one is in every opening (core `FirstChoice.sureRelics`). 2026-12-22,
 * the coordinator: "at least one must do something with the first deck". The other six act where a fight gives them the
 * chance: a cage of two, bars to spare, a door held, a card kept.
 */
export const NAN_SURE: readonly TrophyKey[] = ["creepy_doll", "toolbox", "snack_bag", "clipboard"];
