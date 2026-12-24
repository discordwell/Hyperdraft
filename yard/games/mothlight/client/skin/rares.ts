// The blows that belong to one card: every rare, the four cards a run starts with and the Firefly. blows.ts names them (`OWN`) and
// says how long each takes to come; strikes.ts draws every other card by its plan.

import type { Cut, Gift, Look, P } from "./strikes.ts";
import { C, beam, burning, burst, clamp, crest, drip, fade, flames, flock, front, gather, heading, into, lerp, mark, middle, mix, moth, out, over, pane, part, ripple, rise, rnd, scatter, shine, slash, smoke, soft, splash, strikeOf, trail } from "./strikes.ts";

const TAU = Math.PI * 2;
const { sin, cos, min, max } = Math;

/** `strike`: on a foe. `gift`: round Pip as it is played. `again`: what it does each time it goes off, once it is in play. */
export type Own = { readonly strike?: Look; readonly gift?: Gift; readonly again?: Look };

/** Where the sun of a Daybreak comes up: out of the open sea, whoever stands before it. */
const SUN = 1.75;
function sun(c: Cut, up: number, alpha: number) {
  const x = SUN, y = mix(-0.3, 0.95, up);
  c.sky.dawn = max(c.sky.dawn, alpha);
  c.pen.put("dot", x, y, 6.4, 4.6, 0, C.ember, 0.5 * alpha, 1, 0, -2.8);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + 0.05 * c.spots.time, long = i % 2 ? 1.5 : 0.9; c.pen.put("streak", x + cos(a) * (0.95 + long * 0.5), y + sin(a) * (0.95 + long * 0.5), long, 0.13, a + Math.PI, C.fire, 0.5 * alpha, 1, 0, -2.75); }
  c.pen.put("orb", x, y, 2.6, 2.6, 0, C.fire, alpha, 0.35, 0, -2.7);
  shine(c, [x, y], 6, 1.3 * alpha, C.fire);
}

/** The point of the water a ray is thrown at to reach its foe from below. */
const glance = (c: Cut): P => { const m = mark(c), g = c.spots.ground; return [mix(c.from[0], m[0], 0.42 + 0.12 * (c.k % 3 - 1)), g - 0.06]; };

export const OWNS: Readonly<Record<string, Own>> = {
  // First Light: one clean ray, wider for each energy still in the lantern.
  moth_beam: {
    strike: {
      come(c, u) { strikeOf({ plan: "glow", form: "bolt" }).come!(c, u); },
      land(c, ms) {
        strikeOf({ plan: "glow", form: "bolt" }).land(c, ms);
        const p = ms / 380, m = mark(c), w = min(1, c.amount / 26);
        for (const s of [-1, 1]) beam(c, [c.from[0], c.from[1]], [m[0], m[1] + s * (0.16 + 0.5 * w * out(p))], 0.02 + 0.03 * w, C.gold, 0.8 * fade(p));
      },
    },
  },
  // Afterglow: the rays of everything played before it, one behind another.
  moth_wake: {
    strike: {
      come(c, u) {
        const m = mark(c), n = 2 + min(5, Math.floor(c.power * 4));
        for (let i = 0; i < n; i++) {
          const a: P = [c.from[0] - 0.16 * i, c.from[1] + 0.17 * (i - (n - 1) / 2)], go = part(u, 0.35 + i * 0.05, 1);
          c.pen.put("star", a[0], a[1], 0.5, 0.36, 0, i % 2 ? C.dust : C.gold, part(u, 0.05 * i, 0.4));
          if (go > 0) beam(c, a, lerp(a, m, out(go)), 0.028, i % 2 ? C.dust : C.warm, 0.85 - 0.08 * i);
        }
      },
      land(c, ms) {
        const m = mark(c), n = 2 + min(5, Math.floor(c.amount / 5));
        for (let i = 0; i < n; i++) beam(c, [c.from[0] - 0.16 * i, c.from[1] + 0.17 * (i - (n - 1) / 2)], m, 0.05, i % 2 ? C.dust : C.warm, fade((ms - i * 42) / 360) * (0.9 - 0.08 * i));
        burst(c, m, ms, 0.8 + 0.06 * n, C.dust);
        scatter(c, "dot", m, ms, { n: 14, far: 0.9, size: 0.09, tint: C.dust, fall: 0.4, life: 640 });
        shine(c, m, 2.3, 1.2 * fade(ms / 420), C.warm);
      },
    },
  },
  // Cocoon: the silk itself (silk.ts), and the light it is wound in.
  moth_fold: {
    gift(c, ms) {
      const p = ms / 860, { x, y } = c.pip;
      shine(c, [x, y], 1.6, 0.5 * fade(p), C.silk);
    },
  },
  moth_dust: {
    gift(c, ms) {
      const { x, y } = c.pip;
      scatter(c, "dot", [x, y + 0.2], ms, { n: 34, far: 1.1, size: 0.1, tint: C.dust, fall: 0.7, life: 820 });
      scatter(c, "star", [x, y + 0.2], ms, { n: 10, far: 0.95, size: 0.16, tint: C.gold, fall: 0.5, life: 760, salt: 4 });
      shine(c, [x, y], 1.5, 0.5 * fade(ms / 500), C.dust);
    },
  },
  // White Flame: the wick burns white, and three lances of it.
  moth_furnace: {
    strike: {
      come(c, u) {
        const m = mark(c), on = c.k === 0 ? out(u * 2) : 1, [x, y] = c.from;
        for (let i = 0; i < 5; i++) c.pen.put("flame", x + (i - 2) * 0.1, y + 0.36 * on, 0.36, (1.5 - 0.25 * Math.abs(i - 2)) * on, 0, i === 2 ? C.white : C.moon, 0.5 * on, 0.8, c.spots.time * 1.7 + i);
        gather(c, c.from, u, 12, 1, C.white);
        const go = part(u, 0.5, 1), a = heading(c.from, m), tip = lerp(c.from, m, into(go));
        if (go > 0) { beam(c, c.from, tip, 0.06, C.white, 0.9); c.pen.put("flame", tip[0] - cos(a) * 0.35, tip[1] - sin(a) * 0.35, 0.42, 1, a - Math.PI / 2, C.moon, 1, 0.8, c.spots.time * 2 + c.k); }
        shine(c, c.from, 3, 1.3 * on, C.moon);
      },
      land(c, ms) {
        const m = mark(c), p = ms / 380;
        beam(c, c.from, m, 0.13 * (1 - 0.6 * p), C.white, fade(p));
        for (let i = 0; i < 5; i++) c.pen.put("flame", m[0] + (i - 2) * 0.17, m[1] + 0.3 * out(p * 3), 0.36, (1.15 - 0.2 * Math.abs(i - 2)) * out(p * 4), 0, i === 2 ? C.white : C.moon, 0.55 * fade(p), 0.8, c.spots.time * 1.6 + i);
        burst(c, m, ms, 1.4, C.moon);
        scatter(c, "ember", m, ms, { n: 18, far: 1.1, size: 0.06, tint: C.white, up: 1.4, fall: 0.3, life: 620 });
        shine(c, m, 3.4, 1.8 * fade(p), C.moon);
      },
      lasts: 640,
    },
  },
  // Night Watch: small lamps lit one after another round Pip; each turn kept to one, one of them goes up.
  moth_vigil: {
    gift(c, ms) {
      const p = ms / 900, { x, y, size } = c.pip;
      for (let i = 0; i < 7; i++) {
        const on = part(p, i * 0.075, i * 0.075 + 0.12) * fade(max(0, p - 0.7) / 0.3), a = Math.PI * (0.08 + 0.84 * (i / 6)), px = x + cos(a) * size * 0.95, py = y - 0.1 + sin(a) * size * 0.85;
        c.pen.put("dot", px, py, 0.75, 0.75, 0, C.warm, 0.8 * on);
        c.pen.put("flame", px, py + 0.05, 0.11, 0.24, 0, C.gold, on, 0.4, c.spots.time + i);
        c.pen.put("ring", px, py, 0.32, 0.32, 0, C.gold, 0.6 * on, 1, 0.12);
      }
      shine(c, [x, y], 2.2, 0.8 * sin(clamp(p) * Math.PI), C.warm);
    },
    again: { come: rise, land: () => {} },
  },
  // Sea Wall: slabs out of the deep; when a turn starts, what the foes have left of them goes out over everything before it.
  moth_wall: {
    gift(c, ms) {
      const p = ms / 900, x = c.pip.x + c.pip.size * 0.62, g = c.spots.ground;
      for (let i = 0; i < 4; i++) { const up = out((p - i * 0.05) * 4), h = 1.75 - 0.22 * i; pane(c, x + 0.06 + i * 0.3, g - 0.15 + h * 0.5 * up - 0.3 * (1 - up), h, -0.04 * i, 0.72 * up * fade(max(0, p - 0.35) / 0.65), clamp(p * 1.8 - i * 0.12)); }
      for (let i = 0; i < 3; i++) splash({ ...c, k: i }, x + i * 0.35, ms - i * 45, 0.55, C.sea);
      shine(c, [x, 0], 2.2, 0.55 * fade(p), C.glass);
    },
    again: {
      come(c, u) {
        const a = c.last?.x ?? c.pip.x + c.pip.size * 0.6, x = mix(a, c.to.x - 0.3, c.last === null ? into(part(u, 0.3, 1)) : soft(u)), g = c.spots.ground, up = c.last === null ? out(u * 3.4) : 1;
        for (let i = 0; i < 4; i++) pane(c, x - i * 0.27, g - 0.1 + 0.85 * up, 1.9 - 0.15 * i, -0.12 - 0.03 * i, 0.95 * up, clamp(u * 1.3 + i * 0.1));
        crest(c, x + 0.15, 0.6 * up, 1.9, 0.9, C.sea);
        shine(c, [x, 0.1], 2.8, 1, C.glass);
      },
      land(c, ms) {
        strikeOf({ plan: "guard", form: "sweep" }).land({ ...c, power: 1 }, ms);
        burst(c, middle(c.to), ms, 1.8, C.glass, C.pale);
      },
      lasts: 900,
    },
  },
  // Mirror Bay: the sea goes flat as glass, and the light comes up at them from under it.
  moth_mirror: {
    strike: {
      come(c, u) {
        const g = glance(c), m = mark(c), on = c.k === 0 ? soft(u * 1.6) : 1;
        c.sky.calm = max(c.sky.calm, on);
        c.pen.put("ring", g[0], g[1], 1.5 * on, 0.24 * on, 0, C.pale, 0.8 * on, 1, 0.1);
        const down = part(u, 0.3, 0.68), up = part(u, 0.66, 1);
        if (down > 0) beam(c, c.from, lerp(c.from, g, out(down)), 0.055, C.glass, 0.95);
        if (up > 0) beam(c, g, lerp(g, m, out(up)), 0.1, C.pale, 1);
        shine(c, g, 1.9, 0.9 * on, C.glass);
      },
      land(c, ms) {
        const g = glance(c), m = mark(c), p = ms / 380;
        c.sky.calm = max(c.sky.calm, 1 - soft(p));
        beam(c, c.from, g, 0.06 * (1 - 0.6 * p), C.glass, fade(p));
        beam(c, g, m, 0.15 * (1 - 0.6 * p), C.pale, fade(p));
        beam(c, g, [m[0], 2 * g[1] - m[1]], 0.06, C.glass, 0.45 * fade(p));
        burst(c, m, ms, 1.3, C.glass, C.pale);
        scatter(c, "shard", m, ms, { n: 14, far: 1.1, size: 0.12, tint: C.pale, up: 1.2, fall: 3.6, add: 0.6, life: 600 });
        shine(c, m, 3, 1.6 * fade(p), C.glass);
        ripple(c, g[0], ms, 0.5);
      },
      lasts: 620,
    },
  },
  // Daybreak: for the length of a blow, morning.
  moth_sunrise: {
    strike: {
      come(c, u) {
        const first = c.last === null;
        sun(c, first ? soft(u) : 1, first ? soft(u * 1.3) : 1);
        if (first) burning(c, over(c.from, [0.6, 0.2], soft(u), 0.5), u, 3);
      },
      land(c, ms) {
        const m = middle(c.to), p = ms / 620;
        sun(c, 1, fade(p));
        for (let i = 0; i < 5; i++) beam(c, [SUN, 0.95], [m[0] + (i - 2) * 0.24, m[1] - 0.3], 0.05, C.gold, 0.8 * fade(p));
        flames(c, m[0], m[1] - 0.45, 1.1, 1.6 * out(p * 4), fade(p), c.k);
        burst(c, m, ms, 2, C.fire, C.white);
        scatter(c, "ember", m, ms, { n: 24, far: 1.4, size: 0.065, tint: C.gold, up: 1, fall: 0.6, life: 760 });
        shine(c, m, 4.4, 2.2 * fade(p), C.fire);
      },
      lasts: 800,
    },
  },
  // Beach Fire: everything thrown on it goes up at once.
  moth_bonfire: {
    strike: {
      come(c, u) {
        const first = c.last === null, x = first ? mix(front(c)[0] + 0.4, c.to.x - 0.6, 0.45) : mix(c.last!.x, c.to.x, soft(u)), g = c.spots.ground;
        const up = first ? into(part(u, 0.35, 1)) : 1;
        if (first) for (let i = 0; i < 5; i++) { const v = soft(clamp(u * 1.7 - i * 0.1)), p = over([c.from[0], c.from[1] + 0.2], [x, g + 0.15], v, 0.9 + 0.1 * i); if (v < 1) { c.pen.put("pane", p[0], p[1], 0.24, 0.34, u * 9 + i, C.silk, 0.95, 0.1, 0.5); c.pen.put("flame", p[0], p[1] + 0.14, 0.2, 0.36, 0, C.ember, 0.9, 0.8, c.spots.time + i); } }
        flames(c, x, g, 1.1 + 0.4 * up, 0.35 + 2.1 * up, 1);
        for (let i = 0; i < 4; i++) smoke(c, x + 0.2 * sin(i * 2 + u * 3), g + 1.7 * up + 0.35 * i, 0.9 + 0.25 * i, 0.4 * up, i);
        shine(c, [x, g + 0.8], 4, 1 + 1.4 * up, C.ember);
      },
      land(c, ms) {
        const p = ms / 720, m = middle(c.to), g = c.spots.ground;
        flames(c, m[0], g, 1.7, 2.7 * out(p * 5) * (1 - 0.3 * p), fade(p), c.k + 3);
        for (let i = 0; i < 6; i++) smoke(c, m[0] + (rnd(i, 3) - 0.5) * 1.1, g + 1.5 + 1.1 * p + 0.2 * i, 0.9 + 0.9 * p, 0.45 * (1 - p), i + 12);
        burst(c, m, ms, 1.9, C.ember, C.fire);
        scatter(c, "ember", [m[0], g + 0.4], ms, { n: 34, far: 1.3, size: 0.065, tint: C.fire, up: 2.6, fall: 0.5, life: 860 });
        shine(c, m, 4.6, 2.4 * fade(p), C.ember);
      },
      lasts: 900,
    },
  },
  // Red Tide: the water itself turns, and turns again each morning.
  moth_red: {
    strike: { come: redder, land: reddened, lasts: 900 },
    again: { come: redder, land: reddened, lasts: 900 },
  },
  // Blood Moon: the moon goes red, and it is looking at one foe.
  moth_shark: {
    strike: {
      come(c, u) {
        const a: P = [-1.28, 1.32], m = middle(c.to), on = soft(u * 1.5);
        c.sky.blood = max(c.sky.blood, on);
        c.sky.dark = max(c.sky.dark, 0.45 * on);
        gather(c, a, part(u, 0, 0.7), 18, 1.3, C.blood);
        const go = part(u, 0.6, 1);
        if (go > 0) beam(c, a, lerp(a, m, out(go)), 0.22, C.blood, 0.95);
      },
      land(c, ms) {
        const a: P = [-1.28, 1.32], m = middle(c.to), p = ms / 760;
        c.sky.blood = max(c.sky.blood, 1 - soft(p));
        c.sky.dark = max(c.sky.dark, 0.45 * (1 - soft(p)));
        beam(c, a, m, 0.28 * (1 - 0.6 * p), C.blood, fade(p));
        for (let i = 0; i < 3; i++) { const q = clamp(p * 1.5 - i * 0.15); c.pen.put("ring", m[0], m[1], 2.4 - 1.5 * q, 2.4 - 1.5 * q, 0, C.blood, 0.9 * sin(q * Math.PI), 1, 0.08); }
        burst(c, m, ms, 1.7, C.blood);
        drip(c, ms, 16, C.blood);
        scatter(c, "drop", m, ms, { n: 20, far: 1.2, size: 0.13, tint: C.blood, up: 1.6, fall: 4.6, add: 0.3, life: 680 });
        shine(c, m, 3.4, 1.8 * fade(p), C.blood);
      },
      lasts: 900,
    },
  },
  // Dead Calm: nothing moves, not even them.
  moth_still: {
    strike: {
      come(c, u) { calm(c, soft(u)); const r = 11 * out(u); c.pen.put("ring", c.pip.x, c.spots.ground - 0.02, r, r * 0.16, 0, C.foam, 0.85 * (1 - u * 0.5), 1, 0.02); },
      land(c, ms) {
        const p = ms / 1500, on = 1 - soft(p), s = c.to.size;
        calm(c, on);
        for (let i = 0; i < 26; i++) c.pen.put("drop", c.to.x + (rnd(i, 1) - 0.5) * s * 1.5, c.to.y + (rnd(i, 2) - 0.45) * s * 1.25, 0.07, 0.07, Math.PI / 2, i % 3 ? C.moon : C.foam, on * min(1, ms / 90) * 0.95, 0.4);
        c.pen.put("ring", c.to.x, c.to.y, s * 1.5, s * 1.5, 0, C.moon, 0.75 * on, 1, 0.03);
        c.pen.put("bubble", c.to.x, c.to.y, s * 1.42, s * 1.42, 0, C.foam, 0.4 * on, 1, 0);
        shine(c, middle(c.to), 2, 0.7 * on, C.moon);
      },
      lasts: 1500,
    },
  },
  // Echo Chamber: every blow is heard again, and again.
  moth_echo: {
    strike: {
      come(c, u) {
        const m = mark(c), a = heading(c.from, m);
        for (let i = 0; i < 4; i++) { const v = clamp(u * 1.35 - i * 0.12), p = lerp(c.from, m, soft(v)), s = 0.5 + 1.1 * v; c.pen.put("slash", p[0], p[1], s, s * 1.25, a, i % 2 ? C.dust : C.white, 0.95 * sin(v * Math.PI) ** 0.5 * (1 - i * 0.18), 0.9, 0.62); }
      },
      land(c, ms) {
        const m = mark(c);
        for (let i = 0; i < 3; i++) { const late = ms - i * 95; if (late < 0) continue; const q = late / 300; c.pen.put("ring", m[0], m[1], 0.5 + 1.9 * out(q), 0.5 + 1.9 * out(q), 0, i % 2 ? C.dust : C.silk, fade(q) * (0.95 - 0.25 * i), 1, 0.07); slash(c, [m[0] + 0.14 * i, m[1] + 0.1 * i], 1.35 - 0.2 * i, (c.k % 2 ? Math.PI : 0) - 0.5, late, i ? C.dust : C.white); }
        burst(c, m, ms, 0.8, C.silk);
        shine(c, m, 2.2, 1.1 * fade(ms / 320), C.silk);
      },
      lasts: 560,
    },
  },
  // The Firefly: out of the lantern in a loop of its own, never the same one twice running, and a small pop of light.
  moth_firefly: {
    strike: {
      come(c, u) {
        const m = mark(c), way = Math.floor(c.spots.time * 3) % 2 ? 1 : -1;
        const fly = (v: number): P => { const [px, py] = over(c.from, m, soft(v), 0.35), a = v * TAU, r = 0.42 * sin(v * Math.PI); return [px + r * sin(a), py + way * r * (1 - cos(a)) * 0.6]; };
        c.pen.band(trail(16, (q) => fly(max(0, u - 0.4 * (1 - q)))), (q) => 0.05 * q, C.gold, (q) => 0.9 * q);
        const p = fly(u), q = fly(min(1, u + 0.04));
        moth(c, p[0], p[1], 0.4, heading(p, q) - Math.PI / 2, 0.9, 1, C.silk);
        c.pen.put("orb", p[0], p[1], 0.24, 0.24, 0, C.gold, 1);
        shine(c, p, 1.5, 0.9, C.gold);
      },
      land(c, ms) {
        const m = mark(c), p = ms / 320;
        burst(c, m, ms, 0.42 + 0.5 * min(1, c.amount / 20), C.gold);
        c.pen.put("ring", m[0], m[1], 0.4 + 0.8 * out(p), 0.4 + 0.8 * out(p), 0, C.warm, 0.7 * fade(p), 1, 0.05);
        scatter(c, "dot", m, ms, { n: 9, far: 0.6, size: 0.09, tint: C.gold, fall: 0.5, life: 480 });
        shine(c, m, 1.7, fade(ms / 280), C.gold);
      },
      lasts: 480,
    },
  },
  // Moth Dance: three white moths off Pip's wings for each foe.
  moth_dance: {
    again: {
      come(c, u) {
        const m = mark(c), a: P = [c.pip.x + c.pip.size * 0.3, c.pip.y + c.pip.size * 0.2];
        for (let i = 0; i < 3; i++) {
          const v = soft(part(u, i * 0.09, 0.82 + i * 0.09)), fly = (q: number): P => over(a, m, q, 0.5 - 0.42 * i), p = fly(v), q = fly(min(1, v + 0.04));
          c.pen.band(trail(10, (w) => fly(max(0, v - 0.34 * (1 - w)))), (w) => 0.045 * w, C.silk, (w) => 0.75 * w);
          moth(c, p[0], p[1], 0.36 - 0.05 * i, heading(p, q) - Math.PI / 2, min(1, u * 6), i, C.silk);
        }
        shine(c, lerp(a, m, soft(u)), 1.5, 0.6, C.silk);
      },
      land(c, ms) {
        const m = mark(c), p = ms / 420;
        burst(c, m, ms, 0.6, C.silk);
        scatter(c, "dot", m, ms, { n: 12, far: 0.8, size: 0.08, tint: C.dust, fall: 0.4, life: 560 });
        for (let i = 0; i < 3; i++) moth(c, m[0] + (0.25 + 0.55 * out(p)) * (i - 1), m[1] + (0.25 + 0.6 * out(p)) * (i === 1 ? 1 : 0.55), 0.3, 0.9 * (1 - i), fade(p), i, C.silk);
        shine(c, m, 1.7, 0.8 * fade(p), C.silk);
      },
      lasts: 460,
    },
  },
  // Firefly Swarm: all of them.
  moth_swarm: { gift(c, ms) { flock(c, ms, 30, 1.15); } },
  // Dawn Chorus: a line of them against the light; then a streak of morning for every card that comes.
  moth_chorus: {
    gift(c, ms) {
      const p = ms / 900, { x, y } = c.pip;
      for (let i = 0; i < 7; i++) { const v = clamp(p * 1.35 - i * 0.05), px = x - 0.7 + 3.4 * soft(v), py = y + 0.5 + 0.32 * i * 0.6 + 0.7 * v + 0.07 * sin(v * 12 + i); moth(c, px, py, 0.36, -0.9, sin(v * Math.PI) ** 0.5, i, i % 2 ? C.gold : C.silk); if (i % 2) c.pen.put("ring", px, py, 0.3 + 0.7 * v, 0.3 + 0.7 * v, 0, C.gold, 0.6 * sin(v * Math.PI), 1, 0.06); }
      shine(c, [x + 1, y + 0.8], 2.4, 0.7 * sin(clamp(p) * Math.PI), C.gold);
    },
    again: {
      land(c, ms) {
        const m: P = [c.to.x + (rnd(c.k, 8) - 0.5) * 0.5 * c.to.size, c.to.y], p = ms / 340;
        beam(c, [m[0] - 0.9, 2.5], m, 0.045, C.gold, fade(p));
        burst(c, m, ms, 0.55, C.gold);
        moth(c, m[0] + 0.4 * p, m[1] + 0.7 * p, 0.26, 0.4, fade(p), c.k, C.silk);
        shine(c, m, 1.6, 0.7 * fade(p), C.gold);
      },
    },
  },
  // Smoulder: the lantern sinks to a coal, and will not go out.
  moth_smoulder: {
    gift(c, ms) {
      const p = ms / 900, [x, y] = c.from, on = sin(clamp(p) * Math.PI);
      flames(c, x, y - 0.18, 0.5, mix(0.8, 0.22, soft(p * 2)), on);
      scatter(c, "ember", [x, y], ms, { n: 22, far: 0.7, size: 0.05, tint: C.ember, up: 1.6, fall: 0.2, life: 860 });
      for (let i = 0; i < 3; i++) smoke(c, x + 0.1 * i, y + 0.3 + 0.7 * p + 0.25 * i, 0.4 + 0.5 * p, 0.35 * on, i);
      shine(c, [x, y], 2.2, 0.9 * on, C.ember);
    },
  },
  // Everburning Lamp: ring on ring of steady light.
  moth_everlamp: {
    gift(c, ms) {
      const p = ms / 900, [x, y] = c.from, on = sin(clamp(p) * Math.PI);
      for (let i = 0; i < 4; i++) { const q = clamp(p * 1.5 - i * 0.16); c.pen.put("ring", x, y, 0.4 + 2.2 * out(q), 0.4 + 2.2 * out(q), 0, i % 2 ? C.warm : C.gold, fade(q) * min(1, q * 8), 1, 0.05); }
      c.pen.put("star", x, y, 1.6 * on, 1.2 * on, 0, C.white, on);
      shine(c, [x, y], 3.4, 1.5 * on, C.gold);
    },
  },
  // Blow Out the Lamp: a breath, the flame leans over and is gone, and the night closes in; where it burned its smoke stays, and lights that are none.
  moth_blowout: {
    gift(c, ms) {
      const p = ms / 1100, [x, y] = c.from, gone = part(p, 0.12, 0.24), night = sin(clamp(part(p, 0.12, 1)) * Math.PI) ** 0.6;
      c.sky.dark = max(c.sky.dark, 0.72 * night);
      if (gone < 1) {
        const lean = 1.1 * soft(p / 0.2);
        for (let i = 0; i < 3; i++) c.pen.put("flame", x + (0.12 + 0.16 * i) * lean, y + 0.1 - 0.03 * i, 0.34 - 0.07 * i, (0.9 - 0.18 * i) * (1 - gone), -lean, i === 0 ? C.white : C.fire, 1 - gone, 0.5, c.spots.time * 3 + i);
        for (let i = 0; i < 5; i++) c.pen.put("streak", x - 0.9 + 1.5 * p * 6 + 0.1 * i, y + 0.24 * (i - 2) * 0.5, 0.7, 0.03, 0.05 * (i - 2), C.pale, 0.5 * (1 - gone));
        shine(c, [x, y], 3, 1.4 * (1 - gone), C.fire);
      }
      scatter(c, "ember", [x + 0.2, y], ms - 140, { n: 20, far: 1.2, size: 0.05, tint: C.ember, fall: 0.5, way: 0, spread: 1.4, life: 700 });
      for (let i = 0; i < 4; i++) smoke(c, x + 0.14 * sin(5 * p + i), y + 0.15 + (0.35 + 0.9 * p) * i * 0.6, 0.3 + 0.6 * p, 0.5 * gone * fade(p * 0.9), i);
      // What a foe takes for the lamp.
      for (let i = 0; i < 3; i++) { const on = sin(clamp(part(p, 0.3 + 0.1 * i, 0.8 + 0.1 * i)) * Math.PI); c.pen.put("ring", x + 0.8 + 0.55 * i, y + 0.35 * sin(2.1 * i + 1), 0.34, 0.34, 0, C.moon, 0.6 * on, 1, 0.12); }
    },
  },
  // Burn the Boats: a line of hulls behind Pip, alight.
  moth_boats: {
    gift(c, ms) {
      const p = ms / 900, g = c.spots.ground, x = c.pip.x - 0.5, on = sin(clamp(p) * Math.PI) ** 0.5;
      for (let i = 0; i < 3; i++) { const up = part(p, i * 0.1, i * 0.1 + 0.4); flames(c, x - 0.75 * i, g, 0.75, 1.5 * out(up), on * min(1, up * 4), i); smoke(c, x - 0.75 * i, g + 1.2 + 0.6 * p, 0.8, 0.35 * on, i + 5); }
      scatter(c, "ember", [x - 0.7, g + 0.4], ms, { n: 26, far: 1.2, size: 0.06, tint: C.fire, up: 2.2, fall: 0.4, life: 860 });
      shine(c, [x - 0.7, g + 0.6], 3.4, 1.3 * on, C.ember);
    },
  },
  // Spring Tide: the whole sea lifts.
  moth_spring: {
    gift(c, ms) {
      const p = ms / 900, on = sin(clamp(p) * Math.PI), x = c.pip.x;
      for (let i = 0; i < 4; i++) crest(c, x - 1.4 + 1.2 * i + 1.2 * soft(p), (0.5 + 0.22 * i) * on, 2, 0.85 * on, i % 2 ? C.sea : C.moon);
      ripple(c, x, ms, 0.8);
      shine(c, [x + 0.6, c.spots.ground + 0.4], 3, 1.1 * on, C.moon);
    },
  },
  // High Water: it stops where it stands, one ring over another.
  moth_highwater: {
    gift(c, ms) {
      const p = ms / 900, on = sin(clamp(p) * Math.PI) ** 0.5, g = c.spots.ground, x = c.pip.x + 0.4;
      for (let i = 0; i < 5; i++) { const up = part(p, i * 0.09, i * 0.09 + 0.3); c.pen.put("ring", x, g + 0.28 * i * out(up), 3.4 - 0.3 * i, 0.5, 0, i % 2 ? C.moon : C.foam, on * min(1, up * 4) * 0.8, 1, 0.06); }
      splash(c, x, ms, 0.7, C.sea);
      shine(c, [x, g + 0.6], 2.8, 1 * on, C.moon);
    },
  },
  // Every Third Wave: two small, then the great one.
  moth_third: {
    gift(c, ms) {
      const p = ms / 900, x = c.pip.x;
      for (let i = 0; i < 3; i++) { const q = part(p, i * 0.2, i * 0.2 + 0.55), on = sin(q * Math.PI); if (q > 0 && q < 1) crest(c, x - 0.4 + 2 * soft(q), (i === 2 ? 1.25 : 0.45) * on, i === 2 ? 2.6 : 1.5, 0.9 * on, i === 2 ? C.moon : C.sea); }
      splash(c, x + 1.1, ms - 520, 0.9, C.foam);
      shine(c, [x + 0.8, c.spots.ground + 0.5], 2.8, 1.1 * sin(clamp(p) * Math.PI), C.foam);
    },
  },
};

function calm(c: Cut, on: number) {
  c.sky.calm = max(c.sky.calm, on);
  c.sky.dark = max(c.sky.dark, 0.3 * on);
}
/** The dark water under a red crest. */
const WINE = [0.32, 0.02, 0.07] as const;
function redder(c: Cut, u: number) {
  c.sky.blood = max(c.sky.blood, 0.75 * soft(u));
  const first = c.last === null, x = mix(first ? c.from[0] : c.last!.x, c.to.x, first ? into(u) : soft(u));
  crest(c, x - 0.6, 0.7, 2.6, 0.8, WINE, C.blood, -1);
  crest(c, x, 0.95, 2.4, 0.95, WINE, C.blood);
  shine(c, [x, c.spots.ground + 0.5], 2.8, 1, C.blood);
}
function reddened(c: Cut, ms: number) {
  c.sky.blood = max(c.sky.blood, 0.75 * (1 - soft(ms / 900)));
  splash(c, c.to.x, ms, 1.15, C.blood);
  drip(c, ms, 10, C.blood);
  for (let i = 0; i < 3; i++) { const q = clamp(ms / 700 - i * 0.12); c.pen.put("ring", c.to.x, c.spots.ground + 0.02, 0.6 + 2.6 * q, 0.1 + 0.4 * q, 0, C.blood, sin(clamp(q * 1.2) * Math.PI) * 0.8, 1, 0.08); }
  shine(c, middle(c.to), 2.4, 1.1 * fade(ms / 520), C.blood);
}
