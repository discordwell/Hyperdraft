// The pool's trophies (A3 r1, P-trophies, 2026-12-17; the run's results/A3/r1/p0/synthesis.md section 6 and
// results/A3/r1/p1/contract.md): every trophy as a relic, with its name and rarity, and no words written by hand (TT-0.3).
//
// A trophy's words are rendered from the data its rule reads (core `relicText`: `says`, else its module's
// `Mechanic.relicText`, else its passives'): the cage's family that builds its rule words it (mechanics/cage/ops/family.ts
// `trophies`), the probe's thirteen by the cage
// itself and the dare's by the dare. So `engine.text-from-data` holds every trophy's words to its numbers.
//
// Five act through core's own passives and nothing reads them by id: Never-Ending Pizza Box (heal after a fight won), The Eye Pods (draw as
// a fight starts), Butler's Hand Bell and Sticky Fingers (core `endOfTurnKeep`) and Reading Glasses (core `economy` `studyUpgrades`). Every other
// trophy's passives are empty: the cage and the dare read it by its id at the point its rule names. The numbers the cage's
// trophies of P-trophies act on are `TROPHY_NUMBERS`, carried on each relic as its `mech` (core `RelicDef.mech`), and
// mechanics/cage/trophies.ts acts and words from the same table.
//
// Rarity (synthesis 6; 2026-12-28): 18 common, 21 uncommon, 14 rare, 10 boss (offered three at a time after a boss, never dropped or
// sold: core `relicPool`; A3 r2 adds The Loud Hawk, and its referee's G2 Everything Must Go); the Shop's own (`fence`): none until ask A3-run-trophies lands (Bent Coin, Spare Pillow).

import type { ActNo, Passives, RelicDef, RelicRarity } from "../../../packages/core/src/index.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { TROPHY_KEYS } from "../mechanics/types.ts";
import { trophyId } from "./keys.ts";

/**
 * A trophy's name and rarity: the chassis's three, a boss's, or the Shop's own (`fence`: sold, never dropped); and the acts it is met in, where that is not every one.
 *
 * 2026-12-25, the owner: "also for artifacts it would be cool to make some of them SCPs! Like Loud Hawk probably could replace one of the
 * loudness artifacts!" Such a one has its `number`, the `line` its page in the wiki says of it, and where it is a foe as well, that
 * foe's id (`scp`). "*because* SCPs are, generally, one-of-a-kind we're simply having gameplay reflect this without shoving it in the
 * player's face!": nothing on the page points at any of the three.
 */
export type Trophy = { readonly name: string; readonly rarity: RelicRarity; readonly acts?: readonly ActNo[]; readonly number?: string; readonly line?: string; readonly scp?: string };

/**
 * Only what the Deep Cells' boss leaves (2026-12-25): the hawk is met loose in the Offices, and whom a run has met is offered to it no more.
 *
 * No other trophy waits for an act. 2026-12-27, the owner: "we should be careful about the "when can you find an item" restrictions! [...] if you
 * find a combo enabler early you can build your run around it. I mean you still have to earn that [...] win; it's totally fine to allow a skilled
 * player to just get lucky!" Until then the second halves of the pairs that break the game came from Act 2 on (Party Popper, Teleprompter, Blackout
 * Curtains, Lord Blackwood, The Prize Wheel) and Everything Must Go in Act 3 alone. What a strong one costs is how rare it is, and what it asks.
 */
const BEFORE_ACT_2: readonly ActNo[] = [1];

export const TROPHIES: Readonly<Record<TrophyKey, Trophy>> = {
  // ---- common (18) ----
  chalk: { name: "The Stick of Chalk", rarity: "common" },
  biscuit: { name: "The Tickle Monster", rarity: "common", number: "SCP-999", line: "It hugs whoever looks sad. Keep it off the cola." },
  ring_light: { name: "Ring Light", rarity: "common" },
  stunt_mat: { name: "Stunt Mat", rarity: "common" },
  boombox: { name: "Eric's Toy", rarity: "common", number: "SCP-066", line: "It wants Eric. Everybody else gets Beethoven, very loud." },
  creepy_doll: { name: "Josie the Half-Cat", rarity: "common", number: "SCP-529", line: "The front half of a cat. She walks as if nothing's missing." },
  bedtime: { name: "Broken Heater", rarity: "common" },
  glow_stick: { name: "Matchbox of Winter", rarity: "common", number: "SCP-649", line: "Strike one and it snows. Shut the box and it stops." },
  clicker: { name: "Platypus Accountant", rarity: "common", number: "SCP-8042", line: "He does their taxes, whatever they are. He always finds more dependants." },
  toolbox: { name: "Complete Multitool", rarity: "common", number: "SCP-117", line: "Whatever the job is, the right tool folds out of it." },
  hard_hat: { name: "Hard Hat", rarity: "common" },
  poker_chip: { name: "Poker Chip", rarity: "common" },
  gift_bag: { name: "Patchwork Bear", rarity: "common", number: "SCP-2295", line: "It mends people with whatever cloth is lying about, or with itself." },
  donation_box: { name: "The Money Cat", rarity: "common", number: "SCP-4602", line: "Give it something and your luck turns. It sends a receipt." },
  snack_bag: { name: "Never-Ending Pizza Box", rarity: "common", number: "SCP-458", line: "Whoever holds it gets their favourite pizza. It never runs out." },
  clipboard: { name: "The Eye Pods", rarity: "common", number: "SCP-131", line: "They never blink and they can't brake. They've decided they're yours." },
  night_vision: { name: "Icicles", rarity: "common" },
  oven_mitts: { name: "Oven Mitts", rarity: "common" },
  // ---- uncommon (21) ----
  indoor: { name: "Indoor Voice", rarity: "uncommon" },
  // Synthesis 6.2 (B8): it draws on every big card now, so it moves up from common.
  popper: { name: "Party Popper", rarity: "uncommon" },
  padlock: { name: "The Perfect Lock", rarity: "uncommon", number: "SCP-159", line: "Pull the plug and nobody gets in. It still says OPEN." },
  spare_key: { name: "Many-Armed Coat", rarity: "uncommon", number: "SCP-262", line: "Open it and there are hands inside. Not all of them agree." },
  padded: { name: "The Padded Cage", rarity: "uncommon" },
  confetti: { name: "Confetti Cannon", rarity: "uncommon" },
  pleaser: { name: "Crowd Pleaser", rarity: "uncommon" },
  double: { name: "Double or Nothing", rarity: "uncommon" },
  whistle: { name: "Whistle", rarity: "uncommon" },
  laugh_track: { name: "Library Card", rarity: "uncommon" },
  catch_release: { name: "Catch and Release", rarity: "uncommon" },
  foam_finger: { name: "Foam Finger", rarity: "uncommon" },
  velvet_rope: { name: "Velvet Rope", rarity: "uncommon" },
  name_tags: { name: "Funhouse Mirror", rarity: "uncommon" },
  folding_chairs: { name: "Folding Fence", rarity: "uncommon" },
  gaffer: { name: "Duct Tape", rarity: "uncommon" },
  tally_wall: { name: "The Tally Wall", rarity: "uncommon" },
  prop_box: { name: "Prop Box", rarity: "uncommon" },
  sticky_note: { name: "Butler's Hand Bell", rarity: "uncommon", number: "SCP-662", line: "Ring it and Mr. Deeds comes round the corner. He'll hold that." },
  newton: { name: "Newton's Cradle", rarity: "uncommon" },
  baby_monitor: { name: "Baby Monitor", rarity: "uncommon" },
  // ---- rare (14) ----
  earplugs: { name: "Earplugs", rarity: "rare" },
  mixed_bag: { name: "Party Box", rarity: "rare", number: "SCP-465", line: "Take the lid off and twenty guests are dancing. Don't drink." },
  teleprompter: { name: "Teleprompter", rarity: "rare" },
  studio_audience: { name: "Studio Audience", rarity: "rare" },
  echo_chamber: { name: "Echo Chamber", rarity: "rare" },
  night_light: { name: "Devil's Nightlight", rarity: "rare", number: "SCP-2980", line: "Plug it in and a devil reads you a bedtime story." },
  blackout: { name: "Blackout Curtains", rarity: "rare" },
  collector_shelf: { name: "Lord Blackwood", rarity: "rare", number: "SCP-1867", line: "A sea slug who collects things. Don't tell him he's a slug." },
  prize_wheel: { name: "The Prize Wheel", rarity: "rare" },
  // A3 r2 referee (G2): the Giveaway's maker trophy.
  must_go: { name: "Everything Must Go", rarity: "rare" },
  turnstile: { name: "Turnstile", rarity: "rare" },
  reading_glasses: { name: "Reading Glasses", rarity: "rare" },
  sticky_fingers: { name: "Sticky Fingers", rarity: "rare" },
  top_hat: { name: "Top Hat", rarity: "rare" },
  // ---- boss (10): each with a price of its own (P1), offered after a boss (ask G2-boss-trophies) ----
  // Synthesis 6.4 (B14): no "first" any more, at the boss tier.
  bullhorn: { name: "The Bullhorn", rarity: "boss" },
  second_camera: { name: "Second Camera", rarity: "boss" },
  seekers_lamp: { name: "The Seeker's Lamp", rarity: "boss" },
  clown_car: { name: "The Architect", rarity: "boss", number: "SCP-184", line: "Put it in a room and the room gets bigger. Only inside." },
  commentary: { name: "Running Commentary", rarity: "boss" },
  late_checkout: { name: "Shoulder Pads", rarity: "boss" },
  prize_budget: { name: "Prize Budget", rarity: "boss" },
  found_footage: { name: "Found Footage", rarity: "boss" },
  clearance: { name: "Clearance Sale", rarity: "boss" },
  // A3 r2 (judge-bold B19; L21: a relic that takes a limit off the defining mechanic so a player can go all in).
  feedback_loop: { name: "The Loud Hawk", rarity: "boss", number: "SCP-4384", line: "The thunder comes out of the bird. There's only one.", scp: "beast_a2_hawk", acts: BEFORE_ACT_2 },
};

/**
 * The numbers each trophy whose rule mechanics/cage/trophies.ts builds acts on (synthesis 6, every one a draft number
 * set high, to be tuned down from strong). The rule and its words read this one table; each relic carries its entry as
 * its `mech`. Shares are in basis points of a whole, as the cage's tuning keeps them.
 */
export const TROPHY_NUMBERS = {
  /**
   * Platypus Accountant: the heads a card that counts heads in the cage counts more than there are, on an empty cage too. 2026-12-22 (the
   * trophies round): it gave 2 Block for each thing that ran in, the same small help to every deck, and saved a Crowd deck
   * no health at all (68 fights).
   */
  clicker: { heads: 2 },
  /** Complete Multitool: bars up as each fight starts. */
  toolbox: { bars: 8 },
  /**
   * Hard Hat: Block as each turn ends for every `per` bars up, before the door takes any. 2026-12-22 (the trophies round): it
   * gave 4 Block at each door, to every deck alike. For every 5 bars it was worth twice what any other trophy is to a deck
   * that builds its bars; for every 2 that deck lost next to nothing in a Hard room.
   */
  hard_hat: { block: 1, per: 10 },
  /**
   * Icicles: the bars a thing that runs in puts up for each Creeped Out on it. 2026-12-22 (the trophies round):
   * it showed the intents of things that hide, which most rooms have none of. A Creeped Out deck has Fright to spare and no
   * bars as its landing runs things in: the same stack as Fright on every aimed card saved it no health (160 fights), as
   * bars 4 a fight (120).
   */
  night_vision: { base: 1, bars: 1 },
  /**
   * The Padded Cage: a card of Loud 3 or more gives its Loud, as it lands, this many times in Block. 2026-12-22
   * (the trophies round): it let a burst's things out at three quarters of their nerve, and was the least wanted trophy of all.
   */
  padded: { times: 1, push: 1 },
  /**
   * Double or Nothing: with `at` Hype or more, every Hype he gains counts this many times. 2026-12-22 (the trophies round):
   * it paid a won dare twice, and half the runs met no dare by the end of Act 1 ("I never met a dare, so it felt like no
   * prize").
   */
  double: { at: 10, times: 2 },
  /** Whistle: bars each card of Loud 3 or more puts up as its noise lands. */
  whistle: { bars: 3 },
  /**
   * Library Card: Hype for every `per` panic a calm takes off the cage. 2026-12-21 (LN743): every 1, was every 2, so the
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
  /** Folding Fence (the fixer's F1, no cap): bars a door leaves standing for each head it shuts on. */
  folding_chairs: { bars: 2 },
  /**
   * The Tally Wall: Block as each fight starts, `block` for every `every` things shut in this run, counted as Tally Marks
   * counts them (2026-12-22, the cards round; Block and not bars: A3 r2, judge-sameness 5 and LN171).
   */
  tally_wall: { base: 2, block: 2, every: 5 },
  /** Prop Box: Fright more on an aimed card's thing, and for each status and mark on it. */
  prop_box: { base: 1, fright: 2 },
  /** Teleprompter: a card drawn at each turn's start for every `per` Hype. */
  teleprompter: { per: 10 },
  /**
   * Studio Audience: Hype and Block as each fight starts, for each head in the block's biggest cell (A3 r2, judge-bold B17: no
   * threshold, L124; the block's job a person can say, ask T5-block-job).
   */
  studio_audience: { hype: 2, block: 2 },
  /** Echo Chamber: the share of a turn's Loud that lands again as the next turn starts, rounded down. */
  echo_chamber: { againBps: 5000 },
  /** Turnstile: cards drawn for each door shut in the middle of a turn. */
  turnstile: { draw: 2 },
  /** Second Camera: the times a card counts his Hype, one that spends it too (2026-12-24); its price, the Loud more on every card aimed. */
  second_camera: { times: 2, loud: 1 },
  /**
   * The Seeker's Lamp: the Fright more on every card aimed; its price, the push more of a thing aimed at this fight.
   * 2026-12-24: it gave a fight's first things a mark and made each such mark count three times, three things in three
   * sentences, and a first-time player read it three times.
   */
  seekers_lamp: { fright: 3, push: 2 },
  /** Running Commentary: cards drawn for each turn's first aimed card; its price, that card's Loud more. */
  commentary: { draw: 1, loud: 2 },
  /** Shoulder Pads: its price, the health more a held door costs; it gives Block equal to the health the hold cost. */
  late_checkout: { price: 2 },
  /**
   * The Loud Hawk (A3 r2, judge-bold B19): a turn's Loud, all of it, lands again as the next turn starts; its price, every
   * Loud lands twice in the cage. 2026-12-24: it carried the count from turn to turn, unseen, and the count never fell.
   */
  feedback_loop: { againBps: 10000 },
  /** Top Hat: cards drawn the first time each turn a card is done and his hand is empty. */
  top_hat: { draw: 2 },
  /** Baby Monitor: the share, in percent, of the cage's push that a door gives everything loose as Fright, rounded down. */
  baby_monitor: { share: 50 },
  /** Oven Mitts: Block for each card in his hand as his turn ends. */
  oven_mitts: { block: 3 },
} as const satisfies Partial<Readonly<Record<TrophyKey, Readonly<Record<string, number>>>>>;

/**
 * A trophy's plain use: what it does in any deck, beside what it does with its own card or kind of card (2026-12-23, the
 * coordinator: "each trophy is good by itself in most decks. What it does with one certain card or kind is on top of that.
 * One that is only half of a pair gets a use of its own"). A thing does what that thing would do.
 */
export type PlainUse = {
  /**
   * What brings it: a fight's start, its second turn's; a thing that runs in; a door shut, or each thing one
   * shuts in; a card aimed; a card played, one that makes a noise, a Quiet one, or one that puts up bars; a fight won, or won
   * with no health lost; each kind of thing shut in for the first time this run.
   */
  readonly on: "fight" | "second" | "runIn" | "door" | "caught" | "aim" | "card" | "noise" | "quiet" | "bars" | "won" | "unhurt" | "found";
  /** The first in a fight or in a turn alone. */
  readonly once?: "fight" | "turn";
  readonly block?: number;
  /** That much Block for each loose thing. */
  readonly each?: "loose";
  readonly bars?: number;
  readonly hype?: number;
  readonly draw?: number;
  readonly heal?: number;
  readonly money?: number;
  /** The panic a thing runs in with, taken off it. */
  readonly calm?: true;
  readonly fright?: number;
  /** A noise that is no card's, as loud as this; it counts in the turn's Loud. */
  readonly loud?: number;
  readonly creep?: number;
  readonly spook?: number;
  /** Whom its Fright or its mark reaches: the thing it is about, the loose thing with the most nerve; every loose thing where it says none. */
  readonly to?: "it" | "one";
};

/** Each a draft number. Icicles', The Padded Cage's, The Tally Wall's, Prop Box's, Studio Audience's, Velvet Rope's, Duct Tape's and the Chalk's stand with their own rule's. */
export const PLAIN = {
  biscuit: { on: "fight", heal: 2 },
  ring_light: { on: "door", money: 1 },
  stunt_mat: { on: "fight", block: 5 },
  // 2026-12-24: it started the count of the big noise at 4 and gave 3 Fright, two things in two words.
  boombox: { on: "fight", loud: 4 },
  // One more is Broken Heater's own on it, so it stands at 2.
  bedtime: { on: "fight", creep: 1, to: "one" },
  glow_stick: { on: "aim", once: "fight", creep: 4, to: "it" },
  clicker: { on: "runIn", block: 2 },
  poker_chip: { on: "won", money: 3 },
  gift_bag: { on: "fight", block: 3 },
  popper: { on: "noise", once: "fight", draw: 1 },
  confetti: { on: "runIn", fright: 2 },
  pleaser: { on: "fight", block: 2, each: "loose" },
  double: { on: "unhurt", money: 3 },
  whistle: { on: "card", once: "fight", bars: 3 },
  // 2026-12-23, the same day: Library Card, Hard Hat, Party Box and The Money Cat, with the Chalk and Velvet Rope, still did
  // something in under half the fights, and a player would call them duds. Each does it with cards every deck holds, or at once.
  laugh_track: { on: "quiet", once: "turn", fright: 2 },
  hard_hat: { on: "bars", block: 2 },
  mixed_bag: { on: "fight", block: 4, bars: 4, hype: 4 },
  donation_box: { on: "won", money: 2 },
  catch_release: { on: "caught", heal: 1 },
  foam_finger: { on: "aim", once: "turn", fright: 2, to: "it" },
  teleprompter: { on: "second", draw: 2 },
  night_light: { on: "runIn", once: "turn", calm: true },
  blackout: { on: "fight", spook: 1, to: "one" },
  collector_shelf: { on: "found", money: 2 },
  prize_wheel: { on: "runIn", once: "fight", draw: 1 },
  must_go: { on: "won", money: 3 },
  turnstile: { on: "runIn", once: "turn", draw: 1 },
  prize_budget: { on: "won", money: 8 },
  found_footage: { on: "fight", creep: 5 },
} as const satisfies Partial<Readonly<Record<TrophyKey, PlainUse>>>;

/** The trophies that make a turn's Loud land again as the next turn starts: each by its own share (mechanics/cage/trophies.ts). */
export const LOUD_AGAIN = ["echo_chamber", "feedback_loop"] as const;

/** Never-Ending Pizza Box, The Eye Pods, Butler's Hand Bell, Reading Glasses and Sticky Fingers act through core (synthesis 6, "core"): their passives, their numbers. */
export const TROPHY_PASSIVES: Partial<Readonly<Record<TrophyKey, Passives>>> = {
  // A fight won heals 4: health carries from fight to fight (content/index.ts `healAfterCase` is none).
  snack_bag: { triggers: [{ on: "caseClosed", when: null, effect: [{ op: "heal", amount: 4 }] }], statics: [] },
  // Two cards drawn as each fight starts, before the first turn's five.
  clipboard: { triggers: [{ on: "encounterStart", when: null, effect: [{ op: "draw", n: 2 }] }], statics: [] },
  // The fixer's F1: one card, the leftmost; keeping the whole hand would do the Volume's pocket readers' job.
  sticky_note: { triggers: [], statics: [{ mod: "endOfTurnKeep", which: "leftmost", to: "hand" }] },
  sticky_fingers: { triggers: [], statics: [{ mod: "endOfTurnKeep", which: "all", to: "hand" }] },
  // A Read stop makes one card more better.
  reading_glasses: { triggers: [], statics: [{ mod: "economy", field: "studyUpgrades", delta: 1 }] },
};

/**
 * What does nothing any more beside another one he holds, and so is offered to him no more (mechanics/cage/index.ts
 * `offersRelic`): with the whole hand kept no one card is, and with no spare Fright on a thing it runs in calm anyway.
 */
export const IDLE_BESIDE: Partial<Readonly<Record<TrophyKey, TrophyKey>>> = { sticky_note: "sticky_fingers", night_light: "newton" };

const NO_PASSIVES: Passives = { triggers: [], statics: [] };

/** The relic a trophy makes: `beast_<key>`, its name and rarity, its passives where core acts it, its numbers as `mech`. */
export function relicDefOf(k: TrophyKey): RelicDef {
  const mech = (TROPHY_NUMBERS as Partial<Readonly<Record<TrophyKey, Readonly<Record<string, number>>>>>)[k];
  const { name, rarity, ...own } = TROPHIES[k];
  // 2026-12-25, the owner, BRIEF 5.164: "SCP trophies should be unique". One that is an SCP is offered once a run, taken or left, and met
  // as the trophy it is not met as the foe, nor the other way round (core `RelicDef.is`): the foe's kind where it is one, else its number.
  const is = own.scp ?? own.number;
  return { id: trophyId(k), name, rarity, ...own, ...(is === undefined ? {} : { is }), passives: TROPHY_PASSIVES[k] ?? NO_PASSIVES, ...(mech === undefined ? {} : { mech }) };
}

/** Every trophy, in types.ts's order (the probe's fifteen first, then the pool's). */
export const RELICS: readonly RelicDef[] = TROPHY_KEYS.map(relicDefOf);

/**
 * What may lie in the storeroom (LN125, LN364): the run's first choice draws `LOCKER_DRAWS` of these (core
 * `FirstChoice.drawRelics`; A3 r2). 2026-12-28: every common and uncommon trophy, where it was ten chosen by hand, for each
 * does something with the cards he starts with (`PLAIN`). 2026-12-23: a player whose three held Icicles found it "does
 * nothing at all with starting cards" (test/trophies.test.ts plays each with the starting deck; one that does nothing for
 * it is left out here).
 */
export const LOCKER_FROM: readonly TrophyKey[] = TROPHY_KEYS.filter((k) => TROPHIES[k].rarity === "common" || TROPHIES[k].rarity === "uncommon");

/** How many of them stand open: three, so no given one shows in half the runs (LN340: under 67%). */
export const LOCKER_DRAWS = 3;

/**
 * Those of them that act in every fight of any deck: one is in every opening (core `FirstChoice.sureRelics`). 2026-12-22,
 * the coordinator: "at least one must do something with the first deck". The others act where a fight gives them the chance:
 * bars to spare, a door held, a door shut, a card kept.
 */
export const LOCKER_SURE: readonly TrophyKey[] = ["creepy_doll", "toolbox", "snack_bag", "clipboard"];
