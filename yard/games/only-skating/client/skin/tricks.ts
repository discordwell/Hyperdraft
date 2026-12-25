import type { Pt } from './materials.ts';
import { RIDES_HOME, shaken } from '../../../../packages/shell/src/stage/weight.ts';
import { between, blend, mix, rides, type Ride } from './poses.ts';

/**
 * Scuff's tricks: where she, her board and her hands are at each moment of one. A trick is built from what its card
 * puts on the bar, so the screen shows what the card says: each spin is half a turn of her whole body, each flip a turn
 * of the board under her feet, a Hands a hold on the board in the air, a grind a slide with sparks off the trucks. A card
 * with a shape of its own (a Nosegrind's nose, a Handplant) says only how it differs (`OWN`), so a new card always has a
 * trick and never the plain hop.
 */
export type Trick = {
  /** Turns of her whole body: a 360 is 1. */
  readonly turns: number;
  /** Turns of the board about its length: a kickflip is 1, a heelflip turns the other way. */
  readonly flips: number;
  /** Turns of the board flat under her feet. */
  readonly shove: number;
  readonly grab: Grab | null;
  readonly grind: Grind | null;
  /** How high she goes, in her own heights. */
  readonly air: number;
  /** How much deeper her knees are bent in the air than they are drawn, in the same (`under`). */
  readonly bent?: number;
  readonly act: 'trick' | 'plant' | 'brace' | 'look' | 'nod' | 'slide' | 'raise' | 'bail' | 'slam' | 'over' | 'falls' | 'push' | 'lap' | 'guard' | Five;
  /** For `falls`: what the blow that ends her does to her. */
  readonly downs?: Downed;
  /** Done as one of a landing's line: only the heart of it, on the spot. */
  readonly inLine?: boolean;
  /** How long it takes, in ms, the way back to her place and all. */
  readonly ms: number;
};
/** What the golden hand comes down to give her (golden.ts), by the name a beat calls it. */
export const FIVES = ['golden_five', 'fist_bump'] as const;
export type Five = typeof FIVES[number];
export const isFive = (name: string): name is Five => (FIVES as readonly string[]).includes(name);
export type Grab = 'tail' | 'nose' | 'toe' | 'heel' | 'back' | 'both' | 'foot';
export type Grind = 'fifty' | 'nose' | 'tail' | 'board' | 'crook' | 'smith' | 'feeble' | 'dark';

/**
 * What the blow that ends her does to her, by where it comes from (../bodies.ts `downsHer`): something in her body, that she
 * doubles up over; something level at her, that takes her head and shoulders with it and leaves her feet; something from above,
 * that beats her down on the spot; or somebody's whole weight, that has her off her feet.
 */
export type Downed = 'folds' | 'back' | 'under' | 'thrown';

/** What a card puts on the bar. */
export type Print = { readonly spin: number; readonly flip: number; readonly hands: number; readonly grind: number };

/** A moment of a trick, in the rig's units (she stands 94 high), her place the origin. */
export type Stance = {
  readonly ride: Ride;
  /** How far she has gone from her place, forward and up. */
  readonly at: readonly [number, number];
  /** How far she is before her place, towards who looks on: she rides past in front of them. */
  readonly near?: number;
  /** Her whole body's turn about the upright, and her roll head over heels (forward), in radians. */
  readonly turn: number;
  readonly tip: number;
  /** The board's own turn flat under her. */
  readonly shove: number;
  /** How far her feet are off the board (0 on it, 1 off), and how high they are then. */
  readonly loose: number;
  readonly feet: number;
  /** Each hand's hold on the board, by the place on the deck and how much of it is taken; the front hand is `right`. */
  readonly left: Hold | null;
  readonly right: Hold | null;
  /** Where her back foot treads on the ground beside the board, and how much of it is there. */
  readonly kicks: Hold | null;
  /** How much of each mark the trick throws off, 0 to 1: the swoosh of a turn, of the board's flip, a grind's sparks. */
  readonly swoosh: number;
  readonly flick: number;
  readonly sparks: number;
  /** How much of the rail she grinds is there, 0 to 1: it stands at her place, `RAIL` high, and does not go with her. */
  readonly rail: number;
  /** The touch-down, 1 as the wheels hit and gone in a moment. */
  readonly thud: number;
  /** How far her head is back to look up, and how far her front hand is closed to a fist, 0 to 1; below 0 it is held out flat (`PALM`). */
  readonly look: number;
  readonly clench: number;
};
export type Hold = { readonly on: Pt; readonly w: number };

/** Her height in the rig's units. */
export const TALL = 94;
export const RAIL = 16;
/** The part of a trick's time she rides back to her place in, after her wheels are down. */
const BACK = .26;
const ROLLING = 8.05;
/** How high her ankle is where she stands on the ground. */
export const TREADS = 4.5;

const PLAIN: Trick = { turns: 0, flips: 0, shove: 0, grab: null, grind: null, air: .42, act: 'trick', ms: 760 };

const OWN: Readonly<Record<string, Partial<Trick>>> = {
  // spin
  three_sixty: { air: .56 }, fakie_360: { turns: 1, grab: 'tail' }, body_varial: { turns: .5, flips: 0, shove: -.5 },
  nine_hundred: { turns: 2.5, air: .66, ms: 1180 }, seven_twenty: { turns: 2, air: .64, ms: 1100 }, wind_up: { turns: .5, air: .2 },
  carve: { turns: 0, grab: 'heel', air: .12 }, inverted_540: { turns: 1.5, flips: 0, act: 'plant' }, pivot: { air: .06 }, revert: { air: .06 }, kick_turn: { air: .1 },
  // flip
  heelflip: { flips: -1 }, pop_shove_it: { flips: 0, shove: .5 }, varial: { turns: 0, shove: .5 }, late_flip: { air: .5 },
  laser_flip: { flips: -1, shove: 1, air: .56 }, casper: { flips: .5, shove: 0 },
  // Hands
  tail_grab: { grab: 'tail' }, nose_grab: { grab: 'nose' }, melon: { grab: 'heel' }, indy: { grab: 'toe', air: .6 }, stalefish: { grab: 'back' },
  hang_on: { grab: 'both', air: .55 }, hold_tight: { grab: 'both' }, one_foot: { grab: 'foot' }, japan: { turns: 0, grab: 'back' },
  madonna: { grab: 'foot', grind: null, air: .58 }, nosebone: { grab: 'nose' }, late_grab: { grab: 'toe' }, handplant: { act: 'plant' },
  // grind
  five_o: { grind: 'tail' }, nosegrind: { grind: 'nose' }, boardslide: { grind: 'board' }, smith: { grind: 'smith' }, feeble: { grind: 'feeble', flips: 0, shove: .5 },
  crooked_grind: { grind: 'crook' }, darkslide: { grind: 'dark' }, long_rail: { ms: 1150 },
  // no kind
  ollie: { air: .5 }, boneless: { grab: 'heel', air: .5 }, brace: { act: 'brace' }, bail_out: { act: 'slide' }, scout: { act: 'look' }, mixtape: { act: 'nod' },
  owe_it: { act: 'raise' }, pay_them_back: { act: 'raise' }, long_way_round: { act: 'nod' }, lean_on_it: { act: 'brace' }, scab_over: { act: 'brace' }, dig_in: { grind: 'tail' },
  // the pool
  show_off: { grab: 'nose', air: .6 }, let_it_ride: { grab: 'back', air: .3 }, cannonball: { grab: 'both', air: .64, ms: 1000 }, tough_crowd: { air: .6 }, come_at_me: { air: .36 },
  hospital_flip: { act: 'bail', flips: 2 }, hung_up: { grind: 'board', ms: 1000 }, drop_in: { grind: 'tail', air: .1 }, slam_section: { act: 'bail', ms: 900 }, stomp: { shove: .5, air: .5, ms: 620 },
  energy_drink: { act: 'look' }, put_money_on_it: { act: 'raise' },
  call_it_a_night: { act: 'nod' }, blindside: { turns: 1.5, air: .56 }, hush_money: { act: 'raise' }, barricade: { grind: 'fifty', ms: 1000 }, victory_lap: { act: 'raise' },
  do_a_kickflip: { flips: 1, air: .5 }, primo: { flips: .5, air: .34, ms: 620 }, getting_warmer: { shove: 1, air: .34 }, hair_trigger: { flips: 3, air: .6, ms: 1000 }, noise_complaint: { grind: 'tail', ms: 1000 },
  curl_up: { grab: 'both', air: .16, ms: 700 }, loose_board: { act: 'bail', ms: 900 }, lunch_money: { flips: 1, air: .44 }, photo_incentive: { grab: 'toe', air: .5 }, crowd_surf: { act: 'raise' },
  rail_burn: { grind: 'tail', ms: 1100 }, layback: { grind: 'smith', grab: 'back', ms: 1050 }, look_no_hands: { flips: 1, air: .5 }, tre_flip: { flips: 1, turns: .5, air: .56, ms: 1000 },
  run_it_back: { grab: 'back', air: .5, ms: 900 }, muscle_memory: { act: 'nod' },
  lap_of_honour: { act: 'lap', ms: 800 }, any_second_now: { flips: 1, air: .64, ms: 1150 }, back_to_basics: { shove: .5, air: .3, ms: 700 },
  from_the_top: { grind: 'crook', shove: .5, ms: 1050 }, crumple_zone: { grind: 'nose', air: .3, ms: 950 }, one_of_these_days: { turns: 1, grab: 'foot', air: .6, ms: 1000 },
  high_five: { turns: .5, grab: 'toe', air: .66, ms: 900 }, doing_great: { grab: 'heel', air: .5, ms: 900 }, on_the_nose: { flips: -1, grind: 'nose', air: .4, ms: 950 },
  hurricane: { grind: 'fifty', turns: 1, ms: 1200 }, axle_stall: { grind: 'fifty', ms: 900 }, caveman: { grind: 'board', air: .6, ms: 1050 }, timber: { grind: 'nose', ms: 1050 },
  everything_is_a_ledge: { grind: 'crook', ms: 1050 }, jersey_barrier: { grind: 'feeble', ms: 1050 }, method: { grab: 'back', air: .66, ms: 1000 }, break_a_leg: { grab: 'foot', air: .6 },
  roast_beef: { grab: 'heel', air: .56 }, kick_out: { grab: 'nose', shove: .5, air: .5 }, chicken: { grab: 'both', air: .2, ms: 700 }, stunt_double: { act: 'nod' },
  no_comply: { shove: .5, flips: 0, air: .3, ms: 700 }, bomb_the_hill: { grab: 'heel', air: .12, ms: 900 },
  push: { shove: .5, air: .08, ms: 640 }, shrapnel: { grind: 'smith', ms: 1000 }, easy_come: { flips: 1, shove: .5, air: .5 }, too_easy: { act: 'nod' }, pop_out: { flips: 1, air: .64, ms: 900 }, no_pads: { grind: 'dark', ms: 1050 },
  sweep_the_spot: { grind: 'nose', shove: .5, ms: 950 }, hold_my_drink: { grab: 'foot', air: .5 }, full_send: { turns: 1.5, air: .72, ms: 1200 }, seeing_stars: { act: 'bail', turns: .5, ms: 900 },
  sleep_when_youre_dead: { act: 'brace' }, dominoes: { flips: 2, air: .56, ms: 900 }, say_yes: { act: 'raise' },
  disaster: { turns: 1, grab: 'back', air: .6, ms: 1000 }, cover_shot: { turns: .5, grab: 'toe', air: .6 }, where_am_i: { turns: 1.5, air: .5, ms: 1000 }, on_a_roll: { turns: .5, grind: 'nose', air: .3 }, broken_record: { turns: 1, air: .34, ms: 1000 }, did_you_see_that: { act: 'raise' },
  juggling_act: { flips: 3, air: .62, ms: 1050 }, steeze: { shove: .5, grab: 'back', air: .5 }, encore: { flips: 1, turns: .5, air: .58 }, fingerflip: { flips: 1, grab: 'nose', air: .5 }, gazelle_flip: { flips: 1, turns: 1, air: .68, ms: 1150 }, impossible: { flips: 0, shove: 1.5, air: .66, ms: 1050 }, nightmare_flip: { flips: 2, shove: .5, air: .58, ms: 950 },
  eat_it: { act: 'bail', ms: 900 }, say_your_prayers: { act: 'plant', grab: 'both', ms: 1100 }, ledge_hog: { grind: 'board', ms: 1100 }, salad_grind: { grind: 'smith', ms: 1000 }, bluntslide: { grind: 'tail', shove: .5, ms: 1000 },
  duck: { grab: 'both', air: .06, ms: 640 }, too_cool: { act: 'nod' }, bank_it: { act: 'raise' }, whiplash_claim: { act: 'bail', ms: 900 }, money_talks: { act: 'raise' }, manual: { act: 'slide', ms: 900 }, when_in_rome: { act: 'raise' }, not_yet: { act: 'look' },
  bail: { act: 'bail', ms: 900 }, land: { air: .3 }, ride_on: { act: 'push', ms: 620 },
  // The golden hand's (golden.ts), and what is left of it run off (theatre.tsx), at the pace it was going.
  golden_five: { act: 'golden_five' }, fist_bump: { act: 'fist_bump' }, five_over: { act: 'over' },
};
const FIVE_MS: Readonly<Record<string, number>> = { golden_five: 1560, fist_bump: 1560, five_over: 312 };

/** Whether a name has a shape of its own. */
export const ownShape = (slug: string): boolean => slug in OWN;

/** The trick a card is played with: from what it prints, and what its own shape changes. A card that prints nothing and has no shape raises her board. */
export function trickOf(slug: string, print: Print | null): Trick {
  const own = OWN[slug];
  const p = print ?? { spin: 0, flip: 0, hands: 0, grind: 0 };
  const blank = p.spin + p.flip + p.hands + p.grind === 0;
  const turns = p.spin / 2, flips = p.flip;
  const base: Trick = {
    ...PLAIN, turns, flips,
    grab: p.hands > 0 ? (p.hands > 1 ? 'both' : 'toe') : null,
    grind: p.grind > 0 ? 'fifty' : null,
    act: blank && own === undefined ? 'raise' : 'trick',
    air: Math.min(.64, .42+.16*Math.max(0, turns-.5)+.12*Math.max(0, flips-1)),
  };
  const made = { ...base, ...own }, five = FIVE_MS[slug];
  if (five !== undefined) return { ...made, ms: five };
  const ms = own?.ms ?? Math.round(PLAIN.ms + 130*Math.max(0, Math.abs(made.turns)-.5) + 110*Math.max(0, Math.abs(made.flips)-1) + (made.grind ? 160 : 0) + (made.act === 'plant' ? 260 : 0));
  return { ...made, ms: Math.round(ms/(1-BACK)) };
}

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => { const u = clamp(x); return u*u*(3-2*u); };
/** 0 before a, 1 after b. */
export const past = (u: number, a: number, b: number) => smooth((u-a)/(b-a));
/** Up over [a, b], down over [c, d]. */
export const held = (u: number, a: number, b: number, c: number, d: number) => past(u, a, b)*(1-past(u, c, d));

const forms = {
  roll: rides.roll,
  crouch: [[-9, 29, 0], -.66, .40, [0, ROLLING, 0], 0, 0, [-41, 34, 10], [22, 24, 13]],
  pop: [[-10, 58, 0], .02, .42, [1, 17, 0], .66, 0, [-40, 88, 4], [31, 84, 7]],
  tuck: [[-2, 45, 0], -.26, .35, [0, 13, 0], .04, 0, [-43, 76, 4], [40, 78, 4]],
  // Over the flipping board, knees up and arms wide.
  over: [[0, 66, 0], -.2, .33, [0, 14, 0], .04, 0, [-44, 92, 3], [42, 92, 2]],
  spin: [[-1, 45, 0], -.08, -.5, [1, 13, 0], -.1, -.2, [-19, 62, 16], [22, 66, 14]],
  // Curled round the board, one hand on it and the other flung up.
  grab: [[-6, 38, 0], -.62, .44, [2, 15, 0], .16, -.3, [-34, 104, 0], [34, 104, 0]],
  slide: [[-7, 33, 0], -.2, .2, [0, ROLLING-3, 0], 0, 0, [-50, 66, 6], [43, 60, -4]],
  // Wound up over the board, and driven down through it.
  fly: [[-3, 52, 0], -.42, .3, [4, 19, 0], .34, 0, [-46, 96, -2], [36, 102, 3]],
  stomp: [[-12, 44, 0], .34, .5, [12, 15, 0], -.3, 0, [-48, 74, 0], [20, 88, 6]],
  // Over the front foot, while the back one drives the ground away behind her.
  drive: [[3, 34, 0], -.7, .56, [0, ROLLING, 0], 0, 0, [-33, 38, 12], [38, 42, 6]],
  land: [[-6, 28, 0], -.56, .42, [0, ROLLING, 0], 0, 0, [-34, 24, 16], [36, 30, 4]],
  // Well over her front foot, on her way; and back over the other one, to stop.
  coast: [[6, 35, 0], -.78, .5, [0, ROLLING, 0], 0, 0, [-34, 52, 2], [40, 40, 8]],
  brake: [[-15, 37, 0], .1, .3, [0, ROLLING, 0], .2, 0, [-46, 58, 4], [26, 62, 10]],
  // Low, the front hand drawn back; up at full stretch to a hand, or behind a fist; down again with both arms in the air.
  load: [[-13, 29, 0], -.5, .1, [0, ROLLING, 0], 0, 0, [-44, 46, 4], [-9, 33, 17]],
  reach: [[-4, 51, 0], .04, .22, [-3, 18, 0], .42, 0, [-45, 61, -2], [37, 105, 12]],
  punch: [[-1, 48, 0], -.3, .5, [-2, 16, 0], .3, 0, [-42, 47, 10], [47, 76, 14]],
  // What struck her still on her body: she is folded over it, her hips driven back, her head and both arms gone on towards it.
  met: [[-14, 36, 0], -.74, .22, [-1, ROLLING, 0], -.05, 0, [4, 44, 19], [34, 40, 14]],
  // Somebody has her by the jacket: her chest goes to him and her hips and both arms stay behind, the nose of the board pulled down.
  held: [[-9, 37, 0], -.84, .3, [5, ROLLING, 0], -.07, 0, [-47, 62, -7], [-24, 78, 13]],
  // A blow in the chest: back over the back foot, the front one up with the nose of the board.
  struck: [[-25, 36, 0], .82, -.32, [10, ROLLING, 0], .46, -.1, [-66, 52, -10], [9, 92, 14]],
  // Hardly anything left of her: down over bent knees, one hand to her ribs and the other hanging, her board as ever.
  sore: [[-9, 33, 0], -.7, .3, [0, ROLLING, 0], 0, 0, [-27, 27, 9], [6, 39, 15]],
  // Her legs gone from under her, still doubled up over what was in her, both hands to it.
  doubled: [[-15, 13, 0], -.62, .7, [0, ROLLING, 0], 0, 0, [0, 22, 17], [9, 18, 14]],
  // Going over backwards with her seat all but down, what her arms were at left before her.
  tipped: [[-21, 14, 0], .74, -.24, [0, ROLLING, 0], 0, 0, [-58, 24, -8], [14, 38, 15]],
  // Beaten down on to her seat, her face on her knees and both arms over her head.
  beaten: [[-13, 11, 0], -.8, .5, [0, ROLLING, 0], 0, 0, [2, 52, 12], [25, 50, 10]],
  // On her back on the stones, one arm flung out.
  down: [[-6, 9, 0], 1.38, -.1, [0, ROLLING, 0], 0, 0, [-62, 6, 14], [-20, 7, 22]],
  cheer: [[-5, 41, 0], -.02, .4, [0, ROLLING, 0], 0, 0, [-31, 104, 4], [27, 107, 9]],
} satisfies Record<string, Ride>;
type Form = keyof typeof forms;

/** Her form at `u` from forms at moments, each eased into the next. */
function through(keys: readonly (readonly [number, Form])[], u: number): Ride {
  let i = 0;
  while (i < keys.length-1 && keys[i+1]![0] <= u) i++;
  const [t, form] = keys[i]!, next = keys[i+1];
  return next ? between(forms[form], forms[next[1]], smooth((u-t)/(next[0]-t))) : forms[form];
}

/**
 * Where a hand holds the deck, and which hand it is. The end that is held comes up to the hand, and she leans down over it
 * (`over`, her hips, how far she leans and where the hand that is free is flung, where the curl of `grab` is not near enough): an arm
 * has one length.
 */
const GRABS: Readonly<Record<Grab, { readonly hand: 'left' | 'right' | 'both'; readonly on: Pt; readonly pitch: number; readonly roll: number; readonly over?: readonly [hips: Pt, bank: number, free: Pt] }>> = {
  tail: { hand: 'left', on: [-35, 4, 0], pitch: -.36, roll: -.1, over: [[-12, 37, 0], -.02, [28, 94, 0]] },
  nose: { hand: 'right', on: [35, 4, 0], pitch: .3, roll: -.1, over: [[-9, 36, 0], -.7, [-30, 96, 0]] },
  toe: { hand: 'left', on: [-3, 1, 8], pitch: .12, roll: -.55 },
  heel: { hand: 'right', on: [5, 1, 8], pitch: .3, roll: -.5 },
  back: { hand: 'left', on: [-15, 1, -8], pitch: .38, roll: .5 },
  both: { hand: 'both', on: [0, 1, 8], pitch: .05, roll: -.5 },
  foot: { hand: 'left', on: [-31, 4, 5], pitch: -.12, roll: -.2, over: [[-18, 33, 0], .2, [18, 88, 0]] },
};
/** How the board sits on the rail: its pitch, roll, turn across it, and how high its middle is. */
const GRINDS: Readonly<Record<Grind, { readonly pitch: number; readonly roll: number; readonly across: number; readonly y: number }>> = {
  fifty: { pitch: 0, roll: 0, across: 0, y: 5 }, nose: { pitch: -.42, roll: 0, across: 0, y: 13 }, tail: { pitch: .42, roll: 0, across: 0, y: 13 },
  board: { pitch: 0, roll: .12, across: .2, y: 4 }, crook: { pitch: -.34, roll: .2, across: .06, y: 11 }, smith: { pitch: -.26, roll: .34, across: -.03, y: 6 },
  feeble: { pitch: -.2, roll: -.34, across: .05, y: 6 }, dark: { pitch: 0, roll: Math.PI, across: 0, y: 3 },
};

/** She is up from `POP` to `DOWN` of a trick's length. */
const POP = .15, DOWN = .79;
const hang = (w: number) => w <= 0 || w >= 1 ? 0 : 1-Math.abs(2*w-1)**2.3;
/** A hair past the last whole turn: she swings the rest of a half turn round on her wheels as she rolls out. */
const round = (turns: number) => Math.sign(turns)*Math.ceil(Math.abs(turns)-1e-6);
const full = Math.PI*2;

const REST: Omit<Stance, 'ride'> = { at: [0, 0], turn: 0, tip: 0, shove: 0, loose: 0, feet: 0, left: null, right: null, kicks: null, swoosh: 0, flick: 0, sparks: 0, rail: 0, thud: 0, look: 0, clench: 0 };
/** Rolling, with nothing under way. */
export const ROLL: Stance = { ...REST, ride: forms.roll };

/** From her place to the top of her hair at the top of a trick, in her heights: with her knees up over a board that turns under her, and on it (measured on a phone's page). */
const HEAD = { over: 1.39, on: 1.19 } as const;
/** The least she goes up all the same, and how much deeper her knees are bent at the most, for the rest of it. */
const LEAST = .1, DEEPER = .09;
/** A trick as high as there is `room` for it over her place, in her heights, so that her head stays in the picture: on a phone some places have hardly half of her over her. (The owner's watcher, 2026-12-23: for 300 ms of an Ollie Flip it did not.) */
export function under(t: Trick, room: number): Trick {
  const left = room-(t.flips !== 0 || t.shove !== 0 ? HEAD.over : HEAD.on), air = Math.max(LEAST, left);
  return t.act !== 'trick' || t.grind !== null || t.air <= left ? t : { ...t, air: Math.min(t.air, air), bent: Math.min(DEEPER, Math.max(0, Math.min(t.air, air)-left)) };
}

/** The stance of a trick at `at` of its length, 0 to 1: the trick, then the way back to her place. */
export function stanceOf(t: Trick, at: number): Stance {
  if (t.act === 'slam') return stomp(t, clamp(at));
  if (t.act === 'over') return ROLL;
  if (t.act === 'falls') return knocked(ROLL, t.downs ?? 'folds', clamp(at));
  if (t.act === 'lap' && !t.inLine) return roundAgain(clamp(at));
  if (t.act === 'guard') return guards(clamp(at)*t.ms, t.ms);
  if (t.act === 'golden_five' || t.act === 'fist_bump') return meets(t.act, clamp(at));
  if (t.inLine) {
    const held = t.act === 'trick' || t.act === 'plant', s = body(t, held ? mix(.13, .8, clamp(at)) : mix(.12, .7, clamp(at)));
    return { ...s, at: [0, s.at[1]] };
  }
  const u = clamp(at/(1-BACK)), done = body(t, u), home = 1-past(at, 1-BACK*1.3, 1);
  return home === 1 ? done : { ...done, at: [done.at[0]*home, done.at[1]] };
}
function body(t: Trick, u: number): Stance {
  switch (t.act) {
    case 'trick': return t.grind === null ? inTheAir(t, u) : onTheRail(t, t.grind, u);
    case 'plant': return onOneHand(t, u);
    case 'bail': return offTheBoard(u);
    case 'falls': return knocked(ROLL, t.downs ?? 'folds', u);
    case 'guard': return guards(u*t.ms, t.ms);
    case 'push': return pushes(u);
    case 'lap': return cheers(u);
    case 'slam': return stomp(t, u);
    case 'golden_five': case 'fist_bump': return meets(t.act, u);
    case 'over': return ROLL;
    default: return standing(t.act, u);
  }
}

function inTheAir(t: Trick, u: number): Stance {
  const w = (u-POP)/(DOWN-POP), spun = Math.abs(t.turns) > 0, flipped = Math.abs(t.flips)+Math.abs(t.shove) > 0;
  const up: Form = t.grab ? 'grab' : flipped ? 'over' : spun ? 'spin' : 'tuck';
  const ride = copy(through([[0, 'roll'], [.09, 'crouch'], [.21, 'pop'], [.37, up], [.66, up], [.79, 'land'], [.86, 'land'], [1, 'roll']], u));
  const y = t.air*TALL*hang(w), low = t.air < .15;
  const half = Math.abs(t.turns) % 1 > .01;
  const turned = mix(0, t.turns, low ? past(u, .08, .7) : clamp(w*1.05))+(half ? (round(t.turns)-t.turns)*past(u, .84, 1) : 0);
  // A board that both flips and is held flips first, and is caught by the hand.
  const f = past(w, .1, t.grab ? .5 : .84);
  const hold = t.grab ? GRABS[t.grab] : null, on = held(u, flipped ? .46 : .27, flipped ? .53 : .38, .64, .74);
  // Where the board has come half round under her, or half over, her hand is where it was: on the other end of it, or its other edge.
  const about = Math.round(2*t.shove) % 2 === 0 ? 1 : -1, over = Math.round(2*t.flips) % 2 === 0 ? 1 : -1, near = ([x, y, z]: Pt): Pt => [about*x, over*y, about*over*z];
  if (hold) { ride[4] = mix(ride[4], hold.pitch, on); ride[5] = mix(ride[5], about*hold.roll, on); }
  if (hold?.over) { const [hips, bank, free] = hold.over, its = hold.hand === 'left' ? 7 : 6; ride[0] = blend(ride[0], hips, on); ride[1] = mix(ride[1], bank, on); ride[its] = blend(ride[its], free, on); }
  if (t.bent) ride[0][1] -= t.bent*TALL*held(w, .02, .2, .8, .98);
  // One that comes down on its back is kicked over in a short hop, and she rolls out on its wheels.
  const upset = over < 0, kicked = upset ? (round(t.flips)-t.flips)*past(u, .86, .98) : 0, hops = upset ? hang((u-.84)/.16) : 0;
  if (flipped) { ride[5] += full*(t.flips*f+kicked); ride[3][1] -= 5*held(w, .1, .3, .6, .84); }
  const loose = flipped ? held(w, .08, .24, t.grab ? .42 : .7, t.grab ? .56 : .9)+(upset ? held(u, .85, .89, .95, .99) : 0) : 0;
  return { ...REST, ride,
    at: [drift(u, .5), y+15*hops], turn: -full*turned, shove: Math.PI*2*t.shove*f, loose, feet: ride[3][1]+27,
    left: hold && hold.hand !== 'right' ? { on: near(hold.hand === 'both' ? [-13, 1, 8] : hold.on), w: on } : null,
    right: hold && hold.hand !== 'left' ? { on: near(hold.hand === 'both' ? [15, 1, 8] : hold.on), w: on } : null,
    swoosh: spun ? held(u, .16, .3, .7, .86) : 0, flick: flipped ? held(w, .06, .2, t.grab ? .4 : .7, t.grab ? .55 : .9) : 0,
    thud: u < DOWN ? 0 : 1-clamp((u-DOWN)/.2) };
}

function onTheRail(t: Trick, how: Grind, u: number): Stance {
  const IN = .24, OUT = .76, g = GRINDS[how], on = held(u, .17, IN, OUT, .84);
  const ride = copy(through([[0, 'roll'], [.07, 'crouch'], [.15, 'pop'], [IN, 'slide'], [OUT, 'slide'], [.84, 'pop'], [.92, 'land'], [1, 'roll']], u));
  ride[4] = mix(ride[4], g.pitch, on); ride[5] = mix(ride[5], g.roll, on); ride[3][1] = mix(ride[3][1], g.y, on);
  ride[0][1] += (g.y-5)*.7*on; ride[0][0] += g.pitch*-16*on;
  // She shakes on the metal.
  ride[0][1] += on*Math.sin(u*170)*.7;
  const hopOn = hang((u-.08)/.17)*16+RAIL*held(u, .1, IN-.03, OUT, .9), hopOff = hang((u-OUT)/.15)*(t.turns ? 26 : 16);
  const half = Math.abs(t.turns) % 1 > .01;
  const turned = t.turns*past(u, OUT-.01, .91)+(half ? (round(t.turns)-t.turns)*past(u, .92, 1) : 0);
  const f = past(u, .1, IN), flipped = Math.abs(t.flips) > 0;
  if (flipped) ride[5] += full*t.flips*f;
  return { ...REST, ride, at: [slide(u, IN, OUT), hopOn+hopOff], turn: -full*turned, shove: full*(g.across*on),
    loose: flipped ? held(u, .1, .14, .2, IN) : how === 'dark' ? on : 0, feet: how === 'dark' ? 10 : ride[3][1]+24,
    sparks: held(u, IN-.02, IN+.03, OUT-.02, OUT+.02), rail: held(u, .02, .14, .86, .98), swoosh: t.turns ? held(u, OUT, .82, .9, .96) : 0, flick: flipped ? held(u, .1, .15, .2, .26) : 0,
    thud: u < .91 ? 0 : 1-clamp((u-.91)/.09) };
}

/** Upside down on one hand, the board held over her. */
function onOneHand(t: Trick, u: number): Stance {
  const ride = copy(through([[0, 'roll'], [.1, 'crouch'], [.3, 'tuck'], [.72, 'tuck'], [.86, 'land'], [.92, 'land'], [1, 'roll']], u));
  const on = held(u, .16, .32, .68, .8);
  ride[0] = blend(ride[0], [-1, 46, 0], on); ride[1] = mix(ride[1], .02, on);
  ride[7] = blend(ride[7], [3, 116, 3], on);
  ride[3] = blend(ride[3], [0, 15, 0], on);
  const over = .5*past(u, .14, .4)+.5*past(u, .64, .86);
  return { ...REST, ride, at: [drift(u, .42), 14*(hang((u-.12)/.26)+hang((u-.62)/.26))+17*on], tip: full*over, turn: -full*t.turns*past(u, .2, .82)-(Math.abs(t.turns) % 1 > .01 ? full*(round(t.turns)-t.turns)*past(u, .86, 1) : 0),
    left: { on: [-9, 1, 8], w: on }, swoosh: t.turns ? on : 0, sparks: 0, thud: u < .86 ? 0 : 1-clamp((u-.86)/.14) };
}

/** A card that is no trick: a thing she does on her feet, never the hop. */
function standing(act: 'brace' | 'look' | 'nod' | 'slide' | 'raise', u: number): Stance {
  const on = held(u, .02, .2, .72, 1), ride = copy(forms.roll), s: { -readonly [K in keyof Stance]: Stance[K] } = { ...REST, ride };
  const to = (pelvis: Pt, bank: number, yaw: number, left: Pt, right: Pt) => {
    ride[0] = blend(ride[0], pelvis, on); ride[1] = mix(ride[1], bank, on); ride[2] = mix(ride[2], yaw, on);
    ride[6] = blend(ride[6], left, on); ride[7] = blend(ride[7], right, on);
  };
  if (act === 'brace') { to([-10, 30, 0], -.24, .2, [18, 62, 16], [23, 72, 12]); s.at = [-10*on, 0]; }
  if (act === 'look') to([-3, 54, 0], .02, .5, [-20, 48, 10], [18, 101, 13]);
  if (act === 'nod') { to([-6, 46, 0], -.08, .3, [-13, 88, 12], [23, 86+4*Math.sin(u*28), 12]); ride[0][1] += 3*on*Math.sin(u*28); }
  if (act === 'slide') { to([-13, 22, 0], .34, .3, [-34, 9, 10], [22, 52, 10]); s.at = [-.42*TALL*past(u, .08, .5)*(1-past(u, .72, 1)), 0]; s.sparks = held(u, .1, .2, .42, .55)*.5; }
  if (act === 'raise') {
    // She stamps the tail, catches the board and holds it up.
    const up = held(u, .1, .36, .78, 1);
    ride[0] = blend(ride[0], [-2, 45, 0], up); ride[1] = mix(ride[1], .06, up); ride[2] = mix(ride[2], .5, up);
    ride[3] = blend(ride[3], [4, 112, 4], up); ride[4] = .5*Math.sin(up*Math.PI)+.1*up;
    s.loose = up; s.feet = TREADS; s.left = { on: [-19, -1, 7], w: up }; s.right = { on: [19, -1, 7], w: up };
  }
  return s;
}

/** How she stops once she is where she goes to, ms. */
const STOPS = 320;
/**
 * She comes in on her board: a last push as she comes into the picture, low and well over her front foot for the way, and
 * her weight back and the nose up a hand as she stops; `ms` since she set out, `of` how long that way takes. Null once she
 * stands. (The owner's watcher, 2026-12-23: "she rolls into a fight in one pose, no push and no lean".)
 */
export function comesIn(ms: number, of: number): Stance | null {
  if (ms >= of+STOPS) return null;
  const on = 1-past(ms, of*.2, of*.48), rides = past(ms, of*.12, of*.52), stops = past(ms, of*.72, of+60)*(1-past(ms, of+80, of+STOPS));
  const over = between(forms.drive, forms.coast, rides), up = past(ms, of*.62, of);
  const ride = copy(between(between(over, forms.roll, up), forms.brake, stops));
  return { ...REST, ride, look: .5*rides*(1-up), ...(on > 0 ? { kicks: { on: [-30-34*(1-on), TREADS+10*(1-on), 12], w: on } } : {}) };
}

/** She rides on: her back foot comes down beside the board, stands there while she goes on past it, and gets up on the tail again; the street brings her back. */
function pushes(u: number): Stance {
  const DOWN = .15, LEAVES = .46, UP = .72, far = .28*TALL*past(u, .1, .52), on = held(u, .01, DOWN, LEAVES, UP);
  const ride = copy(through([[0, 'roll'], [DOWN, 'drive'], [LEAVES, 'drive'], [UP, 'land'], [1, 'roll']], u));
  // Over the edge of the board, and not through it.
  return { ...REST, ride, at: [far*(1-past(u, .56, 1)), 0], kicks: { on: [3-far, TREADS+34*on*(1-on), 12], w: on } };
}

/** Her way round, in her own heights: out of the picture past the last of them, and into it again from behind her place; by when she is gone and from when she is back, and how far she keeps before them. */
const ROUND = { out: 6.4, back: -2.6, gone: .46, comes: .52, near: .62 } as const;
/** She rides a lap: a push, past in front of all of them with both arms up and out of the picture, and home into her place from the other side. */
function roundAgain(u: number): Stance {
  const away = clamp((u-.06)/(ROUND.gone-.06)), home = clamp((u-ROUND.comes)/(.94-ROUND.comes)), x = u < ROUND.comes ? ROUND.out*away**1.6 : ROUND.back*(1-home)**1.8;
  const on = held(u, .01, .06, .12, .2), ride = copy(through([[0, 'roll'], [.07, 'drive'], [.13, 'drive'], [.24, 'cheer'], [.8, 'cheer'], [.92, 'brake'], [1, 'roll']], u));
  return { ...REST, ride, at: [x*TALL, 0], near: ROUND.near*TALL*past(u, .05, .16)*(1-past(u, .74, .98)), look: held(u, .2, .3, .8, .92)*.3, kicks: { on: [3-x*TALL, TREADS+34*on*(1-on), 12], w: on } };
}
/** The same as one of a landing's line, on the spot: both arms up. */
function cheers(u: number): Stance {
  return { ...REST, ride: copy(through([[0, 'roll'], [.2, 'cheer'], [.8, 'cheer'], [1, 'roll']], u)) };
}

/** Her Block, as she holds it: the board is up this long after it began, and goes down again in the last of its time, ms. */
const GUARD = { up: 240, down: 160 } as const;
export const guardOf = (ms: number): Trick => ({ ...PLAIN, act: 'guard', ms });

/** She steps off behind her board and holds it up on its tail before her, both hands and a shoulder to it, for as long as they strike. */
function guards(at: number, ms: number): Stance {
  const up = past(at, 20, GUARD.up)*(1-past(at, ms-GUARD.down, ms)), ride = copy(forms.roll);
  ride[0] = blend(ride[0], [-9, 36, 0], up); ride[1] = mix(ride[1], -.3, up); ride[2] = mix(ride[2], .28, up);
  ride[3] = blend(ride[3], [27, 48, 6], up); ride[4] = mix(ride[4], 1.44, up);
  return { ...REST, ride, loose: up, feet: TREADS, left: { on: [-12, 4, 2], w: up }, right: { on: [15, 4, 2], w: up } };
}

/** A landing's blow comes down this far through it. */
export const SLAM_LANDS = .5;

/** The blow of a landing `force` of the way to the biggest: how high she goes for it, and how many times round. */
export function slamOf(force: number, seven20: boolean): Trick {
  return { ...PLAIN, act: 'slam', turns: seven20 ? 2 : force > .5 ? 1 : 0, air: .3+.32*force };
}

/** Where in it she is down on the ground again, off whom she struck: home, or past the last of them (director.ts `PAST`). */
const SLAM_HOME = .84;
/**
 * Up with the board under her knees, down on whom she strikes with all her weight, off him again in one long hop, and home.
 * (The owner's watcher, 2026-12-23: the sparks of her touch-down fell beside him, with the lower ground still far under her.)
 */
function stomp(t: Trick, u: number): Stance {
  const hitAt = SLAM_LANDS, up = Math.sin(Math.PI/2*clamp(u/(hitAt*.62))), down = clamp((u-hitAt*.62)/(hitAt*.38))**2, off = clamp((u-hitAt)/(SLAM_HOME-hitAt));
  const ride = copy(through([[0, 'crouch'], [.12, 'pop'], [.3, 'fly'], [hitAt-.06, 'fly'], [hitAt, 'stomp'], [hitAt+.07, 'stomp'], [hitAt+.17, 'tuck'], [SLAM_HOME-.08, 'tuck'], [SLAM_HOME, 'land'], [.9, 'land'], [1, 'roll']], u));
  const top = t.air*TALL, chest = .26*TALL;
  const y = u < hitAt ? mix(top*up, chest, down) : chest*(1-off)+.88*TALL*off*(1-off);
  return { ...REST, ride, at: [0, y], turn: -full*t.turns*past(u, .1, hitAt-.03), swoosh: t.turns ? held(u, .1, .2, hitAt-.02, hitAt+.12) : 0,
    thud: u < SLAM_HOME ? 0 : 1-clamp((u-SLAM_HOME)/(1-SLAM_HOME)) };
}

/** How far this side of whom she struck she comes down off him, in her heights (the shell's `rides`): further where she has come round already on her way to him, for she leaves him with a whole turn more. */
export const leavesBy = (t: Trick): number => Math.abs(t.turns) >= 1 ? 1.3 : .9;
/** What of her way home is heard, by when in it: down off him and rolling, the push, up on the tail, and on to her place, softer. */
export const HOME_HEARD = [[RIDES_HOME.down, 'board.down', 0], [RIDES_HOME.down, 'board.roll', 0], [.375, 'board.push', 0], [RIDES_HOME.pops, 'board.pop', 0], [1, 'board.down', -4]] as const;
/** How far before whoever lies on her way home she rides past him, in her heights: with less she goes through him. */
const BEFORE_THEM = 1.15;
/**
 * Her way home from a landing, `ms` of the `of` it takes: she kicks off his chest with both feet and turns half round, comes
 * down on the street and rides home facing home, low over her front foot, with one push; pops up on to her place, the other half
 * round on the way, and stands facing them. `way`: over her back (1) or over her chest (-1); `spun`: she spun on her way to him,
 * and goes on by a whole turn more. The stage has her where she is on the way (its `rides`).
 */
export function ridesHome(ms: number, of: number, way: 1 | -1, spun: boolean): Stance {
  const u = ms/of, { down, pops, stays } = RIDES_HOME, end = 1+stays/of;
  const ride = copy(through([[0, 'stomp'], [.03, 'crouch'], [.09, 'pop'], [.17, 'tuck'], [down, 'land'], [down+.075, 'land'], [.36, 'drive'], [.43, 'drive'], [.52, 'coast'], [pops-.06, 'coast'], [pops, 'crouch'], [pops+.06, 'pop'], [pops+.14, 'tuck'], [1, 'land'], [1+.4*(end-1), 'brake'], [end, 'roll']], u));
  // Her shoulders go before the rest of her.
  ride[2] += .5*way*(held(u, 0, .03, .1, down)+held(u, pops, pops+.04, pops+.12, 1));
  const off = clamp(u/down), up = clamp((u-pops)/(1-pops)), on = held(u, .32, .37, .43, .5);
  return { ...REST, ride, at: [0, .26*TALL*(1-off*off)+.6*TALL*off*(1-off)+.72*TALL*up*(1-up)], near: BEFORE_THEM*TALL*held(u, .06, down, pops, 1),
    turn: way*Math.PI*((spun ? 3 : 1)*mix(off, smooth(off), .5)+smooth(up*1.06)), swoosh: spun ? held(u, 0, .04, down-.05, down+.02) : 0,
    kicks: { on: [3-.3*TALL*past(u, .37, .5), TREADS+34*on*(1-on), 12], w: on },
    thud: u < down ? 0 : u < 1 ? 1-clamp((u-down)/.2) : 1-clamp((u-1)/(end-1)) };
}

/** The golden hand's moment: the two hands meet at `MEET` of it and come apart at `PART`, still between (its half is what motion off shows). */
export const FIVE_PARTS = { MEET: .4, PART: .6 } as const;
/** A hand held out flat (`Stance.clench`). */
const PALM = -.2;
const LEAP: Readonly<Record<Five, readonly [number, number]>> = { golden_five: [9, 4], fist_bump: [13, 11] };
/** Where they meet, in her units from her place: the top of her leap and the reach of her front hand. */
export const FIVE_AT: Readonly<Record<Five, Pt>> = {
  golden_five: [LEAP.golden_five[0]+forms.reach[7][0], LEAP.golden_five[1]+forms.reach[7][1], forms.reach[7][2]],
  fist_bump: [LEAP.fist_bump[0]+forms.punch[7][0], LEAP.fist_bump[1]+forms.punch[7][1], forms.punch[7][2]],
};

/** She sees it come, loads up, and leaps to meet it; it stops her in the air; she drops away from it with her arms up. */
function meets(five: Five, u: number): Stance {
  const { MEET, PART } = FIVE_PARTS, up: Form = five === 'golden_five' ? 'reach' : 'punch', [x, top] = LEAP[five], DOWN = .76;
  const ride = copy(through([[0, 'roll'], [.15, 'load'], [.24, 'load'], [.32, 'pop'], [MEET, up], [PART, up], [.68, 'tuck'], [DOWN, 'land'], [.8, 'land'], [.86, 'cheer'], [.94, 'cheer'], [1, 'roll']], u));
  const rise = Math.sin(Math.PI/2*clamp((u-.24)/(MEET-.24))), fall = clamp((u-PART)/(DOWN-PART));
  // The weight of it goes through her: a shudder while the hands are together.
  const jar = u > MEET && u < PART ? Math.exp(-(u-MEET)*42)*Math.sin((u-MEET)*260)*2.4 : 0;
  return { ...REST, ride, at: [x*past(u, .24, MEET)-(x+13)*past(u, PART, DOWN)+13*past(u, .8, 1), u < PART ? top*rise+jar : top*(1-fall*fall)],
    look: held(u, .04, .16, .6, .78), clench: (five === 'fist_bump' ? 1 : PALM)*held(u, .1, .2, .8, .92), thud: u < DOWN ? 0 : 1-clamp((u-DOWN)/.2) };
}

/** She comes off, goes down, and gets back on. */
function offTheBoard(u: number): Stance {
  const down = held(u, .1, .34, .66, .94), ride = copy(between(forms.roll, rides.defeat, down));
  ride[3] = blend(forms.roll[3], [44, ROLLING, 0], down);
  return { ...REST, ride, at: [-12*down, 10*hang(u/.3)], loose: down, feet: TREADS, thud: u < .32 ? 0 : 1-clamp((u-.32)/.2) };
}

/** A blow on her, in ms: how much of it is on her as it lands, when all of it is, how long that lasts and when she is back up, each for the lightest and what the hardest has more. */
const REELS = { lands: .7, all: 60, holds: [90, 90], up: [320, 210] } as const;
/** How far back over the stones it drives her, in her units, and how far a Block lets her be pushed and for how long. */
const DRIVEN = { least: 5, more: 27 } as const, GIVES = { back: 6, up: 40, ms: 230 } as const;

/** How long after the rest of her her head goes as she is shaken, ms. */
const HEAD_LATE = 34;
/** How soon she is folded over what lies on her, a share of the time it does; how much of that the lightest blow has; how far it pushes her, in her units; and how long the throw off it takes, ms. */
const MET = { by: .5, least: .6, back: 3, throws: 55 } as const;

/**
 * What a blow does to her, `ms` after it landed, `hard` from 0 to 1. What struck her is on her for `on` ms first, where it
 * is somebody's own hand or weapon: she folds over that, where she stands, and only then goes. It meets her in the chest: she goes back over her back
 * foot, the board tips up under the front one, one arm comes up before her and the other goes out behind, and her head goes
 * last, first down to her chest and then back. Null once she is up.
 */
export function reels(ms: number, hard: number, on = 0, had?: 'pulled' | 'shaken'): Stance | null {
  const up = REELS.up[0]+REELS.up[1]*hard, holds = REELS.holds[0]+REELS.holds[1]*hard;
  if (ms >= up) return null;
  if (had === 'shaken' && ms < on) {
    // By her strap: all of her goes with what he has in it, and her head a moment after that; her arms are flung out by it.
    const by = shaken(ms/on), late = shaken(Math.max(0, ms-HEAD_LATE)/on), k = clamp(ms/50);
    return { ...REST, ride: copy(between(forms.roll, by >= 0 ? forms.held : forms.struck, k*(by >= 0 ? .2+.55*by : -.6*by))), at: [0, 0], look: 1.7*late*k };
  }
  if (had !== undefined) {
    // Stopped, and drawn after her own chest; then he lets go, and she sits back over her back foot and is up.
    const had = clamp(ms/60), k = ms < on ? had*(2-had) : 1, free = past(ms, on, on+110), back = past(ms, on+80, up);
    return { ...REST, ride: copy(between(between(forms.roll, forms.held, k), between(forms.struck, forms.roll, mix(.55, 1, back)), free)), at: [0, 0], look: (.8*k)*(1-free) };
  }
  const met = mix(MET.least, 1, hard), far = DRIVEN.least+DRIVEN.more*hard, struck = mix(.4, 1, hard);
  if (ms < on) {
    const k = met*(1-(1-clamp(ms/(on*MET.by)))**2);
    return { ...REST, ride: copy(between(forms.roll, forms.met, k)), at: [-MET.back*k, 0], look: -1.4*k };
  }
  // Thrown off what lay on her, or struck on the frame it landed: then some of it is on her already.
  const since = ms-on, full = on > 0 ? Math.max(holds, on+MET.throws) : holds, goes = (over: number) => 1-(1-clamp(since/over))**2;
  const rises = 1-smooth((ms-full)/(up-full)), k = struck*(ms >= full ? rises : on > 0 ? goes(MET.throws) : mix(REELS.lands, 1, goes(REELS.all)));
  const ride = copy(between(on > 0 && ms < full ? between(forms.roll, forms.met, met*(1-goes(MET.throws))) : forms.roll, forms.struck, k));
  // On its back wheels, for as far as it is tipped.
  ride[3][1] = ROLLING+21*Math.sin(Math.max(0, ride[4]));
  const back = far*(ms >= full ? rises : on > 0 ? mix(MET.back*met/far, 1, goes(MET.throws)) : mix(REELS.lands, 1, goes(holds)));
  return { ...REST, ride, at: [-back, 0], look: k*(1.5*past(since, 40, 130)-1.2*(1-past(since, 20, 90))) };
}

/** What a blow her Block stopped does to her: it is the board that takes it, and she gives a little behind it. */
export function jarred(s: Stance, ms: number, hard: number): Stance {
  const by = clamp(ms/GIVES.up)*(1-smooth((ms-GIVES.up)/(GIVES.ms-GIVES.up)))*mix(.7, 1.2, hard), ride = copy(s.ride);
  if (by <= 0) return s;
  ride[0] = [ride[0][0]-3*by, ride[0][1]-4*by, ride[0][2]]; ride[1] -= .1*by; ride[3][0] -= 5*by; ride[4] += .2*by;
  return { ...s, ride, at: [s.at[0]-GIVES.back*by, s.at[1]], look: s.look-.7*by };
}

/**
 * How she rides while less than a quarter of her health is left (table.tsx `sceneOf` `mood`), `low` of the way there from
 * how she does otherwise: she breathes hard, and her head hangs. (The owner's watcher, 2026-12-23: "at 2 of 70 health she
 * rides on in ordinary pose".) Every trick and every blow ends in it.
 */
export function worn(time: number, low: number): Stance {
  const ride = copy(between(forms.roll, forms.sore, low)), breath = Math.sin(time*5.2);
  ride[0][1] += 1.1*breath*low; ride[1] += .035*breath*low; ride[7][1] += .7*breath*low;
  return { ...REST, ride, look: -1.5*low };
}

/** How soon she lies there, a share of the time her fall has (../beats.ts `ENDS_HER`): a third of a second, for she has a weight. (The owner's watcher, 2026-12-23: 130 ms were too quick for it.) */
const LIES = .32;
/** How much of a trick goes by before nothing is left of the pose she was in (theatre.tsx). */
export const INTO = .11;
/** By when in that she is in the first of it, how she is then, and how far her head is back (below 0 it is down), for each blow that has her down where she stands. */
const DOWN_BY: Readonly<Record<Exclude<Downed, 'thrown'>, { readonly at: number; readonly form: Form; readonly look: number }>> = {
  folds: { at: .5, form: 'doubled', look: -1.5 }, back: { at: .5, form: 'tipped', look: 1.1 }, under: { at: .36, form: 'beaten', look: -1.6 },
};
export const fallOf = (downs: Downed): Trick => ({ ...PLAIN, act: 'falls', downs });

/** On the stones: her back gives once as they take her, and her chin comes up off her chest again. */
const GIVES_ONCE = .07;
const landed = (u: number): { readonly up: number; readonly chin: number; readonly thud: number } => ({
  up: u > LIES ? Math.sin(Math.PI*clamp((u-LIES)/GIVES_ONCE))*4*(1-clamp((u-LIES)/GIVES_ONCE)*.4) : 0, chin: -1.1*(1-past(u, LIES, LIES+.08)), thud: u < LIES ? 0 : 1-clamp((u-LIES)/.16),
});
/** Her board goes on without her, level, off the picture. */
const goesOn = (u: number): number => -9*TALL*.42*past(u, .04, .66);

/**
 * Knocked off her board for good, out of the pose the blow has her in (`hit`): her feet are off it at once, her hips go first
 * and all the way, and only then is she on her back. Her head never comes up again on that way.
 * Regression (the owner's watcher's film, 2026-12-24): every fall began as from how she rides, so after a bayonet, a rifle's
 * butt or a jet of fire she came upright on her board, unhurt and as if she jumped, and sank from there.
 */
export function knocked(hit: Stance, downs: Downed, u: number): Stance {
  if (downs === 'thrown') { const own = thrownUp(u); return u < INTO ? betweenStances(hit, own, u/INTO) : own; }
  const by = DOWN_BY[downs], goes = clamp(u/LIES), gives = clamp(goes/by.at), over = clamp((goes-by.at)/(1-by.at))**1.25, went = 1-(1-gives)**2, on = landed(u), level = 1-clamp(u/.1);
  const ride = copy(goes < by.at ? between(hit.ride, forms[by.form], went) : between(forms[by.form], forms.down, over));
  ride[0][1] += on.up;
  ride[3] = [mix(goesOn(u), hit.ride[3][0], level), mix(ROLLING, hit.ride[3][1], level), hit.ride[3][2]*level]; ride[4] = hit.ride[4]*level; ride[5] = hit.ride[5]*level;
  return { ...REST, ride, at: [mix(hit.at[0], -20, goes), hit.at[1]*(1-went)], near: (hit.near ?? 0)*(1-went), turn: hit.turn*(1-went), tip: hit.tip*(1-went), shove: hit.shove*level, loose: mix(hit.loose, 1, clamp(u/.05)), feet: mix(hit.feet, TREADS, went),
    look: goes < by.at ? mix(hit.look, by.look, went) : mix(by.look, on.chin, u < LIES ? over : 1), thud: on.thud };
}
/** Off her feet with somebody's whole weight: up, over and down on her back. */
function thrownUp(u: number): Stance {
  const goes = clamp(u/LIES), on = landed(u);
  // Bent back over the blow first, and then all of her over that.
  const ride = copy(goes < .4 ? between(forms.roll, forms.struck, smooth(goes/.4)*.8) : between(between(forms.roll, forms.struck, .8), forms.down, smooth((goes-.4)/.6)*.35+.65*((goes-.4)/.6)**2));
  ride[0] = [ride[0][0], ride[0][1]+on.up, ride[0][2]];
  ride[3] = [goesOn(u), ROLLING, 0]; ride[4] = 0; ride[5] = 0;
  return { ...REST, ride, at: [-20*goes, 13*hang(goes)], loose: clamp(u/.05), feet: TREADS, look: goes**1.9*on.chin, thud: on.thud };
}

/** She lies where her fall left her, and breathes: a run is lost, and she is whole. */
export function lies(time: number): Stance {
  const s = knocked(ROLL, 'folds', 1), ride = copy(s.ride), breath = Math.sin(time*1.9);
  ride[0][1] += .7*breath; ride[1] += .012*breath;
  return { ...s, ride, thud: 0 };
}

/** She has won: off her board, which she holds up over her with both hands as far as they go, and up on her toes with it now and again. */
export function glad(time: number): Stance {
  const beat = Math.sin(time*2.7), up = Math.max(0, beat)**2, ride = copy(forms.roll);
  ride[0] = [-2+.6*beat, 45+1.6*up, 0]; ride[1] = .06; ride[2] = .5;
  ride[3] = [4+.8*beat, 112+3.4*up, 4]; ride[4] = .1+.07*Math.sin(time*1.35);
  return { ...REST, ride, loose: 1, feet: TREADS, left: { on: [-19, -1, 7], w: 1 }, right: { on: [19, -1, 7], w: 1 }, look: .35 };
}

/** Forward through the air and back as she rolls out, in her heights. */
function drift(u: number, far: number): number {
  return TALL*(-.1*held(u, 0, .1, .15, .3)+far*past(u, .15, DOWN));
}
const slide = (u: number, on: number, off: number) => TALL*(-.42*past(u, 0, on)+1.02*clamp((u-on)/(off-on))+.12*past(u, off, .92));

const copy = (r: Ride): Ride => [[...r[0]], r[1], r[2], [...r[3]], r[4], r[5], [...r[6]], [...r[7]]];

/** From one stance to another: a trick begun before the last is over goes on from it. A board that came half round is the same from its other end, and need not come back under her feet. */
export function betweenStances(a: Stance, b: Stance, t: number): Stance {
  const near = (x: number, y: number, round = full) => y+(((x-y) % round)+round*1.5) % round-round/2;
  const hold = (x: Hold | null, y: Hold | null): Hold | null => x === null && y === null ? null : { on: blend((x ?? y)!.on, (y ?? x)!.on, t), w: mix(x?.w ?? 0, y?.w ?? 0, t) };
  const from: Ride = copy(a.ride); from[5] = near(from[5], b.ride[5]);
  return { ride: between(from, b.ride, t), at: [mix(a.at[0], b.at[0], t), mix(a.at[1], b.at[1], t)], near: mix(a.near ?? 0, b.near ?? 0, t), turn: mix(near(a.turn, b.turn), b.turn, t), tip: mix(near(a.tip, b.tip), b.tip, t),
    shove: mix(near(a.shove, b.shove, full/2), b.shove, t), loose: mix(a.loose, b.loose, t), feet: mix(a.feet, b.feet, t), left: hold(a.left, b.left), right: hold(a.right, b.right), kicks: hold(a.kicks, b.kicks),
    swoosh: b.swoosh, flick: b.flick, sparks: b.sparks, rail: Math.max(b.rail, a.rail*(1-t)), thud: b.thud, look: mix(a.look, b.look, t), clench: mix(a.clench, b.clench, t) };
}
