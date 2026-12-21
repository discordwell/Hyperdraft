import type { Pt } from './materials.ts';

export const skaterPoses = ['roll', 'pop', 'spin', 'grab', 'grind', 'land', 'attack', 'hit', 'defeat'] as const;
export const guardPoses = ['idle', 'attack', 'hit', 'recover', 'defeat'] as const;
export type Move = typeof skaterPoses[number] | typeof guardPoses[number] | 'flip' | 'sit' | 'march' | 'hang';
export type CardSlug = string;
export const timings = {
  ollie: [[0, 'roll'], [.15, 'land'], [.24, 'pop'], [.5, 'grab'], [.84, 'land'], [1, 'roll']],
  flip: [[0, 'roll'], [.21, 'pop'], [.49, 'flip'], [.78, 'land'], [1, 'roll']],
  grind: [[0, 'roll'], [.19, 'pop'], [.32, 'grind'], [.83, 'grind'], [.96, 'land']],
  spin: [[0, 'pop'], [.4, 'spin'], [.9, 'land']],
  roll: [[0, 'roll'], [1, 'roll']],
  strike: [[0, 'idle'], [.36, 'attack'], [.64, 'recover'], [1, 'idle']],
  contact: .36,
  // Card-specific timing requests. Values are beat samples in the same
  // normalized unit as the base moves, so the cast stays deterministic.
  double_flip: [[0, 'roll'], [.12, 'pop'], [.34, 'flip'], [.62, 'flip'], [.88, 'land'], [1, 'roll']],
  triple_flip: [[0, 'roll'], [.1, 'pop'], [.27, 'flip'], [.5, 'flip'], [.73, 'flip'], [.91, 'land'], [1, 'roll']],
  nine_hundred: [[0, 'pop'], [.25, 'spin'], [.75, 'spin'], [1, 'land']],
  frontside_180: [[0, 'pop'], [.24, 'spin'], [.76, 'spin'], [1, 'land']],
  pop_shove_it: [[0, 'roll'], [.2, 'pop'], [.5, 'flip'], [.8, 'land'], [1, 'roll']],
} as const;
export type CardMove = { readonly move: Move; readonly timing: keyof typeof timings; readonly turns?: number };

const byKind = (move: Move, timing: keyof typeof timings, turns?: number): CardMove =>
  turns === undefined ? { move, timing } : { move, timing, turns };

/** Every playable slug has one rig move and one timing. Unknown slugs roll. */
export const cardSpecs: Readonly<Record<string, CardMove>> = {
  kickflip: byKind('flip', 'flip'), heelflip: byKind('flip', 'flip'), pop_shove_it: byKind('flip', 'pop_shove_it', .5),
  late_flip: byKind('flip', 'flip'), varial: byKind('flip', 'flip'), pressure_flip: byKind('flip', 'flip'),
  double_flip: byKind('flip', 'double_flip', 2), showboat: byKind('flip', 'flip'), hardflip: byKind('flip', 'flip'),
  casper: byKind('flip', 'flip'), laser_flip: byKind('flip', 'flip'), triple_flip: byKind('flip', 'triple_flip', 3),
  frontside_180: byKind('spin', 'frontside_180', .5), kick_turn: byKind('spin', 'spin', .5),
  three_sixty: byKind('spin', 'spin', 1), revert: byKind('spin', 'spin', .5), pivot: byKind('spin', 'spin', .5),
  body_varial: byKind('spin', 'spin', .5), wind_up: byKind('spin', 'spin'), five_forty: byKind('spin', 'spin', 1.5),
  inverted_540: byKind('spin', 'spin', 1.5), carve: byKind('spin', 'spin', .25), fakie_360: byKind('spin', 'spin', 1),
  nine_hundred: byKind('spin', 'nine_hundred', 2.5),
  fifty_fifty: byKind('grind', 'grind'), boardslide: byKind('grind', 'grind'), nosegrind: byKind('grind', 'grind'),
  rail_ride: byKind('grind', 'grind'), smith: byKind('grind', 'grind'), feeble: byKind('grind', 'grind'),
  crooked_grind: byKind('grind', 'grind'), dig_in: byKind('grind', 'grind'), long_rail: byKind('grind', 'grind'),
  darkslide: byKind('grind', 'grind'), lockdown: byKind('grind', 'grind'), scab_over: byKind('grind', 'grind'),
  tail_grab: byKind('grab', 'ollie'), melon: byKind('grab', 'ollie'), stalefish: byKind('grab', 'ollie'),
  hang_on: byKind('grab', 'ollie'), one_foot: byKind('grab', 'ollie'), nosebone: byKind('grab', 'ollie'),
  indy: byKind('grab', 'ollie'), hold_tight: byKind('grab', 'ollie'), japan: byKind('grab', 'ollie'),
  madonna: byKind('grab', 'ollie'), late_grab: byKind('grab', 'ollie'), handplant: byKind('grab', 'ollie'),
  ollie: byKind('pop', 'ollie'), boneless: byKind('pop', 'ollie'), owe_it: byKind('pop', 'ollie'),
  pay_them_back: byKind('pop', 'ollie'), long_way_round: byKind('pop', 'ollie'), lean_on_it: byKind('pop', 'ollie'),
  brace: byKind('roll', 'roll'), scout: byKind('roll', 'roll'), bail_out: byKind('roll', 'roll'),
  mixtape: byKind('roll', 'roll'), sign_here: byKind('roll', 'roll'),
};
/** The direct slug-to-rig move table used by callers that only need a pose. */
export const cardMoves: Readonly<Record<string, Move>> = Object.fromEntries(
  Object.entries(cardSpecs).map(([slug, spec]) => [slug, spec.move]),
) as Record<string, Move>;
export const cardTimings: Readonly<Record<string, keyof typeof timings>> = Object.fromEntries(
  Object.entries(cardSpecs).map(([slug, spec]) => [slug, spec.timing]),
) as Record<string, keyof typeof timings>;

/** Pose a Scuff cast for a card beat. The time is normalized to one card. */
export function poseCard(cast: { pose: (move: Move, time?: number) => void }, slug: CardSlug, time = 0): void {
  const spec = cardSpecs[slug] ?? byKind('roll', 'ollie');
  const local = Math.min(1, Math.max(0, time));
  const spinTime = local * (spec.turns ?? 1);
  const sequence = timings[spec.timing];
  if (typeof sequence === 'number') {
    cast.pose(spec.move, spinTime);
    return;
  }
  const frames = sequence as readonly (readonly [number, string])[];
  let at = frames[0]!;
  let next = frames[frames.length - 1]!;
  for (let i = 1; i < frames.length; i++) {
    if (local <= frames[i]![0]) { next = frames[i]!; at = frames[i - 1]!; break; }
  }
  const span = Math.max(.0001, next[0] - at[0]);
  const frame = local <= at[0] ? at : next;
  cast.pose(frame[1] as Move, frame[1] === 'flip' ? spinTime : Math.min(1, Math.max(0, (local - at[0]) / span)));
}
export const poseForCard = poseCard;
export const mix = (a: number, b: number, t: number) => a+(b-a)*t;
export const blend = (a: Pt, b: Pt, t: number): Pt => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
// Hip, bank, twist, deck centre, pitch, roll, and targets for the hands.
type Ride = [Pt, number, number, Pt, number, number, Pt, Pt];
const rides: Record<typeof skaterPoses[number] | 'flip' | 'idle', Ride> = {
  idle: [[-4, 46, 0], -.24, .31, [0, 8.05, 0], 0, 0, [-27, 49, 9], [29, 56, 4]],
  roll: [[-6, 42, 0], -.39, .36, [0, 8.05, 0], 0, 0, [-37, 61, 6], [32, 45, 9]],
  pop: [[-12, 58, 0], .13, .45, [-2, 28, 0], .51, 0, [-40, 91, 2], [30, 77, 8]],
  spin: [[0, 64, 0], .27, -.76, [4, 36, 0], -.29, -.35, [-43, 72, 1], [35, 99, 2]],
  grab: [[-5, 59, 0], -.39, .51, [0, 37, 0], .26, -.49, [-6, 39, 8], [34, 109, 1]],
  grind: [[-4, 42, 0], -.07, .09, [0, 8, 0], .03, .09, [-45, 78, 3], [39, 75, -5]],
  land: [[-6, 32, 0], -.5, .42, [0, 8, 0], 0, 0, [-22, 22, 16], [38, 34, 2]],
  attack: [[0, 59, 0], .38, .84, [7, 33, 1], .48, -.69, [-42, 84, 8], [23, 71, 16]],
  hit: [[-7, 44, 0], .65, -.2, [0, 12, 0], -.15, 0, [-45, 61, 0], [17, 90, 5]],
  defeat: [[-14, 20, 0], -.92, .14, [0, 8, 0], 0, 0, [-2, 8.8, 13], [36, 9, 9]],
  flip: [[2, 70, 0], -.16, .33, [0, 21, 0], .18, 2.49, [-37, 91, 1], [33, 87, -2]]
};
function between(a: Ride, b: Ride, t: number): Ride {
  return [blend(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t), blend(a[3], b[3], t),
    mix(a[4], b[4], t), mix(a[5], b[5], t), blend(a[6], b[6], t), blend(a[7], b[7], t)];
}
export function ride(pose: Move, t: number, a: number, h: number): Ride {
  const frame = rides[pose as keyof typeof rides] ?? rides.roll;
  const p = between(between(frame, rides.attack, a), rides.hit, h);
  p[0][1] += Math.sin(t*3.3)*.82;
  p[1] += .026*Math.sin(t*3);
  if (pose === 'flip') p[5] += Math.PI*2*t;
  return p;
}

// Grip, angle from upright, lunge, and recoil. The forearm follows the grip.
// The forward hand on long weapons rides along the shaft.
export type Hold = [Pt, number];
type Swing = [Hold, Hold, Hold];
const swings: Record<string, Swing> = {
  levy: [[[-2, 52, 17], .83], [[-17, 60, 18], 1.6], [[9, 60, 17], 1.04]],
  attendant: [[[-24, 47, 10], .205], [[-28, 55, 16], 1.79], [[-18, 59, 15], .46]],
  unbending: [[[-22, 44, 20], .146], [[-30, 51, 20], 1.79], [[-22, 62, 23], .87]],
  greedygut: [[[-32, 44, 20], .51], [[-54, 41, 20], 1.81], [[-34, 63, 19], .31]],
  bailiff: [[[-22, 43, 13], .41], [[-36, 48, 17], 1.86], [[-17, 57, 16], -.23]],
  alabaster: [[[-15, 49, 15], 0], [[-49, 70, 12], 1], [[-9, 68, 19], -.1]],
  plain: [[[-16, 45, 9], 0], [[-36, 51, 11], 1], [[-13, 54, 11], 0]],
};
export function swing(who: string, a: number, h: number): Hold {
  const [idle, strike, recoil] = swings[who] ?? swings['plain']!;
  return [blend(blend(idle[0], strike[0], a), recoil[0], h), mix(mix(idle[1], strike[1], a), recoil[1], h)];
}
