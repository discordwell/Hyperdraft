// Where the middle of a card's picture is: what the card is about, the trick, the face, the thing. A picture is twice as
// wide as high, and a card shows less of that width the higher its window is: three quarters over two lines of words, half
// where it has none, two fifths in a full hand. So each says how far across what must be seen lies, and that stands in the
// middle in the hand, on the line, at a reward, in the shop, in her deck and on her board alike; the sides are cut. It is
// said here alone (art.tsx `middle`).
//
// A picture that comes says its own as it goes in, a line in `MIDDLES`: `kickflip: 0.46`, a share of the whole picture's
// width from its left. One with no line has it where the painter is asked for it. Its line in `UNTIL_PAINTED`, which is
// the middle of the picture it takes the place of, goes out with that picture (test/signs.test.tsx says which).

/** Where the painter is asked for it: from 19 to 69 hundredths of the width is what the fullest hand once showed. */
const MIDDLE = 0.44;

export const MIDDLES: Readonly<Record<string, number>> = {
  any_second_now: 0.42,
  axle_stall: 0.5,
  backspin: 0.45,
  bank_it: 0.5,
  barricade: 0.4,
  big_spin: 0.38,
  blindside: 0.5,
  bluntslide: 0.5,
  blur: 0.49,
  body_armour: 0.42,
  body_varial: 0.51,
  bomb_the_hill: 0.46,
  boneless: 0.44,
  brace: 0.5,
  break_a_leg: 0.44,
  call_it_a_night: 0.36,
  carve: 0.45,
  caveman: 0.39,
  centrifuge: 0.5,
  clean_catch: 0.47,
  come_at_me: 0.5,
  cover_shot: 0.42,
  crash_test: 0.41,
  crumple_zone: 0.54,
  curl_up: 0.48,
  darkslide: 0.45,
  dead_weight: 0.48,
  death_grip: 0.52,
  did_you_see_that: 0.41,
  dig_in: 0.42,
  disaster: 0.44,
  do_a_kickflip: 0.36,
  doing_great: 0.48,
  dominoes: 0.47,
  double_flip: 0.455,
  double_take: 0.42,
  drop_in: 0.47,
  duck: 0.38,
  easy_come: 0.55,
  eat_it: 0.5,
  energy_drink: 0.47,
  everything_is_a_ledge: 0.5,
  fingerflip: 0.44,
  five_o: 0.46,
  flip_out: 0.45,
  from_the_top: 0.46,
  frontside_180: 0.45,
  full_send: 0.34,
  gazelle_flip: 0.57,
  getting_warmer: 0.48,
  ghost_ride: 0.41,
  grudge: 0.55,
  handrail: 0.44,
  hang_on: 0.39,
  hold_my_drink: 0.44,
  hold_tight: 0.45,
  hospital_flip: 0.47,
  hurricane: 0.38,
  hush_money: 0.47,
  kick_out: 0.6,
  kickflip: 0.46,
  kitchen_sink: 0.42,
  late_grab: 0.42,
  layback: 0.42,
  ledge_hog: 0.42,
  let_go: 0.36,
  let_it_ride: 0.48,
  long_game: 0.48,
  look_no_hands: 0.5,
  loose_board: 0.55,
  lunch_money: 0.43,
  manual: 0.46,
  method: 0.36,
  mixtape: 0.44,
  money_talks: 0.48,
  nightmare_flip: 0.42,
  no_comply: 0.43,
  noise_complaint: 0.53,
  nose_grab: 0.42,
  nosebone: 0.41,
  not_a_scratch: 0.49,
  not_yet: 0.31,
  ollie_flip: 0.465,
  on_a_roll: 0.35,
  on_the_nose: 0.47,
  one_of_these_days: 0.4,
  overrotate: 0.41,
  photo_incentive: 0.38,
  pop_out: 0.51,
  pop_shove_it: 0.37,
  powerslide: 0.41,
  push: 0.48,
  put_money_on_it: 0.33,
  quick_feet: 0.4,
  rail_burn: 0.38,
  rail_ride: 0.42,
  revert: 0.33,
  roast_beef: 0.4,
  salad_grind: 0.44,
  say_yes: 0.49,
  scout: 0.31,
  show_off: 0.24,
  shrapnel: 0.38,
  slam_section: 0.37,
  sleep_when_youre_dead: 0.42,
  slow_grind: 0.47,
  smith: 0.38,
  sparks: 0.4,
  sticky_feet: 0.44,
  stomp: 0.4,
  sweep_the_spot: 0.45,
  switch_up: 0.47,
  take_the_hit: 0.48,
  timber: 0.28,
  too_cool: 0.45,
  tough_crowd: 0.45,
  tre_flip: 0.47,
  vertigo: 0.44,
  victory_lap: 0.5,
  wax: 0.52,
  when_in_rome: 0.45,
  white_knuckles: 0.45,
  windmill: 0.45,
  yank: 0.5,
};

export const UNTIL_PAINTED: Readonly<Record<string, number>> = {
  ambidextrous: 0.6, broken_record: 0.49,
  cannonball: 0.48, casper: 0.52,
  crowd_surf: 0.5, deja_vu: 0.66,
  encore: 0.36, everything_at_once: 0.52,
  fakie_360: 0.4, gravel_rash: 0.6,
  hair_trigger: 0.66, handplant: 0.4, hardflip: 0.36, heelflip: 0.5, hung_up: 0.53,
  impossible: 0.5, indy: 0.47, inverted_540: 0.4, japan: 0.51, juggling_act: 0.53, kinetic: 0.52,
  lockdown: 0.38, long_way_round: 0.52,
  madonna: 0.53, melon: 0.47, muscle_memory: 0.55, nine_hundred: 0.47,
  nosegrind: 0.46, one_foot: 0.48, pay_them_back: 0.42,
  pivot: 0.51, pressure_flip: 0.5, primo: 0.5,
  rot: 0.51, run_it_back: 0.56,
  scab_over: 0.52, seeing_stars: 0.52, sign_here: 0.54, stalefish: 0.52,
  steeze: 0.47, storm_eye: 0.47, stunt_double: 0.55, tail_grab: 0.51,
  too_easy: 0.5, triple_flip: 0.5, varial: 0.38, wallride: 0.48,
  where_am_i: 0.51, whiplash_claim: 0.48, wind_up: 0.5,
};

/** How much of a picture's width a card shows, about, for which the place it lies at is reckoned. */
const SHOWN = 0.6;
/**
 * Where its height is cut, over many lines of words and on a card of her line, most of it goes at the foot: heads are high in
 * these pictures. In those of `UPSIDE_DOWN` the head is at the foot, and there the top goes. Regression (2026-12-24): it went from
 * both alike, and in the hand Easy Come and Push had the top of her head off.
 */
const DOWN = 0.2;
const UPSIDE_DOWN: ReadonlySet<string> = new Set(["handplant", "inverted_540", "lunch_money", "switch_up", "where_am_i"]);

/** The same for a picture by its key (`card/kickflip`), as a page asks it: in shares of what is cut off, where `shown` of its width is seen. */
export function cardMiddle(art: string, shown = SHOWN): readonly [across: number, down: number] {
  const key = art.slice("card/".length), at = MIDDLES[key] ?? UNTIL_PAINTED[key] ?? MIDDLE;
  return [Math.round(100 * Math.min(1, Math.max(0, (at - shown / 2) / (1 - shown)))) / 100, UPSIDE_DOWN.has(key) ? 1 - DOWN : DOWN];
}
