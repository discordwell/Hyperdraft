import type { Pt } from './materials.ts';

export const skaterPoses = ['roll', 'pop', 'spin', 'grab', 'grind', 'land', 'attack', 'hit', 'defeat'] as const;
export const guardPoses = ['idle', 'attack', 'hit', 'recover', 'defeat'] as const;
export type Move = typeof skaterPoses[number] | typeof guardPoses[number] | 'flip' | 'sit' | 'march' | 'hang';
export const mix = (a: number, b: number, t: number) => a+(b-a)*t;
export const blend = (a: Pt, b: Pt, t: number): Pt => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
// Hip, bank, twist, deck centre, pitch, roll, and targets for the hands.
export type Ride = [Pt, number, number, Pt, number, number, Pt, Pt];
export const rides: Record<typeof skaterPoses[number] | 'flip' | 'idle', Ride> = {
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
export function between(a: Ride, b: Ride, t: number): Ride {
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
// The last is drawn back for the blow: a thrust from the hip, a chop from over the shoulder.
export type Hold = [Pt, number];
type Swing = [idle: Hold, strike: Hold, recoil: Hold, drawn: Hold];
const swings: Record<string, Swing> = {
  levy: [[[-2, 52, 17], .83], [[-17, 60, 18], 1.6], [[9, 60, 17], 1.04], [[17, 55, 15], 1.36]],
  attendant: [[[-24, 47, 10], .205], [[-28, 55, 16], 1.79], [[-18, 59, 15], .46], [[-12, 69, 10], -.62]],
  unbending: [[[-22, 44, 20], .146], [[-30, 51, 20], 1.79], [[-22, 62, 23], .87], [[-8, 72, 16], -.84]],
  greedygut: [[[-32, 44, 20], .51], [[-54, 41, 20], 1.81], [[-34, 63, 19], .31], [[-13, 76, 15], -.82]],
  bailiff: [[[-22, 43, 13], .41], [[-36, 48, 17], 1.86], [[-17, 57, 16], -.23], [[-3, 68, 12], -.74]],
  alabaster: [[[-15, 49, 15], 0], [[-49, 70, 12], 1], [[-9, 68, 19], -.1], [[7, 88, 11], -.55]],
  plain: [[[-16, 45, 9], 0], [[-36, 51, 11], 1], [[-13, 54, 11], 0], [[4, 66, 9], -.6]],
};
/** `a`: 0 at rest, 1 as the blow lands, -1 drawn back for it. */
export function swing(who: string, a: number, h: number): Hold {
  const [idle, strike, recoil, drawn] = swings[who] ?? swings['plain']!;
  const to = a < 0 ? drawn : strike, k = Math.abs(a);
  return [blend(blend(idle[0], to[0], k), recoil[0], h), mix(mix(idle[1], to[1], k), recoil[1], h)];
}
/** How much of a body goes back with its weapon as it draws back: it leans into its blow far more than out of it. */
export const bent = (a: number): number => a < 0 ? .45*a : a;

/**
 * What an officer does that is no blow (parties.ts), and how far his hands are there, 0 to 1: `aims` his pistol at whoever
 * it is for, `kicks` how far that has thrown his arm up as it went off; `whistles`, `kicks` how far he is bent over her
 * behind it; `orders` those who are to come.
 */
export type Does = { readonly what: 'aims' | 'whistles' | 'orders'; readonly by: number; readonly kicks: number };
/**
 * Legs under way: how many steps are done, how much of the gait they are in, 0 standing to 1, and how far the near one is into a kick, -1 its knee up for it to 1 as it lands.
 * `does`: what his hands are at meanwhile. `opens`: how far what takes hold of her stands open, 0 shut to 1.
 */
export type Steps = { readonly at: number; readonly by: number; readonly kick: number; readonly does?: Does; readonly opens?: number };
/** Takes a foot (`s`: -1 the near one, 1 the far) to where it is in its step or its kick, in the rig's units, and gives how far its knee goes with it. A foot in the air goes forward, to the left. */
export function treads(steps: Steps, s: number, ankle: Pt): Pt {
  const at = -steps.at*Math.PI, up = Math.max(0, s*Math.cos(at))*14*steps.by, knee: Pt = [-.55*up, .3*up, 0];
  ankle[0] += (s*(4+19*Math.sin(at))-ankle[0])*steps.by; ankle[1] += up;
  if (s > 0 || steps.kick === 0) return knee;
  const by = Math.abs(steps.kick), [x, y, kx, ky] = steps.kick < 0 ? [-3, 21, -17, 13] as const : [-46, 33, 2, 6] as const;
  ankle[0] += (x-ankle[0])*by; ankle[1] += (y-ankle[1])*by;
  return [knee[0]+kx*by, knee[1]+ky*by, 0];
}
