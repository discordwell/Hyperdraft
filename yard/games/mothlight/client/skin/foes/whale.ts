// The Eclipse's whale: so old that things grow on it, half out of the water. The Eclipse is in its throat: it has burnt a
// hole there to look out of, and its light shows through the skin between the folds. The whale's own eye is its eye too. Each card that is swallowed
// burns in there beside it; what comes up leaves it dark.

import type { Build, Finish, Knot, P3 } from "./kit.ts";
import { face, looks } from "./eclipse.ts";
import { EYES, TAU, bronze, clamp, dice, fade, ink, lit, mix, moon, ramp, sides, times, violet } from "./kit.ts";

const { sin, cos, abs, exp, hypot, PI } = Math;
/** The Eclipse in it, and the cards after it, one light each. */
const LAMP = 2, CARD = 3, CARDS = 8;
/** The corner of the mouth, that the jaw hangs from. */
const HINGE: P3 = [-14, 12, 0];
/** Where it lies in the throat. */
const LENS = [-60, -12] as const;

const hide: Finish = ["#15243f", 0.14, 0.5, 0.03], worn: Finish = ["#3d5d80", 0.1, 0.6, 0.05], pale: Finish = ["#7f9cb4", 0.06, 0.62, 0.07];
const shell: Finish = ["#a9b9bd", 0.05, 0.75, 0.07], mouth: Finish = ["#0a0f1e", 0.05, 0.8, 0.02];
/** The skin between two folds, thin enough for light. */
const THIN = "#33260f";

export const whale: Build = (kit) => {
  const { body, joint, three } = kit;
  kit.tall = 1.28;
  kit.wide = 2.45;
  kit.float = -0.3;
  kit.wades = true;
  kit.halos = 10;
  kit.tough = 0.6;
  kit.rest = { health: 1, next0: 1, belly: 2 };
  const curve = (points: readonly P3[]) => { const c = new three.CatmullRomCurve3(points.map((p) => new three.Vector3(...p))); return (t: number) => c.getPoint(clamp(t)); };
  const roll = dice(1851);

  // From the snout to the tail: its middle line, and how high and how deep it is there.
  const line = curve([[-95, 33, 0], [-78, 34, 0], [-52, 32, 0], [-22, 22, 0], [8, 8, 0], [38, -4, 0], [68, -24, 0], [92, -72, 0]]);
  const size = curve([[1.2, 2, 0], [6, 11, 0], [12, 20, 0], [24, 31, 0], [35, 37, 0], [36, 35, 0], [25, 23, 0], [12, 11, 0]]);
  const on = (t: number, a: number, out = 0): P3 => {
    const p = line(t), s = size(t), d = line(t + 0.02).sub(line(t - 0.02)).normalize();
    const high = (s.x + out) * cos(a);
    return [p.x - d.y * high, p.y + d.x * high, (s.y + out) * sin(a)];
  };
  const trunk = joint(body, 0, 0, 0);
  trunk.skin(fade(hide, worn, 0, 1), 40, 44, (u, v) => {
    const a = u * TAU, ridge = 1.6 * exp(-((a > PI ? TAU - a : a) ** 2) * 14) * ramp(v, 0.02, 0.2);
    return on(v, a, ridge + 0.5 * sin(v * 60) * ramp(v, 0.4, 0.6) * sin(a) ** 2);
  }, true, (u, v) => clamp(0.12 + 0.5 * ramp(abs(sin(u * PI)), 0.35, 1) + 0.24 * sin(u * 40 + v * 23) * sin(v * 31 + 2) + 0.12 * sin(v * 90 + u * 17)));

  // The upper lip, a brow of its own along the mouth, and what hangs under it.
  const lip = (t: number): P3 => { const p = line(0.02 + t * 0.4), s = size(0.02 + t * 0.4); return [p.x + 1, p.y - s.x * 0.62, s.y * 0.86]; };
  trunk.tube(fade(hide, worn, 0, 1), 20, 8, (t) => lip(t), (t) => mix(1.2, 3.4, sin(t * PI)), 1, (_t, a) => 0.35 + 0.45 * sin(a));
  times(34, (i) => {
    const t = (i + 1) / 36, [x, y, z] = lip(t), long = 17 * sin(t * PI) ** 0.6;
    trunk.plume(fade(["#22304a", 0.1, 0.6, 0.03], ["#8f8a76", 0.05, 0.7, 0.05], y, y - long), 0.3, [x, y, z - 3, 1.1], [x + 1.4, y - long * 0.6, z - 4, 0.9], [x + 3, y - long, z - 6, 0.1]);
  });

  // The jaw and the throat: folds from chin to belly, drawn full, the lamp behind them.
  const jaw = joint(body, ...HINGE), h = HINGE;
  const top = curve([[-93, 29, 4], [-80, 25, 22], [-56, 20, 33], [-28, 12, 39], [6, 0, 40], [44, -14, 32], [74, -34, 14]]);
  const low = curve([[-95, 26, 0], [-104, 2, 0], [-97, -30, 0], [-70, -52, 0], [-24, -62, 0], [30, -58, 0], [70, -44, 0]]);
  const LEAN = 0.5, FOLDS = 23;
  const pouch = (u: number, v: number, out = 0): P3 => {
    const b = mix(-LEAN, PI + LEAN, u), down = (sin(b) + sin(LEAN)) / (1 + sin(LEAN)), t = top(v), l = low(v);
    const fold = abs(cos(u * FOLDS * PI)) ** 0.7, deep = (fold - 0.7) * 2.6 * ramp(v, 0, 0.12) * (1 - ramp(v, 0.82, 1)) + out;
    const x = mix(t.x, l.x, down), y = mix(t.y, l.y, down), z = t.z * cos(b) * 1.06;
    const n = hypot(l.x - t.x, l.y - t.y) || 1;
    return [x + ((l.x - t.x) / n) * deep * sin(b) - h[0], y + ((l.y - t.y) / n) * deep * sin(b) - h[1], z + deep * cos(b)];
  };
  // A fold stands out dark; the skin between two is thin, and what burns behind it shows there: the lamp in front, then
  // the cards, one after another back to the belly.
  const WIDE = 0.3, stops: readonly (readonly [v: number, lamp: number, bright: number])[] = [[0, LAMP, 0.02], [0.1, LAMP, 0.1], [0.18, LAMP, 0.4], [0.25, LAMP, 0.85], [0.31, LAMP, 1], [0.37, LAMP, 0.7], [0.43, LAMP, 0.34], ...Array.from({ length: CARDS }, (_, k) => [0.49 + 0.058 * k, CARD + k, 0.7 - 0.05 * k] as const), [0.95, CARD + CARDS - 1, 0.04], [1, CARD + CARDS - 1, 0]];
  const near = (u: number, v: number) => { const [x, y, z] = pouch(u, v), far = hypot(x + h[0] - LENS[0], (y + h[1] - LENS[1]) * 1.1, (z - 30) * 0.7); return exp(-((far / 21) ** 2)); };
  // The far side of it is never seen.
  times(Math.ceil(FOLDS * 0.68), (i) => {
    jaw.skin(fade(hide, pale, 0, 1), 4, 36, (u, v) => pouch((i + mix(WIDE, 1 - WIDE, u) - 0.5) / FOLDS, v), false, (u, v) => 0.12 + 0.42 * sin(u * PI) + 0.5 * near(i / FOLDS, v) - 0.12 * v);
    const u0 = (i + 0.5) / FOLDS, under = 1 - 0.75 * ramp(abs(u0 - 0.24), 0.08, 0.26);
    stops.slice(1).forEach(([v1, lamp1, b1], k) => {
      const [v0, lamp0, b0] = stops[k]!, thin = (v: number, lamp: number, bright: number): Finish => [THIN, 0.1, 0.45, 13 * under * bright + 46 * near(u0, v), lamp];
      jaw.skin(fade(thin(v0, lamp0, b0), thin(v1, lamp1, b1), 0, 1), 3, 2, (u, v) => pouch((i + 0.5 + mix(-WIDE, WIDE, u)) / FOLDS, mix(v0, v1, v), -0.05), false, (_u, v) => v);
    });
  });
  // Its lower lip.
  jaw.tube(fade(hide, pale, 0, 1), 26, 8, (t) => { const p = top(t * 0.62); return [p.x - h[0], p.y - h[1] + 0.6, p.z * 0.98]; }, (t) => mix(1.6, 3.2, sin(t * PI)), 1, (_t, a) => 0.2 + 0.6 * sin(a));
  // The Eclipse, that has burnt its way through the skin and looks out at Pip.
  const its = face(kit, jaw, ...pouch(0.21, 0.37, -1), 0.42, { rim: ["#fff0b4", 0.08, 0.2, 2, LAMP], rays: 0.55 });
  its.all.scale.z = 0.2;
  its.all.rotation.set(0.1, -0.42, 0.05);
  // The cards themselves, pressed against the skin from within.
  const afloat = Array.from({ length: CARDS }, (_, i) => {
    const u = 0.07 + 0.1 * ((i * 2) % 3) + 0.012 * (i % 4), v = 0.4 + 0.062 * i, turn = (roll() - 0.5) * 1.2, [x, y, z] = pouch(u, v), card = joint(jaw, x, y, z);
    card.skin(fade([THIN, 0.1, 0.4, 14, CARD + i], [THIN, 0.1, 0.4, 42, CARD + i], 0, 1), 26, 18, (a, b) => {
      const p = (a - 0.5) * 13.5, q = (b - 0.5) * 9.4, [px, py, pz] = pouch(u + (p * cos(turn) - q * sin(turn)) / 150, v + (p * sin(turn) + q * cos(turn)) / 150, 0.95);
      return [px - x, py - y, pz - z];
    }, false, (a, b) => { const edge = Math.min(a * 13.5, b * 9.4, (1 - a) * 13.5, (1 - b) * 9.4); return edge < 1.1 ? 1 : abs(a - 0.5) * 2.2 + abs(b - 0.5) * 2.4 < 0.62 ? 1 : 0.15; });
    return card;
  });

  // The eye, small in so much of it, over the corner of the mouth, in the folds of an age.
  const ex = -21, ey = 21.5, ez = 32.5;
  const socket = joint(body, ex, ey, ez);
  socket.oval(hide, 0, 0, -1.4, 11, 8.6, 4.6, 0.1);
  socket.oval(ink, 0, 0, 1.6, 7.4, 5.9, 2.6);
  const eye = joint(socket, 0, 0, 3), sight = joint(eye, 0, 0, 1.6);
  // The Eclipse's own, and not a whale's: the ring round the iris, and a slit.
  eye.oval(moon, 0, 0, 0, 5.7, 5, 2);
  sight.oval(violet, 0, 0, 0.3, 3.7, 3.9, 0.9);
  sight.ring(lit(["#ff75bc", 0.08, 0.23, 1.3], EYES), 0, 0, 1.1, 3, 0.42);
  sight.oval(ink, 0, 0, 0.9, 1.1, 3.5, 0.8);
  sight.oval(lit(["#ffffff", 0, 0.2, 1.6], EYES), -1.5, 1.7, 1.8, 0.8);
  const over = (part: typeof socket, way: number) => part.skin(fade(hide, worn, 0, 1), 16, 6, (u, v) => { const a = (u - 0.5) * PI * 1.06, t = v * PI * 0.5; return [8.2 * sin(a) * sin(t), way * 6.9 * cos(t), 5.6 * cos(a) * sin(t)]; }, false, (_u, v) => 0.25 + 0.5 * v);
  const lid = joint(socket, 0, 0.2, 2), bag = joint(socket, 0, -0.6, 1.7);
  over(lid, 1);
  over(bag, -1);
  for (const [k, w] of [[1, 9.4], [2, 11.6], [3, 13.4]] as const) {
    socket.plume(fade(worn, hide, -8, 8, "x"), 0.6, [-w * 0.7, -4 - 1.6 * k, 0.6 - k, 0.2], [0, -5.6 - 1.9 * k, 2.2 - k * 0.9, 0.62], [w * 0.8, -2.2 - 1.6 * k, -0.4 - k, 0.2]);
    if (k < 3) socket.plume(fade(worn, hide, -8, 8, "x"), 0.6, [-w * 0.8, 2 + 1.9 * k, 0.4 - k, 0.2], [0, 5.8 + 2 * k, 1.4 - k, 0.7], [w * 0.8, 3 + 1.6 * k, -1 - k, 0.2]);
  }

  // What has grown on it: a crown on the snout, and beds of it along the back and the jaw.
  const barnacle = (part: typeof trunk, [x, y, z]: P3, r: number) => {
    part.vessel(shell, x, y, z - r * 0.4, [[r * 1.1, -0.5 * r], [r, 0], [r * 0.62, r * 0.85], [r * 0.36, r * 0.7], [0, r * 0.2]], 6);
  };
  const bed = (t: number, a: number, n: number, far: number, big: number) => times(n, () => barnacle(trunk, on(t + (roll() - 0.5) * far, a + (roll() - 0.5) * far * 7, -0.3), big * (0.5 + 0.7 * roll())));
  bed(0.07, 0.35, 12, 0.07, 1.9);
  bed(0.18, 0.5, 14, 0.08, 1.7);
  bed(0.33, 0.7, 9, 0.06, 1.6);
  bed(0.52, 0.8, 16, 0.1, 1.9);
  bed(0.66, 1.0, 8, 0.07, 1.5);
  times(12, () => { const v = 0.03 + roll() * 0.12, [x, y, z] = pouch(0.1 + roll() * 0.16, v); barnacle(jaw, [x, y, z], 0.8 + roll()); });
  // Old wounds, healed white; and the iron somebody left in it.
  const scar = (wide: number, ...at: readonly (readonly [t: number, a: number])[]) => trunk.plume(pale, 0.5, ...at.map(([t, a], i): Knot => [...on(t, a, 0.1), i === 0 || i === at.length - 1 ? 0.1 : wide]));
  scar(0.85, [0.42, 0.5], [0.46, 0.8], [0.49, 1.15], [0.505, 1.5]);
  scar(0.7, [0.45, 0.45], [0.49, 0.78], [0.525, 1.1], [0.54, 1.4]);
  scar(0.6, [0.485, 0.45], [0.52, 0.72], [0.555, 1.0], [0.57, 1.25]);
  scar(0.8, [0.12, 0.7], [0.17, 1.0], [0.24, 1.1], [0.3, 0.98]);
  const iron = joint(trunk, ...on(0.6, 0.42, -2));
  iron.rotation.z = -0.55;
  iron.plume(bronze, 1, [0, -2, 0, 0.8], [0, 16, 0, 0.75], [0, 31, 0, 0.65]);
  iron.ring(bronze, 0, 31.5, 0, 1.9, 0.5);
  iron.rope(fade(["#2b2a2c", 0.05, 0.9, 0.02], ["#8b8169", 0.05, 0.9, 0.05], 0, 1), (t) => [2 + 10 * t, 30 - 26 * t - 10 * sin(t * PI), 2 + 6 * t], 0.7, 30);

  // A long fin, laid along the water; and the tail, standing out of it a long way off.
  const fin = joint(body, 18, -22, 36);
  fin.plume(fade(worn, hide, -40, 0), 0.24, [0, 6, 0, 5], [10, -4, 6, 8.4], [28, -12, 9, 7.4], [46, -13, 8, 4.6], [60, -7, 5, 0.4]);
  times(7, (i) => barnacle(fin, [14 + i * 6.4, 1.2 - i * 1.5, 8 + 0.4 * i], 0.9 + 0.5 * roll()));
  const tail = joint(body, 88, -44, -10), blade = joint(tail, 3, 66, 0);
  tail.tube(fade(hide, worn, 0, 1), 20, 12, (t) => { const up = mix(-30, 68, t); return [6 * sin(clamp(up / 68) * PI * 0.9), up, 0]; }, (t) => mix(10, 3.4, clamp(1.44 * t - 0.44) ** 0.7), 0.8, (_t, a) => 0.3 + 0.4 * sin(a));
  for (const side of sides) blade.skin(fade(hide, worn, 0, 1), 14, 8, (u, v) => {
    const out = v * 36, wide = 11 * (1 - v ** 1.7) + 1.2 * sin(v * 20) * v * (1 - v), back = 13 * v ** 1.8;
    return [side * (out + 0.4), 3 + out * 0.42 - back * 0.55 + (u - 0.42) * wide * (1.4 - 0.3 * v), 2.2 * (1 - v) * sin(u * PI) + 3 * v * v];
  }, false, (u, v) => 0.2 + 0.6 * u * (1 - 0.4 * v));

  kit.moves((now) => {
    const { time, wind, strike, flares, blow, hit, move, tell } = now;
    looks(its, now, 0.25 * (1 - wind) * (1 - strike) + 0.7 * tell("fallen"));
    const fallen = tell("fallen"), gulp = tell("gapes"), holds = tell("belly"), is = (n: number, x: number): number => (move === n ? x : 0);
    const breath = 0.5 + 0.5 * sin(time * 0.8);
    const sing = is(2, wind + strike) * (0.6 + 0.4 * sin(time * 9));
    const open = clamp(0.03 * breath + 0.9 * gulp + is(3, wind * 1.1 + strike * 0.5) + 0.45 * sing + is(1, 0.5 * wind) + 0.5 * hit + 0.5 * fallen);
    jaw.rotation.z = 0.3 * open;
    jaw.scale.set(1 + 0.012 * breath, 1 + 0.02 * breath + 0.06 * gulp + 0.07 * is(3, strike), 1 + 0.03 * breath + 0.08 * gulp + 0.1 * is(3, strike));
    // Brighter with each it holds, and it beats a little as a flame does; it runs out of it as it falls.
    kit.lamps[LAMP] = (0.5 + 0.07 * Math.min(holds, 8)) * (0.94 + 0.06 * sin(time * 5.3) * sin(time * 3.1)) * (1 + 0.7 * flares + 0.6 * gulp + 0.5 * sing) * (1 - 0.8 * fallen);
    afloat.forEach((card, i) => {
      kit.lamps[CARD + i] = (0.03 + clamp(holds - i) * (0.8 + 0.2 * sin(time * 2.2 + i * 1.7))) * (1 - fallen);
      card.scale.setScalar(Math.max(0.001, ramp(clamp(holds - i), 0, 0.6)));
    });
    // Its eye: half shut on you while you think, wide as it comes, and it shuts on a wound.
    const shut = clamp(0.42 + 0.06 * sin(time * 0.6) + 0.5 * Math.max(0, sin(time * 0.53)) ** 120 - 0.55 * wind - 0.7 * strike - 0.3 * gulp + 0.9 * hit + 0.2 * (1 - tell("health")) + fallen);
    lid.rotation.x = -0.9 + 1.35 * shut;
    lid.rotation.z = 0.16 * (1 - tell("health")) - 0.22 * (wind + strike);
    bag.rotation.x = 1.0 - 0.5 * shut;
    sight.position.set(-1.5 - 0.5 * sin(time * 0.37) - 0.6 * strike, -0.4 + 0.5 * sin(time * 0.29), 1.6);
    // The tail comes up as it means to use it, and down on the water once for each blow.
    const slap = is(0, 1);
    tail.rotation.z = 0.05 * sin(time * 0.7) - slap * (0.35 * wind - 0.75 * strike) + 0.1 * hit;
    tail.position.y = -44 + 3 * sin(time * 0.7 + 1) + slap * (10 * wind + 4 * strike) - 40 * fallen;
    blade.rotation.set(-0.35 + 0.2 * sin(time * 0.7 - 0.8) - slap * (0.5 * wind - 1.3 * strike), 0.35, 0.06 * sin(time * 0.9) + slap * 0.5 * strike * (blow % 2 ? -1 : 1));
    fin.rotation.set(0.1 * sin(time * 0.8 + 0.6), 0, 0.05 * sin(time * 0.8) + 0.3 * is(1, wind) - 0.35 * is(1, strike));
    iron.rotation.z = -0.55 + 0.03 * sin(time * 0.8) + 0.08 * hit;
  });
  kit.stance = ({ time, wind, strike, hit, move, tell }) => {
    const is = (n: number, x: number): number => (move === n ? x : 0), rise = is(1, 1), sink = is(3, 1);
    body.rotation.set(0.02, -0.3 + 0.025 * sin(time * 0.5), 0.012 * sin(time * 0.62) - rise * (0.2 * wind - 0.16 * strike) + 0.03 * hit - 0.06 * is(2, wind + strike) + 0.05 * tell("fallen"));
    body.position.set(4 * hit + rise * (6 * wind - 16 * strike) - 3 * is(0, strike), 1.8 * sin(time * 0.62 + 0.7) + rise * (13 * wind - 5 * strike) - sink * 10 * wind - 5 * hit, 0);
  };
};
