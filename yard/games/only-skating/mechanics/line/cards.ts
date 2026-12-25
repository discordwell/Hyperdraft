// The probe pack's 58 cards as data (docs/yard/only-skating/mechanic/synthesis.md 6.3, with the four readers it adds)
// and their card definitions. The T4 architect wrote the shape; unit `pool` wrote the table and the faces (round 4,
// 2026-12-20).
//
// A card that joins the line carries `mech.line` (types.ts `CardLine`) and its face is its cost, then
// `{ op: "mech", id: "line", ev: "trick", n: <points> }`, then each card act's `{ op: "mech", id: "line", ev: <act>, n: 1 }`,
// then core's operations (Block, a draw, energy) in the order its words read. A trick prints symbols; a plain card prints
// none and its points add after spin (2.3). A card that only gives Block, a draw or energy (Brace, Scout, Tuck and Roll,
// Mixtape) joins no line, carries no line data, and the chassis words it from its face.
//
// A card that joins the line is an attack and the rest are skills, so the shop's removal never takes her last card that
// adds to a line (core run/fence.ts `removableAt`).
//
// A fix changes the card's cost, its symbols or its clause, never a number alone (promise 36, LN529, LN650). The ten
// fixes of 6.3 that raised a number alone are replaced, each marked below.

import type { CardFace, HabitFace, Json, Keyword, Op, PlayableCardDef, Rarity } from "../../../../packages/core/src/index.ts";
import { type CardKey, CARD_KEYS, card } from "../../content/keys.ts";
import { type ActKey, type ByTier, type CardAct, type CardFx, type CardLine, type Clause, type CountKey, type Do, type Kind, type Moment, type Reader, type StayKey, type Symbols, DEBT, LINE } from "../types.ts";

/**
 * One card of the pool. `points` absent: the card joins no line. `kind` is 6.3's column (the kind the pool files it
 * under), null for a plain card. Every number is by tier: index 0 the card as dealt, index 1 fixed.
 */
export type PoolCard = {
  // The owner, 2026-12-24 (as the Mac passed it on): a name is changed only when it points the wrong way, or when hardly
  // anybody knows the word and the picture does not show it either. It is no rules text: it shows an object, a deed, a joke,
  // and the real words of skating and of the street stay. It holds for parts, gifts and marks too.
  readonly name: string;
  readonly rarity: Rarity;
  readonly kind: Kind | null;
  readonly cost: ByTier<number>;
  readonly points?: ByTier<number>;
  readonly symbols?: ByTier<Symbols>;
  readonly reader?: Reader;
  readonly acts?: readonly CardAct[];
  readonly block?: ByTier<number>;
  readonly scry?: ByTier<number>;
  readonly draw?: ByTier<number>;
  readonly energy?: ByTier<number>;
  /** Energy at her next turn's start (core `delay`). */
  readonly energyNext?: ByTier<number>;
  /** It is played at a foe she may land on: a Stomp. */
  readonly aims?: true;
  /** Pocket: the card stays in her hand at the turn's end. */
  readonly pocket?: ByTier<boolean>;
  /** What it does besides, by the registry's words (`effects.ts`). */
  readonly fx?: ByTier<readonly Clause[]>;
  /** Snap: once played, it is gone until the next fight. */
  readonly snap?: ByTier<boolean>;
  /** Cards of her hand it Snaps, up to so many, as she picks them. */
  readonly snaps?: ByTier<number>;
  /** How many of the Catch's Bailiffs walk in as it is played. */
  readonly calls?: number;
  /** A Style: it stays in play until the fight ends and joins no line. */
  readonly style?: true;
};

const same = <T>(x: T): ByTier<T> => [x, x];
/** A fix that costs one less. */
const less = (n: number): ByTier<number> => [n, n - 1];
/** A fix that adds a clause of `n` (a draw, a scry, energy next turn) the card did not have. */
const adds = (n: number): ByTier<number> => [0, n];
const sym = (s: Symbols, fixed: Symbols = s): ByTier<Symbols> => [s, fixed];
/** A clause: when it happens and what it does. */
const when = (on: Moment, ...does: readonly Do[]): Clause => ({ on, do: does });
/** One thing done: `n` of it, for each `per` counted. */
const does = (act: ActKey, n = 1, per?: CountKey): Do => (per === undefined ? { act, n } : { act, n, per });
const put = (kind: Kind, n = 1): Do => ({ act: "put", n, kind });
/** What stays when she lands. */
const stays = (keeps: StayKey): Do => ({ act: "stays", n: 1, keeps });
/** A clause as it is played that is paid for in coin. */
const pay = (spend: number | "all", ...does: readonly Do[]): Clause => ({ on: "play", purse: "coin", spend, do: does });
/** A clause as it is played that takes the rest of her hand. */
const discard = (...does: readonly Do[]): Clause => ({ on: "play", purse: "hand", spend: "all", do: does });
/** A clause as it is played that takes all her Block. */
const spill = (...does: readonly Do[]): Clause => ({ on: "play", purse: "block", spend: "all", do: does });
const sendIt = (...does: readonly Do[]): Clause => ({ on: "play", purse: "energy", spend: "all", do: does });
/** A card put in her hand for the fight. */
const add = (key: CardKey, n = 1): Do => ({ act: "add", n, card: key });
const reads = (count: Reader["count"], pays: Reader["pays"], per: number): Reader => ({ count, pays, per: same(per) });

/**
 * The rarity of a card no offer deals, which is what core's `special` is: each of these is a near copy of a card that is
 * dealt, the same job at another number (docs/yard/only-skating/engines.md, "Out of the offers"). They stay playable, so
 * a run that holds one goes on, and a test can still play a plain trick.
 */
const OUT: Rarity = "special";

export const POOL: Readonly<Record<CardKey, PoolCard>> = {
  // ---- the starter (LN77, LN661) and the plain cards ----
  ollie: { name: "Ollie", rarity: "starter", kind: null, cost: less(1), points: same(6), symbols: sym({}) },
  brace: { name: "Board Up", rarity: "starter", kind: null, cost: same(1), block: same(5), draw: adds(1) },
  boneless: { name: "Boneless", rarity: "starter", kind: null, cost: same(1), points: same(4), symbols: sym({}, { hands: 1 }), block: same(4) },
  // 2026-12-20, LN661 (LN669): the starter's one trick of each kind, built as given: an Ollie that spins and an Ollie that
  // flips in place of two Ollies, the grind one and the Hands one in place of two Braces, each the weakest of its kind so
  // a card taken is better (LN77). A fix changes a cost, a print or a clause (promise 36).
  ollie_180: { name: "Ollie 180", rarity: "starter", kind: "spin", cost: less(1), points: same(4), symbols: sym({ spin: 1 }) },
  ollie_flip: { name: "Ollie Flip", rarity: "starter", kind: "flip", cost: same(1), points: same(5), symbols: sym({ flip: 1 }), draw: adds(1) },
  five_o: { name: "Five-O", rarity: "starter", kind: "grind", cost: same(1), points: same(2), symbols: sym({ grind: 1 }, { grind: 2 }), block: same(4) },
  nose_grab: { name: "Nose Grab", rarity: "starter", kind: "hands", cost: same(1), points: same(2), symbols: sym({ hands: 1 }, { hands: 2 }), block: same(3) },
  // 2026-12-20, LN650: 6.3's fix drew 3 for 2, a number alone; fixed, it looks at two cards before it draws (L26).
  scout: { name: "Scout", rarity: "common", kind: null, cost: same(0), scry: adds(2), draw: same(2) },
  bail_out: { name: "Tuck and Roll", rarity: "common", kind: null, cost: less(1), block: same(11) },
  // 2026-12-20, LN650: 6.3's fix gave 2 energy for 1, a number alone; fixed, it gives 1 more energy next turn.
  mixtape: { name: "Mixtape", rarity: "uncommon", kind: null, cost: same(0), draw: same(1), energy: same(1), energyNext: adds(1) },

  // ---- spin: the Carver's ----
  frontside_180: { name: "Frontside 180", rarity: "common", kind: "spin", cost: same(0), points: same(4), symbols: sym({ spin: 1 }), draw: adds(1) },
  kick_turn: { name: "Kick Turn", rarity: OUT, kind: "spin", cost: same(1), points: same(7), symbols: sym({ spin: 1 }, { spin: 2 }), block: same(3) },
  three_sixty: { name: "360", rarity: "common", kind: "spin", cost: less(1), points: same(5), symbols: sym({ spin: 2 }) },
  pivot: { name: "Pivot", rarity: OUT, kind: "spin", cost: same(1), points: same(4), symbols: sym({ spin: 1 }), block: same(5), draw: adds(1) },
  // T5 r7 finding 11 (LN546): Body Varial played as Varial does, as dealt; it gives up a point for a card.
  body_varial: { name: "Body Varial", rarity: "common", kind: "spin", cost: same(1), points: same(4), symbols: sym({ spin: 1, flip: 1 }, { spin: 2, flip: 1 }), draw: same(1) },
  // 2026-12-20, LN650: 6.3's fix gave the next spin trick two more spins, a number alone; fixed, it costs nothing.
  wind_up: { name: "Wind Up", rarity: OUT, kind: "spin", cost: less(1), points: same(3), symbols: sym({ spin: 1 }), acts: ["windUp"] },
  five_forty: { name: "540", rarity: "uncommon", kind: "spin", cost: less(2), points: same(6), symbols: sym({ spin: 3 }) },
  // 6.3's McTwist and Caballerial, named by their spin: each is a skater's name (research belongs skate-47, skate-48).
  inverted_540: { name: "Inverted 540", rarity: OUT, kind: "spin", cost: same(2), points: same(12), symbols: sym({ spin: 2, flip: 1 }, { spin: 3, flip: 1 }) },
  // 2026-12-20, LN650: 6.3's fix read 5 more a spin, a number alone; fixed, it prints a flip beside its spin, the flip
  // that carries the spins through a ride (5.2, the Carver's route).
  carve: { name: "Carve", rarity: "uncommon", kind: "spin", cost: same(1), points: same(3), symbols: sym({ spin: 1 }, { spin: 1, flip: 1 }), reader: reads("otherSpins", "points", 3) },
  fakie_360: { name: "Fakie 360", rarity: OUT, kind: "spin", cost: same(1), points: same(6), symbols: sym({ spin: 1, hands: 1 }, { spin: 2, hands: 1 }) },
  nine_hundred: { name: "900", rarity: "rare", kind: "spin", cost: less(3), points: same(8), symbols: sym({ spin: 4 }) },

  // ---- grind: the Scab's. Every card that prints a grind gives Block (LN607) ----
  fifty_fifty: { name: "Fifty-Fifty", rarity: OUT, kind: "grind", cost: same(1), points: same(5), symbols: sym({ grind: 1 }, { grind: 2 }), block: same(5) },
  boardslide: { name: "Boardslide", rarity: OUT, kind: "grind", cost: same(1), points: same(4), symbols: sym({ grind: 1 }), block: same(6), draw: adds(1) },
  nosegrind: { name: "Nosegrind", rarity: OUT, kind: "grind", cost: less(1), points: same(6), symbols: sym({ grind: 1 }), block: same(4) },
  // 2026-12-20, LN650: 6.3's fix gave 7 Block for 3, a number alone; fixed, it prints two grinds.
  rail_ride: { name: "Rail Ride", rarity: "common", kind: "grind", cost: same(0), points: same(2), symbols: sym({ grind: 1 }, { grind: 2 }), block: same(3) },
  smith: { name: "Smith", rarity: "common", kind: "grind", cost: same(1), points: same(5), symbols: sym({ spin: 1, grind: 1 }, { spin: 1, grind: 2 }), block: same(3) },
  feeble: { name: "Feeble", rarity: OUT, kind: "grind", cost: same(1), points: same(4), symbols: sym({ flip: 1, grind: 1 }, { flip: 1, grind: 2 }), block: same(4) },
  crooked_grind: { name: "Crooked Grind", rarity: OUT, kind: "grind", cost: same(2), points: same(8), symbols: sym({ grind: 2 }, { grind: 3 }), block: same(8) },
  // 2026-12-13, LN608: the owner's example, a card that gives Block by the grinds the line holds, built as given. 2026-12-20,
  // LN650: 6.3's fix read 4 Block a grind, a number alone; fixed, it costs nothing.
  dig_in: { name: "Dig In", rarity: "uncommon", kind: "grind", cost: less(1), points: same(3), symbols: sym({ grind: 1 }), reader: reads("otherGrinds", "block", 3), block: same(3) },
  long_rail: { name: "Long Rail", rarity: "uncommon", kind: "grind", cost: less(2), points: same(6), symbols: sym({ grind: 3 }), block: same(6) },
  // 6.3's Grinder's Due, renamed: "due" is the Bailiff's Dues (LN450). 2026-12-20, LN650: 6.3's fix read 6 more a grind,
  // a number alone; fixed, it draws a card.
  darkslide: { name: "Darkslide", rarity: "uncommon", kind: "grind", cost: same(1), points: same(2), symbols: sym({ grind: 1 }), reader: reads("otherGrinds", "points", 6), block: same(2), draw: adds(1) },
  lockdown: { name: "Lockdown", rarity: OUT, kind: "grind", cost: less(1), points: same(3), symbols: sym({ grind: 1, hands: 1 }), block: same(5) },
  scab_over: { name: "Scab Over", rarity: OUT, kind: "grind", cost: less(2), points: same(0), symbols: sym({ grind: 2 }), acts: ["scabOver"], block: same(6) },

  // ---- Hands: the Catch's ----
  tail_grab: { name: "Tail Grab", rarity: OUT, kind: "hands", cost: same(1), points: same(5), symbols: sym({ hands: 1 }, { hands: 2 }) },
  melon: { name: "Melon", rarity: OUT, kind: "hands", cost: same(1), points: same(6), symbols: sym({ hands: 1 }), block: same(3), draw: adds(1) },
  stalefish: { name: "Stalefish", rarity: OUT, kind: "hands", cost: less(1), points: same(4), symbols: sym({ hands: 1 }), draw: same(1) },
  hang_on: { name: "Hang On", rarity: "common", kind: "hands", cost: same(1), points: same(3), symbols: sym({ hands: 2 }, { hands: 3 }) },
  one_foot: { name: "One Foot", rarity: OUT, kind: "hands", cost: same(0), points: same(2), symbols: sym({ hands: 1 }), draw: adds(1) },
  // T5 r7 finding 11 (LN546): Nosebone played as Casper does, as dealt; it gives up a point for Block, as Hands keeps her on.
  nosebone: { name: "Nosebone", rarity: "common", kind: "hands", cost: same(1), points: same(4), symbols: sym({ flip: 1, hands: 1 }, { flip: 1, hands: 2 }), block: same(3) },
  indy: { name: "Indy", rarity: OUT, kind: "hands", cost: same(2), points: same(10), symbols: sym({ hands: 2 }, { hands: 2, spin: 1 }) },
  // 2026-12-20, LN650: 6.3's fix read 6 more a Hands, a number alone; fixed, it prints two Hands, so two Grip.
  hold_tight: { name: "Hold Tight", rarity: "uncommon", kind: "hands", cost: same(1), points: same(5), symbols: sym({ hands: 1 }, { hands: 2 }), reader: reads("handsWithGrip", "points", 7) },
  japan: { name: "Japan", rarity: OUT, kind: "hands", cost: less(1), points: same(4), symbols: sym({ spin: 1, hands: 1 }), block: same(2) },
  madonna: { name: "Madonna", rarity: OUT, kind: "hands", cost: same(2), points: same(8), symbols: sym({ grind: 1, hands: 1 }, { grind: 1, hands: 2 }), block: same(4) },
  // 2026-12-20, LN650: 6.3's fix read 3 Block a Hands, a number alone; fixed, it prints a grind beside its Hands, a join
  // to the kind that blocks (LN546, LN607).
  late_grab: { name: "Late Grab", rarity: "uncommon", kind: "hands", cost: same(1), points: same(0), symbols: sym({ hands: 1 }, { hands: 2 }), reader: reads("handsWithGrip", "block", 4), block: same(5) },
  // 6.3's Death Grip (a stand-in for draft-1's Dead Hang, the god trick's name now), named Handplant: "Grip" is the count
  // beside the bar (LN600, LN450).
  handplant: { name: "Handplant", rarity: "rare", kind: "hands", cost: less(2), points: same(6), symbols: sym({ hands: 3 }), acts: ["deathGrip"] },

  // ---- flip: the Kick's ----
  kickflip: { name: "Kickflip", rarity: "common", kind: "flip", cost: same(1), points: same(9), symbols: sym({ flip: 1 }), draw: adds(1) },
  heelflip: { name: "Heelflip", rarity: OUT, kind: "flip", cost: less(1), points: same(8), symbols: sym({ flip: 1 }), draw: same(1) },
  pop_shove_it: { name: "Pop Shove-It", rarity: "common", kind: "flip", cost: same(0), points: same(5), symbols: sym({ flip: 1 }), draw: adds(1) },
  late_flip: { name: "Late Flip", rarity: OUT, kind: "flip", cost: same(0), points: same(4), symbols: sym({ flip: 1 }, { flip: 2 }), draw: same(1) },
  varial: { name: "Varial", rarity: OUT, kind: "flip", cost: same(1), points: same(5), symbols: sym({ spin: 1, flip: 1 }, { spin: 1, flip: 2 }) },
  pressure_flip: { name: "Pressure Flip", rarity: OUT, kind: "flip", cost: same(1), points: same(8), symbols: sym({ flip: 1 }, { flip: 2 }), block: same(3) },
  double_flip: { name: "Double Flip", rarity: "uncommon", kind: "flip", cost: same(2), points: same(16), symbols: sym({ flip: 2 }, { flip: 3 }) },
  // 2026-12-20, LN650: 6.3's fix read 8 more a flip, a number alone; fixed, it costs nothing.
  showboat: { name: "Showboat", rarity: "uncommon", kind: "flip", cost: less(1), points: same(3), symbols: sym({ flip: 1 }), reader: reads("otherFlips", "points", 8) },
  hardflip: { name: "Hardflip", rarity: OUT, kind: "flip", cost: less(1), points: same(6), symbols: sym({ flip: 1, grind: 1 }), block: same(3) },
  casper: { name: "Casper", rarity: OUT, kind: "flip", cost: same(1), points: same(5), symbols: sym({ flip: 1, hands: 1 }, { flip: 2, hands: 1 }) },
  laser_flip: { name: "Laser Flip", rarity: OUT, kind: "flip", cost: less(2), points: same(12), symbols: sym({ flip: 2 }), draw: same(1) },
  triple_flip: { name: "Triple Flip", rarity: "rare", kind: "flip", cost: less(3), points: same(24), symbols: sym({ flip: 3 }), draw: same(1) },

  // ---- the engines (docs/yard/only-skating/engines.md): what makes each kind its own way to play ----
  // Spin: one enormous multiplier, again and again.
  windmill: { name: "Windmill", rarity: "common", kind: "spin", cost: same(1), points: same(5), symbols: sym({ spin: 1 }), fx: [[when("land", put("spin"))], [when("land", put("spin", 2))]] },
  overrotate: { name: "Overrotate", rarity: "common", kind: "spin", cost: same(0), points: same(0), symbols: sym({ spin: 2 }, { spin: 3 }), fx: same([when("play", does("lose", 3))]) },
  backspin: { name: "Backspin", rarity: "uncommon", kind: "spin", cost: less(1), points: same(0), symbols: sym({ spin: 1 }), fx: same([when("play", does("points", 1, "before"))]) },
  blur: { name: "Blur", rarity: "common", kind: "spin", cost: same(0), points: same(2), symbols: sym({ spin: 1 }, { spin: 2 }), fx: same([when("seven20", does("hand"))]) },
  big_spin: { name: "Big Spin", rarity: "common", kind: "spin", cost: same(2), points: same(10), symbols: sym({ spin: 2 }, { spin: 3 }), fx: same([when("held", does("cheaper", 1, "landings"))]) },
  revert: { name: "Revert", rarity: "common", kind: "spin", cost: less(1), points: same(5), symbols: sym({ spin: 1 }), fx: same([when("play", does("turn"))]) },
  red_mist: { name: "Who's Next?", rarity: "uncommon", kind: "spin", style: true, cost: less(1), fx: same([when("fell", does("draw", 3), does("energy", 3))]) },
  centrifuge: { name: "Spin Cycle", rarity: "uncommon", kind: "spin", style: true, cost: less(1), fx: same([when("while", does("pastTwo", 2))]) },
  storm_eye: { name: "Eye of the Storm", rarity: "rare", kind: "spin", cost: less(1), points: same(0), symbols: sym({ spin: 2 }), fx: same([when("while", does("allSpin"))]) },
  kinetic: { name: "Kinetic", rarity: "rare", kind: "spin", style: true, cost: less(1), fx: same([when("while", stays("spins"))]) },
  vertigo: { name: "Vertigo", rarity: "uncommon", kind: "spin", style: true, cost: same(0), fx: [[when("turn", put("spin", 2))], [when("turn", put("spin", 3))]] },
  // Grind: sit on the rail behind a growing wall, let them hurt themselves on it, then throw it.
  handrail: { name: "Handrail", rarity: "common", kind: "grind", cost: same(1), points: same(3), symbols: sym({ grind: 1 }), block: same(4), fx: [[when("ride", does("block", 8))], [when("ride", does("block", 5, "grinds"))]] },
  sparks: { name: "Hot to the Touch", rarity: "common", kind: "grind", style: true, cost: same(1), fx: [[when("hit", does("strike", 6), does("strike", 6, "grinds"))], [when("hit", does("strike", 9), does("strike", 9, "grinds"))]] },
  not_a_scratch: { name: "Not a Scratch", rarity: "common", kind: "grind", cost: less(1), points: same(0), symbols: sym({ grind: 1 }), block: same(7), fx: same([{ ...when("play", does("draw"), does("energy")), if: "untouched" }]) },
  body_armour: { name: "Body Armour", rarity: "common", kind: "grind", cost: less(1), points: same(3), symbols: sym({ grind: 1, hands: 1 }), fx: same([when("play", does("block", 3, "grip"))]) },
  wax: { name: "Wax", rarity: "uncommon", kind: "grind", style: true, cost: less(1), fx: same([when("while", does("freeGrind"))]) },
  wallride: { name: "Wallride", rarity: "uncommon", kind: "grind", cost: less(2), points: same(6), symbols: sym({ grind: 1 }), block: same(12), fx: same([when("land", does("scabOver"))]) },
  rot: { name: "Rot", rarity: "rare", kind: "grind", style: true, cost: same(1), fx: [[when("ride", does("drain", 5), does("drain", 5, "grinds"))], [when("ride", does("drain", 8), does("drain", 8, "grinds"))]] },
  gravel_rash: { name: "Gravel Rash", rarity: "rare", kind: "grind", style: true, cost: same(1), fx: [[when("blockGained", does("nick", 1, "gained"))], [when("blockGained", does("nick", 2, "gained"))]] },
  slow_grind: { name: "Slow Grind", rarity: "uncommon", kind: "grind", cost: less(1), points: same(4), symbols: sym({ grind: 1 }), block: same(3), fx: same([when("ride", does("times", 3))]) },
  dead_weight: { name: "Dead Weight", rarity: "uncommon", kind: "grind", cost: less(1), points: same(0), symbols: sym({ grind: 1 }), block: same(4), fx: same([when("play", does("points", 1, "block"))]) },
  // Hands: hang on. Being hit is fuel, and Grip is money.
  take_the_hit: { name: "Take the Hit", rarity: "common", kind: "hands", cost: same(1), points: same(3), symbols: sym({ hands: 1 }), fx: [[when("hurt", does("points", 2, "lost"))], [when("hurt", does("points", 3, "lost"))]] },
  death_grip: { name: "Death Grip", rarity: "common", kind: "hands", cost: less(1), points: same(4), symbols: sym({ hands: 1 }), fx: same([when("ride", does("grip", 2))]) },
  white_knuckles: { name: "White Knuckles", rarity: "common", kind: "hands", cost: same(0), points: same(2), symbols: sym({ hands: 1 }), fx: [[{ ...when("play", does("draw", 2)), spend: 2 }], [{ ...when("play", does("draw", 2)), spend: 1 }]] },
  long_game: { name: "Long Game", rarity: "common", kind: "hands", cost: less(1), points: same(4), symbols: sym({ hands: 1 }), fx: same([when("play", does("scry", 1, "grip"))]), draw: same(1) },
  yank: { name: "Disarm", rarity: "uncommon", kind: "hands", cost: less(1), points: same(5), symbols: sym({ hands: 1 }), fx: same([{ ...when("land", does("halve")), spend: 1 }]) },
  crash_test: { name: "Crash Test", rarity: "uncommon", kind: "hands", style: true, cost: less(1), fx: same([when("hurt", does("grip", 3))]) },
  hangtime: { name: "Hangtime", rarity: "rare", kind: "hands", style: true, cost: less(1), fx: same([when("while", does("hang", 5))]) },
  ambidextrous: { name: "Both Hands", rarity: "rare", kind: "hands", style: true, cost: less(1), fx: same([when("while", does("gripTimes"))]) },
  let_go: { name: "Let Go", rarity: "uncommon", kind: "hands", cost: less(1), points: same(0), symbols: sym({ hands: 1 }), fx: same([{ ...when("play", does("points", 7, "spent")), spend: "all" }]) },
  grudge: { name: "Grudge", rarity: "uncommon", kind: "hands", style: true, cost: same(1), fx: [[when("gripSpent", does("points", 20))], [when("gripSpent", does("points", 8, "hands"))]] },
  // Flip: many tricks a turn, the last one again.
  sticky_feet: { name: "Sticky Feet", rarity: "common", kind: "flip", cost: same(0), points: same(3), symbols: sym({ flip: 1 }), fx: [[when("land", does("top"))], [when("land", does("hand"))]] },
  quick_feet: { name: "Quick Feet", rarity: "common", kind: "flip", style: true, cost: less(1), fx: same([{ ...when("third", does("draw", 2), does("energy")), if: "early" }]) },
  flip_out: { name: "Flip Out", rarity: "uncommon", kind: "flip", cost: same(0), points: same(0), symbols: sym({ flip: 1 }), fx: [[when("play", does("points", 3, "tricksThisTurn"))], [when("play", does("points", 3, "tricksInLine"))]] },
  switch_up: { name: "Switch Up", rarity: "common", kind: "flip", cost: less(1), points: same(5), symbols: sym({ flip: 1 }), fx: same([when("play", does("redeal"))]) },
  clean_catch: { name: "Clean Catch", rarity: "uncommon", kind: "flip", style: true, cost: less(1), fx: same([when("while", does("flipTimes", 1))]) },
  ghost_ride: { name: "Ghost Ride", rarity: "uncommon", kind: "flip", cost: less(1), points: same(2), symbols: sym({ flip: 1 }), fx: same([when("ride", does("again"))]) },
  kitchen_sink: { name: "Kitchen Sink", rarity: "uncommon", kind: "flip", cost: less(1), points: same(4), symbols: sym({ flip: 1 }), fx: same([when("play", does("fill"))]) },
  deja_vu: { name: "Déjà Vu", rarity: "rare", kind: "flip", style: true, cost: less(1), fx: same([when("first", does("twice"))]) },
  // No kind of its own: the bar, whole.
  everything_at_once: { name: "All at Once", rarity: "rare", kind: null, snap: same(true), cost: less(1), fx: same([when("play", does("double"))]) },
  powerslide: { name: "Powerslide", rarity: "common", kind: null, cost: same(0), fx: [[when("play", does("block", 5, "onBar"), does("clear"))], [when("play", does("block", 7, "onBar"), does("clear"))]] },
  double_take: { name: "Double Take", rarity: "uncommon", kind: "flip", cost: less(1), points: same(0), symbols: sym({ flip: 1 }), fx: same([when("play", does("again"))]) },

  // ---- the pool (docs/yard/only-skating/pool.md): the ways to win no kind owns ----
  // The hand, the crowd and what is coming at her, each counted.
  show_off: { name: "Show Off", rarity: "common", kind: "hands", cost: same(1), points: same(3), symbols: sym({ hands: 1 }), fx: [[when("play", does("points", 4, "inHand"))], [when("play", does("points", 4, "inHand"), does("block", 2, "inHand"))]] },
  tough_crowd: { name: "Tough Crowd", rarity: "common", kind: "spin", cost: same(1), points: same(0), symbols: sym({ spin: 1 }), fx: [[when("play", { ...put("spin"), per: "foes" }, does("points", 5, "foes"))], [when("play", { ...put("spin"), per: "foes" }, does("points", 9, "foes"))]] },
  come_at_me: { name: "Come At Me", rarity: "uncommon", kind: "flip", cost: same(1), points: same(0), symbols: sym({ flip: 1 }), pocket: [false, true], fx: same([when("play", does("points", 1, "coming"))]) },
  // The slam: a wipe-out is a price, and then it is the point.
  hospital_flip: { name: "Hospital Flip", rarity: "common", kind: "flip", cost: same(0), points: same(12), symbols: sym({ flip: 2 }), fx: [[when("play", does("wipe"))], [when("play", does("wipe")), when("land", does("hand"))]] },
  drop_in: { name: "Learn the Hard Way", rarity: "common", kind: null, cost: same(0), fx: [[when("play", does("draw", 3), does("wipe"))], [when("play", does("draw", 3), does("energy"), does("wipe"))]] },
  slam_section: { name: "Slam Section", rarity: "uncommon", kind: null, style: true, cost: same(1), fx: [[when("wipeOut", does("draw", 2), does("energy"))], [when("wipeOut", does("draw", 2), does("energy")), when("while", does("softFall"))]] },
  // The purse: coin buys what energy cannot.
  energy_drink: { name: "Energy Drink", rarity: "common", kind: null, cost: same(0), pocket: [false, true], fx: same([pay(10, does("energy", 2), does("draw"))]) },
  put_money_on_it: { name: "Put Money on It", rarity: "uncommon", kind: null, cost: same(0), fx: [[pay("all", { ...does("mult", 1, "spent"), every: 10 })], [pay("all", { ...does("mult", 1, "spent"), every: 5 })]] },
  money_talks: { name: "Big Spender", rarity: "uncommon", kind: null, style: true, cost: same(1), fx: [[when("paid", does("points", 1, "spent"))], [when("paid", does("points", 2, "spent"))]] },
  // The line that outlasts its landing, and the landing that does not end the turn.
  let_it_ride: { name: "Let It Ride", rarity: "common", kind: "hands", cost: same(1), points: same(8), symbols: sym({ hands: 1 }, { hands: 2 }), fx: same([when("ride", does("mult", 1, "ridden"))]) },
  hung_up: { name: "Hung Up", rarity: "common", kind: "grind", cost: same(1), points: same(4), symbols: sym({ grind: 1 }), block: same(4), fx: [[when("while", stays("this"))], [when("while", stays("pair"))]] },
  stomp: { name: "Stomp", rarity: "uncommon", kind: null, cost: same(0), aims: true, fx: [[when("play", does("land"))], [when("play", does("land"), does("draw", 2))]] },
  // What a turn is for, turned round: a ride's gifts with no ride, their next hit as her multiplier, and the cards nobody multiplies.
  lap_of_honour: { name: "Lap of Honour", rarity: "uncommon", kind: null, cost: same(0), fx: [[when("play", does("lap"))], [when("play", does("lap", 2))]] },
  any_second_now: { name: "Any Second Now", rarity: "uncommon", kind: "flip", cost: same(1), points: same(2), symbols: sym({ flip: 1 }), fx: [[when("while", does("closingTimes"))], [when("while", does("closingTimes", 2))]] },
  back_to_basics: { name: "Back to Basics", rarity: "common", kind: null, cost: same(1), points: same(8), symbols: sym({}), fx: [[when("while", does("plainTimes"))], [when("while", does("plainTimes"), does("plainAdds"))]] },
  from_the_top: { name: "From the Top", rarity: "uncommon", kind: "grind", cost: same(1), points: same(3), symbols: sym({ grind: 1 }), block: same(4), fx: [[when("land", does("topAll"))], [when("land", does("topAll"), does("sharpens", 3))]] },
  crumple_zone: { name: "Crumple Zone", rarity: "common", kind: "grind", cost: same(1), points: same(4), symbols: sym({ grind: 1 }), block: same(4), fx: [[when("ride", does("crumple"))], [when("ride", does("crumple", 2))]] },
  one_of_these_days: { name: "One of These Days", rarity: "common", kind: "spin", cost: same(1), points: same(5), symbols: sym({ spin: 1 }), fx: [[{ ...when("wipeOut", does("learns", 5)), if: "once" }], [{ ...when("wipeOut", does("learns", 3, "tricksInLine")), if: "once" }]] },
  on_the_nose: { name: "On the Nose", rarity: "uncommon", kind: "flip", cost: same(1), points: same(7), symbols: sym({ flip: 1 }), pocket: [false, true], fx: same([when("land", does("keepsOut", 10))]) },
  high_five: { name: "High Five", rarity: "common", kind: "hands", cost: same(0), points: same(2), symbols: sym({ hands: 1 }), fx: [[{ ...when("land", does("fixes")), if: "hand" }], [{ ...when("land", does("fixes", 2)), if: "hand" }]] },
  doing_great: { name: "You're Doing Great", rarity: "common", kind: "hands", cost: same(1), points: same(4), symbols: sym({ hands: 1 }), aims: true, fx: [[when("play", does("weakest"))], [when("play", does("weakest", 2))]] },
  cannonball: { name: "Cannonball", rarity: "rare", kind: "hands", cost: less(2), points: same(0), symbols: sym({ hands: 3 }), fx: same([when("play", does("landAll"))]) },

  // The hand as a price: what she cannot pay for this turn.
  call_it_a_night: { name: "Call It a Night", rarity: "common", kind: null, cost: same(0), fx: [[{ ...discard(does("draw", 1, "spent"), does("energy")), next: true }], [{ ...discard(does("draw", 1, "spent"), does("energy", 1, "spent")), next: true }]] },
  blindside: { name: "Blindside", rarity: "uncommon", kind: "spin", cost: less(1), points: same(3), symbols: sym({ spin: 1 }), fx: same([discard({ ...put("spin"), per: "spent" })]) },
  hush_money: { name: "Hush Money", rarity: "uncommon", kind: null, cost: same(0), pocket: [false, true], fx: same([pay(10, does("halve"))]) },
  // The room, and the deck that goes round.
  barricade: { name: "Barricade", rarity: "common", kind: "grind", cost: same(1), points: same(3), symbols: sym({ grind: 1 }), fx: [[when("play", does("block", 6, "foes"))], [when("play", does("block", 6, "foes")), when("ride", does("block", 6, "foes"))]] },
  victory_lap: { name: "Second Wind", rarity: "uncommon", kind: null, style: true, cost: same(1), fx: [[when("shuffle", does("energy", 2))], [when("shuffle", does("energy", 2), does("draw", 2))]] },
  do_a_kickflip: { name: "Do a Kickflip!", rarity: "common", kind: "flip", cost: same(0), fx: [[when("play", add("kickflip"))], [when("play", add("kickflip", 2))]] },
  primo: { name: "Primo", rarity: "rare", kind: "flip", cost: same(0), points: same(2), symbols: sym({ flip: 1 }, { flip: 2 }), fx: same([when("play", does("lose", 1, "otherFlipsTurn")), when("play", does("hand")), when("held", does("neverStale"))]) },
  // Landing often, and never landing.
  getting_warmer: { name: "Getting Warmer", rarity: "common", kind: null, style: true, cost: same(1), fx: [[when("land", does("points", 3, "landings"))], [when("land", does("points", 5, "landings"))]] },
  hair_trigger: { name: "Hair Trigger", rarity: "rare", kind: "flip", style: true, cost: less(1), fx: same([when("third", does("mult", 2), does("land"))]) },
  noise_complaint: { name: "Noise Complaint", rarity: "uncommon", kind: null, style: true, cost: same(1), fx: [[when("ride", does("drain", 0.5, "linePoints"))], [when("ride", does("drain", 1, "linePoints"))]] },

  curl_up: { name: "Curl Up", rarity: "common", kind: "hands", cost: same(0), points: same(0), symbols: sym({ hands: 1 }), fx: [[discard(does("block", 6, "spent"))], [discard(does("block", 6, "spent")), when("play", does("scabOver"))]] },
  // Falling, from the other side: the board hits somebody.
  loose_board: { name: "Loose Board", rarity: "uncommon", kind: null, style: true, cost: same(1), fx: [[when("wipeOut", does("nick", 8, "tricksInLine"))], [when("wipeOut", does("spray", 8, "tricksInLine"))]] },
  // Coin earned.
  lunch_money: { name: "Lunch Money", rarity: "common", kind: "flip", cost: same(1), points: same(6), symbols: sym({ flip: 1 }), fx: [[when("fell", does("coin", 20))], [when("fell", does("coin", 20), does("hand"))]] },
  photo_incentive: { name: "Photo Incentive", rarity: "common", kind: null, snap: same(true), cost: same(1), points: same(6), symbols: sym({}), fx: [[when("play", does("coin", 8, "kinds"))], [when("play", does("coin", 7, "onBar"))]] },
  crowd_surf: { name: "Crowd Surf", rarity: "rare", kind: "hands", style: true, cost: same(1), fx: [[when("turn", { ...put("hands"), per: "foes" })], [when("turn", { ...put("hands"), per: "foes" }, does("points", 3, "foes"))]] },
  // The rail and the Grip it is held with.
  rail_burn: { name: "Rail Burn", rarity: "common", kind: "grind", cost: same(1), points: same(4), symbols: sym({ grind: 1 }), block: same(4), fx: [[when("ride", does("lose", 2), put("grind", 2))], [when("ride", does("lose", 2), put("grind", 2), put("hands"))]] },
  layback: { name: "Layback", rarity: "common", kind: "grind", cost: same(1), points: same(3), symbols: sym({ grind: 1, hands: 1 }, { grind: 1, hands: 2 }), block: same(4), fx: same([when("gripSpent", does("block", 6))]) },
  look_no_hands: { name: "Look, No Hands", rarity: "common", kind: "flip", cost: same(0), points: same(3), symbols: sym({ flip: 1 }), fx: [[{ ...when("play", does("energy")), spend: 1 }], [{ ...when("play", does("energy", 1, "spent")), spend: "all" }]] },
  tre_flip: { name: "Tre Flip", rarity: "common", kind: "flip", cost: same(1), points: same(5), symbols: sym({ flip: 1 }), fx: [[when("third", put("spin", 2))], [when("third", { ...put("spin"), per: "flips" })]] },
  // The same line twice, and the deck that goes round twice.
  run_it_back: { name: "Run It Back", rarity: "rare", kind: "hands", cost: less(2), points: same(4), symbols: sym({ hands: 1 }), fx: same([when("while", stays("rest"))]) },
  muscle_memory: { name: "Muscle Memory", rarity: "rare", kind: null, style: true, cost: less(1), fx: same([when("shuffle", does("double"))]) },

  // The rail: Block is what a grind makes, and here is what it buys, and what sitting on it winds up.
  hurricane: { name: "Hurricane", rarity: "uncommon", kind: "grind", cost: same(2), points: same(0), symbols: sym({ grind: 2, spin: 1 }, { grind: 3, spin: 1 }), block: same(10), fx: same([when("ride", { ...put("spin"), per: "grinds" })]) },
  axle_stall: { name: "Axle Stall", rarity: "common", kind: "grind", cost: same(1), points: same(3), symbols: sym({ grind: 1 }, { grind: 2 }), block: same(5), fx: same([when("ride", does("block", 6, "ridden"))]) },
  caveman: { name: "Caveman", rarity: "uncommon", kind: "grind", cost: less(1), points: same(4), symbols: sym({ grind: 1 }), block: same(4), fx: same([spill({ ...does("mult", 1, "spent"), every: 6 })]) },
  timber: { name: "Timber", rarity: "uncommon", kind: "grind", cost: same(1), points: same(3), symbols: sym({ grind: 1 }), block: same(6), fx: [[spill(does("drain", 1, "spent"))], [spill(does("drain", 1.5, "spent"))]] },
  everything_is_a_ledge: { name: "It's All a Ledge", rarity: "uncommon", kind: "grind", style: true, cost: less(1), fx: same([when("blockGained", put("grind"))]) },
  jersey_barrier: { name: "Jersey Barrier", rarity: "uncommon", kind: "grind", cost: same(1), points: same(2), symbols: sym({ grind: 1 }), block: same(3), fx: [[when("play", does("block", 1, "block"))], [when("play", does("block", 1, "block")), when("play", does("scabOver"))]] },
  // The hands: every hand trick up there makes the next one worth more.
  method: { name: "Method", rarity: "uncommon", kind: "hands", cost: same(1), points: same(0), symbols: sym({ hands: 1 }), fx: [[{ ...when("play", { ...put("spin"), per: "spent" }), spend: "all" }], [{ ...when("play", { ...put("spin"), per: "spent" }, does("points", 3, "spent")), spend: "all" }]] },
  break_a_leg: { name: "Break a Leg", rarity: "uncommon", kind: "hands", cost: same(0), points: same(0), symbols: sym({ hands: 1 }, { hands: 2 }), fx: same([when("play", does("lose", 3)), when("play", does("mult", 1, "hands"))]) },
  roast_beef: { name: "Roast Beef", rarity: "common", kind: "hands", cost: same(1), points: same(5), symbols: sym({ hands: 1 }), fx: [[when("play", does("grip", 1, "hands"))], [when("play", does("grip", 1, "onBar"))]] },
  // Their turn is a turn of hers: what a hit sets off while she stays up.
  kick_out: { name: "Kick Out", rarity: "uncommon", kind: "hands", cost: same(1), points: same(0), symbols: sym({ hands: 2 }), fx: [[when("hit", does("land"))], [when("hit", does("land")), when("land", does("hand"))]] },
  chicken: { name: "Chicken", rarity: "rare", kind: "hands", cost: same(1), points: same(4), symbols: sym({ hands: 1 }, { hands: 2 }), fx: [[{ ...when("ride", does("flinch")), spend: 2 }], [{ ...when("ride", does("flinch")), spend: 1 }]] },
  stunt_double: { name: "Stunt Double", rarity: "rare", kind: null, style: true, cost: less(1), fx: same([when("hit", does("again"))]) },
  // Staying up: nothing is lost, and every ride buys more of the next turn.
  no_comply: { name: "No Comply", rarity: "uncommon", kind: "flip", cost: same(1), points: same(0), symbols: sym({ flip: 1 }), fx: [[when("while", does("noFall"), does("holdBar"))], [when("while", does("noFall"), does("holdBar")), when("ride", put("flip"))]] },
  // What the bar loses, sold: each symbol that comes off is a hit or a card.
  push: { name: "Push", rarity: "uncommon", kind: null, cost: same(0), fx: [[when("play", does("energy", 1, "kinds"), does("clear"))], [when("play", does("energy", 1, "kinds"), does("shave"))]] },
  shrapnel: { name: "Shrapnel", rarity: "uncommon", kind: "grind", style: true, cost: same(1), fx: [[when("shed", does("nick", 8))], [when("shed", does("spray", 8))]] },
  easy_come: { name: "Easy Come", rarity: "uncommon", kind: "flip", style: true, cost: less(1), fx: same([{ ...when("shed", does("draw")), next: true }]) },
  too_easy: { name: "Too Easy", rarity: "rare", kind: null, style: true, cost: same(1), fx: [[{ ...when("turn", does("fill")), if: "untouched" }], [{ ...when("turn", does("fill", 2)), if: "untouched" }]] },
  // What she does without, or puts up with, for the turn after.
  pop_out: { name: "Pop Out", rarity: "common", kind: "flip", cost: same(1), points: same(4), symbols: sym({ flip: 1 }), fx: [[when("play", { ...does("draw", 1, "block"), every: 5 })], [when("play", { ...does("draw", 1, "block"), every: 3 })]] },
  no_pads: { name: "No Pads", rarity: "rare", kind: "grind", style: true, cost: less(1), fx: same([when("while", does("blockPoints", 2))]) },
  sweep_the_spot: { name: "Sweep the Spot", rarity: "common", kind: "grind", cost: same(1), points: same(3), symbols: sym({ grind: 1 }), block: same(5), snaps: [1, 3] },
  hold_my_drink: { name: "Hold My Drink", rarity: "uncommon", kind: "hands", cost: same(1), points: same(3), symbols: sym({ hands: 1 }), fx: [[when("while", does("handTimes", 1))], [when("while", does("handTimes", 2))]] },
  full_send: { name: "Full Send", rarity: "uncommon", kind: "spin", cost: same(0), points: same(0), symbols: sym({ spin: 1 }), fx: [[sendIt({ ...put("spin"), per: "spent" }, does("points", 6, "spent"))], [sendIt({ ...put("spin", 2), per: "spent" })]] },
  seeing_stars: { name: "Seeing Stars", rarity: "rare", kind: "spin", style: true, cost: less(1), fx: same([when("hurt", put("spin", 2))]) },
  sleep_when_youre_dead: { name: "Sleep When You're Dead", rarity: "uncommon", kind: null, style: true, cost: same(1), fx: [[when("turn", does("lose", 3), does("energy", 2))], [when("turn", does("lose", 3), does("energy", 2), does("draw"))]] },
  // The more of them there are.
  dominoes: { name: "Dominoes", rarity: "uncommon", kind: "flip", cost: same(1), points: same(5), symbols: sym({ flip: 1 }), fx: [[when("fell", does("drain", 1, "felled"))], [when("fell", does("drain", 2, "felled"))]] },
  say_yes: { name: "The More the Merrier", rarity: "uncommon", kind: null, snap: [true, false], calls: 2, cost: same(0), fx: same([when("play", does("energy", 2), does("draw", 2))]) },
  // A dare, and what a full hand, a crowd of Styles or a big spin is good for.
  disaster: { name: "Disaster", rarity: "common", kind: "spin", cost: same(1), points: same(8), symbols: sym({ spin: 2 }), fx: [[when("ride", does("wipe"))], [when("ride", does("wipe"), does("points", 15))]] },
  juggling_act: { name: "Juggling Act", rarity: "rare", kind: "flip", cost: same(1), points: same(6), symbols: sym({ flip: 1 }), fx: [[when("play", { ...put("flip"), per: "inHand" })], [when("play", { ...put("flip", 2), per: "inHand" })]] },
  duck: { name: "Duck!", rarity: "common", kind: null, cost: same(1), snap: [true, false], fx: same([when("play", does("block", 1, "coming"))]), draw: same(1) },
  steeze: { name: "Steeze", rarity: "uncommon", kind: "flip", style: true, cost: same(1), fx: [[when("while", does("styleTimes", 1))], [when("while", does("styleTimes", 2))]] },
  encore: { name: "Encore", rarity: "rare", kind: "flip", cost: less(1), points: same(2), symbols: sym({ flip: 1 }), fx: same([when("play", does("again", 1, "styles"))]) },
  fingerflip: { name: "Fingerflip", rarity: "uncommon", kind: "flip", cost: same(0), points: same(0), symbols: sym({ flip: 1 }), fx: [[{ ...when("play", does("again")), spend: 2 }], [{ ...when("play", { ...does("again", 1, "spent"), every: 2 }), spend: "all" }]] },
  cover_shot: { name: "Cover Shot", rarity: "uncommon", kind: "spin", cost: same(1), points: same(5), symbols: sym({ spin: 1 }), fx: [[{ ...when("seven20", does("coin", 30)), if: "once" }], [{ ...when("seven20", does("coin", 60)), if: "once" }]] },
  too_cool: { name: "Too Cool", rarity: "common", kind: null, style: true, cost: same(1), fx: [[when("land", does("block", 3, "inHand"))], [when("end", does("block", 3, "inHand"))]] },
  bank_it: { name: "All In", rarity: "common", kind: null, cost: same(0), fx: [[when("play", does("points", 5, "onBar"), does("clear"))], [when("play", does("points", 7, "onBar"), does("clear"))]] },
  // What builds from one landing to the next, and what waits for the end of a long turn.
  where_am_i: { name: "Where Am I?", rarity: "uncommon", kind: "spin", cost: same(1), points: same(2), symbols: sym({ spin: 1 }), fx: [[when("play", { ...does("draw", 1, "spins"), every: 2 })], [when("play", does("draw", 1, "spins"))]] },
  on_a_roll: { name: "On a Roll", rarity: "uncommon", kind: "spin", cost: same(0), points: same(0), symbols: sym({ spin: 1 }), fx: [[when("play", { ...put("spin"), per: "landings" })], [when("play", { ...put("spin", 2), per: "landings" })]] },
  broken_record: { name: "Broken Record", rarity: "rare", kind: "spin", cost: same(1), points: same(3), symbols: sym({ spin: 1 }), fx: [[when("while", { ...does("stays"), keeps: "this" }), when("land", does("times", 2))], [when("while", { ...does("stays"), keeps: "this" }), when("land", does("times", 3))]] },
  ledge_hog: { name: "Ledge Hog", rarity: "uncommon", kind: "grind", cost: less(1), points: same(0), symbols: sym({ grind: 1 }), block: same(6), fx: same([when("play", { ...does("become"), kind: "grind" }, does("mult", 1, "grinds"))]) },
  eat_it: { name: "Eat It", rarity: "common", kind: "hands", cost: same(1), points: same(4), symbols: sym({ hands: 1 }), fx: [[{ ...when("hurt", does("draw", 2)), next: true }], [{ ...when("hurt", does("grip"), does("draw", 2)), next: true }]] },
  gazelle_flip: { name: "Gazelle Flip", rarity: "uncommon", kind: "flip", cost: same(4), points: same(14), symbols: sym({ flip: 2, spin: 1 }), fx: [[when("held", does("cheaper", 1, "kinds"))], [when("held", does("cheaper", 1, "onBar"))]] },
  impossible: { name: "Impossible", rarity: "rare", kind: "flip", cost: less(4), points: same(20), symbols: sym({ flip: 2 }), fx: same([when("held", does("cheaper", 1, "tricksInLine"))]) },
  // What a bad day pays, and the small change of a turn.
  did_you_see_that: { name: "Did You See That?", rarity: "uncommon", kind: "spin", style: true, cost: less(1), fx: same([when("seven20", does("halve"))]) },
  whiplash_claim: { name: "Whiplash Claim", rarity: "uncommon", kind: null, style: true, cost: same(1), fx: [[{ ...when("hurt", does("coin", 20)), if: "once" }], [{ ...when("hurt", does("coin", 30)), if: "once" }]] },
  salad_grind: { name: "Salad Grind", rarity: "uncommon", kind: "grind", snap: same(true), cost: same(1), points: same(3), symbols: sym({ grind: 1 }), block: same(4), fx: [[when("play", does("heal", 4))], [when("play", does("heal", 3, "kinds"))]] },
  bluntslide: { name: "Bluntslide", rarity: "uncommon", kind: "grind", cost: same(1), points: same(2), symbols: sym({ grind: 1 }), block: same(3), fx: [[when("play", does("block", 1, "before"))], [when("play", does("block", 2, "before"))]] },
  nightmare_flip: { name: "Nightmare Flip", rarity: "common", kind: "flip", cost: same(1), points: same(12), symbols: sym({ flip: 2 }), fx: [[when("play", { ...does("pebble"), to: "top" })], [when("play", { ...does("pebble"), to: "discard" })]] },
  manual: { name: "Manual", rarity: "common", kind: null, cost: same(0), fx: [[when("play", does("draw", 1, "kinds"))], [when("play", does("scry", 2, "kinds")), when("play", does("draw", 1, "kinds"))]] },
  say_your_prayers: { name: "Say Your Prayers", rarity: "uncommon", kind: "hands", cost: same(3), points: same(10), symbols: sym({ hands: 1, spin: 1, grind: 1, flip: 1 }, { hands: 2, spin: 2, grind: 2, flip: 2 }), block: same(4), fx: same([when("held", does("cheaper", 1, "blessings"))]) },
  when_in_rome: { name: "When in Rome", rarity: "common", kind: null, cost: same(1), points: same(5), symbols: sym({}), fx: [[when("play", does("suits"))], [when("play", does("suits", 2))]] },
  not_yet: { name: "Not Yet", rarity: "common", kind: null, cost: same(0), fx: [[when("play", does("later"))], [when("play", does("later", 2))]] },
  bomb_the_hill: { name: "Bomb the Hill", rarity: "uncommon", kind: null, cost: same(1), points: same(5), symbols: sym({}), fx: [[when("ride", does("energy", 1, "ridden"))], [when("ride", does("energy", 1, "ridden"), does("draw", 1, "ridden"))]] },

  // ---- the readers 6.3 adds for the gods' road, the long ride and the mix (5.2): plain cards ----
  // Count Your Blessings reads blessings held; fixed, it costs nothing.
  owe_it: { name: "Count Your Blessings", rarity: "uncommon", kind: null, cost: less(1), points: same(5), symbols: sym({}), reader: reads("blessings", "points", 5) },
  // Pay Them Back reads debts let go this run (draft-2's +5); fixed, it draws a card.
  pay_them_back: { name: "Pay Them Back", rarity: "uncommon", kind: null, cost: same(1), points: same(5), symbols: sym({}), reader: reads("debtsLetGo", "points", 6), draw: adds(1) },
  // Long Way Round reads the rides on this line (draft-2's +4); fixed, it stays in her hand until the ride has paid. Out of the offers since Any Second Now: it and Let It Ride were the closest pair of the pool.
  long_way_round: { name: "Long Way Round", rarity: OUT, kind: null, cost: same(1), points: same(0), symbols: sym({}), block: same(7), fx: same([when("play", does("mult", 3, "ridden"))]), pocket: [false, true] },
  // Lean On It adds half the Block of the grind tricks in the line (LN141, LN607); fixed, it costs nothing. 2026-12-20, the
  // T4 r4 fixer: it read the Block she held, which the starter and the plain Tuck and Roll give (promise 18, LN297).
  lean_on_it: { name: "Lean On It", rarity: "uncommon", kind: null, cost: less(1), points: same(4), symbols: sym({}), reader: reads("grindBlock", "points", 1), block: same(3) },
};

/** A card's line data by its key, or null for a card that joins no line. */
export function lineDataOf(key: CardKey): CardLine | null {
  const c = POOL[key];
  if (c.points === undefined) return null;
  return {
    key,
    kind: c.kind,
    points: c.points,
    symbols: c.symbols ?? sym({}),
    ...(c.reader === undefined ? {} : { reader: c.reader }),
    ...(c.acts === undefined ? {} : { acts: c.acts }),
    ...(c.fx === undefined ? {} : { fx: c.fx }),
  };
}

/** What `mech.line` says of a card: its line data, what it does for one that joins no line, or null for a card the line knows nothing of. */
function dataOf(key: CardKey): CardLine | CardFx | null {
  const { kind, fx } = POOL[key];
  return lineDataOf(key) ?? (fx === undefined ? null : { key, kind, fx });
}

/** A card's face at a tier: its cost, the line's operation, each act's, then core's in the order its words read, its clauses after its Block. */
function faceAt(key: CardKey, tier: 0 | 1): CardFace {
  const c = POOL[key];
  const ops: Op[] = [];
  const n = (by: ByTier<number> | undefined): number => by?.[tier] ?? 0;
  if (c.points !== undefined) ops.push({ op: "mech", id: LINE, ev: "trick", n: c.points[tier] });
  for (const act of c.acts ?? []) ops.push({ op: "mech", id: LINE, ev: act, n: 1 });
  if (n(c.block) > 0) ops.push({ op: "block", amount: n(c.block) });
  if (c.style !== true && (c.fx?.[tier] ?? []).some((x) => x.on === "play")) ops.push({ op: "mech", id: LINE, ev: "fx", n: 1, ...(c.aims === true ? { target: { sel: "chosen" } as const } : {}) });
  if (n(c.snaps) > 0) ops.push({ op: "exhaustFromHand", n: n(c.snaps) });
  if (n(c.scry) > 0) ops.push({ op: "scry", n: n(c.scry) });
  if (n(c.draw) > 0) ops.push({ op: "draw", n: n(c.draw) });
  if (n(c.energy) > 0) ops.push({ op: "gainEnergy", n: n(c.energy) });
  if (n(c.energyNext) > 0) ops.push({ op: "delay", effect: [{ op: "gainEnergy", n: n(c.energyNext) }] });
  if (c.calls !== undefined) ops.push({ op: "mech", id: DEBT, ev: "call", n: c.calls });
  const keywords: Keyword[] = [...(c.pocket?.[tier] === true ? (["pocket"] as const) : []), ...(c.snap?.[tier] === true ? (["exhaust"] as const) : [])];
  return { cost: c.cost[tier], keywords, effect: ops };
}

/** A card's definition: both faces, its rarity and its line data. A card that joins the line is an attack, a Style core's card that stays in play; the rest are skills. */
export function cardDefOf(key: CardKey): PlayableCardDef {
  const c = POOL[key];
  const data = dataOf(key);
  const common = { id: card(key), name: c.name, rarity: c.rarity, archetype: c.rarity === "starter" ? "starter" : "neutral", symbols: [], ...(data === null ? {} : { mech: { [LINE]: data as unknown as Json } }) } as const;
  const faces = [faceAt(key, 0), faceAt(key, 1)] as const;
  if (c.style !== true) return { ...common, type: c.points === undefined ? "skill" : "attack", base: faces[0], upgraded: faces[1] };
  // Its passives are the line's to run (`effects.ts` `fire`): core holds none.
  const stays = (f: CardFace): HabitFace => ({ ...f, passives: { triggers: [], statics: [] } });
  return { ...common, type: "habit", base: stays(faces[0]), upgraded: stays(faces[1]) };
}

/** Every card the pack deals, in content/keys.ts's order. */
export const CARD_DEFS: readonly PlayableCardDef[] = CARD_KEYS.map(cardDefOf);
