// Choir Gull: it hangs upright on the air with its wings straight out, like a carved figure on a church wall, its head thrown
// back and its beak open, singing. It dives with its wings shut, beak first; it screeches with its head flung at you.

import type { Build, Finish, P2, Paint, Part } from "./kit.ts";
import { blink, bronze, clamp, fade, fire, gold, ink, ivory, lit, max, mix, ramp, sides, times, EYES, TAU } from "./kit.ts";

const { sin, cos, abs, sqrt, PI } = Math;
/** The lamp in its throat. */
const THROAT = 2;
/** How far back its head is thrown as it sings. */
const BACK = 0.86;

/** Its song: how wide the beak is on each long note, with a quaver in it. */
const sings = (time: number): number => { const beat = (time * 0.62) % 1, long = ramp(beat, 0, 0.12) * (1 - ramp(beat, 0.74, 0.96)); return long * (0.72 + 0.28 * sin(time * 0.9)) + 0.06 * long * sin(time * 31); };

export const choirGull: Build = (kit) => {
  const { body, joint, shell, silk, light } = kit;
  kit.wide = 1.46;
  kit.float = 0.05;
  const down: Finish = ["#fff6e6", 0.04, 0.5, 0.3], shade: Finish = ["#c9d6f6", 0.06, 0.46, 0.26], cloth: Finish = ["#2f62c8", 0.12, 0.42, 0.16], edge: Finish = ["#a9cbff", 0.08, 0.4, 0.36];
  /** Its flight feathers: deep where they are laid over one another, the sky's blue at their ends. */
  const flight = fade(["#1d3f8e", 0.2, 0.36, 0.1], ["#4795ee", 0.16, 0.34, 0.26], 0, 1), glow: Finish = ["#ffd48a", 0.3, 0.3, 0.7];
  /** A feather from its root to its tip, flat to you with a ridge down it, and what shows past it all round. A fade runs down it. */
  const feather = (part: Part, paint: Paint, edge: Paint | null, [x0, y0]: P2, [x1, y1]: P2, z: number, wide: number) => {
    const blade = (finish: Paint, more: number, lift: number) => part.tube(finish, 7, 6, (t) => [mix(x0, x1, t * (1 + more * 0.05)), mix(y0, y1, t * (1 + more * 0.05)), z + lift + 0.8 * sin(t * PI)], (t) => (wide + more) * (t < 0.68 ? mix(0.6, 1, ramp(t, 0, 0.68)) : sqrt(max(0, 1 - ((t - 0.68) / 0.32) ** 1.6))) + 0.02, 0.28, (t) => t);
    blade(paint, 0, 0);
    if (edge !== null) blade(edge, 0.6, -0.5);
  };

  // Its tail hangs straight, and its feet are laid one on the other, as a carved one's are.
  const tail = joint(body, 0, -19, -3);
  for (const [i, x, y] of [[0, -11, -23], [4, 11, -23], [1, -6, -29], [3, 6, -29], [2, 0, -33]] as const) feather(tail, flight, i === 2 ? gold : edge, [x * 0.42, 3], [x, y], 1.4 - abs(i - 2) * 0.7, 4.4);
  const feet = joint(body, 0, -20, 9);
  for (const side of sides) {
    feet.plume(gold, 1, [side * 3.4, 4, 0, 2], [side * 2, -3, 1.6 + side, 1.6], [-side * 0.8, -8, 2 + side * 1.4, 1.7]);
    times(3, (i) => feet.plume(gold, 0.8, [-side * 0.8, -7.6, 2 + side * 1.4, 1.5], [-side * 0.8 + (i - 1) * 2.6, -12, 3.2 + side * 1.4, 1.2], [-side * 0.8 + (i - 1) * 3.4, -15.4, 2.6 + side * 1.4, 0.2]));
  }

  // Its breast, in rows of down, and a stole over it.
  const breast = joint(body, 0, 0, 0);
  breast.plume(fade(shade, down, -22, 2), 0.94, [0, -25, 0, 5], [0, -15, 0.6, 10], [0, 2, 2, 13.6], [0, 15, 0.6, 11], [0, 24, 0, 6]);
  for (const [y, n, r] of [[-9, 4, 9.6], [-1, 5, 11.6], [7, 4, 11.4]] as const) times(n, (i) => {
    const x = (i - (n - 1) / 2) * (r * 0.44), z = 13.2 * (1 - (x / (r * 1.6)) ** 2) - (y < -5 ? 2.4 : 0) - (y > 5 ? 0.6 : 0);
    feather(breast, down, shade, [x, y + 6], [x, y - 5.8], z - 0.2, 2.8);
  });
  const stole = joint(body, 0, 0, 0);
  for (const side of sides) {
    stole.plume(cloth, 0.22, [side * 7, 22, -2, 1.7], [side * 9, 15, 9.4, 2.1], [side * 7.2, 3, 14.6, 2.6], [side * 6.6, -13, 13.2, 3.4], [side * 7, -21, 12, 4.2]);
    stole.plume(gold, 0.2, [side * 7, 22, -2.6, 2.3], [side * 9, 15, 8.8, 2.7], [side * 7.2, 3, 14, 3.2], [side * 6.6, -13, 12.6, 4], [side * 7, -22, 11.4, 4.8]);
    stole.star(side * 6.4, -13, 14.6, 4, ivory);
    times(4, (i) => stole.plume(gold, 0.8, [side * 7 + (i - 1.5) * 2, -21, 12, 0.7], [side * 7 + (i - 1.5) * 2.2, -26, 12, 0.5]));
  }
  const bell = joint(body, 0, 14, 13.4);
  kit.chime(bell, 0, -5, 0, 4.6);

  // The wings: straight out, and what hangs from them hangs down, longest at the hand.
  const wings = sides.map((side) => {
    const arm = joint(body, side * 8, 16, -1), hand = joint(arm, side * 25, 1, 0), z = -2;
    const middle = fade(["#5d86dc", 0.14, 0.4, 0.12], ["#a4c6ff", 0.12, 0.38, 0.26], 0, 1);
    times(5, (i) => feather(arm, flight, edge, [side * (3 + i * 5.4), -1], [side * (3 + i * 5.8), -25 - i * 1.6], z - i * 0.24, 4.2));
    times(7, (i) => { const a = PI * (0.5 - 0.066 * i - 0.0042 * i * i), l = 31 + i * 0.4; feather(hand, flight, i % 2 ? gold : edge, [side * (1 + i * 2.6), -1 + i * 0.2], [side * (1 + i * 2.6 + l * cos(a)), -1 - l * sin(a)], z - 1.3 - i * 0.24, 4.1); });
    times(4, (i) => feather(arm, middle, down, [side * (3 + i * 6.2), 0], [side * (3.4 + i * 6.6), -15 - i * 0.7], z + 2.2 - i * 0.2, 4.4));
    times(5, (i) => { const a = PI * (0.5 - 0.09 * i), l = 18; feather(hand, middle, down, [side * (0.6 + i * 3.4), 0], [side * (0.6 + i * 3.6 + l * cos(a)), -l * sin(a)], z + 1.2 - i * 0.2, 4); });
    times(5, (i) => feather(arm, down, shade, [side * (1 + i * 5.4), 1.6], [side * (1.4 + i * 5.6), -7.4], z + 4.4 - i * 0.16, 3.7));
    times(4, (i) => feather(hand, down, shade, [side * (i * 5.4), 1.4], [side * (2 + i * 6.4), -7 + i * 1.6], z + 3.4 - i * 0.16, 3.4));
    arm.plume(down, 0.9, [side * -3, -1, 1, 6.4], [side * 10, 2, 1, 4.6], [side * 25.6, 1.4, 0, 3.8]);
    hand.plume(down, 0.9, [side * -1, 0.4, 0, 3.9], [side * 12, 1.4, -0.6, 3], [side * 27, 0, -1.4, 0.4]);
    return { side, arm, hand };
  });

  // Behind its head, what a carved one has.
  const glory = joint(body, 2.4, 37, -9);
  glory.ring(glow, 0, 0, 0, 16.6, 1.25);
  times(16, (i) => { const a = (i / 16) * TAU, r = i % 2 ? 20 : 23.4; glory.plume(glow, 0.6, [15.6 * sin(a), 15.6 * cos(a), 0, 1.4], [r * sin(a), r * cos(a), 0, 0]); });

  // Its head, laid back on its neck.
  const neck = joint(body, 0, 20, 1), head = joint(neck, -1, 13, 2);
  neck.plume(down, 1, [0, -5, 0, 9.4], [1.6, 4, 0, 8], [-0.4, 13, 2, 8.4]);
  neck.ring(cloth, 0.4, -1, 0, 8.8, 1.9, true);
  head.oval(down, 0, 0, 0, 11.4, 9.8, 9.8, 0.06);
  head.oval(ink, -4.4, 1.6, 6.8, 7, 4, 2.6, 0.24);
  const eye = joint(head, -5.2, 1.8, 8.9);
  eye.oval(light, 0, 0, 0, 3.7, 3, 1.3, 0.2);
  eye.oval(ink, -0.8, 0, 1.1, 0.9, 2.4, 0.5);
  eye.oval(lit(fire, EYES), -1.4, 1, 1.5, 0.7);
  head.plume(gold, 0.8, [-11.6, 2.2, 7.4, 0.3], [-5, 6, 9.4, 1.4], [5, 8.4, 7.4, 0.1]);
  const crest = joint(head, 5, 5, 0);
  times(4, (i) => crest.plume(i === 1 ? gold : i % 2 ? silk : shell, 0.55, [-4, 0, 0, 3.4], [6 + i, 2.6 - i * 3.4, 0.6 * i, 3], [18 - i * 1.4, 4 - i * 7, 0, 0]));
  head.plume(gold, 0.86, [-6, 0.6, 1, 5], [-15, 1.6, 1.4, 3.9], [-26, 0.8, 1.4, 2.4], [-33, -3.4, 1.4, 0]);
  const jaw = joint(head, -6, -3, 1);
  jaw.plume(bronze, 0.86, [1, 0, 0, 4.2], [-12, -0.6, 0.4, 2.8], [-23, -0.4, 0.4, 0]);
  jaw.plume(["#e2607a", 0.05, 0.4, 0.16], 0.6, [0, 2, 0.4, 2.4], [-9, 2, 0.6, 1.9], [-16, 2.6, 0.6, 0.2]);
  head.oval(lit(light, THROAT, 1.3), -8.6, -2, 1.2, 3.4, 2.6, 3);

  kit.moves(({ time: now, wind, strike, hit, flares, move, tell }) => {
    const time = now + 1.7 * tell("nth"), struck = clamp(hit * 8), fallen = tell("fallen"), calm = (1 - wind) * (1 - strike) * (1 - fallen);
    const lifts = move === 0 ? 1 : 0, screams = move === 2 ? 1 : 0, dives = 1 - lifts - screams, breath = sin(time * 1.95), song = sings(time) * calm * (1 - struck);
    // Its rings are on their way before they land: it screeches from the first of the move.
    const dive = strike * dives, scream = screams * max(wind, strike), back = wind * (1 - screams), lift = lifts * max(wind * 0.5, strike), shakes = scream * sin(now * 46);
    breast.scale.set(1 + 0.03 * song + 0.07 * screams * wind, 1, 1 + 0.05 * song + 0.12 * screams * wind);
    neck.rotation.z = -0.05 * breath * calm - 0.14 * back + 0.56 * scream + 0.12 * dive - 0.3 * struck + 0.5 * fallen;
    head.rotation.z = -BACK - 0.07 * song + 0.04 * sin(time * 0.7) * calm - 0.12 * back * (1 - dives * 0.6) + 0.42 * scream - 0.04 * dive + 0.2 * struck + 1.5 * fallen;
    jaw.rotation.z = 0.1 + 0.42 * song + 0.74 * scream + 0.02 * shakes - 0.06 * dive + 0.46 * lift + 0.5 * struck + 0.1 * fallen;
    kit.lamps[THROAT] = (0.3 + 0.85 * song + 1.1 * scream + 0.8 * lift + 0.6 * flares) * (1 - 0.95 * fallen);
    eye.scale.y = max(0.06, (1 - 0.94 * blink(now, 1)) * (1 - 0.3 * song) * (1 - 0.88 * struck) * (1 - 0.94 * fallen));
    // It keeps its eye on you, however it holds its head.
    eye.rotation.z = BACK * (1 - scream) * (1 - dive);
    crest.rotation.z = 0.05 * breath + 0.12 * song + 0.5 * scream - 0.2 * dive + 0.03 * shakes;
    for (const { side, arm, hand } of wings) {
      const waves = 0.045 * sin(time * 1.95 - 0.4) * calm;
      // Up as it draws breath, shut along its sides as it dives.
      const up = waves + 0.5 * dives * wind + 0.16 * screams * wind + 0.06 * scream + 0.03 * shakes + 0.62 * lift + 0.12 * lifts * strike * sin(now * 16) - 1.08 * dive - 0.34 * struck - 0.95 * fallen;
      arm.rotation.set(0, side * (0.1 + 0.1 * screams * wind - 0.26 * scream - 0.3 * struck + 0.34 * dive), side * up);
      hand.rotation.set(0, side * (0.08 - 0.2 * struck), side * (1.3 * waves + 0.2 * dives * wind + 0.24 * lift + 0.04 * shakes - 0.42 * dive - 0.3 * struck - 0.4 * fallen));
    }
    tail.rotation.z = 0.05 * sin(time * 1.3 - 0.8) * calm - 0.12 * dive + 0.2 * struck;
    tail.rotation.x = 0.08 * breath * calm + 0.2 * lift;
    feet.rotation.z = 0.06 * sin(time * 1.3 - 1.2) * calm + 0.2 * struck;
    stole.rotation.x = -0.02 * breath - 0.06 * lift;
    bell.rotation.z = 0.16 * sin(time * 3.2) * (0.4 + song) - 0.5 * dive + 0.6 * struck;
    glory.rotation.z = time * 0.07 + 0.5 * strike;
    glory.scale.setScalar(1 + 0.05 * song + 0.12 * max(scream, lift) - 0.3 * dive - 0.5 * fallen);
    glory.position.set(2.4 - 1.4 * dive, 37 - 9 * dive - 14 * fallen, -9);
  });
  kit.stance = ({ time: now, wind, strike, hit, move, tell }) => {
    const time = now + 1.7 * tell("nth"), struck = clamp(hit * 8), fallen = tell("fallen"), dive = move === 0 || move === 2 ? 0 : 1;
    body.rotation.set(0.04 - 0.05 * wind, -0.26 + 0.03 * sin(time * 0.8) - 0.12 * strike * dive, 0.02 * sin(time * 0.98) - 0.12 * wind * dive + 1.06 * strike * dive + 0.14 * (move === 2 ? max(wind, strike) : 0) - 0.12 * struck + 0.24 * fallen);
    body.position.set((3 * wind + 3 * strike) * dive + 2 * struck, 1.7 * sin(time * 1.95 - 0.6) + (move === 0 ? 7 * strike : 4 * wind * dive) - 6 * fallen, 0);
  };
};
