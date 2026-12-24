// The Albatross: a huge pale bird asleep to the world on the water, its wings folded away and a ship's compass round its
// neck. As it is hurt the wings come loose; past what it will bear of you in one turn they are open, wider than anything
// else on this sea, and it hangs over the water, small and far, till your next turn begins.

import type { Build, Finish, Knot, P3, Paint, Part } from "./kit.ts";
import { EYES, TAU, blink, bronze, clamp, fade, fire, gold, ink, lit, max, mix, ramp, sides, times } from "./kit.ts";

const { sin, cos, abs, floor, PI } = Math;

const white: Finish = ["#fbf6ff", 0.08, 0.4, 0.21], shade: Finish = ["#a79bd0", 0.1, 0.46, 0.09], down: Finish = ["#dcd2f0", 0.08, 0.46, 0.19];
const black: Finish = ["#1a1330", 0.3, 0.3, 0.04], soot: Finish = ["#3d2f63", 0.26, 0.34, 0.06];
const rose: Finish = ["#ffc4b0", 0.14, 0.3, 0.2], horn: Finish = ["#c8705f", 0.2, 0.36, 0.08], froth: Finish = ["#eef6ff", 0.04, 0.5, 0.2], web: Finish = ["#b88bb0", 0.12, 0.42, 0.1];
/** How long each part of an open wing is, from the shoulder out: 166 in all. */
const ARM = 42, FORE = 56, HAND = 68;
const round = (t: number, by: number): number => (t < by ? (1 - (1 - t / by) ** 2) ** 0.5 : 1);

export const albatross: Build = (kit) => {
  const { body, joint, reach, three } = kit;
  kit.tall = 1.36;
  kit.wide = 1.94;
  kit.float = -0.28;
  kit.wades = true;
  kit.halos = 4;
  kit.tough = 0.8;
  kit.rest = { health: 1, next0: 1 };
  const line = (points: readonly P3[]) => { const c = new three.CatmullRomCurve3(points.map((p) => new three.Vector3(...p))); return (t: number) => c.getPoint(clamp(t)); };

  // The hull of it: a breast like a bow, and a back that the wings lie on.
  const trunk = joint(body, 0, 0, 0);
  const girth = line([[15, 20, 15], [21, 25, 23], [22, 26, 26], [19, 24, 25], [14, 18, 19], [9, 10, 10]]);
  trunk.skin(fade(shade, white, 0, 1), 34, 32, (u, v) => { const a = u * TAU, r = (1 - abs(2 * v - 1) ** 3) ** 0.5, g = girth(v); return [mix(-41, 47, v), -36 + 9 * v * v + (cos(a) > 0 ? g.x : g.y) * cos(a) * r, g.z * sin(a) * r]; }, true, (u, v) => 0.74 + 0.4 * cos(u * TAU) - 0.22 * v + 0.1 * sin(u * 44 + v * 9) * sin(v * 38));
  // The sea is pushed up a little all along it.
  const wash = joint(body, 0, -48.2, 0);
  wash.tube(froth, 72, 6, (t) => [2 + 44 * cos(t * TAU), 0.7 * sin(t * TAU * 7), 25 * sin(t * TAU)], (t) => 1.5 * (0.75 + 0.45 * sin(t * TAU * 11)));
  const tail = joint(trunk, 40, -26, 0);
  times(5, (i) => tail.plume(i % 2 ? white : fade(white, soot, 8, 22, "x"), 0.3, [-6, 0, i * 3 - 6, 3.4], [8, 1 + i * 0.4, i * 4 - 8, 4.8], [22 - abs(i - 2) * 2, 0.4 + i * 0.7, i * 5 - 10, 0.5]));
  const feet = sides.map((s) => {
    const foot = reach(trunk, 16, -56, s * 9);
    foot.plume(web, 0.9, [0, 5, 0, 2.6], [2, -5, 0, 1.6], [4, -13, 0, 1.5]);
    for (const k of [-1, 0, 1]) foot.plume(web, 0.5, [4, -13, 0, 1.4], [7, -19, k * 3.4, 1.7], [9, -25, k * 7, 0.2]);
    foot.skin(web, 6, 5, (u, v) => [4 + 4.6 * v, -13 - (10.5 - 1.6 * abs(sin(u * TAU))) * v, (u - 0.5) * 13 * v], false);
    return foot;
  });
  feet[0]!.ring(gold, 3, -9, 0, 2.2, 0.7, true);

  // The wings, folded: white of the shoulder, then long black feathers laid over each other, that cross over the tail.
  const folded = sides.map((s) => {
    const wing = joint(trunk, -14, -15, s * 17), near = s === 1;
    const feather = (paint: Paint, [x0, y0]: readonly [number, number], [x1, y1]: readonly [number, number], z: number, wide: number, edge?: Finish) => {
      const xm = mix(x0, x1, 0.6), ym = mix(y0, y1, 0.6) + 0.05 * (x1 - x0), knots = (more: number, lift: number): Knot[] => [[x0, y0, s * (z + lift), wide * 0.7 + more], [xm, ym, s * (z + 1.2 + lift), wide + more], [x1 + more, y1, s * (z - 1 + lift), 0.1]];
      wing.plume(paint, 0.26, ...knots(0, 0));
      if (near && edge !== undefined) wing.plume(edge, 0.12, ...knots(0.6, -0.35));
    };
    times(5, (i) => feather(black, [22 - i * 2, 3 - i * 1.4], [86 - i * 6, 13 - i * 4.4], 0.6 + i * 0.7, 4, soot));
    times(7, (i) => feather(i % 2 ? black : soot, [10 - i, 3 - i * 1.6], [59 - i * 5, -1 - i * 3], 3.6 + i * 0.7, 5.2, down));
    times(6, (i) => feather(fade(white, down, 0, 34, "x"), [0, 5 - i * 2], [40 - i * 4.4, 3 - i * 3.2], 7.4 + i * 0.4, 5.4, shade));
    times(4, (i) => feather(white, [-6, 5 - i * 2.4], [20 - i * 2.8, 5 - i * 3.6], 10.6 + i * 0.3, 4.8, shade));
    if (near) times(3, (i) => { const y = 5.4 - i * 5, x = 1.6 * i; wing.plume(white, 0.3, [x - 11, y - 0.6, 7.5, 1.6], [x - 3, y, 14.6 - i * 0.6, 4], [13 - x * 1.4, y + 0.4 - i, 12.6, 0.1]); });
    wing.oval(fade(down, white, -8, 6), -2, 0.6, s * 7, 13.2, 10, 7.4, -0.35);
    return wing;
  });

  // The wings, open: bone and feather in three lengths, white to the wrist and black from there.
  const open = sides.map((s) => {
    const arm = reach(trunk, -12, -14, s * 17), fore = reach(arm, 0, 0, s * ARM), hand = reach(fore, 0, 0, s * FORE);
    /** A row of `n` along a length of wing, from the bone back: how long each is, and how far its tip leans outwards. */
    const row = (part: Part, n: number, from: number, to: number, y: number, long: (t: number) => number, lean: (t: number) => number, wide: number, paint: (t: number) => Paint) => times(n, (i) => {
      const t = n === 1 ? 0 : i / (n - 1), z = s * mix(from, to, t), l = long(t), o = s * lean(t) * l, up = y + (i % 2) * 0.5;
      part.plume(paint(t), wide / 0.7, [0, up, z, 0.42], [l * 0.58, up + 0.8, z + o * 0.5, 0.7], [l, up - 0.4, z + o, 0.05]);
    });
    const bone = (part: Part, long: number, r0: number, r1: number, paint: Paint) => part.tube(paint, 10, 10, (t) => [1.5 * sin(t * PI) * -1, 0, s * long * t], (t) => round(t, 0.12) * mix(r0, r1, t), 0.8);
    const dipped = (l: number): Paint => fade(white, black, l * 0.66, l * 0.8, "x");
    row(arm, 8, 2, ARM + 2, -0.8, (t) => mix(27, 33, t), () => 0.02, 4.2, () => dipped(30));
    row(arm, 8, 0, ARM, 0.8, () => 18, () => 0.03, 4.2, () => fade(down, white, 16, 4, "x"));
    bone(arm, ARM, 6.4, 4.4, white);
    row(fore, 10, 1, FORE + 1, -0.8, (t) => mix(33, 30, t), (t) => 0.04 + 0.1 * t, 4.4, () => dipped(31));
    row(fore, 9, 0, FORE, 0.8, () => 17, (t) => 0.05 + 0.1 * t, 4.4, () => fade(down, white, 15, 4, "x"));
    bone(fore, FORE, 4.5, 3.4, white);
    row(hand, 9, 0, HAND * 0.86, -2, (t) => mix(30, 21, t), (t) => mix(0.16, 1.5, t * t), 4, () => black);
    row(hand, 6, 0, HAND * 0.6, -0.4, (t) => mix(15, 11, t), (t) => 0.2 + 0.5 * t, 3.8, (t) => (t < 0.35 ? white : soot));
    bone(hand, HAND * 0.92, 3.4, 0.5, fade(white, black, s * 6, s * 26, "z"));
    return { arm, fore, hand, s };
  });

  // A long neck, drawn into an S, and a long hooked bill laid on it.
  const root = joint(trunk, -25, -24, 0), nape = joint(root, -9, 24, 0), head = joint(nape, 5, 24, 0), jaw = joint(head, -8, -2.8, 0);
  const plush = (t: number, a: number) => 0.66 + 0.36 * cos(a - 0.5) + 0.05 * sin(a * 8 + t * 20);
  root.tube(fade(shade, white, 0, 1), 14, 20, (t) => [mix(12, -9, t) - 5 * sin(t * PI), mix(-12, 24, t), 0], (t) => round(t, 0.25) * mix(21, 10.6, t ** 0.7) - 0.5 * ramp(t, 0.75, 1), 0.94, (t, a) => plush(t - 1, a));
  // It begins inside the lower half, so that no seam opens where the two bend.
  nape.tube(fade(shade, white, 0, 1), 14, 20, (t) => [mix(1.9, 5, t) - 2.9 * sin(t * PI), mix(-8, 24, t), 0], (t) => round(t, 0.3) * mix(10.8, 9.4, t), 0.94, (t, a) => plush(t * 1.33 - 0.33, a));
  head.oval(fade(down, white, -7, 2), -1, 0.6, 0, 13.4, 10.4, 9.8, -0.05);
  head.oval(white, -8, -1.4, 0, 8.4, 7.2, 7.8, 0.1);
  // The bill, in its plates, with the tube of the nose along it.
  const beak = (part: Part, paint: Paint, knots: readonly Knot[]) => { const at = (t: number) => { const s = t * (knots.length - 1), i = Math.min(knots.length - 2, floor(s)), f = s - i; return knots[i]!.map((x, j) => mix(x, knots[i + 1]![j]!, f)) as unknown as Knot; }; part.tube(paint, 18, 14, (t) => { const [x, y, z] = at(t); return [x, y, z]; }, (t) => at(t)[3], 0.72); };
  beak(head, fade(rose, horn, -12, -44, "x"), [[-9, 0.8, 0, 6], [-17, 1, 0, 5.2], [-26, 0.2, 0, 4], [-34, -0.4, 0, 3.9], [-40, -1.4, 0, 3.9], [-44, -4.6, 0, 2.9], [-45.6, -9, 0, 1.2], [-45.4, -11.4, 0, 0.1]]);
  for (const s of sides) {
    head.plume(horn, 0.8, [-13, 4.2, s * 2.7, 1.5], [-20, 4, s * 2.6, 1.5], [-25, 2.8, s * 2.4, 0.9]);
    head.oval(ink, -25.6, 2.7, s * 2.6, 0.8, 1, 0.8);
    head.plume(horn, 0.5, [-12, -1.6, s * 4, 0.3], [-24, -1.8, s * 3.1, 0.45], [-38, -3.2, s * 3, 0.3]);
  }
  beak(jaw, fade(rose, horn, -4, -34, "x"), [[2, -1.6, 0, 4.2], [-10, -2, 0, 3.2], [-22, -2.6, 0, 2.6], [-31, -3.4, 0, 2.2], [-34.6, -3.6, 0, 0.6]]);
  // A patient eye, half shut, in a smudge of soot.
  const eyes = sides.map((s) => {
    const socket = joint(head, -6.4, 3.2, s * 8.9);
    socket.rotation.set(0, s > 0 ? -0.16 : PI + 0.16, 0);
    socket.oval(soot, s * 0.8, 0.8, -1.1, 6.6, 4.8, 1.8, s * 0.2);
    socket.oval(ink, 0, 0, -0.4, 4.5, 3.9, 1.5);
    const globe = joint(socket, 0, 0, 0.6), lid = joint(socket, 0, 0.2, 0.7);
    globe.oval([kit.light[0], 0.06, 0.2, 0.75, EYES], 0, 0, 0, 3.5, 3.2, 1.2);
    globe.oval(ink, s * -0.7, -0.3, 1.05, 1.5, 1.9, 0.4);
    globe.oval(lit(fire, EYES), s * -1.3, 0.8, 1.4, 0.5);
    lid.skin(fade(shade, white, 0, 1), 14, 6, (u, v) => { const a = (u - 0.5) * PI, t = v * PI * 0.5; return [5.1 * sin(a) * sin(t), 4.4 * cos(t), 2.7 * cos(a) * sin(t)]; }, false, (_u, v) => 1 - 0.7 * v);
    lid.plume(soot, 0.8, [s * -5.6, -0.6, 1.4, 0.2], [s * -2, 0.4, 2.8, 0.8], [s * 2.6, 0.7, 2.5, 0.9], [s * 6, -0.4, 0.2, 0.1]);
    return { globe, lid };
  });
  // The compass of a ship that sailed under it once.
  const cord = joint(root, -5, 3, 0), compass = joint(cord, -15.6, -9, 5);
  cord.shape(new three.TorusGeometry(1, 0.055, 6, 44).scale(17.4, 16.6, 13).rotateX(PI / 2).rotateZ(0.34), ["#7a4a2c", 0.1, 0.7, 0.04]);
  compass.rotation.y = -0.6;
  compass.ring(gold, 0, 1, 0, 1.8, 0.6);
  compass.oval(bronze, 0, -7, -0.6, 7.6, 7.6, 1.5);
  compass.ring(gold, 0, -7, 0.4, 7, 1.1);
  compass.oval(["#efe6ff", 0.1, 0.4, 0.3], 0, -7, 0.7, 6, 6, 0.5);
  const needle = joint(compass, 0, -7, 1.5);
  needle.plume(["#e2465c", 0.2, 0.3, 0.4], 0.5, [0, 0, 0, 1.3], [0, 5.4, 0, 0.1]);
  needle.plume(black, 0.5, [0, 0, 0, 1.3], [0, -5.4, 0, 0.1]);
  needle.oval(gold, 0, 0, 0.5, 0.9);

  kit.stance = ({ time, wind, strike, hit, move, tell }) => {
    const a = tell("aloft"), up = ramp(a, 0, 1), is = (n: number, x: number): number => (move === n ? x : 0), struck = clamp(hit * 8), loose = tell("wing") * (1 - up);
    // Aloft it turns its breast to you, further off, and goes round slowly on the wind.
    const down = up * clamp(is(0, strike) + is(1, strike)), beats = is(2, wind + strike) + is(3, wind + strike);
    body.rotation.set(0.04 + 0.05 * up * sin(time * 0.7), mix(0.24, 1.04, up) + 0.03 * sin(time * 0.5) + (1 - up) * 0.5 * clamp(beats) + mix(0.62, -0.3, up) * is(1, strike), 0.018 * sin(time * 0.8) + 0.09 * up * sin(time * 0.62) - 0.1 * is(0, wind) + 0.12 * is(0, strike) - 0.03 * struck);
    kit.lift = up * (56 + 3.4 * sin(time * 1.24)) - 36 * down;
    body.position.set(4 * struck + 6 * up * sin(time * 0.31), kit.lift + 1.4 * sin(time * 0.8 + 0.5) * (1 - up) + 2 * loose + 10 * is(0, wind) + (1 - up) * 12 * is(0, strike) - 12 * tell("fallen"), 0);
    body.scale.setScalar(mix(1, 0.62, up * (1 - down)));
  };
  kit.moves(({ time, wind, strike, hit, blow, move, tell }) => {
    const up = ramp(tell("aloft"), 0, 1), loose = clamp(tell("wing")) * (1 - up), fallen = tell("fallen"), struck = clamp(hit * 8), is = (n: number, x: number): number => (move === n ? x : 0);
    const stoop = is(0, 1), glide = is(1, 1), beats = is(2, 1), ill = is(3, 1), breath = sin(time * 0.8);
    // How far the wings are open: all the way aloft, and for every blow.
    const wide = max(up, ramp(wind, 0.15, 0.85), ramp(strike, 0, 0.5)) * (1 - fallen), shut = 1 - ramp(wide, 0.05, 0.4);
    folded.forEach((wing, i) => {
      const s = i === 0 ? -1 : 1, raise = 0.55 * loose + 0.05 * loose * sin(time * 7 + i) + 0.3 * struck + 0.3 * fallen;
      wing.visible = shut > 0.02;
      wing.scale.setScalar(max(0.01, shut));
      wing.rotation.set(-s * 0.4 * raise, s * -0.35 * raise, 0.02 * breath + 0.9 * raise);
    });
    // The beat of them: slow aloft, hard for a blow of wings, drawn back for a stoop.
    const flap = 0.13 * sin(time * 1.24 + 0.6) + beats * (0.62 * wind - mix(0.4, 0.8, up) * strike) + ill * (0.5 * wind - 0.35 * strike + 0.1 * sin(time * 15) * strike);
    const swept = stoop * (0.25 * wind + 0.75 * strike), flat = glide * strike;
    for (const { arm, fore, hand, s } of open) {
      arm.visible = wide > 0.03;
      arm.scale.setScalar(mix(0.12, 1, ramp(wide, 0, 0.75)));
      const fold = 1 - wide, tip = 0.16 * sin(time * 1.24 - 0.5);
      arm.rotation.set(-s * (mix(0.2, 0.44, up) + flap + 0.2 * stoop * wind), s * (1.25 * fold + 0.5 * swept), mix(-1.12, -0.75, flat) - 0.3 * flap);
      fore.rotation.set(0, s * (-2.5 * fold + mix(0.24, 0.34, up) - 0.7 * swept + 0.3 * flap - 0.1 * flat), 0);
      hand.rotation.set(-s * 0.12 * flap, s * (2.6 * fold + 0.3 + tip + 0.9 * swept + 0.35 * flap - 0.1 * flat), 0);
    }
    // The neck: an S on the water, laid along the wind in the air.
    const looks = 0.5 * sin(time * 0.37) + 0.5 * sin(time * 0.23 + 1), out = strike * (stoop + 0.4 * glide), hung = up * (1 - 0.9 * out);
    root.rotation.z = 0.03 * breath + 0.78 * hung - 0.12 * loose + 0.1 * wind + 0.55 * out - 0.12 * struck + 0.7 * fallen;
    nape.rotation.z = -0.02 * breath + 0.5 * hung - 0.24 * wind * (1 - up) + 0.4 * out - 0.12 * struck + 0.5 * fallen;
    head.rotation.z = 0.34 + 0.05 * looks - 0.88 * hung - 0.12 * loose - 0.2 * wind - 0.55 * out - 0.2 * struck - 0.35 * ill * strike + 0.1 * fallen;
    head.rotation.y = 0.12 + 0.14 * looks - 0.5 * up;
    jaw.rotation.z = 0.02 + 0.42 * clamp(0.3 * wind + strike * (0.5 + 0.5 * ill) + struck * 0.8 + 0.3 * fallen + 0.12 * loose);
    const awake = clamp(0.46 + 0.3 * loose + 0.3 * up + 0.5 * wind + 0.4 * strike - 0.9 * struck - fallen);
    for (const { globe, lid } of eyes) {
      globe.scale.y = max(0.06, (1 - 0.9 * blink(time * 0.7, 1)) * (1 - 0.8 * struck) * (1 - 0.92 * fallen));
      lid.rotation.x = mix(0.75, -0.5, awake * (1 - blink(time * 0.7, 1)));
    }
    wash.visible = wide < 0.4;
    wash.scale.setScalar(1 - 0.6 * wide + 0.012 * breath);
    tail.rotation.z = 0.03 * breath + 0.3 * up + 0.2 * wind - 0.2 * strike;
    tail.scale.z = 1 + 0.7 * wide;
    feet.forEach((foot, i) => { foot.visible = wide > 0.2; foot.scale.setScalar(max(0.05, wide)); foot.rotation.z = 0.7 * up + 0.12 * sin(time * 1.24 + i) - 0.9 * stoop * strike; });
    // The needle finds Pip when it is angry, and nothing at all in an ill wind.
    needle.rotation.z = 0.5 * sin(time * 0.6) * (1 - loose) + (1 - up) * loose * (1.2 + 0.2 * sin(time * 9)) + ill * (wind + strike) * time * 9 + 0.2 * blow;
    compass.rotation.z = 0.06 * breath - 0.8 * up - 0.3 * strike - root.rotation.z * 0.6;
  });
};
