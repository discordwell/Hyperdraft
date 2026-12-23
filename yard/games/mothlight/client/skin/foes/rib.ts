// A Rib of the Whale, from within: it stands in the black water and bows over whoever was swallowed. What went down
// before you still hangs on it.

import type { Build, Finish, P3 } from "./kit.ts";
import { TAU, clamp, dice, fade, lit, mix, ramp, sides, times } from "./kit.ts";

const { sin, cos, abs, exp, PI } = Math;
const FLOAT = 2;
const shade: Finish = ["#26324e", 0.08, 0.6, 0.03], bare: Finish = ["#d3d2cc", 0.05, 0.5, 0.09];
const gum: Finish = ["#1c1530", 0.14, 0.36, 0.03], flesh: Finish = ["#5a3563", 0.12, 0.3, 0.06];
const weed: Finish = ["#16302f", 0.1, 0.5, 0.03], net: Finish = ["#4c4a4a", 0, 0.9, 0.04];

export const rib: Build = (kit) => {
  const { body, joint, three } = kit;
  kit.tall = 1.16;
  kit.wide = 1.1;
  kit.float = -0.16;
  kit.wades = true;
  kit.halos = 0;
  kit.rest = { health: 1, next0: 1 };
  const roll = dice(77);
  const path = new three.CatmullRomCurve3(([[17, -58, 0], [23, -30, 0], [24, 0, 0], [18, 30, 1], [3, 50, 2], [-17, 57, 3], [-34, 49, 4], [-44, 34, 5]] as const).map((p) => new three.Vector3(...p)));
  /** It bends in two places, so it is cut there: each length turns on the one under it. */
  const cuts = [0, 0.34, 0.66, 1], lengths = [joint(body, 17, -58, 0)], at = (t: number): P3 => { const p = path.getPoint(clamp(t)); return [p.x, p.y, p.z]; };
  const thick = (t: number) => mix(10.5, 3.2, t ** 0.9) + 4.6 * exp(-((t / 0.07) ** 2)) - 3 * ramp(t, 0.88, 1) ** 2;
  for (const k of [1, 2]) { const [x, y, z] = at(cuts[k]!), [px, py, pz] = at(cuts[k - 1]!); lengths.push(joint(lengths[k - 1]!, x - px, y - py, z - pz)); }
  /** A place on it, `a` round from the outer edge, in the length it belongs to. */
  const on = (k: number, t: number, a: number, out = 0): P3 => {
    const [ox, oy, oz] = at(cuts[k]!), p = path.getPoint(clamp(t)), d = path.getTangent(clamp(t)), r = thick(t) + out;
    return [p.x - d.y * -r * cos(a) - ox, p.y + d.x * -r * cos(a) - oy, p.z + 0.62 * r * sin(a) - oz];
  };
  lengths.forEach((part, k) => {
    const from = cuts[k]! - (k > 0 ? 0.03 : 0), to = cuts[k + 1]! + (k < 2 ? 0.012 : 0);
    part.skin(fade(shade, bare, 0, 1), 28, 18, (u, v) => {
      const t = mix(from, to, v), a = u * TAU;
      // A groove runs down its face, as in any rib.
      return on(k, t, a, -1.7 * exp(-(((a - PI * 0.5) / 0.4) ** 2)) * ramp(t, 0.04, 0.2) + 0.35 * sin(t * 70 + 3 * sin(a)));
    }, true, (u, v) => { const t = mix(from, to, v), a = u * TAU; return clamp(0.42 + 0.36 * cos(a) + 0.2 * sin(a) - 0.5 * exp(-(((a - PI * 0.5) / 0.3) ** 2)) - 0.5 * exp(-((t / 0.16) ** 2)) + 0.1 * sin(t * 47 + u * 9)); });
  });
  const tip = lengths[2]!;

  // What it grows out of: the wall itself, drawn up round its foot.
  const foot = joint(body, 17, -56, 0);
  foot.skin(fade(gum, flesh, 0, 1), 40, 12, (u, v) => { const a = u * TAU, r = mix(12.6, 33, v ** 1.5) * (1 + 0.05 * sin(a * 9) + 0.09 * sin(a * 2 + 1) * v); return [r * cos(a), (15 + 5 * sin(a * 3 + 1)) * (1 - v) ** 1.9, r * 0.72 * sin(a)]; }, true, (u, v) => 0.3 + 0.45 * abs(sin(u * PI * 9)) - 0.3 * v);
  // Skin that still hangs between it and the next, in rags.
  const rags = [0.3, 0.42, 0.55, 0.69, 0.82].map((t, i) => {
    const k = t < 0.34 ? 0 : t < 0.66 ? 1 : 2, [x, y, z] = on(k, t, PI, -1.5), rag = joint(lengths[k]!, x, y, z), long = 20 + 12 * roll();
    rag.skin(fade(flesh, gum, 0, 1), 10, 9, (u, v) => [(u - 0.5) * 17 * (1 - 0.75 * v) + 2 * sin(v * 5 + i), 3 - v * long * (0.5 + 0.5 * abs(sin(u * PI * 1.5 + i))), 1.6 * sin(u * 8 + v * 4)], false, (_u, v) => 0.2 + 0.8 * v);
    return { rag, i };
  });
  times(9, (i) => {
    const t = 0.1 + roll() * 0.5, k = t < 0.34 ? 0 : 1, [x, y, z] = on(k, t, 0.5 + roll() * 1.4, -0.4), r = 1.1 + roll() * 1.3;
    lengths[k]!.vessel(["#a9b9bd", 0.05, 0.75, 0.07], x, y, z, [[r * 1.1, -0.5 * r], [r, 0], [r * 0.6, r * 0.9], [r * 0.36, r * 0.8], [0, r * 0.2]], 7 + (i % 2));
  });
  // An old net caught on it, and the glass float in it, that still keeps a little light.
  const [hx, hy, hz] = on(1, 0.5, 0.9, 0.4), hung = joint(lengths[1]!, hx, hy, hz);
  times(6, (i) => { const a = (i / 6) * TAU; hung.plume(net, 1, [0, 0, 0, 0.6], [5.4 * sin(a), -11, 5.4 * cos(a), 0.45], [5.8 * sin(a), -16, 5.8 * cos(a), 0.45], [0, -23, 0, 0.7]); });
  hung.ring(net, 0, -14, 0, 6, 0.45, true);
  hung.oval(lit(["#31526b", 0.3, 0.12, 2.4], FLOAT), 0, -15.4, 0, 5.4);
  hung.plume(net, 0.5, [0, -22, 0, 0.8], [2, -31, 1, 0.6], [-1, -39, 0, 0.1]);
  for (const s of sides) lengths[1]!.plume(weed, 0.35, [hx, hy, hz, 0.8], [hx + s * 4, hy - 9, hz + 1, 1.5], [hx + s * 3 - 2, hy - 20, hz + 2, 1.2], [hx + s * 7, hy - 31, hz + 1, 0.1]);
  // It splits as it is hurt.
  const splits = ([[1, 0.42, 0.62], [0, 0.18, 0.4], [2, 0.7, 0.9]] as const).map(([k, from, to], n) => {
    const part = joint(lengths[k]!, 0, 0, 0);
    part.crack(["#0a0b16", 0, 0.9, 0], 1, ...Array.from({ length: 6 }, (_, i): P3 => on(k, mix(from, to, i / 5), 1.35 + (i % 2 ? 0.42 : -0.35) + 0.2 * (roll() - 0.5), 0.15)));
    return { part, n };
  });

  kit.moves(({ time, wind, strike, flares, blow, hit, move, tell }) => {
    const is = (n: number, x: number): number => (move === n ? x : 0), fallen = tell("fallen"), own = tell("nth") * 1.9;
    // It breathes with the wall it stands in. It draws back and comes down on you; shudders its splinters off; or bows over what is behind it.
    const breath = sin(time * 0.9 + own), press = is(0, 1), shudder = is(1, strike) * sin(time * 47) * 0.05, close = is(2, wind * 0.6 + strike) + 0.28 * tell("guard");
    lengths[0]!.rotation.z = 0.022 * breath - press * (0.12 * wind - 0.24 * strike) + close * 0.05 - 0.07 * hit + shudder - 0.5 * fallen;
    lengths[1]!.rotation.z = 0.03 * breath - press * (0.22 * wind - 0.36 * strike) + 0.16 * close - 0.08 * hit - shudder * 1.4 + 0.9 * fallen;
    tip.rotation.z = 0.12 * (1 - tell("health")) + 0.04 * sin(time * 0.9 + own - 0.6) - press * (0.3 * wind - 0.42 * strike) + 0.34 * close + is(1, wind) * -0.3 + is(1, strike) * (0.16 + 0.05 * blow) - 0.1 * hit + shudder * 2 + 1.1 * fallen;
    lengths[0]!.rotation.x = 0.02 * sin(time * 0.7 + own);
    kit.lamps[FLOAT] = 0.55 + 0.2 * sin(time * 1.3 + own) + 0.5 * flares - 0.5 * fallen;
    hung.rotation.set(0.12 * sin(time * 1.1 + own), 0, 0.14 * sin(time * 0.9 + own + 1) + press * (0.5 * wind - 0.8 * strike) + 0.4 * hit);
    for (const { rag, i } of rags) rag.rotation.set(0.1 * sin(time * 1.2 + i), 0, 0.09 * sin(time * 0.9 + own + i * 0.7) + press * (0.3 * wind - 0.5 * strike) + 0.2 * hit);
    for (const { part, n } of splits) part.visible = tell("health") < 0.72 - 0.24 * n;
  });
  kit.stance = ({ time, strike, hit, move, tell }) => {
    body.rotation.set(0.03, -0.34 + 0.16 * tell("nth"), 0.008 * sin(time * 0.9));
    body.position.set((move === 0 ? -9 : -2) * strike + 3 * hit, -30 * tell("fallen"), 0);
  };
};
